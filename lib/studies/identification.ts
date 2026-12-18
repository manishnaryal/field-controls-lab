import { type Experiment, series, round, rms, normal } from "./experiments";
import { dot, fit, rmse } from "./discovery";

const avg = (x: number[]) => x.reduce((s, v) => s + v, 0) / x.length;
function corr(x: number[], y: number[]) {
  const ax = avg(x),
    ay = avg(y),
    a = x.map((v) => v - ax),
    b = y.map((v) => v - ay);
  return dot(a, b) / Math.sqrt(Math.max(1e-18, dot(a, a) * dot(b, b)));
}
export function prbs(n: number, hold: number, seed = 119) {
  let reg = seed;
  return series(n, (i) => {
    const u = reg & 1 ? 1 : -1;
    if ((i + 1) % hold === 0)
      reg = (reg >> 1) | (((reg ^ (reg >> 1)) & 1) << 6);
    return u;
  });
}
type Model = { a: number; b: number; delay: number };
export function rollout(input: number[], model: Model, x0 = 0) {
  let x = x0;
  return input.map((_, i) => {
    if (i) x = model.a * x + model.b * (input[i - model.delay] ?? 0);
    return x;
  });
}
const plant = { a: 0.82, b: 0.18, delay: 2 };
function record(n: number, seed: number, sd: number, drift = 0, initial = 0) {
  const rand = normal(seed * 13),
    input = prbs(n, seed === 119 ? 3 : 2, seed),
    truth = rollout(input, plant, initial);
  const y = truth.map((x, i) => x + sd * rand() + (drift * i) / (n - 1));
  return { input, truth, y };
}
export function arx(input: number[], y: number[], delay: number) {
  const [a, b] = fit(
    y.slice(delay).map((_, i) => [y[i + delay - 1], input[i]]),
    y.slice(delay),
  );
  return { a, b, delay };
}
export function outputError(input: number[], y: number[], delay: number) {
  function estimate(a: number) {
    const impulse = rollout(input, { a, b: 1, delay });
    const b = dot(impulse, y) / dot(impulse, impulse);
    return { a, b, delay, loss: rms(impulse.map((v, i) => b * v - y[i])) };
  }
  let best = estimate(0);
  for (let i = -49; i <= 49; i++) {
    const trial = estimate(i * 0.02);
    if (trial.loss < best.loss) best = trial;
  }
  let left = Math.max(-0.99, best.a - 0.02),
    right = Math.min(0.99, best.a + 0.02);
  for (let i = 0; i < 24; i++) {
    const u = (right - left) / 3;
    if (estimate(left + u).loss < estimate(right - u).loss) right -= u;
    else left += u;
  }
  return estimate((left + right) / 2);
}
export function fitRecord(sd: number, delay: number) {
  const train = record(380, 119, sd),
    valid = record(180, 75, sd);
  const A = arx(train.input, train.y, delay),
    O = outputError(train.input, train.y, delay);
  const a = rollout(valid.input, A),
    o = rollout(valid.input, O);
  return { A, O, a, o, train, valid };
}
function spectral(x: number[], j: number) {
  let re = 0,
    im = 0;
  x.forEach((v, i) => {
    const t = (2 * Math.PI * j * i) / x.length;
    re += v * Math.cos(t);
    im -= v * Math.sin(t);
  });
  return (re * re + im * im) / (x.length * x.length);
}
export const identification: Record<string, Experiment> = {
  prbs: {
    title: "Where does the experiment put its energy?",
    task: "Hold each binary symbol longer. Inspect the first input samples, the DFT power per bin and the conditioning of a two-lag regression.",
    knobs: [
      ["Samples per bit", 1, 8, 1, 3],
      ["Amplitude", 0.1, 2, 0.1, 1],
    ],
    run(h, a) {
      const u = prbs(127 * h, h).map((v) => v * a),
        lag = [u[u.length - 1], ...u.slice(0, -1)];
      const auto = dot(u, lag) / u.length;
      const axis = Math.floor(u.length / 2),
        spectrum = series(axis + 1, (i) => spectral(u, i));
      return {
        plots: [
          {
            axis: "Sample · input",
            end: 99,
            names: ["PRBS"],
            lines: [u.slice(0, 100)],
          },
          {
            axis: "Cycles per sample · power per DFT bin",
            end: axis / u.length,
            names: ["Input power"],
            lines: [spectrum],
          },
        ],
        metrics: [
          ["Period", String(u.length)],
          ["Mean power", round(dot(u, u) / u.length)],
          ["Small eigenvalue", round(a * a - Math.abs(auto), 4)],
          [
            "Gram condition",
            round((a * a + Math.abs(auto)) / (a * a - Math.abs(auto))),
          ],
        ],
        note: "The two-lag information matrix is normalized by the number of samples and uses circular shifts. This test covers two columns only.",
      };
    },
  },
  arxoe: {
    title: "One-step prediction or free simulation?",
    task: "Start at zero noise and two samples of delay. Increase the output noise. Compare identified poles, training errors and free simulation on the other run.",
    knobs: [
      ["Sensor σ", 0, 0.5, 0.01, 0.15],
      ["Fitted delay", 1, 5, 1, 2],
    ],
    run(sd, d) {
      const { A, O, a, o, valid, train } = fitRecord(sd, d);
      const one = rms(
        train.y
          .slice(d)
          .map((y, i) => y - A.a * train.y[i + d - 1] - A.b * train.input[i]),
      );
      return {
        plots: [
          {
            axis: "Held-out sample · output",
            end: 179,
            names: ["True", "Measured", "ARX", "Output error"],
            lines: [valid.truth, valid.y, a, o],
          },
        ],
        metrics: [
          ["ARX pole", round(A.a)],
          ["OE pole", round(O.a)],
          ["ARX test RMSE", round(rmse(a, valid.truth), 4)],
          ["OE test RMSE", round(rmse(o, valid.truth), 4)],
        ],
        note:
          "True pole 0.82, input gain 0.18, delay 2. ARX b = " +
          round(A.b) +
          ", OE b = " +
          round(O.b) +
          ". Training ARX one-step RMSE " +
          round(one) +
          ", OE simulation RMSE " +
          round(O.loss) +
          ". Test RMSE uses clean simulated output.",
      };
    },
  },
  online: {
    title: "A changing gain under feedback",
    task: "The plant gain changes at sample 120. Compare slow and fast forgetting. Turn external excitation down to zero and check whether the gain is still identifiable.",
    knobs: [
      ["Forgetting factor", 0.9, 1, 0.005, 0.98],
      ["Reference amplitude", 0, 2, 0.1, 1],
      ["Feedback gain", 0.1, 2, 0.1, 0.8],
      ["Sensor σ", 0, 0.3, 0.01, 0.08],
    ],
    run(lambda, amp, k, sd) {
      const rnd = normal(23),
        r = prbs(241, 3).map((v) => v * amp);
      let x = 0,
        lastY = 0,
        lastU = 0,
        p = 100,
        theta = 0;
      const history: number[] = [],
        values: number[] = [],
        inst: number[] = [],
        target: number[] = [],
        inputs: number[] = [];
      for (let i = 0; i < 241; i++) {
        const y = x + sd * rnd(),
          b = i >= 120 ? 0.35 : 0.15;
        if (i > 0) {
          const z = y - 0.65 * lastY,
            g = (p * lastU) / (lambda + p * lastU ** 2);
          theta += g * (z - theta * lastU);
          p = ((1 - g * lastU) * p) / lambda;
          if (i > 120) {
            inst.push(r[i - 1]);
            target.push(z);
            inputs.push(lastU);
          }
        }
        history.push(theta);
        values.push(b);
        lastY = y;
        lastU = k * (r[i] - y);
        x = 0.65 * x + b * lastU;
      }
      const iv = dot(inst, inputs);
      return {
        plots: [
          {
            axis: "Sample · estimated input gain",
            end: 240,
            names: ["Online RLS", "True gain"],
            lines: [history, values],
          },
        ],
        metrics: [
          ["Last RLS", round(theta)],
          [
            "Late IV",
            Math.abs(iv) < 1e-10
              ? "No excitation"
              : round(dot(inst, target) / iv),
          ],
          [
            "Late LS",
            dot(inputs, inputs) < 1e-10
              ? "No input"
              : round(dot(inputs, target) / dot(inputs, inputs)),
          ],
          ["Final P", round(p, 4)],
        ],
        note: "The pole 0.65 is known. Regress y[k+1] − 0.65 y[k] on the applied feedback input. The late IV estimate uses the external command as instrument over the last 120 transitions.",
      };
    },
  },
  validation: {
    title: "Run a residual audit before retuning",
    task: "Fit a model with an assumed delay. Challenge it on a new input record with optional sensor drift and a nonzero starting state. Inspect where the error retains information.",
    knobs: [
      ["Fitted delay", 1, 5, 1, 2],
      ["Test drift over record", 0, 1, 0.05, 0],
      ["Test initial state", -2, 2, 0.1, 0],
      ["Candidate P gain", 0.5, 7, 0.25, 3],
    ],
    run(d, drift, x0, k) {
      const train = record(380, 119, 0.06),
        validation = record(240, 61, 0.06, drift, x0);
      const m = outputError(train.input, train.y, d),
        pred = rollout(validation.input, m);
      const e = validation.y.map((v, i) => v - pred[i]),
        lags = series(20, (i) => i + 1);
      const ac = lags.map((j) => corr(e.slice(j), e.slice(0, -j))),
        cc = lags.map((j) => corr(e.slice(j), validation.input.slice(0, -j)));
      const band = 1.96 / Math.sqrt(e.length);
      function loop(model: Model) {
        const u: number[] = [];
        let y = 0;
        return series(50, (i) => {
          const prev = y;
          u.push(k * (1 - y));
          y = model.a * y + model.b * (u[i + 1 - model.delay] ?? 0);
          return prev;
        });
      }
      const actual = loop(plant),
        model = loop(m);
      return {
        plots: [
          {
            axis: "Validation sample · simulation residual",
            end: 239,
            names: ["Measured − simulated"],
            lines: [e],
          },
          {
            axis: "Positive lag · correlation",
            start: 1,
            end: 20,
            names: [
              "Residual / residual",
              "Residual / past input",
              "+95% guide",
              "−95% guide",
            ],
            lines: [ac, cc, [band, band], [-band, -band]],
          },
          {
            axis: "Sample · simulated P-loop step",
            end: 49,
            names: ["True plant", "Fitted model"],
            lines: [actual, model],
          },
        ],
        metrics: [
          ["Residual mean", round(avg(e))],
          ["Validation RMS", round(rms(e))],
          ["Largest |cross|", round(Math.max(...cc.map(Math.abs)))],
          [
            "True pole radius",
            round(
              k * plant.b > plant.a ** 2 / 4
                ? Math.sqrt(k * plant.b)
                : (plant.a + Math.sqrt(plant.a ** 2 - 4 * k * plant.b)) / 2,
            ),
          ],
        ],
        note: "Correlations exclude lag zero. The limits are pointwise approximations for white noise. The last plot is a separate noise-free simulation, with no measured-data feedback into prediction.",
      };
    },
  },
};
