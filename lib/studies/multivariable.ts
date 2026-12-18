import { type Experiment, series, round } from "./experiments";
export function singular(a: number, b: number, c: number, d: number) {
  const trace = a * a + b * b + c * c + d * d,
    det = a * d - b * c;
  const high = Math.sqrt(
    0.5 * (trace + Math.sqrt(Math.max(0, trace * trace - 4 * det * det))),
  );
  return [high, high === 0 ? 0 : Math.abs(det) / high];
}
export const multivariable: Record<string, Experiment> = {
  directions: {
    title: "The weak direction of a two-input plant",
    task: "Rotate a unit input and find the smallest output. Increase coupling toward one. Then change the available range of actuator two and compare the RGA.",
    knobs: [
      ["Coupling c", 0, 1.5, 0.05, 0.8],
      ["Actuator 2 scale d", 0.25, 3, 0.25, 1],
      ["Input angle (deg)", 0, 180, 1, 135],
    ],
    run(c, d, angle) {
      const response = (i: number) => {
        const u = Math.cos((i * Math.PI) / 180),
          v = d * Math.sin((i * Math.PI) / 180);
        return Math.hypot(u + c * v, c * u + v);
      };
      const [max, min] = singular(1, c, c * d, d);
      return {
        plots: [
          {
            axis: "Direction (degrees) · output norm",
            end: 180,
            names: ["Gain", "Maximum", "Minimum"],
            lines: [series(181, response), [max, max], [min, min]],
          },
        ],
        metrics: [
          ["Selected gain", round(response(angle))],
          ["Largest σ", round(max)],
          ["Smallest σ", round(min)],
          ["RGA (1,1)", c === 1 ? "Singular" : round(1 / (1 - c * c))],
        ],
        note: "The model is [1, c d] in the first row and [c, d] in the second. An input at 135° commands the two normalized actuators in opposite directions.",
      };
    },
  },
  delay: {
    title: "Spend a phase budget",
    task: "A nominal crossover has 90° phase margin before delay and a right-half-plane zero factor. See which frequency exhausts a 45° allowance.",
    knobs: [
      ["Delay (ms)", 0, 400, 10, 80],
      ["RHP zero (rad/s)", 3, 60, 1, 20],
      ["Crossover (rad/s)", 0.5, 20, 0.5, 5],
    ],
    run(ms, z, w) {
      const loss = (v: number) =>
        (((v * ms) / 1000 + 2 * Math.atan(v / z)) * 180) / Math.PI;
      let lo = 0,
        hi = 100;
      for (let i = 0; i < 50; i++) {
        const v = (lo + hi) / 2;
        if (loss(v) < 45) lo = v;
        else hi = v;
      }
      return {
        plots: [
          {
            axis: "Frequency (rad/s) · lag (degrees)",
            end: 20,
            names: ["Total lag", "Delay", "45° budget"],
            lines: [
              series(201, (i) => loss(i / 10)),
              series(201, (i) => ((((i / 10) * ms) / 1000) * 180) / Math.PI),
              [45, 45],
            ],
          },
        ],
        metrics: [
          ["Delay loss", round((((w * ms) / 1000) * 180) / Math.PI, 1) + "°"],
          ["Zero loss", round((2 * Math.atan(w / z) * 180) / Math.PI, 1) + "°"],
          ["Margin at ωc", round(90 - loss(w), 1) + "°"],
          ["45° threshold", round(hi, 2) + " rad/s"],
        ],
        note: "This example uses an all-pass zero factor and pure delay on a nominal integrator. Both preserve its gain crossover. The threshold depends on this particular loop shape.",
      };
    },
  },
  structure: {
    title: "How the uncertainty pattern changes a bound",
    task: "Use the same off-diagonal return matrix with a full complex block and with two independent scalar blocks. Increase the allowed perturbation radius until each test reaches one.",
    knobs: [
      ["Upper coupling a", 0.1, 4, 0.1, 2],
      ["Lower coupling b", 0.05, 1.5, 0.05, 0.2],
      ["Radius", 0.1, 2, 0.1, 1],
    ],
    run(a, b, r) {
      const full = Math.max(a, b),
        mu = Math.sqrt(a * b);
      return {
        plots: [
          {
            axis: "Uncertainty radius · scaled return gain",
            end: 2,
            names: ["Full block", "Diagonal blocks", "Critical level"],
            lines: [
              [0, 2 * full],
              [0, 2 * mu],
              [1, 1],
            ],
          },
        ],
        metrics: [
          ["Radius × σmax", round(r * full)],
          ["Radius × μ", round(r * mu)],
          ["Full limit", round(1 / full)],
          ["Diagonal limit", round(1 / mu)],
        ],
        note:
          "Exact values for the constant 2 × 2 off-diagonal matrix only. The selected radius " +
          round(r) +
          " " +
          (r * mu < 1 ? "passes" : "fails") +
          " the strict diagonal test.",
      };
    },
  },
  weighted: {
    title: "A mixed-sensitivity design in modal coordinates",
    task: "Vary the common and differential crossover gains. See how a weak differential actuator raises the cost of a fast response.",
    knobs: [
      ["Common crossover", 0.2, 5, 0.1, 2],
      ["Differential crossover", 0.2, 5, 0.1, 1],
      ["Coupling c", 0, 0.95, 0.05, 0.6],
      ["Input weight", 0.02, 0.3, 0.02, 0.1],
    ],
    run(k1, k2, c, wu) {
      const frequencies = series(301, (i) => 10 ** (-3 + i / 50));
      function stack(k: number, g: number) {
        return frequencies.map((w) => {
          const den = Math.hypot(k, w),
            wp = Math.hypot(0.5 * w, 1) / Math.hypot(w, 0.02);
          return Math.hypot(
            (wp * w) / den,
            (wu * k * Math.hypot(1, w)) / (g * den),
            (0.2 * k) / den,
          );
        });
      }
      const common = stack(k1, 1 + c),
        diff = stack(k2, 1 - c),
        m1 = Math.max(...common),
        m2 = Math.max(...diff);
      return {
        plots: [
          {
            axis: "log₁₀ frequency (rad/s) · weighted gain",
            start: -3,
            end: 3,
            names: ["Common mode", "Differential", "Target"],
            lines: [common, diff, [1, 1]],
          },
        ],
        metrics: [
          ["Common peak", round(m1)],
          ["Differential peak", round(m2)],
          ["Sampled norm", round(Math.max(m1, m2))],
          ["Fast input gain", round(k2 / (1 - c))],
        ],
        note: "The plot samples 0.001 to 1000 rad/s. A finite frequency grid provides a lower estimate of the continuous supremum. It cannot certify a bound between grid points.",
      };
    },
  },
};
