import { type Experiment, series, round, rms, normal } from "./experiments";
export const dot = (x: number[], y: number[]) =>
  x.reduce((s, v, i) => s + v * y[i], 0);
export const rmse = (x: number[], y: number[]) =>
  rms(x.map((v, i) => v - y[i]));
const norm = (x: number[]) => Math.sqrt(dot(x, x));
const scaled = (x: number[], c: number) => x.map((v) => v * c);
const unit = (x: number[]) => scaled(x, 1 / norm(x));
const multiply = (X: number[][], v: number[]) => X.map((r) => dot(r, v));
const transpose = (X: number[][]) => X[0].map((_, i) => X.map((r) => r[i]));
// QR of the augmented design matrix [X; sqrt(lambda) I] using Householder reflections.
export function fit(
  X: number[][],
  y: number[],
  ridge = 1e-10,
  freeIntercept = false,
) {
  const p = X[0].length,
    a = X.map((row, i) => row.concat(y[i]));
  for (let i = 0; i < p; i++)
    a.push(
      series(p + 1, (j) =>
        i === j && (!freeIntercept || i !== 0) ? Math.sqrt(ridge) : 0,
      ),
    );
  for (let k = 0; k < p; k++) {
    const v = a.slice(k).map((row) => row[k]);
    v[0] += Math.sign(v[0] || 1) * norm(v);
    const vv = dot(v, v);
    if (vv < 1e-25) throw Error("Rank-deficient design");
    for (let j = k; j <= p; j++) {
      let projection = 0;
      for (let i = 0; i < v.length; i++) projection += a[k + i][j] * v[i];
      for (let i = 0; i < v.length; i++)
        a[k + i][j] -= ((2 * projection) / vv) * v[i];
    }
  }
  const result = series(p, () => 0);
  for (let i = p - 1; i >= 0; i--) {
    let r = a[i][p];
    for (let j = i + 1; j < p; j++) r -= result[j] * a[i][j];
    result[i] = r / a[i][i];
  }
  return result;
}

export function identifyPlant(
  c: number,
  sd: number,
  threshold: number,
  amplitude: number,
) {
  function record(n: number, amp: number, seed: number) {
    const rnd = normal(seed),
      noise = normal(seed + 109);
    let x = 0,
      u = 0;
    const truth = [x],
      input = series(n, (i) => {
        if (i % 4 === 0) u = amp * Math.tanh(rnd());
        x = 0.82 * x + 0.25 * u - c * x ** 3;
        truth.push(x);
        return u;
      });
    return { truth, input, y: truth.map((v) => v + sd * noise()) };
  }
  const train = record(400, amplitude, 47),
    test = record(120, 1.15, 81);
  const lib = (x: number, u: number) => [x, u, x * x, x * u, u * u, x ** 3];
  const feature = train.input.map((u, i) => lib(train.y[i], u)),
    delta = train.y.slice(1).map((z, i) => z - train.y[i]);
  let support = series(6, (j) => j),
    coef = series(6, () => 0);
  for (let i = 0; i <= 6 && support.length; i++) {
    const theta = fit(
      feature.map((row) => support.map((j) => row[j])),
      delta,
      1e-6,
    );
    const indices = support.filter((_, j) => Math.abs(theta[j]) >= threshold);
    coef = coef.map((_, j) =>
      indices.includes(j) ? theta[support.indexOf(j)] : 0,
    );
    if (indices.length === support.length) break;
    support = indices;
  }
  // Observer Markov parameters for x_{k+1} = sum Bj u_{k+1-j} + Aj x_{k+1-j}.
  const L = 10;
  const history = series(train.input.length - L + 1, (i) => i + L - 1).map(
    (k) =>
      series(2 * L, (j) => (j < L ? train.input[k - j] : train.y[k - j + L])),
  );
  const observer = fit(history, train.y.slice(L), 1e-6);
  const g: number[] = [];
  for (let i = 0; i < L; i++) {
    let v = observer[i];
    for (let j = 0; j < i; j++) v += observer[L + j] * g[i - j - 1];
    g.push(v);
  }
  // ERA on two adjacent 5-by-5 Hankel blocks. Power iteration computes the leading singular triplet.
  const hankel = (offset: number) =>
    Array.from({ length: 5 }, (_, i) => series(5, (j) => g[i + j + offset]));
  const H = hankel(0),
    shift = hankel(1),
    HT = transpose(H);
  let v = unit([1, 1, 1, 1, 1]);
  for (let i = 0; i < 35; i++) v = unit(multiply(HT, multiply(H, v)));
  const hv = multiply(H, v),
    left = unit(hv),
    sigma = norm(hv);
  const A = dot(left, multiply(shift, v)) / sigma,
    B = Math.sqrt(sigma) * v[0],
    C = Math.sqrt(sigma) * left[0];
  const era = [0],
    sindy = [0];
  let state = 0,
    z = 0,
    failed = -1;
  test.input.forEach((u, i) => {
    state = A * state + B * u;
    era.push(C * state);
    if (failed < 0) {
      const next = z + dot(lib(z, u), coef);
      if (!Number.isFinite(next) || Math.abs(next) > 5) failed = i + 1;
      else z = next;
    }
    sindy.push(z);
  });
  return { era, sindy, test, train, coef, failed, A, B, C, g };
}
export const discovery: Record<string, Experiment> = {
  polynomial: {
    title: "What degree survives a new sample?",
    task: "Increase the polynomial degree and compare training with validation error. Add ridge regularization. Reserve the final test for a single check once you have selected a model.",
    knobs: [
      ["Polynomial degree", 1, 14, 1, 9],
      ["log₁₀ ridge penalty", -10, 1, 1, -6],
      ["Sensor σ", 0, 0.4, 0.02, 0.16],
      ["Reveal test (0 no, 1 yes)", 0, 1, 1, 0],
    ],
    run(degree, log, s, show) {
      const truth = (x: number) => Math.sin(3 * x) + 0.4 * x,
        features = (x: number) => series(degree + 1, (i) => x ** i);
      function data(n: number, seed: number) {
        const rand = normal(seed);
        return series(
          n,
          (i) => -1 + (2 * (i + 0.2 + 0.1 * Math.tanh(rand()))) / n,
        ).map((x) => [x, truth(x) + s * rand()]);
      }
      const train = data(18, 19),
        valid = data(51, 41),
        test = data(64, 83);
      const coef = fit(
        train.map(([x]) => features(x)),
        train.map((r) => r[1]),
        10 ** log,
        true,
      );
      const pred = (x: number) => dot(features(x), coef),
        loss = (d: number[][]) => round(rms(d.map(([x, y]) => pred(x) - y)));
      const x = series(201, (i) => i / 100 - 1);
      return {
        plots: [
          {
            axis: "Normalized input · output",
            start: -1,
            end: 1,
            names: ["Underlying law", "Fitted model"],
            lines: [x.map(truth), x.map(pred)],
          },
        ],
        metrics: [
          ["Training RMSE", loss(train)],
          ["Validation RMSE", loss(valid)],
          ["Test RMSE", show ? loss(test) : "Held back"],
          ["Coefficient norm", round(norm(coef))],
        ],
      };
    },
  },
  modes: {
    title: "Recover a rotating mode from snapshots",
    task: "Fit a rank-two map from noisy position pairs. Change the interval while keeping the continuous dynamics fixed. Watch the frequency wrap above Nyquist.",
    knobs: [
      ["Interval (s)", 0.02, 0.4, 0.02, 0.1],
      ["Rotation (rad/s)", 2, 20, 0.5, 8],
      ["Sensor σ", 0, 0.12, 0.01, 0.01],
    ],
    run(dt, w, s) {
      const rand = normal(47),
        record = series(101, (i) => i * dt).map((t) => [
          Math.exp(-0.3 * t) * Math.cos(w * t) + s * rand(),
          Math.exp(-0.3 * t) * Math.sin(w * t) + s * rand(),
        ]);
      const X = record.slice(0, -1),
        [[a, b], [c, d]] = [0, 1].map((j) =>
          fit(
            X,
            record.slice(1).map((r) => r[j]),
          ),
        );
      const alpha = (a + d) / 2,
        imag = Math.sqrt(Math.max(0, a * d - b * c - alpha * alpha));
      const radius = Math.hypot(alpha, imag);
      let u = 1,
        v = 0;
      const forecast = series(101, () => {
        const old = u;
        u = a * u + b * v;
        v = c * old + d * v;
        return old;
      });
      return {
        plots: [
          {
            axis: "Time (s) · first coordinate",
            end: 100 * dt,
            names: ["Measurements", "DMD rollout"],
            lines: [record.map((r) => r[0]), forecast],
          },
        ],
        metrics: [
          ["Decay (1/s)", imag ? round(Math.log(radius) / dt) : "Real modes"],
          [
            "|ω| (rad/s)",
            imag ? round(Math.atan2(imag, alpha) / dt) : "Real modes",
          ],
          ["Nyquist (rad/s)", round(Math.PI / dt)],
        ],
        note: "The true generator has eigenvalues −0.3 ± jω. At a half-turn per sample the two-state trajectory may lose rank.",
      };
    },
  },
  realization: {
    title: "One plant, two identification methods",
    task: "Compare ERA from observer Markov parameters with sparse identification of the state increments. Fit each model on the same 400 input transitions. Roll both forward on a separate 120-step experiment.",
    knobs: [
      ["Cubic drag c", 0, 0.3, 0.01, 0.14],
      ["Training sensor σ", 0, 0.08, 0.005, 0.01],
      ["Sparse threshold", 0, 0.2, 0.005, 0.035],
      ["Training amplitude", 0.25, 1.5, 0.05, 1],
    ],
    run(c, s, t, a) {
      const { era, sindy, test, coef, failed, A, B, C } = identifyPlant(
        c,
        s,
        t,
        a,
      );
      const labels = ["x", "u", "x²", "xu", "u²", "x³"];
      return {
        plots: [
          {
            axis: "Test sample · state",
            end: 120,
            names: ["True", "OKID + ERA", "SINDy"],
            lines: [test.truth, era, sindy],
          },
          {
            axis: "Test sample · signed error",
            end: 120,
            names: ["OKID + ERA", "SINDy"],
            lines: [era, sindy].map((v) => v.map((x, i) => x - test.truth[i])),
          },
        ],
        metrics: [
          ["ERA RMSE", round(rmse(era, test.truth), 4)],
          [
            "SINDy RMSE",
            failed < 0 ? round(rmse(sindy, test.truth), 4) : "Diverged",
          ],
          ["ERA pole", round(A)],
          ["ERA C × B", round(C * B)],
        ],
        note:
          "Sparse Δx coefficients: " +
          (coef
            .map((v, i) => (v ? labels[i] + " = " + round(v) : ""))
            .filter(Boolean)
            .join(", ") || "none") +
          ". " +
          (failed < 0
            ? "Both forecasts start at zero and use only the new inputs."
            : "Sparse rollout crossed |x| = 5 at step " +
              failed +
              ". Its trace is frozen at the previous point."),
      };
    },
  },
};
