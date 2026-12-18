import { series, type Experiment, normal, rms, round } from "./experiments";

const error = (est: number[], truth: number[]) =>
  rms(est.map((v, i) => v - truth[i]));
const mean = (values: number[]) =>
  values.reduce((a, b) => a + b, 0) / values.length;
export function compareFilters(
  c: number,
  sd: number,
  seed: number,
  count: number,
) {
  const noise = normal(seed),
    sample = normal(700 + seed);
  const h = (x: number) => x + c * x ** 3,
    q = 0.18 ** 2,
    r = sd ** 2;
  let x = 0,
    em = 0,
    ep = 0.36,
    um = 0,
    up = 0.36;
  const truth: number[] = [],
    ekf: number[] = [],
    ukf: number[] = [],
    pf: number[] = [],
    observations: number[] = [],
    effective: number[] = [];
  let particles = series(count, () => 0.6 * sample()),
    weights = particles.map(() => 1 / count),
    resamples = 0;
  for (let i = 0; i < 100; i++) {
    const drive = 0.13 * Math.cos(i * 0.11);
    x = 0.95 * x + drive + 0.18 * noise();
    const y = h(x) + sd * noise();
    truth.push(x);
    observations.push(y);
    em = 0.95 * em + drive;
    ep = 0.95 ** 2 * ep + q;
    const slope = 1 + 3 * c * em * em,
      kg = (ep * slope) / (slope * slope * ep + r);
    em += kg * (y - h(em));
    ep *= 1 - kg * slope;
    ekf.push(em);
    // Symmetric three-point Gaussian quadrature, with covariance weights equal to mean weights.
    um = 0.95 * um + drive;
    up = 0.95 ** 2 * up + q;
    const delta = Math.sqrt(3 * up),
      h0 = h(um),
      hi = h(um + delta),
      lo = h(um - delta);
    const ym = (4 * h0 + hi + lo) / 6,
      variance = (4 * (h0 - ym) ** 2 + (hi - ym) ** 2 + (lo - ym) ** 2) / 6 + r;
    const cross = (delta * (hi - lo)) / 6;
    um += (cross / variance) * (y - ym);
    up = Math.max(0, up - (cross * cross) / variance);
    ukf.push(um);
    particles = particles.map((v) => 0.95 * v + drive + 0.18 * sample());
    const logs = particles.map(
      (v, j) => Math.log(weights[j]) - 0.5 * ((y - h(v)) / sd) ** 2,
    );
    const max = Math.max(...logs),
      scaled = logs.map((v) => Math.exp(v - max)),
      sum = scaled.reduce((a, b) => a + b, 0);
    weights = scaled.map((v) => v / sum);
    pf.push(particles.reduce((s, v, j) => s + weights[j] * v, 0));
    const nEff = 1 / weights.reduce((s, v) => s + v * v, 0);
    effective.push(nEff);
    if (nEff < count / 2) {
      resamples++;
      const offset = (Math.atan2(sample(), sample()) / Math.PI + 1) / 2;
      let j = 0,
        acc = weights[0];
      particles = series(count, (k) => {
        while (j < count - 1 && acc < (offset + k) / count) {
          j++;
          acc += weights[j];
        }
        return particles[j];
      });
      weights = particles.map(() => 1 / count);
    }
  }
  return { truth, observations, ekf, ukf, pf, effective, resamples };
}

export function track(
  qStd: number,
  rStd: number,
  maneuver: number,
  seed: number,
) {
  const rand = normal(seed),
    t = 0.2;
  let x = 0,
    v = 1,
    m = 0,
    u = 0,
    p = 4,
    s = 0,
    d = 4;
  const pos: number[] = [],
    vel: number[] = [],
    data: number[] = [],
    truth: number[] = [],
    nu: number[] = [],
    sigma: number[] = [],
    actualV: number[] = [];
  for (let i = 0; i <= 100; i++) {
    const acc = (i >= 35 && i < 48 ? maneuver : 0) + 0.35 * rand();
    x += t * v + 0.5 * t * t * acc;
    v += t * acc;
    const y = x + 0.6 * rand();
    m += t * u;
    p += 2 * t * s + t * t * d + (qStd ** 2 * t ** 4) / 4;
    s += t * d + (qStd ** 2 * t ** 3) / 2;
    d += qStd ** 2 * t * t;
    const innovation = y - m,
      S = p + rStd * rStd,
      k1 = p / S,
      k2 = s / S;
    m += k1 * innovation;
    u += k2 * innovation;
    d -= k2 * s;
    s *= 1 - k1;
    p *= 1 - k1;
    nu.push(innovation / Math.sqrt(S));
    sigma.push(Math.sqrt(p));
    pos.push(m);
    vel.push(u);
    data.push(y);
    truth.push(x);
    actualV.push(v);
  }
  return { pos, vel, data, truth, nu, sigma, actualV };
}
export function smooth(sd: number, process: number, seed: number) {
  const noise = normal(seed),
    rand = normal(seed + 567),
    a = 0.96;
  let m = 0,
    p = 1,
    x = rand();
  const truth: number[] = [],
    data: number[] = [],
    prior: number[] = [],
    pf: number[] = [],
    mf: number[] = [],
    pp: number[] = [];
  for (let i = 0; i < 81; i++) {
    x = a * x + 0.3 * rand();
    const y = x + sd * noise();
    m *= a;
    p = a * a * p + process ** 2;
    prior.push(m);
    pp.push(p);
    const k = p / (p + sd * sd);
    m += k * (y - m);
    p *= 1 - k;
    truth.push(x);
    data.push(y);
    mf.push(m);
    pf.push(p);
  }
  const ms = mf.slice(),
    ps = pf.slice();
  for (let i = ms.length - 2; i >= 0; i--) {
    const g = (pf[i] * a) / pp[i + 1];
    ms[i] += g * (ms[i + 1] - prior[i + 1]);
    ps[i] += g * g * (ps[i + 1] - pp[i + 1]);
  }
  return { truth, data, mf, ms, pf, ps, prior, pp };
}
export const filtering: Record<string, Experiment> = {
  inference: {
    title: "When does recursion equal a batch fit?",
    task: "At zero process noise, compare the last recursive estimate with the static batch solution. Introduce drift, then try process noise to follow the change.",
    knobs: [
      ["True drift per step", 0, 0.2, 0.01, 0],
      ["Process σ", 0, 1, 0.05, 0],
      ["Sensor σ", 0.1, 3, 0.1, 1],
    ],
    run(d, q, r) {
      const rand = normal(17),
        truth = series(51, (i) => 2 + i * d),
        data = truth.map((x) => x + r * rand()),
        batch =
          data.reduce((s, y) => s + y / (r * r), 0) /
          (0.25 + data.length / (r * r));
      let p = 4,
        m = 0;
      const recursive = data.map((z) => {
        p += q * q;
        const k = p / (p + r * r);
        m += k * (z - m);
        p *= 1 - k;
        return m;
      });
      return {
        plots: [
          {
            axis: "Sample · parameter",
            end: 50,
            names: [
              "Truth",
              "Measurements",
              "Recursive",
              "Full batch constant",
            ],
            lines: [truth, data, recursive, data.map(() => batch)],
          },
        ],
        metrics: [
          ["Batch", round(batch)],
          ["Last update", round(m)],
          ["Last σ", round(Math.sqrt(p))],
          ["Final gap", round(Math.abs(batch - m))],
        ],
        note: "The batch model fits one constant using all samples. The recursive model starts with mean 0 and variance 4. Its process variance permits the parameter to drift.",
      };
    },
  },
  moments: {
    title: "What does a tangent miss?",
    task: "Move a Gaussian through the square-law sensor. Compare the expected reading and predicted variance from the derivative and the three-point rule.",
    knobs: [
      ["Prior mean", -3, 3, 0.1, 1],
      ["Prior σ", 0.1, 2, 0.1, 1],
    ],
    run(m, s) {
      const points = series(121, (i) => m + ((i - 60) * s) / 20),
        x = points.map((v) => v * v),
        tangent = points.map((v) => 2 * m * v - m * m);
      const d = Math.sqrt(3) * s,
        values = [m * m, (m + d) ** 2, (m - d) ** 2],
        ut = (4 * values[0] + values[1] + values[2]) / 6;
      const variance =
        (4 * (values[0] - ut) ** 2 +
          (values[1] - ut) ** 2 +
          (values[2] - ut) ** 2) /
        6;
      return {
        plots: [
          {
            axis: "State · predicted reading",
            start: points[0],
            end: points[120],
            names: ["Sensor", "Tangent", "Mean reading"],
            lines: [x, tangent, x.map(() => ut)],
          },
        ],
        metrics: [
          ["Tangent mean", round(m * m)],
          ["Sigma mean", round(ut)],
          ["Tangent variance", round(4 * m * m * s * s)],
          ["Sigma variance", round(variance)],
        ],
        note: "The horizontal range covers three standard deviations on each side. The three-point rule is exact for these two moments of a Gaussian under squaring.",
      };
    },
  },

  gh: {
    title: "Position corrections and velocity memory",
    task: "Set h to zero and see how the position estimate lags. Then increase h and watch how sensor error enters the velocity.",
    knobs: [
      ["g", 0.05, 1, 0.05, 0.4],
      ["h", 0, 1, 0.05, 0.1],
      ["Noise σ (m)", 0, 3, 0.1, 1],
    ],
    run(g, h, s) {
      const rand = normal(11);
      let m = 0,
        v = 0;
      const pos: number[] = [],
        speed: number[] = [],
        truth = series(51, (i) => 0.5 * i + 0.5 * Math.max(0, i - 20)),
        y = truth.map((x) => x + s * rand());
      for (const z of y) {
        m += v;
        const e = z - m;
        m += g * e;
        v += h * e;
        pos.push(m);
        speed.push(v);
      }
      return {
        plots: [
          {
            axis: "Time (s) · position (m)",
            end: 50,
            names: ["Measurement", "Truth", "g–h"],
            lines: [y, truth, pos],
          },
          {
            axis: "Time (s) · speed (m/s)",
            end: 50,
            names: ["Estimate", "Truth"],
            lines: [speed, series(51, (i) => (i < 20 ? 0.5 : 1))],
          },
        ],
        metrics: [
          ["Position RMSE", round(error(pos, truth))],
          ["Final speed", round(v)],
        ],
      };
    },
  },
  innovations: {
    title: "Tune a two-state position tracker",
    task: "Start with no maneuver. Compare small and large assumed sensor noise. Then add an acceleration lasting 13 samples and inspect the residuals.",
    knobs: [
      ["Assumed acceleration σ", 0.05, 3, 0.05, 0.35],
      ["Assumed sensor σ", 0.1, 2, 0.05, 0.6],
      ["Maneuver (m/s²)", 0, 2, 0.1, 1],
      ["Record", 1, 20, 1, 7],
    ],
    run(q, r, acc, seed) {
      const { vel, actualV, nu, pos, truth } = track(q, r, acc, seed);
      const avg = mean(nu),
        z = nu.map((v) => v - avg),
        lag =
          z.slice(1).reduce((s, v, i) => s + v * z[i], 0) /
          z.reduce((s, v) => s + v * v, 0);
      return {
        plots: [
          {
            axis: "Time from first reading (s) · speed (m/s)",
            end: 20,
            names: ["Estimate", "Truth"],
            lines: [vel, actualV],
          },
          {
            axis: "Time from first reading (s) · normalized innovation",
            end: 20,
            names: ["Innovation / √S", "+2", "−2"],
            lines: [nu, nu.map(() => 2), nu.map(() => -2)],
          },
        ],
        metrics: [
          ["Mean NIS", round(rms(nu) ** 2)],
          ["Lag 1", round(lag)],
          ["Speed RMSE", round(error(vel, actualV))],
          ["Position RMSE", round(error(pos, truth))],
        ],
        note: "Sampling every 0.2 s. True process and sensor deviations are 0.35 m/s² and 0.6 m. The filter has no maneuver input.",
      };
    },
  },
  comparison: {
    title: "Three filters on one sensor record",
    task: "Set curvature to zero first. Then compare the EKF tangent, UKF sigma points and bootstrap particles on the same nonlinear measurements. Change records before drawing a conclusion.",
    knobs: [
      ["Cubic coefficient", 0, 2, 0.05, 0.75],
      ["Measurement σ", 0.1, 1.5, 0.1, 0.6],
      ["Record", 1, 50, 1, 8],
      ["Particle count", 20, 500, 20, 160],
    ],
    run(c, s, seed, n) {
      const { truth, ekf, ukf, pf, effective, resamples } = compareFilters(
        c,
        s,
        seed,
        n,
      );
      return {
        plots: [
          {
            axis: "Sample · state",
            end: 99,
            names: ["Truth", "EKF", "UKF", "Particles"],
            lines: [truth, ekf, ukf, pf],
          },
          {
            axis: "Sample · signed estimation error",
            end: 99,
            names: ["EKF", "UKF", "Particles"],
            lines: [ekf, ukf, pf].map((v) => v.map((m, i) => m - truth[i])),
          },
          {
            axis: "Sample · effective particles before resampling",
            end: 99,
            names: ["Effective count", "Threshold"],
            lines: [effective, effective.map(() => n / 2)],
          },
        ],
        metrics: [
          ["EKF RMSE", round(error(ekf, truth), 4)],
          ["UKF RMSE", round(error(ukf, truth), 4)],
          ["Particle RMSE", round(error(pf, truth), 4)],
          ["Resampling steps", String(resamples)],
        ],
        note: "The truth and sensor use a separate random stream from the particles. All methods use the same process model, sensor law, variances and observations.",
      };
    },
  },
  rts: {
    title: "Replay a record backwards",
    task: "Compare filtered and smoothed uncertainty at the beginning and end. Change the record and determine whether a lower covariance always means lower realized error.",
    knobs: [
      ["Measurement σ", 0.1, 2, 0.1, 0.8],
      ["Assumed process σ", 0.05, 1, 0.05, 0.3],
      ["Record", 1, 30, 1, 6],
    ],
    run(r, q, seed) {
      const { data, mf, ms, pf, ps, truth } = smooth(r, q, seed);
      return {
        plots: [
          {
            axis: "Sample · state",
            end: 80,
            names: ["Measurement", "Truth", "Filter", "RTS"],
            lines: [data, truth, mf, ms],
          },
          {
            axis: "Sample · posterior standard deviation",
            end: 80,
            names: ["Filter", "RTS"],
            lines: [pf.map(Math.sqrt), ps.map(Math.sqrt)],
          },
        ],
        metrics: [
          ["Raw RMSE", round(error(data, truth))],
          ["Filtered RMSE", round(error(mf, truth))],
          ["RTS RMSE", round(error(ms, truth))],
          ["Last difference", round(ms[80] - mf[80])],
        ],
        note: "The recorded process has pole 0.96 and white driving noise with standard deviation 0.3. Only the smoother sees future observations.",
      };
    },
  },
};
