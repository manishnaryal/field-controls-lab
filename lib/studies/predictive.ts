import {
  type Experiment,
  series,
  round,
  rms,
  clip,
  normal,
} from "./experiments";
import { motorGain } from "./motor";
const dot = (x: number[], y: number[]) =>
  x.reduce((s, v, i) => s + v * y[i], 0);
const zeros = (n: number) => new Array<number>(n).fill(0);

// Small dense solve with row pivoting. These lab QPs have at most 12 decision variables.
function linearSolve(matrix: number[][], rhs: number[]) {
  const a = matrix.map((row, i) => row.concat(rhs[i])),
    n = a.length;
  for (let j = 0; j < n; j++) {
    let pivot = j;
    for (let i = j + 1; i < n; i++)
      if (Math.abs(a[i][j]) > Math.abs(a[pivot][j])) pivot = i;
    if (Math.abs(a[pivot][j]) < 1e-11)
      throw Error("Dependent active constraints");
    const tmp = a[j];
    a[j] = a[pivot];
    a[pivot] = tmp;
    const diag = a[j][j];
    for (let k = j; k <= n; k++) a[j][k] /= diag;
    for (let i = 0; i < n; i++)
      if (i !== j) {
        const factor = a[i][j];
        for (let k = j; k <= n; k++) a[i][k] -= factor * a[j][k];
      }
  }
  return a.map((row) => row[n]);
}
// Feasible-start active set. A zero input keeps any admissible initial speed inside its box.
export function solveQP(
  H: number[][],
  f: number[],
  G: number[][],
  h: number[],
) {
  const n = f.length,
    x = zeros(n),
    active: number[] = [];
  if (h.some((v) => v < -1e-8))
    throw Error("This solver requires a feasible zero plan");
  for (let iter = 0; iter < 120; iter++) {
    const mat = H.map((row, i) => row.concat(active.map((k) => G[k][i])));
    for (const k of active) mat.push(G[k].concat(zeros(active.length)));
    const solution = linearSolve(
      mat,
      H.map((row, i) => -dot(row, x) - f[i]).concat(zeros(active.length)),
    );
    const step = solution.slice(0, n);
    if (Math.max(...step.map(Math.abs)) < 1e-8) {
      const dual = solution.slice(n);
      const min = Math.min(...dual);
      if (min >= -1e-8) return { x, active, dual, iterations: iter + 1 };
      active.splice(dual.indexOf(min), 1);
      continue;
    }
    let scale = 1,
      block = -1;
    for (let k = 0; k < G.length; k++) {
      const towards = dot(G[k], step);
      if (towards <= 1e-9 || active.includes(k)) continue;
      const limit = (h[k] - dot(G[k], x)) / towards;
      if (limit < scale) {
        scale = Math.max(0, limit);
        block = k;
      }
    }
    for (let i = 0; i < n; i++) x[i] += scale * step[i];
    if (block >= 0) active.push(block);
  }
  throw Error("Active-set iteration limit");
}
const a = Math.exp(-0.1),
  b = 4 * (1 - a);
const target = (i: number) =>
  Math.max(0, Math.min(24, 0.8 * i, 0.8 * (90 - i)));
const feed = (i: number) => (target(i + 1) - a * target(i)) / b;
export function plan(
  speed: number,
  start: number,
  N: number,
  M: number,
  limit: number,
  cap: number,
) {
  M = Math.min(N, M);
  const H = Array.from({ length: M }, () => zeros(M)),
    f = zeros(M),
    G: number[][] = [],
    h: number[] = [];
  const addBox = (coeff: number[], base: number, bound: number) => {
    G.push(
      coeff,
      coeff.map((v) => -v),
    );
    h.push(bound - base, bound + base);
  };
  for (let i = 0; i < M; i++)
    addBox(
      series(M, (j) => (i === j ? 1 : 0)),
      0,
      limit,
    );
  let base = speed,
    row = zeros(M);
  for (let i = 0; i < N; i++) {
    const idx = Math.min(i, M - 1);
    base *= a;
    row = row.map((v) => a * v);
    row[idx] += b;
    addBox(row, base, cap);
    const offset = base - target(start + i + 1);
    for (let j = 0; j < M; j++) {
      f[j] += offset * row[j];
      for (let k = 0; k < M; k++) H[j][k] += row[j] * row[k];
    }
    H[idx][idx] += 0.25;
    f[idx] -= 0.25 * feed(start + i);
  }
  return solveQP(H, f, G, h);
}
export function motorComparison(
  n: number,
  m: number,
  maxU: number,
  cap: number,
  measure = false,
) {
  const k = motorGain(a, b, 1, 0.25);
  let x = 0,
    y = 0,
    peak = 0;
  const baseline: number[] = [],
    predicted: number[] = [],
    controls: number[] = [],
    baseU: number[] = [],
    times: number[] = [];
  for (let i = 0; i < 100; i++) {
    baseline.push(y);
    predicted.push(x);
    const start = measure ? performance.now() : 0;
    const solution = plan(x, i, n, m, maxU, cap);
    if (measure) times.push(performance.now() - start);
    peak = Math.max(peak, solution.iterations);
    const u = solution.x[0],
      v = clip(feed(i) + k * (target(i) - y), -maxU, maxU);
    controls.push(u);
    baseU.push(v);
    x = a * x + b * u;
    y = a * y + b * v;
  }
  return { predicted, baseline, baseU, controls, times, peak };
}

export function terminalRun(N: number, penalty: number) {
  // Finite actuator alphabet permits exact enumeration of every candidate.
  let x = 1,
    v = 2,
    failed = -1;
  const pos = [x],
    vel = [v],
    applied: number[] = [];
  for (let k = 0; k < 7; k++) {
    let cost = Infinity,
      first = 0;
    const search = (
      p: number,
      w: number,
      j: number,
      J: number,
      u0: number,
    ): void => {
      if (j === N) {
        if (penalty === 1 && w !== 0) return;
        if (J < cost) {
          cost = J;
          first = u0;
        }
        return;
      }
      for (const u of [-1, 0, 1]) {
        const next = p + w,
          rate = w + u;
        if (Math.abs(next) > 5 || Math.abs(rate) > 3) continue;
        search(
          next,
          rate,
          j + 1,
          J + (next - 5) ** 2 + 0.2 * u * u,
          j === 0 ? u : u0,
        );
      }
    };
    search(x, v, 0, 0, 0);
    if (!Number.isFinite(cost)) {
      failed = k;
      break;
    }
    x += v;
    v += first;
    pos.push(x);
    vel.push(v);
    applied.push(first);
  }
  return { pos, vel, applied, failed };
}
export const predictive: Record<string, Experiment> = {
  mpc: {
    title: "Preview versus voltage-limited LQR",
    task: "Keep the same motor, 20 ms clock and actuator limits. Tighten the speed bound to 20 rad/s, then vary the prediction and control horizons.",
    knobs: [
      ["Prediction steps N", 2, 12, 1, 8],
      ["Free moves M", 1, 12, 1, 5],
      ["Voltage limit (V)", 4, 12, 0.5, 8],
      ["Speed bound (rad/s)", 12, 30, 1, 20],
    ],
    run(n, m, u, cap) {
      const { predicted, baseline, controls, baseU, peak } = motorComparison(
        n,
        m,
        u,
        cap,
      );
      const ref = series(100, target),
        rmse = (arr: number[]) => round(rms(arr.map((v, i) => v - ref[i])));
      return {
        plots: [
          {
            axis: "Time (s) · speed (rad/s)",
            end: 1.98,
            names: ["MPC", "LQR", "Target", "Upper bound"],
            lines: [predicted, baseline, ref, ref.map(() => cap)],
          },
          {
            axis: "Time (s) · command (V)",
            end: 1.98,
            names: ["MPC", "LQR"],
            lines: [controls, baseU],
          },
        ],
        metrics: [
          ["MPC RMSE", rmse(predicted)],
          ["LQR RMSE", rmse(baseline)],
          [
            "MPC excess",
            round(Math.max(0, ...predicted.map((v) => Math.abs(v) - cap))),
          ],
          [
            "LQR excess",
            round(Math.max(0, ...baseline.map((v) => Math.abs(v) - cap))),
          ],
        ],
        note:
          "MPC has " +
          Math.min(n, m) +
          " free moves and uses at most " +
          peak +
          " active-set iterations on this record. Full state feedback and an exact plant isolate constraint handling.",
      };
    },
  },
  terminal: {
    title: "Find the first infeasible step",
    task: "Compare a horizon of two with three. The constrained problem requires a stopped terminal state. Switch between the two policies and examine the velocity at the wall.",
    knobs: [
      ["Horizon", 2, 6, 1, 2],
      ["Terminal stop (0 off, 1 on)", 0, 1, 1, 0],
    ],
    run(n, t) {
      const { pos, vel, applied, failed } = terminalRun(n, t);
      return {
        plots: [
          {
            axis: "Tick · position and rate",
            end: pos.length - 1,
            names: ["Position", "Speed", "Wall"],
            lines: [pos, vel, pos.map(() => 5)],
          },
        ],
        metrics: [
          ["First move", String(applied[0])],
          ["Last speed", String(vel[vel.length - 1])],
          ["Infeasible at", failed < 0 ? "None in 7 ticks" : "Tick " + failed],
        ],
        note: "The simulation stops immediately if there is no admissible plan. Commands are limited to −1, 0 or +1.",
      };
    },
  },
  tube: {
    title: "How much constraint room does a tube cost?",
    task: "Trade correction effort against tube width. Tighten a scalar position bound of 5 and an input bound of 2 under a persistent positive disturbance.",
    knobs: [
      ["Error gain K", 0, 1.6, 0.05, 0.6],
      ["Disturbance bound", 0.02, 0.5, 0.02, 0.2],
    ],
    run(k, w) {
      const rho = 0.9 - k,
        r = w / (1 - Math.abs(rho)),
        z = 5 - r;
      let e = 0;
      const spread = series(41, () => {
        const v = e;
        e = rho * e + w;
        return v;
      });
      return {
        plots: [
          {
            axis: "Sample · state",
            end: 40,
            names: [
              "Nominal at tightened edge",
              "Disturbed",
              "Original upper bound",
            ],
            lines: [
              spread.map(() => z),
              spread.map((v) => z + v),
              spread.map(() => 5),
            ],
          },
        ],
        metrics: [
          ["Tube radius", round(r)],
          ["Nominal state limit", round(z)],
          ["Nominal input limit", round(2 - k * r)],
        ],
        note: "The curve uses constant +w. For a negative error pole an alternating disturbance can be worse. A negative tightened input limit makes the design infeasible.",
      };
    },
  },
  mhe: {
    title: "A windowed load estimate",
    task: "A load appears at sample 30. Increase the window length. Compare estimation delay with sensitivity to a single bad reading at sample 50.",
    knobs: [
      ["Transitions in window", 2, 20, 1, 8],
      ["Measurement σ", 0.05, 0.5, 0.05, 0.15],
      ["Outlier size", 0, 4, 0.25, 1],
      ["Arrival weight", 0, 10, 0.5, 2],
    ],
    run(n, sd, out, prior) {
      const random = normal(35),
        truth = [0],
        z: number[] = [],
        est: number[] = [],
        bias: number[] = [],
        load: number[] = [],
        input = series(81, (i) => 0.2 * Math.sin(i * 0.19));
      for (let i = 0; i <= 80; i++) {
        load.push(i >= 30 ? 0.25 : 0);
        z.push(truth[i] + sd * random() + (i === 50 ? out : 0));
        truth.push(0.85 * truth[i] + input[i] + load[i]);
        const left = Math.max(0, i - n);
        let f = 1,
          g = 0,
          base = 0,
          aa = prior,
          ab = 0,
          bb = 0.25,
          ay = prior * (est[left] ?? 0),
          by = 0;
        for (let j = left; j <= i; j++) {
          const y = z[j] - base;
          aa += f * f;
          ab += f * g;
          bb += g * g;
          ay += f * y;
          by += g * y;
          if (j < i) {
            f *= 0.85;
            g = 0.85 * g + 1;
            base = 0.85 * base + input[j];
          }
        }
        const d = clip((aa * by - ab * ay) / (aa * bb - ab * ab), -0.4, 0.4),
          x0 = (ay - ab * d) / aa;
        est.push(f * x0 + g * d + base);
        bias.push(d);
      }
      truth.pop();
      return {
        plots: [
          {
            axis: "Sample · state",
            end: 80,
            names: ["True", "Measurements", "MHE"],
            lines: [truth, z, est],
          },
          {
            axis: "Sample · disturbance per step",
            end: 80,
            names: ["True", "Estimated"],
            lines: [load, bias],
          },
        ],
        metrics: [
          ["State RMSE", round(rms(est.map((x, i) => x - truth[i])))],
          ["Load RMSE", round(rms(bias.map((x, i) => x - load[i])))],
          ["Final load estimate", round(bias[80])],
        ],
        note: "The fitted disturbance is constant inside each window and bounded to ±0.4. The sample 30 disturbance first affects the state at sample 31.",
      };
    },
  },
};
