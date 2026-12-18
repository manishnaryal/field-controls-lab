import { type Experiment, round, rms, normal, clip } from "./experiments";

export function motorGain(a: number, b: number, q: number, r: number) {
  let p = q;
  for (let i = 0; i < 500; i++) {
    const next = q + (a * a * p * r) / (r + b * b * p);
    if (Math.abs(p - next) < 1e-12) {
      p = next;
      break;
    }
    p = next;
  }
  return (a * b * p) / (r + b * b * p);
}
export const motor: Record<string, Experiment> = {
  flywheel: {
    title: "Port a speed controller to a clock",
    task: "Increase the interval and compare the continuous pole with two digital implementations. Change the voltage ceiling to expose a reference the drive cannot sustain.",
    knobs: [
      ["Period (ms)", 5, 100, 5, 20],
      ["Decay rate (1/s)", 6, 24, 1, 20],
      ["Voltage ceiling (V)", 4, 12, 0.5, 12],
    ],
    run(ms, l, limit) {
      const t = ms / 1000,
        a = Math.exp(-5 * t),
        b = 4 * (1 - a),
        k = (l - 5) / 20,
        kd = (a - Math.exp(-l * t)) / b;
      const ref = (time: number) => Math.min(24, 40 * time);
      // Continuous feedback integrates each piece with a 0.25 ms RK4 substep.
      let c = -4,
        x = -4,
        y = -4;
      const continuous: number[] = [],
        reuse: number[] = [],
        placed: number[] = [],
        r: number[] = [];
      const n = Math.ceil(1.5 / t);
      for (let i = 0; i <= n; i++) {
        const time = i * t,
          now = ref(time),
          ff = (ref(time + t) - a * now) / b;
        continuous.push(c);
        reuse.push(x);
        placed.push(y);
        r.push(now);
        x = a * x + b * clip(ff + k * (now - x), -limit, limit);
        y = a * y + b * clip(ff + kd * (now - y), -limit, limit);
        const h = 0.00025;
        for (let j = 0; j < ms * 4; j++) {
          const s = time + j * h;
          const accel = s < 0.6 - 1e-9 ? 40 : 0;
          const f = (w: number, at: number) =>
            -5 * w +
            20 *
              clip(
                (accel + 5 * ref(at)) / 20 + k * (ref(at) - w),
                -limit,
                limit,
              );
          const p = f(c, s),
            q = f(c + (h * p) / 2, s + h / 2),
            d = f(c + (h * q) / 2, s + h / 2);
          c += (h * (p + 2 * q + 2 * d + f(c + h * d, s + h))) / 6;
        }
      }
      return {
        plots: [
          {
            axis: "Time (s) · speed (rad/s)",
            end: n * t,
            names: ["Continuous", "Reuse K", "Remap K", "Reference"],
            lines: [continuous, reuse, placed, r],
          },
        ],
        metrics: [
          ["Continuous K", round(k)],
          ["Sampled K", round(kd)],
          ["Reused pole", round(a - b * k)],
          ["Target pole", round(a - b * kd)],
        ],
        note: "Initial speed is −4 rad/s. Without initial error or clipping the exact feedforward alone would hit each sample.",
      };
    },
  },
  regulator: {
    title: "LQR, a noisy tachometer and a voltage limit",
    task: "Raise the assumed process noise while replaying exactly the same measurements of noise and load. Watch the voltage trace. Then change the input penalty.",
    knobs: [
      ["LQR input penalty", 0.1, 8, 0.1, 1],
      ["Assumed process σ", 0.01, 2, 0.01, 0.3],
      ["Sensor σ", 0.1, 4, 0.1, 1],
      ["Load equivalent (V)", 0, 3, 0.25, 1],
    ],
    run(r, sw, sv, load) {
      const a = Math.exp(-0.1),
        b = 4 * (1 - a),
        k = motorGain(a, b, 1, r),
        rand = normal();
      let x = 0,
        m = 0,
        p = 9,
        l = 0;
      const truth: number[] = [],
        estimate: number[] = [],
        measured: number[] = [],
        target: number[] = [],
        u: number[] = [];
      for (let i = 0; i <= 125; i++) {
        const y = x + sv * rand(),
          ref = Math.min(24, 0.8 * i);
        l = p / (p + sv * sv);
        m += l * (y - m);
        p = (1 - l) * p;
        const ff = (Math.min(24, 0.8 * (i + 1)) - a * ref) / b,
          command = clip(ff + k * (ref - m), -12, 12);
        truth.push(x);
        estimate.push(m);
        measured.push(y);
        target.push(ref);
        u.push(command);
        x = a * x + b * (command - (i >= 60 ? load : 0)) + 0.12 * rand();
        m = a * m + b * command;
        p = a * a * p + sw * sw;
      }
      return {
        plots: [
          {
            axis: "Time (s) · speed (rad/s)",
            end: 2.5,
            names: ["Actual", "Estimate", "Sensor", "Target"],
            lines: [truth, estimate, measured, target],
          },
          {
            axis: "Time (s) · voltage (V)",
            end: 2.5,
            names: ["Applied"],
            lines: [u],
          },
        ],
        metrics: [
          ["LQR K", round(k)],
          ["Last filter gain", round(l)],
          ["Estimate RMSE", round(rms(estimate.map((v, i) => v - truth[i])))],
          ["Tracking RMSE", round(rms(truth.map((v, i) => v - target[i])))],
        ],
        note: "At 1.2 s a resisting load enters. True per-step process σ = 0.12 rad/s. The observer sees the applied voltage and has no load state.",
      };
    },
  },
};
