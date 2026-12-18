import { type Experiment, series, round, rms, clip } from "./experiments";
export function fundamental(A: number, level: number) {
  if (level === 0) return 0;
  if (A <= level) return 1;
  const t = level / A;
  return (2 / Math.PI) * (Math.asin(t) + t * Math.sqrt(1 - t * t));
}
export function harmonicRoots(gain: number, dead: number) {
  const roots: number[] = [];
  const test = (v: number) =>
    gain * (fundamental(v, dead + 1) - fundamental(v, dead)) - 8;
  for (let i = 0; i < 1200; i++) {
    let lo = i / 100,
      hi = lo + 0.01;
    if (test(lo) * test(hi) > 0 || test(lo) === test(hi)) continue;
    for (let j = 0; j < 35; j++) {
      const mid = (lo + hi) / 2;
      if (test(mid) * test(lo) <= 0) hi = mid;
      else lo = mid;
    }
    if (!roots.length || Math.abs(roots[roots.length - 1] - hi) > 1e-5)
      roots.push(hi);
  }
  return roots;
}
export function harmonicRun(
  gain: number,
  dead: number,
  initial: number,
  h = 0.01,
) {
  const rhs = ([a, b, c]: number[]) => [
    -a - gain * Math.sign(c) * clip(Math.abs(c) - dead, 0, 1),
    a - b,
    b - c,
  ];
  let state = [0, 0, initial],
    peak = 0;
  const samples: number[] = [],
    cross: number[] = [],
    sub = Math.round(0.05 / h);
  const advance = (v: number[], d: number) => state.map((x, j) => x + d * v[j]);
  for (let i = 0; i <= Math.round(120 / h); i++) {
    const t = i * h,
      y = state[2];
    if (t >= 100 - 1e-7) {
      if (i % sub === 0) samples.push(y);
      peak = Math.max(peak, Math.abs(y));
    }
    const k1 = rhs(state),
      k2 = rhs(advance(k1, h / 2)),
      k3 = rhs(advance(k2, h / 2)),
      k4 = rhs(advance(k3, h));
    state = state.map(
      (x, j) => x + (h * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])) / 6,
    );
    if (t >= 100 && y <= 0 && state[2] > 0)
      cross.push(t - (h * y) / (state[2] - y));
  }
  return {
    peak,
    samples,
    omega:
      cross.length > 1 && peak > 0.005
        ? (2 * Math.PI * (cross.length - 1)) /
          (cross[cross.length - 1] - cross[0])
        : 0,
  };
}
export const nonlinear: Record<string, Experiment> = {
  harmonic: {
    title: "Does the oscillation survive the dead zone?",
    task: "Check harmonic balance against the final 20 seconds of a 120 s simulation. Add deadband and try a small and a large initial condition.",
    knobs: [
      ["Loop gain", 5, 24, 0.5, 12],
      ["Deadband half-width", 0, 1, 0.05, 0],
      ["Initial output", 0.1, 5, 0.1, 2],
    ],
    run(g, d, y) {
      const roots = harmonicRoots(g, d),
        { peak, samples, omega } = harmonicRun(g, d, y);
      const amp = series(251, (i) => i / 50);
      return {
        plots: [
          {
            axis: "Input amplitude · effective loop gain",
            end: 5,
            names: ["K N(A)", "Critical gain"],
            lines: [
              amp.map((v) => g * (fundamental(v, d + 1) - fundamental(v, d))),
              amp.map(() => 8),
            ],
          },
          {
            axis: "Time (s) · output",
            start: 100,
            end: 120,
            names: ["Nonlinear simulation"],
            lines: [samples],
          },
        ],
        metrics: [
          [
            "Candidate A",
            g === 8 && !d
              ? "0 < A ≤ 1"
              : roots.map((v) => round(v, 2)).join(", ") || "None",
          ],
          ["Observed peak", round(peak)],
          ["Balance ω", roots.length ? "1.732" : "—"],
          ["Observed ω", omega ? round(omega) : "No clear period"],
        ],
        note: "Frequencies in rad/s. Observed amplitude is maximum absolute output in the final window. Frequency uses interpolated rising zero crossings. Near a threshold the transient may persist.",
      };
    },
  },
  sliding: {
    title: "Chattering and the price of smoothing",
    task: "Compare sign switching with a continuous boundary layer on the same disturbed double integrator. Try a thicker layer and a slower clock.",
    knobs: [
      ["Switch gain", 0.2, 3, 0.1, 1.5],
      ["Layer width", 0.01, 0.6, 0.01, 0.15],
      ["Sample period (ms)", 5, 40, 5, 20],
    ],
    run(k, phi, ms) {
      const t = ms / 1000,
        n = Math.floor(4 / t);
      function trial(smooth: boolean) {
        let x = 1,
          v = 0,
          variation = 0,
          last = 0;
        const error: number[] = [],
          action: number[] = [];
        for (let i = 0; i <= n; i++) {
          const s = v + 2 * x,
            u = -2 * v - k * (smooth ? clip(s / phi, -1, 1) : Math.sign(s));
          const a = u + 0.6;
          if (i > 0) variation += Math.abs(u - last);
          last = u;
          if (i % Math.ceil(n / 400) === 0) {
            error.push(x);
            action.push(u);
          }
          x += v * t + 0.5 * t * t * a;
          v += a * t;
        }
        return { error, action, variation };
      }
      const a = trial(false),
        b = trial(true),
        end = (a.error.length - 1) * Math.ceil(n / 400) * t;
      return {
        plots: [
          {
            axis: "Time (s) · position error",
            end,
            names: ["Sign", "Boundary layer"],
            lines: [a.error, b.error],
          },
          {
            axis: "Time (s) · command",
            end,
            names: ["Sign", "Boundary layer"],
            lines: [a.action, b.action],
          },
        ],
        metrics: [
          ["Sign variation", round(a.variation, 2)],
          ["Layer variation", round(b.variation, 2)],
          ["Layer final error", round(b.error[b.error.length - 1])],
        ],
        note: "Both laws are held between samples. The unknown acceleration is +0.6. Total variation is the sum of absolute changes in command at full sample rate.",
      };
    },
  },
  adaptive: {
    title: "Tracking and inertia identification",
    task: "Set the excitation to zero. Does tracking settle without identifying the true inertia? Restore the sinusoidal trajectory and compare leakage settings.",
    knobs: [
      ["Actual inertia", 0.5, 3, 0.1, 2],
      ["Motion amplitude", 0, 2, 0.1, 1],
      ["Adaptation gain", 0.1, 6, 0.1, 2],
      ["Leakage", 0, 1, 0.05, 0],
    ],
    run(m, A, gamma, leak) {
      let q = 0.3,
        v = 0,
        est = 1;
      const errors: number[] = [],
        params: number[] = [],
        truth: number[] = [];
      const dt = 0.002;
      for (let i = 0; i <= 10000; i++) {
        const t = i * dt,
          ref = A * Math.sin(2 * t),
          refv = 2 * A * Math.cos(2 * t);
        const e = q - ref,
          rate = v - refv,
          s = rate + 2 * e,
          acc = -4 * ref - 2 * rate;
        const torque = est * acc - 5 * s;
        if (i % 25 === 0) {
          errors.push(e);
          params.push(est);
          truth.push(m);
        }
        est += dt * (-gamma * acc * s - leak * (est - 1));
        q += v * dt + 0.5 * (torque / m) * dt * dt;
        v += (torque / m) * dt;
      }
      return {
        plots: [
          {
            axis: "Time (s) · angle error (rad)",
            end: 20,
            names: ["Joint error"],
            lines: [errors],
          },
          {
            axis: "Time (s) · inertia",
            end: 20,
            names: ["Estimate", "Truth"],
            lines: [params, truth],
          },
        ],
        metrics: [
          ["Final estimate", round(est)],
          ["Last 5 s RMSE", round(rms(errors.slice(-101)), 4)],
        ],
        note: "Single uncoupled joint with inertia only. The update uses a 2 ms step, starting estimate 1 and a leakage center of 1. The continuous proof assumes zero leakage.",
      };
    },
  },
};
