import {
  lab,
  trial,
  time,
  curve,
  series,
  plot,
  level,
  turn,
  deg,
  clip,
  round,
  lag,
  type Experiment,
} from "./graph";
import { driveStep } from "../simulations/classical";
export const motion: Record<string, Experiment> = {
  "pi-a-1": lab(
    "Trace the rear wheel’s path",
    "Read forward distance along the bottom and sideways distance up the left. Both paths start with the same heading. Compare with a fixed 15° turn.",
    [
      ["Wheelbase (m)", 1, 5, 0.1, 2.8],
      ["Steering angle (°)", 2, 45, 1, 15],
    ],
    (l, d) => {
      const r = l / Math.tan(deg * d),
        other = l / Math.tan(deg * 15),
        end = Math.min(r, other),
        arc = (radius: number) =>
          curve(
            end,
            (x) => radius - Math.sqrt(Math.max(0, radius ** 2 - x * x)),
          );
      return trial(
        plot("Forward distance (m)", end, {
          "Selected turn · side (m)": arc(r),
          "At 15°": arc(other),
        }),
        {
          "Radius (m)": r,
          "Diameter (m)": 2 * r,
          "Quarter circle (m)": (turn * r) / 4,
        },
        "The graph compares offsets at the same forward distance. The drawing above uses equal scales for the geometry.",
      );
    },
  ),
  "pi-a-2": lab(
    "Find the edge of the straight approximation",
    "Watch the straight stiffness rule separate from a rounded curve with a grip limit. Change the limit without changing the starting slope.",
    [
      ["Stiffness (kN/rad)", 10, 100, 5, 40],
      ["Slip (degrees)", 0, 12, 0.5, 2],
      ["Grip limit (kN)", 1, 8, 0.5, 4],
    ],
    (c, a, g) => {
      const ideal = (d: number) => c * d * deg,
        limited = (d: number) => g * Math.tanh(ideal(d) / g);
      return trial(
        plot("Slip magnitude (degrees)", 12, {
          "Straight rule (kN)": curve(12, ideal),
          "Rounded tire model": curve(12, limited),
          "Grip ceiling": level(g),
        }),
        {
          Radians: a * deg,
          "Straight rule": ideal(a),
          "Rounded force": limited(a),
        },
        "The smooth ceiling is illustrative. A measured tire curve depends on surface, load and speed.",
      );
    },
  ),
  "pi-a-5": lab(
    "Watch a small angle become a big drift",
    "The vehicle begins on the line and holds its heading. Reverse the angle to drift across the other edge.",
    [
      ["Forward speed (m/s)", 2, 25, 1, 10],
      ["Heading error (°)", -8, 8, 0.5, 3],
    ],
    (v, d) => {
      const rate = v * Math.sin(d * deg);
      return trial(
        time(4, {
          "Offset (m)": [0, 4 * rate],
          "Centre line": level(0),
          "Left edge": level(1.75),
          "Right edge": level(-1.75),
        }),
        {
          "Drift (m/s)": rate,
          "After 2 s (m)": rate * 2,
          "Edge time": rate ? round(1.75 / Math.abs(rate)) + " s" : "Never",
        },
      );
    },
  ),
  "pi-a-6": lab(
    "Chase a point along a bend",
    "Follow the blue route from a one-metre offset. The tracker aims at a point farther along the path every 0.1 s. Compare a nearby and a distant point.",
    [
      ["Speed (m/s)", 2, 12, 0.5, 5],
      ["Look-ahead (m)", 1, 12, 0.5, 4],
    ],
    (v, l) => {
      // Small-angle preview tracker parameterized by forward distance.
      const ref = (s: number) =>
        s < 10
          ? 0
          : 1.5 * (1 - Math.cos(Math.min(turn, ((s - 10) * turn) / 36)));
      let y = 1,
        heading = 0,
        curvature = 0,
        next = 0;
      const path = series(601, (i) => {
        const x = i / 10;
        if (x >= next) {
          curvature = clip(
            (2 * (ref(x + l) - y - heading * l)) / (l * l),
            -0.25,
            0.25,
          );
          next += v * 0.1;
        }
        const point = y;
        y += 0.1 * heading + 0.005 * curvature;
        heading += 0.1 * curvature;
        return point;
      });
      const goal = curve(60, ref, 0, 600);
      return trial(
        plot("Forward distance (m)", 60, {
          "Route (m)": goal,
          "Tracker (m)": path,
        }),
        {
          "Preview (s)": l / v,
          "Largest gap (m)": Math.max(
            ...path.map((p, i) => Math.abs(p - goal[i])),
          ),
          "Per update (m)": v * 0.1,
        },
        "A small-angle teaching model with limited turning curvature. Large swings indicate the limits of the approximation.",
      );
    },
  ),
  "pi-a-7": lab(
    "Make the turn arrive on time",
    "The bend begins at 2 s. A steering lag delays the response. Try sending the planned command a little earlier.",
    [
      ["Wheelbase (m)", 1, 4, 0.1, 3],
      ["Curve (1/m)", 0.01, 0.15, 0.01, 0.05],
      ["Preview (s)", 0, 1, 0.05, 0.4],
    ],
    (l, k, h) => {
      const angle = (t: number) =>
        Math.atan(l * k * clip(Math.min(t - 2, 6 - t), 0, 1)) / deg;
      const output = (lead: number) => {
        let x = 0;
        return curve(
          8,
          (t) => (x += lag(1 / 0.4, 8 / 480) * (angle(t + lead) - x)),
          0,
          480,
        );
      };
      return trial(
        time(8, {
          "Needed steering (°)": curve(8, angle),
          "No preview": output(0),
          "With preview": output(h),
        }),
        {
          "Bend radius (m)": 1 / k,
          "Steer (°)": angle(4),
          "Actuator lag (s)": 0.4,
        },
      );
    },
  ),
  "pi-b-2": lab(
    "Line up the notch with the vibration",
    "Match the notch to the peak. Keep it there and increase the mass. Observe the gain of the combined system.",
    [
      ["Spring (N/m)", 1000, 8000, 250, 4000],
      ["Mass (kg)", 1, 8, 0.5, 2],
      ["Notch (Hz)", 1, 16, 0.1, 7.1],
    ],
    (k, m, n) => {
      const fn = Math.sqrt(k / m) / turn,
        d = (x: number, z: number) => Math.hypot(1 - x * x, 2 * z * x),
        bare = curve(18, (f) => 1 / d(f / fn, 0.05), 0, 720),
        filter = curve(18, (f) => d(f / n, 0.02) / d(f / n, 0.24), 0, 720),
        result = bare.map((v, i) => v * filter[i]);
      return trial(
        plot("Frequency (Hz)", 18, {
          "Machine gain": bare,
          "Notch gain": filter,
          Together: result,
        }),
        {
          "Natural rate (Hz)": fn,
          "Original peak": Math.max(...bare),
          "Filtered peak": Math.max(...result),
        },
        "The notch has lightly damped zeros and more heavily damped poles at the same frequency. Hide the machine trace for a closer view.",
      );
    },
  ),
  "pi-b-5": lab(
    "Speed up, cruise, brake",
    "Compare a planned torque with the acceleration the real load can achieve using that torque alone. The flat middle section has no drag in this model.",
    [
      ["Planned inertia", 0.1, 1, 0.05, 0.4],
      ["Actual inertia", 0.1, 1, 0.05, 0.6],
      ["Acceleration (rad/s²)", 2, 20, 1, 10],
    ],
    (j, m, a) => {
      const speed = curve(4, (t) => a * clip(Math.min(t, 4 - t), 0, 1));
      return trial(
        [
          time(4, {
            "Planned speed": speed,
            "Actual speed": speed.map((x) => (x * j) / m),
          }),
          time(4, {
            "Torque (N·m)": curve(
              4,
              (t) => a * j * (t < 1 ? 1 : t < 3 ? 0 : -1),
            ),
          }),
        ],
        {
          "Starting torque": j * a,
          "Actual acceleration": (a * j) / m,
          "Speed difference": a - (a * j) / m,
        },
      );
    },
  ),
  "pi-b-6": lab(
    "Test a move against two requirements",
    "Target is 10. Check peak excess and the last time outside a ±2% band. A pass here covers these two simulated conditions only.",
    [
      ["Damping ratio", 0.15, 1.2, 0.05, 0.6],
      ["Natural rate (rad/s)", 3, 10, 0.5, 5],
      ["Maximum excess (%)", 1, 25, 1, 8],
      ["Time limit (s)", 0.5, 4, 0.1, 2],
    ],
    (z, w, limit, deadline) => {
      const y = curve(10, (t) => 10 * driveStep(w * w, 2 * z * w, t), 0, 1000),
        peak = Math.max(...y),
        settled =
          (1 + y.reduce((p, y, i) => (Math.abs(y - 10) > 0.2 ? i : p), 0)) *
          0.01;
      return trial(
        time(10, {
          Measured: y,
          Threshold: level(10 + 0.1 * limit),
          Target: level(10),
        }),
        {
          "Excess (%)": 10 * (peak - 10),
          "Settling (s)": settled,
          Trial:
            settled <= deadline && 10 * (peak - 10) <= limit ? "Pass" : "Fail",
        },
      );
    },
  ),
  "pi-c-1": lab(
    "Copy the recipe two ways",
    "A fixed error of two feeds three integral calculations. Check which two lines always overlap by toggling the labels.",
    [
      ["Ideal gain", 1, 6, 0.5, 3],
      ["Integral time (s)", 1, 10, 0.5, 6],
    ],
    (g, t) =>
      trial(
        time(8, {
          "Ideal I": [0, (16 * g) / t],
          "Converted I": [0, 16 * (g / t)],
          "Time copied as gain": [0, 16 * t],
        }),
        {
          "Parallel gain": g / t,
          "Correct slope": (2 * g) / t,
          "Unconverted slope": 2 * t,
        },
      ),
  ),
  "pi-c-2": lab(
    "Spot the one-tick kick",
    "The target jumps at 0.2 s. A sensor follows a lag with a little adjustable ripple. Compare error and measurement slopes.",
    [
      ["Step size", 1, 4, 0.5, 2],
      ["Tick (ms)", 5, 40, 5, 20],
      ["Noise amplitude", 0, 0.3, 0.01, 0],
      ["Smoothing (ms)", 5, 100, 5, 40],
    ],
    (a, ms, n, tau) => {
      const dt = ms / 1000,
        N = Math.ceil(1 / dt),
        r = series(N + 1, (i) => (i * dt >= 0.2 ? a : 0)),
        y = r.map(
          (v, i) =>
            v * lag(6, Math.max(0, i * dt - 0.2)) + n * Math.sin(1.1 * i),
        ),
        D = y.map((v, i) => (i ? (y[i - 1] - v) / dt : 0));
      let filtered = 0;
      return trial(
        [
          time(N * dt, { Target: r, Sensor: y }),
          time(N * dt, {
            "Error slope": D.map((v, i) =>
              i ? v + (r[i] - r[i - 1]) / dt : 0,
            ),
            "Negative sensor slope": D,
            "Filtered sensor slope": D.map(
              (v) => (filtered += lag(1 / tau, ms) * (v - filtered)),
            ),
          }),
        ],
        {
          "Target kick alone": a / dt,
          "Peak sensor slope": Math.max(...D.map(Math.abs)),
        },
        "Hide the error slope to inspect the quieter traces.",
      );
    },
  ),
  "pi-c-3": lab(
    "Soften only the target jump",
    "A PI controller uses P gain 2 and I gain 2 on a one-second lag. Change the target weight and compare both the starting command and the final output.",
    [
      ["Weight β", 0, 1, 0.05, 0.5],
      ["Step size", 1, 8, 0.5, 4],
    ],
    (b, r) => {
      function run(weight: number) {
        let x = 0,
          I = 0;
        const y = [0],
          command = [2 * weight * r];
        for (let i = 1; i <= 800; i++) {
          const u = 2 * (weight * r - x) + I;
          I += 0.02 * (r - x);
          x += 0.01 * (u - x);
          y.push(x);
          command.push(u);
        }
        return { y, command };
      }
      const a = run(b),
        full = run(1);
      return trial(
        [
          time(8, {
            "Weighted output": a.y,
            "Full weight": full.y,
            Target: level(r),
          }),
          time(8, {
            "Weighted command": a.command,
            "Full command": full.command,
          }),
        ],
        {
          "Initial jump": 2 * b * r,
          "Unweighted jump": 2 * r,
          "Final output": a.y.at(-1)!,
        },
      );
    },
  ),
  "pi-c-5": lab(
    "Trade heater speed against overshoot",
    "Try two values of the desired response time. The plant gain is 2. Both runs include a one-second delay and use integral time equal to the plant lag.",
    [
      ["Plant lag (s)", 3, 20, 1, 12],
      ["Desired time (s)", 0.25, 12, 0.25, 4],
    ],
    (tau, lambda) => {
      const sim = (w: number) => {
        let x = 0,
          i = 0;
        const queue: number[] = [];
        return series(1001, (k) => {
          const e = 1 - x,
            u = (tau / (2 * (w + 1))) * (e + i / tau);
          queue.push(u);
          i += e * 0.05;
          const now = x;
          x += lag(1 / tau, 0.05) * (2 * (queue[k - 20] ?? 0) - x);
          return now;
        });
      };
      const a = sim(lambda);
      return trial(
        time(50, {
          "Selected setting": a,
          "Gentle · 9 s": sim(9),
          Target: level(1),
        }),
        {
          "Controller gain": tau / (2 * (lambda + 1)),
          Peak: Math.max(...a),
          "Time to 90%": round(a.findIndex((v) => v >= 0.9) * 0.05) + " s",
        },
      );
    },
  ),
  "pi-c-6": lab(
    "Make a smooth handover",
    "Automatic control begins at two seconds. Compare a cleared integral, a chosen starting value and the fully matched value at the handover.",
    [
      ["Manual output", 0, 12, 0.5, 8],
      ["P plus D", -4, 10, 0.5, 3],
      ["Chosen memory", -4, 16, 0.5, 0],
    ],
    (u, p, i) => {
      const line = (v: number) => curve(4, (t) => (t < 2 ? u : p + v));
      return trial(
        time(4, {
          "Chosen start": line(i),
          "Cleared memory": line(0),
          "Matched start": line(u - p),
        }),
        { "Needed memory": u - p, "Your jump": p + i - u, "New output": p + i },
        "The other terms are held constant so you can isolate the switch itself.",
      );
    },
  ),
  "pi-c-7": lab(
    "Move between two tuning points",
    "The load rises smoothly, then drops. Compare the gain from interpolation with a switch at half load.",
    [
      ["Empty gain", 1, 4, 0.25, 2],
      ["Full gain", 4, 8, 0.25, 5],
      ["Maximum load fraction", 0, 1, 0.05, 0.8],
    ],
    (a, b, w) => {
      const load = curve(8, (t) => w * clip(Math.min(t, 8 - t) / 3, 0, 1));
      return trial(
        time(8, {
          "Interpolated gain": load.map((x) => a + (b - a) * x),
          "Switched gain": load.map((x) => (x >= 0.5 ? b : a)),
          "Load fraction": load,
        }),
        {
          "At peak load": a + (b - a) * w,
          "Switch size": w >= 0.5 ? b - a : 0,
        },
      );
    },
  ),
  "pi-c-8": lab(
    "Match the age of the tiles",
    "Compare the actual delayed reading with the model’s delayed reading. Shift the model until the prediction error disappears.",
    [
      ["Travel time (s)", 1, 7, 0.25, 4],
      ["Estimated delay (s)", 1, 7, 0.25, 3],
    ],
    (a, b) => {
      const wave = (d: number) => curve(12, (t) => lag(1, Math.max(0, t - d)));
      const real = wave(a),
        model = wave(b),
        fast = wave(0),
        e = real.map((v, i) => v - model[i]);
      return trial(
        time(12, {
          Camera: real,
          "Delayed model": model,
          "Immediate model": fast,
          "Corrected prediction": fast.map((v, i) => v + e[i]),
        }),
        {
          "Mismatch (s)": a - b,
          "Largest disagreement": Math.max(...e.map(Math.abs)),
        },
      );
    },
  ),
};
