import {
  type Experiment,
  series,
  round,
  rms,
  normal,
  clip,
} from "./experiments";
export const digital: Record<string, Experiment> = {
  contact: {
    title: "The cost of a tangent approximation",
    task: "Move the bias point toward lift-off. The force law here uses a = 0.1 nN/nm³ᐟ². Compare the minimum and maximum forces over a slow scan.",
    knobs: [
      ["Indentation bias (nm)", 1, 12, 1, 4],
      ["Excursion (nm)", 0, 10, 0.5, 3],
    ],
    run(b, d) {
      const x = series(201, (i) => d * Math.sin((2 * Math.PI * i) / 100));
      const y = x.map((v) => 0.1 * Math.max(b + v, 0) ** 1.5),
        k = 0.15 * Math.sqrt(b),
        tangent = x.map((v) => 0.1 * b ** 1.5 + k * v);
      return {
        plots: [
          {
            axis: "Distance (µm) · contact force (nN)",
            end: 2,
            names: ["Contact law", "Local tangent"],
            lines: [y, tangent],
          },
        ],
        metrics: [
          ["Slope (N/m)", round(k)],
          [
            "Peak error (nN)",
            round(Math.max(...y.map((v, i) => Math.abs(v - tangent[i])))),
          ],
          ["Contact", d >= b ? "Interrupted" : "Maintained"],
        ],
      };
    },
  },
  recurrence: {
    title: "Check an inverse transform",
    task: "Separate the forced response from stored energy. Set the pole to 0.5 and initial output to 3. Verify the first two updates against the equation.",
    knobs: [
      ["Pole", -0.95, 0.95, 0.05, 0.5],
      ["Initial output", -4, 5, 0.25, 3],
      ["Step size", -2, 2, 0.25, 1],
    ],
    run(a, y, u) {
      const free = series(21, (i) => y * a ** i),
        forced = series(21, (i) => 2 * u * (1 - a ** i));
      let state = y;
      const total = series(21, () => {
        const old = state;
        state = a * state + 2 * (1 - a) * u;
        return old;
      });
      return {
        plots: [
          {
            axis: "Sample · output",
            end: 20,
            names: ["Recurrence", "Free", "Forced"],
            lines: [total, free, forced],
          },
        ],
        metrics: [
          ["Sample 1", round(total[1])],
          ["Sample 2", round(total[2])],
          ["Limit", round(2 * u)],
        ],
        note: "The input coefficient is 2(1 − pole), so the DC gain stays at two. Negative poles alternate from sample to sample.",
      };
    },
  },
  alias: {
    title: "Two frequencies, one sequence",
    task: "Set the clock to 100 Hz and the disturbance to 83 Hz. Compare the samples with a 17 Hz cosine. Increase the clock beyond twice the disturbance frequency.",
    knobs: [
      ["Signal (Hz)", 1, 150, 1, 83],
      ["Sample rate (Hz)", 40, 400, 10, 100],
      ["Analog low-pass corner (Hz)", 5, 250, 5, 40],
    ],
    run(f, fs, fc) {
      const alias = Math.abs(f - fs * Math.round(f / fs)),
        cos = (v: number, t: number) => Math.cos(2 * Math.PI * v * t),
        g = 1 / Math.hypot(1, f / fc);
      return {
        plots: [
          {
            axis: "Time (s) · continuous signals",
            end: 0.1,
            names: ["Original", "Baseband equivalent"],
            lines: [f, alias].map((v) => series(401, (i) => cos(v, i / 4000))),
          },
          {
            axis: "Sample · amplitude",
            end: fs / 5,
            names: ["Raw samples", "Filtered before sampling"],
            lines: [
              series(1 + fs / 5, (i) => cos(f, i / fs)),
              series(
                1 + fs / 5,
                (i) =>
                  g * Math.cos((2 * Math.PI * f * i) / fs - Math.atan(f / fc)),
              ),
            ],
          },
        ],
        metrics: [
          ["Apparent tone", round(alias) + " Hz"],
          ["Nyquist", round(fs / 2) + " Hz"],
          ["Filtered gain", round(20 * Math.log10(g), 1) + " dB"],
        ],
      };
    },
  },
  timing: {
    title: "A fixed controller at different clock rates",
    task: "Keep the proportional gain at 4. Sweep from 200 Hz to 20 Hz. Toggle one extra sample of delay. Compare overshoot and phase margin at the same clock.",
    knobs: [
      ["Sample rate (Hz)", 10, 250, 5, 100],
      ["Proportional gain", 1.5, 6, 0.25, 4],
      ["Extra ticks", 0, 1, 1, 1],
    ],
    run(fs, k, delay) {
      const a = Math.exp(-10 / fs),
        b = 1 - a,
        cos = (1 + a * a - (k * b) ** 2) / (2 * a);
      const theta = Math.acos(clip(cos, -1, 1)),
        pm =
          180 -
          ((Math.atan2(Math.sin(theta), Math.cos(theta) - a) + delay * theta) *
            180) /
            Math.PI;
      const p = a - b * k,
        rho = delay
          ? 4 * b * k > a * a
            ? Math.sqrt(b * k)
            : (a + Math.sqrt(a * a - 4 * b * k)) / 2
          : Math.abs(p);
      let y = 0,
        previous = 0;
      const values = series(fs + 1, () => {
        const current = y,
          u = k * (1 - y);
        y = a * y + b * (delay ? previous : u);
        previous = u;
        return current;
      });
      const target = k / (1 + k);
      return {
        plots: [
          {
            axis: "Time (s) · output",
            end: 1,
            names: ["Digital step", "Continuous P loop"],
            lines: [
              values,
              series(
                201,
                (i) => target * (1 - Math.exp((-10 * (1 + k) * i) / 200)),
              ),
            ],
          },
        ],
        metrics: [
          [
            "Crossover",
            cos < -1 ? "None" : round((theta * fs) / (2 * Math.PI), 2) + " Hz",
          ],
          ["Phase margin", cos < -1 ? "Undefined" : round(pm, 1) + "°"],
          ["Pole radius", round(rho)],
          [
            "Overshoot",
            rho >= 1
              ? "Unstable"
              : round(Math.max(0, Math.max(...values) / target - 1) * 100, 1) +
                "%",
          ],
        ],
        note:
          rho >= 1
            ? "The digital loop fails the unit-circle test. The graph stops after one second."
            : "The proportional loop tracks a unit command with steady error 1/(1 + gain).",
      };
    },
  },
  fixed: {
    title: "A two-sample limit cycle",
    task: "Move the negative pole across −0.5. Change the grid and check the last two values. Try low-level random dither.",
    knobs: [
      ["Pole", -0.98, -0.1, 0.01, -0.8],
      ["Step size", 0.05, 1, 0.05, 0.25],
      ["Dither (steps RMS)", 0, 0.5, 0.05, 0],
    ],
    run(a, q, d) {
      const rnd = normal(),
        quant = (v: number) => q * Math.sign(v) * Math.round(Math.abs(v) / q);
      let y = quant(2);
      const vals = series(51, () => {
        const old = y;
        y = quant(a * y + q * d * rnd());
        return old;
      });
      return {
        plots: [
          {
            axis: "Sample · output",
            end: 50,
            names: ["Rounded state", "Exact state"],
            lines: [vals, series(51, (i) => vals[0] * a ** i)],
          },
        ],
        metrics: [
          ["Sample 49", round(vals[49])],
          ["Sample 50", round(vals[50])],
          ["Last 10 RMS", round(rms(vals.slice(-10)))],
        ],
      };
    },
  },
  predict: {
    title: "When does a measurement reach the controller?",
    task: "Compare a control law using today’s correction with one using the prior. The load steps at sample 10 and stays. Explore the noise penalty of a fast observer.",
    knobs: [
      ["Correction gain", 0, 1, 0.05, 0.65],
      ["Sensor σ", 0, 0.5, 0.01, 0.05],
      ["Unknown input", 0, 2, 0.1, 1],
    ],
    run(g, s, d) {
      const rand = normal(),
        noise = series(51, () => s * rand());
      function simulate(current: boolean) {
        let x = 0,
          m = 0;
        const inputs: number[] = [];
        const states = noise.map((v, i) => {
          const y = x,
            post = m + g * (x + v - m),
            u = 1 + 2 * (1 - (current ? post : m));
          inputs.push(u);
          x = 0.8 * x + 0.2 * (u + (i >= 10 ? d : 0));
          m = 0.8 * post + 0.2 * u;
          return y;
        });
        return { states, inputs };
      }
      const a = simulate(true),
        b = simulate(false);
      return {
        plots: [
          {
            axis: "Sample · output",
            end: 50,
            names: ["Current", "Prediction", "Target"],
            lines: [a.states, b.states, series(51, () => 1)],
          },
          {
            axis: "Sample · command",
            end: 50,
            names: ["Current", "Prediction"],
            lines: [a.inputs, b.inputs],
          },
        ],
        metrics: [
          ["Current RMSE", round(rms(a.states.slice(10).map((y) => y - 1)))],
          ["Prior RMSE", round(rms(b.states.slice(10).map((y) => y - 1)))],
          ["Observer pole", round(0.8 * (1 - g))],
        ],
      };
    },
  },
};
