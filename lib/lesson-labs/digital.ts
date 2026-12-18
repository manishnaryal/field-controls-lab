import {
  lab,
  trial,
  curve,
  time,
  level,
  plot,
  turn,
  series,
  round,
  normal,
  type Experiment,
} from "./graph";

export const digitalLessons: Record<string, Experiment> = {
  "f-c-2": lab(
    "Freeze the command between ticks",
    "Compare the steps with the continuous input. The third line shows only the half-tick timing shift, without amplitude loss.",
    [
      ["Frequency (Hz)", 1, 10, 0.5, 5],
      ["Hold (ms)", 5, 40, 1, 10],
    ],
    (f, ms) => {
      const dt = ms / 1000,
        w = turn * f,
        wave = (t: number) => Math.sin(t * w);
      return trial(
        time(0.6, {
          "Smooth input": curve(0.6, wave, 0, 1200),
          "Held command": curve(
            0.6,
            (t) => wave(dt * Math.floor(t / dt + 1e-8)),
            0,
            1200,
          ),
          "Half-tick shift": curve(0.6, (t) => wave(t - dt / 2)),
        }),
        {
          "Average age (ms)": ms / 2,
          "Lag (degrees)": 180 * f * dt,
          "Updates per cycle": 1 / (f * dt),
        },
      );
    },
  ),
  "f-c-3": lab(
    "Change the distance between pictures",
    "Follow a temperature gap from 16. Compare the continuous cooling with the value remembered at the latest sample.",
    [
      ["Decay rate", 0.5, 10, 0.5, 5],
      ["Tick length (ms)", 10, 200, 10, 20],
    ],
    (a, ms) => {
      const p = Math.exp((-a * ms) / 1000);
      return trial(
        time(1, {
          "Temperature gap": curve(1, (t) => 16 * Math.exp(-a * t)),
          "Latest sample": curve(
            1,
            (t) => 16 * p ** Math.floor((1000 * t) / ms + 1e-8),
            0,
            1000,
          ),
        }),
        { "Pole radius": p, "After one tick": 16 * p, "After two": 16 * p * p },
      );
    },
  ),
  "f-c-4": lab(
    "When does a lag start to bounce?",
    "Set the period to 150 ms with a rate of 20. Follow the first three updates. Then shrink the period to 20 ms.",
    [
      ["Pole rate (1/s)", 1, 30, 1, 20],
      ["Period (ms)", 5, 250, 5, 50],
    ],
    (a, t) => {
      const v = (a * t) / 1000,
        z = Math.exp(-v),
        b = (1 - v / 2) / (1 + v / 2);
      return trial(
        plot("Tick", 12, {
          "Exact hold": series(13, (i) => z ** i),
          Tustin: series(13, (i) => b ** i),
          "Zero line": level(0),
        }),
        { "Rate × period": v, "Exact pole": z, "Tustin pole": b },
        b < 0
          ? "The orange trace changes sign each tick. The physical decay stays positive."
          : "Both multipliers are nonnegative. The closer they are, the better these traces agree.",
      );
    },
  ),
  "f-c-5": lab(
    "Keep the same integral per second",
    "The orange code always adds a 20 ms increment. Change the clock to 10 ms. Compare both totals after one second.",
    [
      ["Integral rate", 1, 8, 0.2, 4],
      ["Time per tick (ms)", 5, 50, 5, 20],
    ],
    (r, dt) => {
      const n = curve(1, (t) => Math.floor((1000 * t) / dt + 1e-7), 0, 1000);
      return trial(
        time(1, {
          "Timed integral": n.map((i) => (i * r * dt) / 1000),
          "Fixed increment": n.map((i) => i * r * 0.02),
          "Ideal ramp": curve(1, (t) => t * r),
        }),
        {
          Increment: (r * dt) / 1000,
          "Completed ticks": n.at(-1)!,
          "Fixed result": n.at(-1)! * r * 0.02,
        },
      );
    },
  ),
  "f-c-6": lab(
    "Compare three clocks on the same motor",
    "Start at gain 1. Look for growing swings as you approach 2.2. Hide the 10 Hz trace to compare the two faster runs.",
    [["Feedback gain", 0.5, 4, 0.1, 1]],
    (k) => {
      const rates = [10, 100, 1000];
      const runs = rates.map((hz) => {
        const a = Math.exp(-10 / hz);
        const multiplier = a - (1 - a) * k;
        let x = 0;
        const y = series(1001, (i) => {
          if (i > 0 && i % (1000 / hz) === 0) x = a * x + (1 - a) * k * (1 - x);
          return x;
        });
        return { multiplier, y };
      });
      return trial(
        time(1, {
          "10 Hz": runs[0].y,
          "100 Hz": runs[1].y,
          "1000 Hz": runs[2].y,
          Target: level(1),
        }),
        Object.fromEntries(
          runs.map((r, i) => [rates[i] + " Hz multiplier", r.multiplier]),
        ),
        "The stairs show the latest sampled output of a 0.1 s lag. The size of the error multiplier must stay below one for errors to fade.",
      );
    },
  ),
  "f-c-7": lab(
    "Compare steady delay and jitter",
    "At each 5 ms update the input reading has an age that varies around the base delay. Compare against a fixed delay of the same average age.",
    [
      ["Wave (Hz)", 1, 10, 1, 5],
      ["Base delay (ms)", 5, 40, 1, 15],
      ["Age variation (%)", 0, 100, 5, 60],
    ],
    (f, d, j) => {
      const w = turn * f,
        age = series(
          121,
          (i) => d * (1 + j * 0.01 * Math.sin((i * turn) / 20)),
        );
      return trial(
        [
          time(0.6, {
            "Current wave": curve(0.6, (t) => Math.sin(w * t)),
            "Fixed delay": curve(0.6, (t) => Math.sin(w * (t - d / 1000))),
            "Varying age": age.map((a, i) =>
              Math.sin(w * (i * 0.005 - a * 0.001)),
            ),
          }),
          time(0.6, { "Reading age (ms)": age, Mean: level(d) }),
        ],
        {
          "Mean phase cost (°)": 0.36 * f * d,
          "Worst age (ms)": Math.max(...age),
          "Worst cost (°)": 0.36 * f * Math.max(...age),
        },
      );
    },
  ),
  "f-d-1": lab(
    "Same position, opposite velocities",
    "Keep the two carts at the same starting mark. Adjust speed and choose when to take the second picture.",
    [
      ["Start (m)", 0, 6, 0.5, 2],
      ["Speed (m/s)", 0, 8, 0.5, 3],
      ["Second picture (s)", 0.1, 3, 0.1, 0.5],
    ],
    (x, v, t) =>
      trial(
        time(t, {
          "Moving right (m)": [x, x + t * v],
          "Moving left (m)": [x, x - t * v],
        }),
        {
          "Change to right": t * v,
          "Right cart": x + t * v,
          "Left cart": x - t * v,
        },
      ),
  ),
  "f-d-2": lab(
    "Can two pictures reveal speed?",
    "A cart begins at 3 m and rolls at 5 m/s. Add a small reading error to the second image. Move the pictures closer together.",
    [
      ["Spacing (s)", 0, 0.5, 0.01, 0.1],
      ["Sensor scale", 0, 4, 0.25, 2],
      ["Second reading error", -0.2, 0.2, 0.01, 0.05],
    ],
    (dt, c, e) => {
      const a = 3 * c,
        b = c * (3 + 5 * dt) + e;
      return trial(
        plot("Time between observations (s)", 0.5, {
          "True sensor change": curve(0.5, (t) => c * 5 * t),
          "With reading error": curve(0.5, (t) => c * 5 * t + e),
        }),
        {
          "First reading": a,
          "Second reading": b,
          Determinant: c * c * dt,
          "Inferred m/s": dt * c ? round((b - a) / (dt * c)) : "Unknown",
        },
        "The gap between the traces is fixed. Near zero spacing it can overwhelm the change you are trying to measure.",
      );
    },
  ),
  "f-d-3": lab(
    "Shrink a mistake one tick at a time",
    "The model starts eight units away from the true state. Move the observer gain above the plant multiplier and watch for alternating errors.",
    [
      ["Plant multiplier", 0.1, 1.2, 0.05, 0.9],
      ["Correction gain", 0, 1.5, 0.05, 0.4],
    ],
    (a, k) =>
      trial(
        plot("Tick", 12, {
          "Observer error": series(13, (i) => 8 * (a - k) ** i),
          "No correction": series(13, (i) => 8 * a ** i),
          Zero: level(0),
        }),
        {
          "Error pole": a - k,
          "After two ticks": 8 * (a - k) ** 2,
          "Long term":
            Math.abs(a - k) < 1
              ? "Fades"
              : Math.abs(a - k) === 1
                ? "Persists"
                : "Grows",
        },
      ),
  ),
  "f-d-4": trackingExperiment(false),
  "f-d-5": trackingExperiment(true),
  "f-d-7": lab(
    "Combine two uncertain readings",
    "The wheel says 10 m and GPS says 15 m. Narrow a source by lowering its variance and watch the fused peak move toward it.",
    [
      ["Wheel variance", 0.5, 12, 0.5, 4],
      ["GPS variance", 0.5, 12, 0.5, 6],
    ],
    (a, b) => {
      const p = (a * b) / (a + b),
        x = (10 * b + 15 * a) / (a + b);
      const density = (m: number, v: number) =>
        curve(
          25,
          (t) => Math.exp(-((t - m) ** 2) / (2 * v)) / Math.sqrt(turn * v),
        );
      return trial(
        plot("Position (m)", 25, {
          "Wheel density": density(10, a),
          "GPS density": density(15, b),
          "Fused density": density(x, p),
        }),
        {
          "Wheel weight": b / (a + b),
          "Fused mean (m)": x,
          "Fused variance": p,
        },
        "The width shows uncertainty. Each curve has total area one, so a narrower curve has a higher peak.",
      );
    },
  ),
  "at-d-3": lab(
    "Line up the two peaks",
    "Read amplitude from the centre of each wave. Slide the output by one quarter cycle, then change only its height.",
    [
      ["Input amplitude", 0.5, 5, 0.25, 2],
      ["Output amplitude", 0.5, 6, 0.25, 3],
      ["Delay (ms)", 0, 400, 10, 100],
    ],
    (a, b, d) =>
      trial(
        time(0.8, {
          Input: curve(0.8, (t) => a * Math.sin((turn * t) / 0.4)),
          Output: curve(
            0.8,
            (t) => 4 + b * Math.sin((turn * (t - 0.001 * d)) / 0.4),
          ),
          "Output centre": level(4),
        }),
        { "Period (s)": 0.4, Gain: b / a, "Phase (°)": -0.9 * d },
      ),
  ),
  "at-d-5": lab(
    "What does an extra parameter buy?",
    "Compare two candidate models trained on the same data. Find how much the fit needs to improve for B to beat A.",
    [
      ["A parameters", 1, 10, 1, 4],
      ["A negative log likelihood", 10, 30, 0.5, 20],
      ["B parameters", 1, 10, 1, 7],
      ["B negative log likelihood", 10, 30, 0.5, 18],
    ],
    (a, f, b, g) => {
      const ca = 2 * (a + f),
        cb = 2 * (b + g);
      return trial(
        plot(
          "Model B · negative log likelihood",
          30,
          {
            "A · fixed score": level(ca),
            "B · AIC": curve(30, (t) => 2 * (b + t), 10),
            "B · current score": level(cb),
          },
          10,
        ),
        {
          "AIC for A": ca,
          "AIC for B": cb,
          Preferred: ca === cb ? "Tie" : ca < cb ? "A" : "B",
          "Tie at B fit": a + f - b,
        },
      );
    },
  ),
  "pi-b-3": lab(
    "Smooth a noisy position reading",
    "The true position steps after 0.2 s. Compare ripple before the step with delay afterwards. A repeatable noise record is used for each run.",
    [
      ["Time constant (ms)", 1, 60, 1, 10],
      ["Ripple (Hz)", 10, 100, 5, 50],
    ],
    (tau, f) => {
      const random = normal(),
        clean = curve(0.6, (t) => (t >= 0.2 ? 10 : 0), 0, 600),
        measured = clean.map(
          (v, i) => v + 2 * Math.sin((turn * f * i) / 1000) + 0.2 * random(),
        );
      let y = 0;
      return trial(
        time(0.6, {
          Sensor: measured,
          Smoothed: measured.map(
            (v) => (y += (1 - Math.exp(-1 / tau)) * (v - y)),
          ),
          "True position": clean,
        }),
        {
          "Ripple fraction": 1 / Math.hypot(1, turn * f * tau * 0.001),
          "Approx. 95% time (ms)": 3 * tau,
        },
        "Ripple fraction uses the continuous filter. The trace uses one held reading per millisecond.",
      );
    },
  ),
};

// Use a repeatable observation record. Moving a tuning slider changes the
// filter's assumptions without changing the observations being compared.
function trackingExperiment(tuning: boolean): Experiment {
  return lab(
    tuning
      ? "Measure smoothness and response to a jump"
      : "Watch the first correction and the next prediction",
    tuning
      ? "Change Q and R one at a time. Compare the average absolute error over samples 15–34 with the error right at the jump at sample 35."
      : "Start with a prediction of 10 m and a reading of 15 m. Change the two variances. Follow the gain and the uncertainty as more readings arrive.",
    tuning
      ? [
          ["Process variance Q", 0.01, 2, 0.01, 2],
          ["Sensor variance R", 0.1, 10, 0.1, 4],
        ]
      : [
          ["First prediction variance", 0.1, 10, 0.1, 4],
          ["Sensor variance R", 0.1, 10, 0.1, 1],
          ["Process variance Q", 0.01, 2, 0.01, 0.4],
        ],
    (initial, r, q = initial) => {
      let x = tuning ? 0 : 10;
      let p = tuning ? 1 + q : initial;
      const truth = series(
        101,
        (i) => (tuning ? 2 : 14) + (i < 35 ? 0 : i < 70 ? 5 : 2),
      );
      const z = truth.map((v, i) =>
        i === 0 && !tuning
          ? 15
          : v + 1.6 * Math.sin(2.33 * i) + 0.5 * Math.cos(i),
      );
      const gains: number[] = [],
        posterior: number[] = [];
      const estimate = z.map((v) => {
        const gain = p / (p + r);
        x += gain * (v - x);
        p *= 1 - gain;
        gains.push(gain);
        posterior.push(p);
        p += q;
        return x;
      });
      const error = estimate.map((x, i) => x - truth[i]);
      const quiet =
        error.slice(15, 35).reduce((sum, e) => sum + Math.abs(e), 0) / 20;
      const motion = plot("Sample · position (m)", 100, {
        "Kalman estimate": estimate,
        Observation: z,
        Truth: truth,
      });
      if (tuning)
        return trial(
          [
            motion,
            plot("Sample · error (m)", 100, {
              "Estimate minus truth": error,
              Zero: level(0),
            }),
          ],
          {
            "First gain": gains[0],
            "Mean absolute error before jump (m)": quiet,
            "Absolute error at jump (m)": Math.abs(error[35]),
          },
          "The first prediction starts with variance 1 + Q. The same simulated sensor record is used for every run.",
        );
      return trial(
        [
          motion,
          plot("Sample · Kalman gain", 100, {
            "Weight on reading": gains,
            "Weight on prediction": gains.map((g) => 1 - g),
          }),
        ],
        {
          "First gain": gains[0],
          "First estimate (m)": estimate[0],
          "First updated variance (m²)": posterior[0],
          "Next predicted variance (m²)": posterior[0] + q,
        },
        "The first prediction variance is set directly. Q enters between readings, so changing Q leaves the first correction alone.",
      );
    },
  );
}
