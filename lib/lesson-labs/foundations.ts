import {
  lab,
  curve,
  trial,
  plot,
  time,
  level,
  turn,
  round,
  lag,
  type Experiment,
} from "./graph";
import { driveStep } from "../simulations/classical";

export const foundations: Record<string, Experiment> = {
  "f-a-1": lab(
    "Spin a wheel from rest",
    "Compare the straight speed ramp with the wheel losing torque to drag. Change inertia, then drag. Which moves the final speed?",
    [
      ["Drive minus load (N·m)", 1, 10, 0.5, 6],
      ["Inertia (kg·m²)", 0.5, 5, 0.25, 2],
      ["Drag per unit speed", 0, 4, 0.1, 1],
    ],
    (u, j, b) => {
      const speed = (t: number) => (b ? (u / b) * lag(b / j, t) : (u * t) / j);
      return trial(
        time(6, {
          "With drag (rad/s)": curve(6, speed),
          "Without drag": curve(6, (t) => (u * t) / j),
        }),
        {
          "Initial acceleration": u / j,
          "Speed at 6 s": speed(6),
          "Final speed": b ? round(u / b) : "No limit",
        },
      );
    },
  ),
  "f-a-2": lab(
    "Weigh the later part of a fading signal",
    "Start at s = 0. Increase the weight rate. Compare the area collected by each signal over the first four seconds.",
    [
      ["Decay rate α", 0.5, 5, 0.1, 2],
      ["Weight rate s", 0, 6, 0.1, 3],
    ],
    (a, s) => {
      const pair = (f: (r: number, t: number) => number) => ({
        Original: curve(4, (t) => f(a, t)),
        Weighted: curve(4, (t) => f(a + s, t)),
      });
      return trial(
        [
          time(
            4,
            pair((r, t) => Math.exp(-r * t)),
          ),
          time(4, {
            "Original area": curve(4, (t) => lag(a, t) / a),
            "Weighted area": curve(4, (t) => lag(a + s, t) / (a + s)),
          }),
        ],
        {
          "Full original area": 1 / a,
          "Full weighted area": 1 / (a + s),
          "Pole of original": -a,
        },
      );
    },
  ),
  "f-a-3": lab(
    "Race two fans to the same speed",
    "Keep gain fixed. Compare a fan with an adjustable time constant against a fan with a one-second lag.",
    [
      ["Input step", 1, 5, 0.25, 2],
      ["DC gain", 1, 8, 0.25, 4],
      ["Lag (s)", 0.1, 3, 0.1, 2],
    ],
    (u, k, tau) =>
      trial(
        time(12, {
          "Adjustable fan": curve(12, (t) => k * u * lag(1 / tau, t)),
          "One-second fan": curve(12, (t) => k * u * lag(1, t)),
          "Target change": level(k * u),
        }),
        { "Final change": k * u, "Gain from changes": k, "63% time (s)": tau },
      ),
  ),
  "f-a-4": lab(
    "Find the last crossing",
    "Compare a first order lag with a spring whose natural rate is the same. Hide the orange curve to find the last time the spring leaves the band.",
    [
      ["Damping ratio ζ", 0.1, 1.4, 0.05, 0.3],
      ["Natural rate (rad/s)", 2, 10, 0.5, 5],
    ],
    (z, w) => {
      const duration = Math.max(5, 7 / (w * z)),
        spring = curve(duration, (t) => driveStep(w * w, 2 * z * w, t), 0, 800),
        last = spring.reduce(
          (prev, v, i) => (Math.abs(v - 1) > 0.02 ? i : prev),
          0,
        );
      return trial(
        time(duration, {
          "Second order": spring,
          "First order": curve(duration, (t) => lag(w, t)),
          "Upper bound 1.02": level(1.02),
          "Lower bound 0.98": level(0.98),
        }),
        {
          "Measured settling (s)":
            last === 800
              ? "Beyond window"
              : round(((last + 1) * duration) / 800),
          "Four fade times (s)": 4 / (w * z),
          "Overshoot (%)": 100 * (Math.max(1, ...spring) - 1),
        },
        "The four-fade-time estimate is for a ringing response. The measured result uses the last outside sample in the displayed window.",
      );
    },
  ),
  "f-a-9": lab(
    "Move the phase peak",
    "Swap the two rates. Read the phase where the horizontal scale reaches the midpoint between the bends. Each step of one means ten times the frequency.",
    [
      ["Zero rate (rad/s)", 1, 30, 1, 2],
      ["Pole rate (rad/s)", 1, 30, 1, 18],
    ],
    (z, p) => {
      const phase = (w: number) =>
        ((Math.atan(w / z) - Math.atan(w / p)) * 360) / turn;
      return trial(
        [
          plot(
            "log₁₀ frequency (rad/s)",
            3,
            {
              "Magnitude (dB)": curve(
                3,
                (f) =>
                  10 *
                  Math.log10(
                    (1 + (10 ** f / z) ** 2) / (1 + (10 ** f / p) ** 2),
                  ),
                -1,
              ),
            },
            -1,
          ),
          plot(
            "log₁₀ frequency (rad/s)",
            3,
            { "Phase (°)": curve(3, (f) => phase(10 ** f), -1) },
            -1,
          ),
        ],
        {
          Shape: z === p ? "Flat" : z < p ? "Lead" : "Lag",
          "Centre (rad/s)": Math.sqrt(z * p),
          "Centre phase (°)": phase(Math.sqrt(z * p)),
        },
      );
    },
  ),
  "f-b-1": lab(
    "Close the speed loop",
    "The bike has a two-second lag. Increase effort per unit of error. Compare the target with the speed the rider can sustain.",
    [
      ["Target (km/h)", 5, 30, 1, 18],
      ["Effort gain", 0.5, 8, 0.5, 4],
      ["Bike gain", 0.5, 4, 0.25, 2],
    ],
    (r, k, p) => {
      const y = (r * k * p) / (1 + k * p);
      return trial(
        time(5, {
          "Speed (km/h)": curve(5, (t) => y * lag((1 + k * p) / 2, t)),
          Target: level(r),
          Gap: curve(5, (t) => r - y * lag((1 + k * p) / 2, t)),
        }),
        { "Final speed": y, Error: r - y, "Pedal effort": k * (r - y) },
      );
    },
  ),
  "f-b-2": lab(
    "A gust or a bad reading?",
    "Run two separate tests at the same gain. A real gust pushes the camera right. A false positive reading makes it move left. Compare their settled sizes.",
    [
      ["Real loop gain", 0, 12, 0.25, 4],
      ["Shift (pixels)", 1, 20, 1, 5],
    ],
    (k, d) => {
      const s = 1 / (1 + k),
        response = curve(5, (t) =>
          t < 1 ? 0 : -d * k * s * lag(1 + k, t - 1),
        );
      return trial(
        time(5, {
          "Real gust (px)": response.map((v, i) => (i < 48 ? 0 : v + d)),
          "False reading (px)": response,
        }),
        {
          "Sensitivity S": s,
          "Tracking T": k * s,
          "Gust left over": s * d,
          "Motion from noise": -d * k * s,
        },
      );
    },
  ),
  "f-b-3": lab(
    "Measure how far behind you are",
    "Watch a type one loop chase a ramp. Increase speed, then change the velocity constant to restore the original gap.",
    [
      ["Target speed (m/s)", 1, 8, 0.5, 3],
      ["Velocity constant (1/s)", 0.5, 8, 0.5, 6],
    ],
    (v, k) => {
      const gap = curve(4, (t) => (v / k) * lag(k, t));
      return trial(
        [
          time(4, {
            "Target (m)": curve(4, (t) => v * t),
            "Follower (m)": gap.map((e, i) => (v * i) / 60 - e),
          }),
          time(4, { "Gap (m)": gap, "Final gap": level(v / k) }),
        ],
        { Speed: v, "Final gap (m)": v / k },
      );
    },
  ),
  "f-b-4": lab(
    "Drop a bag onto the belt",
    "The load lands at one second. Friction contributes one unit of damping. Try a heavier flywheel, then a stronger correction.",
    [
      ["Load torque (N·m)", 1, 10, 0.5, 6],
      ["Inertia", 0.25, 4, 0.25, 1],
      ["Controller gain", 0, 8, 0.25, 2],
    ],
    (d, j, k) => {
      const speed = (gain: number) =>
        curve(
          8,
          (t) =>
            20 - (d / (1 + gain)) * lag((1 + gain) / j, Math.max(t - 1, 0)),
        );
      return trial(
        time(8, {
          "With controller": speed(k),
          "Without correction": speed(0),
          "Target (rad/s)": level(20),
        }),
        {
          "Initial slowdown": d / j,
          "Final drop": d / (1 + k),
          "Final speed": 20 - d / (1 + k),
        },
      );
    },
  ),
  "f-b-5": lab(
    "Split one command into three parts",
    "A gap of two holds for a second, shrinks to zero over two seconds and then stays zero. Compare height, accumulated area and slope.",
    [
      ["P gain", 0, 5, 0.1, 3],
      ["I gain", 0, 4, 0.1, 0.5],
      ["D gain", 0, 4, 0.1, 1],
    ],
    (p, i, d) => {
      const P = curve(4, (t) => p * Math.max(0, Math.min(2, 3 - t))),
        I = curve(
          4,
          (t) =>
            i *
            (t < 1 ? 2 * t : t < 3 ? 2 + 2 * (t - 1) - (t - 1) ** 2 / 2 : 4),
        ),
        D = curve(4, (t) => (t >= 1 && t < 3 ? -d : 0));
      return trial(
        time(4, {
          "P · height": P,
          "I · area": I,
          "D · slope": D,
          Total: P.map((v, k) => v + I[k] + D[k]),
        }),
        { "Initial P": 2 * p, "D during fall": -d, "Final memory": 4 * i },
      );
    },
  ),
  "f-b-6": lab(
    "Start with a plan, then correct it",
    "Try matching the actual motor to the estimate. Then introduce a mismatch and see what proportional feedback alone can recover.",
    [
      ["Target speed", 5, 20, 1, 12],
      ["Estimated gain", 1, 5, 0.25, 3],
      ["Actual gain", 1, 5, 0.25, 2.5],
      ["Feedback gain", 0, 3, 0.1, 1],
    ],
    (r, m, g, k) => {
      const run = (f: number, p: number) =>
        curve(4, (t) => ((g * (f + p * r)) / (1 + p * g)) * lag(1 + p * g, t));
      return trial(
        time(4, {
          "Plan only": run(r / m, 0),
          "Feedback only": run(0, k),
          Together: run(r / m, k),
          Target: level(r),
        }),
        {
          "Planned command": r / m,
          "Plan alone": (g * r) / m,
          "Remaining gap": (r * (1 - g / m)) / (1 + k * g),
        },
      );
    },
  ),
  "f-b-7": cascade(),
  "pi-b-1": cascade(true),
  "f-b-8": lab(
    "Balance the signed areas",
    "Make the dip wider. Now spread the raised part over a wider interval. Compare the two areas, measured on a linear frequency scale.",
    [
      ["Dip width (rad/s)", 1, 10, 0.5, 4],
      ["Rise width (rad/s)", 0.5, 8, 0.5, 2],
      ["Dip depth", 0.25, 2, 0.25, 1],
    ],
    (a, b, h) =>
      trial(
        plot("Frequency (rad/s)", 20, {
          "ln |S|": curve(
            20,
            (x) => (x < a ? -h : x < a + b ? (a * h) / b : 0),
            0,
            400,
          ),
          "Zero line": level(0),
        }),
        {
          "Negative area": -a * h,
          "Positive area": a * h,
          "Raised height": (a * h) / b,
        },
        "The rectangles illustrate the area constraint. They are not a fitted frequency response.",
      ),
  ),
};
// Position commands speed, and a first-order inner loop tracks that speed.
function cascade(servo = false) {
  return lab(
    servo ? "Follow a print head" : "Inside the helper loop",
    "Watch the inner speed fall behind its request. Bring the two bandwidths closer together. The outer gain sets the desired rate of position correction.",
    [
      ["Inner speed bandwidth (Hz)", 2, 80, 1, servo ? 30 : 50],
      ["Outer design rate (Hz)", 1, 20, 1, 5],
    ],
    (fi, fo) => {
      let x = 0,
        v = 0;
      const pos = [x],
        requested = [turn * fo],
        actual = [v];
      for (let i = 1; i <= 5000; i++) {
        v += (turn * fi * (turn * fo * (1 - x) - v)) / 10000;
        x += v / 10000;
        if (i % 10 === 0) {
          pos.push(x);
          requested.push(turn * fo * (1 - x));
          actual.push(v);
        }
      }
      return trial(
        [
          time(0.5, { Position: pos, Target: level(1) }),
          time(0.5, { "Requested speed": requested, "Actual speed": actual }),
        ],
        { "Bandwidth ratio": fi / fo, "Peak position": Math.max(...pos) },
      );
    },
  );
}
