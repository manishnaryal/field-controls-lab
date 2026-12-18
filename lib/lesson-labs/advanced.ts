import {
  lab,
  trial,
  time,
  curve,
  series,
  plot,
  level,
  turn,
  clip,
  lag,
  type Experiment,
} from "./graph";
export const advanced: Record<string, Experiment> = {
  "at-a-1": lab(
    "Choose how much error survives",
    "Set the pole to 0.6. Move it toward zero and compare the first command with the original one. Try a negative multiplier.",
    [
      ["Plant pole", 0.5, 1.4, 0.05, 1.2],
      ["Target pole", -1.1, 1.1, 0.05, 0.6],
    ],
    (a, p) =>
      trial(
        plot("Update", 10, {
          "Corrected error": series(11, (i) => 5 * p ** i),
          "Without correction": series(11, (i) => 5 * a ** i),
          Zero: level(0),
        }),
        {
          Gain: a - p,
          "First command": -5 * (a - p),
          "After 2 updates": 5 * p * p,
        },
      ),
  ),
  "at-a-2": lab(
    "Spend effort to get home",
    "Try four times the price for motor effort. Watch both position and command for the same starting offset of three.",
    [
      ["Position price Q", 0.5, 10, 0.5, 4],
      ["Effort price R", 0.5, 10, 0.5, 1],
    ],
    (q, r) => {
      const k = Math.sqrt(q / r),
        x = curve(6, (t) => 3 * Math.exp(-k * t));
      return trial(
        time(6, {
          Position: x,
          "Velocity command": x.map((v) => -k * v),
          Home: level(0),
        }),
        {
          "Optimal gain": k,
          "Starting command": -3 * k,
          "Total cost": 9 * Math.sqrt(q * r),
        },
      );
    },
  ),
  "at-a-4": lab(
    "Find the bottom of the bowl",
    "Adjust a trial move until the sum is as small as possible. Raise the price of effort and find the new minimum.",
    [
      ["Target", 1, 10, 0.5, 6],
      ["Move price", 0, 4, 0.25, 2],
      ["Trial move", 0, 10, 0.1, 2],
    ],
    (r, p, u) => {
      const cost = (x: number) => (r - x) ** 2 + p * x * x,
        v = r / (1 + p);
      return trial(
        plot("Candidate move", 10, {
          "Total score": curve(10, cost),
          "Miss cost": curve(10, (x) => (r - x) ** 2),
          "Effort cost": curve(10, (x) => p * x * x),
          "Trial score": level(cost(u)),
        }),
        {
          "Trial score": cost(u),
          "Best move": v,
          "Best score": cost(v),
          "Extra cost": cost(u) - cost(v),
        },
      );
    },
  ),
  "at-a-5": lab(
    "Stop the cart at the line",
    "The cart wants to advance eight squares. Watch how far the motor alone would take it. Move the boundary and compare the final positions.",
    [
      ["Starting square", 0, 10, 1, 9],
      ["Motor cap", 1, 9, 1, 5],
      ["Wall", 10, 20, 1, 12],
    ],
    (x, cap, w) => {
      const u = Math.min(8, cap, w - x);
      return trial(
        plot("Fraction of the move", 1, {
          Requested: [x, x + 8],
          "Motor limit only": [x, x + Math.min(8, cap)],
          "Both limits": [x, x + u],
          Wall: level(w),
        }),
        { Room: w - x, "Feasible move": u, "Final square": x + u },
      );
    },
  ),
  "at-a-7": lab(
    "Read a three-region control map",
    "The middle rule sends a command opposite to the state. A ceiling and floor replace it at the edges. Move the current state between regions.",
    [
      ["Feedback gain", 0.5, 3, 0.25, 1.5],
      ["Command limit", 1, 6, 0.5, 3],
      ["Current state", -6, 6, 0.25, 3],
    ],
    (k, m, x) =>
      trial(
        plot(
          "State",
          6,
          {
            "Stored rule": curve(6, (v) => clip(-k * v, -m, m), -6),
            Unlimited: curve(6, (v) => -k * v, -6),
            "Current output": level(clip(-k * x, -m, m)),
          },
          -6,
        ),
        {
          Rule:
            Math.abs(k * x) <= m
              ? "Middle"
              : x > 0
                ? "Right floor"
                : "Left ceiling",
          Command: clip(-k * x, -m, m),
          "Bend at ±": m / k,
        },
        "The storage exercise below counts coefficients for a larger table. This small map has only three regions.",
      ),
  ),
  "at-b-1": lab(
    "Balance a ruler on a curve",
    "The short-distance prediction uses a straight line. Move the test speed far from the point of contact and measure the difference.",
    [
      ["Drag coefficient", 0.5, 3, 0.25, 2],
      ["Contact speed", 1, 8, 0.5, 4],
      ["Test speed", 0, 10, 0.1, 4.1],
    ],
    (c, v, t) => {
      const line = (x: number) => c * v * v + 2 * c * v * (x - v);
      return trial(
        plot("Speed (m/s)", 10, {
          "Actual drag": curve(10, (x) => c * x * x),
          Tangent: curve(10, line),
        }),
        {
          Slope: 2 * c * v,
          "Actual at test": c * t * t,
          "Tangent at test": line(t),
          Error: c * (t - v) ** 2,
        },
        "A negative prediction from the tangent at a low speed is a warning that you have gone too far from the contact point.",
      );
    },
  ),
  "at-b-3": lab(
    "A score that falls on both sides",
    "Start at a negative position. Flip to the opposite side and watch the energy trace. Then remove damping.",
    [
      ["Starting position", -3, 3, 0.25, -2],
      ["Decay gain", 0, 4, 0.25, 3],
    ],
    (a, k) => {
      const x = curve(4, (t) => a * Math.exp(-k * t));
      return trial(
        time(4, {
          State: x,
          "Energy score": x.map((v) => (v * v) / 2),
          Goal: level(0),
        }),
        {
          "Initial score": (a * a) / 2,
          "Initial rate": -k * a * a,
          "Score at 4 s": x.at(-1)! ** 2 / 2,
        },
      );
    },
  ),
  "at-b-4": lab(
    "Pull the main wave out of a square wave",
    "Double the input amplitude while leaving the relay level alone. Check which curves actually change height.",
    [
      ["Relay level", 0.5, 5, 0.25, 2],
      ["Sine amplitude", 1, 10, 0.5, 4],
    ],
    (h, a) => {
      const base = curve(2, (t) => Math.sin(turn * t), 0, 600),
        out = (4 * h) / Math.PI;
      return trial(
        time(2, {
          Input: base.map((v) => v * a),
          Relay: base.map((v) => (v >= 0 ? h : -h)),
          "Main component": base.map((v) => out * v),
        }),
        { "Main height": out, "First harmonic gain": out / a },
        "The ripples missing from the smooth component explain the square corners. Use the linked reading to check a candidate cycle against a nonlinear simulation.",
      );
    },
  ),
  "at-b-5": lab(
    "Paddle against an imperfect model",
    "The model subtracts position squared to request a constant rate. The actual drift may differ. Compare the requested rate with what happens at each position.",
    [
      ["Desired rate", -4, 4, 0.5, 3],
      ["Actual coefficient", 0.5, 1.5, 0.05, 1],
      ["Position", 0, 4, 0.25, 2],
    ],
    (v, a, x) =>
      trial(
        plot("Position", 4, {
          "Desired rate": level(v),
          "Actual rate": curve(4, (t) => v + (a - 1) * t * t),
          "Motor command": curve(4, (t) => v - t * t),
        }),
        {
          "Actual drift": a * x * x,
          "Command here": v - x * x,
          "Delivered rate": v + (a - 1) * x * x,
        },
      ),
  ),
  "at-b-7": lab(
    "Catch a moving speed target",
    "Start two units beyond the line, already moving back at four units per second. Watch the speed error while the virtual target changes.",
    [
      ["Position gain", 0.5, 5, 0.25, 3],
      ["Speed error gain", 0.5, 6, 0.25, 2],
    ],
    (k, b) => {
      let x = 2,
        v = -4;
      const state = [x],
        speed = [v];
      for (let i = 1; i <= 4000; i++) {
        const u = -k * v - x - b * (v + k * x);
        x += 0.001 * v;
        v += 0.001 * u;
        if (i % 10 === 0) {
          speed.push(v);
          state.push(x);
        }
      }
      return trial(
        [
          time(4, {
            "Actual speed": speed,
            "Virtual speed": state.map((s) => -k * s),
          }),
          time(4, {
            "Position error": state,
            "Speed mismatch": speed.map((u, i) => u + k * state[i]),
          }),
        ],
        {
          "First target": -2 * k,
          "Initial mismatch": -4 + 2 * k,
          "Final position": x,
        },
      );
    },
  ),
  "at-c-1": lab(
    "One pair of knobs, two meters",
    "Both commands ramp up over one second. Change the second knob and watch the first meter respond as well.",
    [
      ["Input one", -4, 6, 0.5, 3],
      ["Input two", -4, 6, 0.5, 2],
    ],
    (a, b) => {
      const x = 2 * a + 0.5 * b,
        y = 0.3 * a + b;
      return trial(
        time(1, {
          "Meter one": [0, x],
          "Meter two": [0, y],
          "Input one": [0, a],
          "Input two": [0, b],
        }),
        {
          "First meter": x,
          "Second meter": y,
          "Cross effect on first": 0.5 * b,
        },
      );
    },
  ),
  "at-c-2": lab(
    "Let the second lamp compensate",
    "Lamp one adds a unit of light. A second loop gradually undoes the change at desk two. Set both cross gains close to one.",
    [
      ["Cross gain c", 0, 0.95, 0.05, 0.3],
      ["Cross gain d", 0, 0.95, 0.05, 0.4],
    ],
    (c, d) => {
      const gain = 1 / (1 - c * d);
      return trial(
        time(4, {
          "First desk": curve(4, (t) => 1 - c * d * lag(2, t)),
          "Second desk": curve(4, (t) => d * Math.exp(-2 * t)),
          "Fixed other lamp": level(1),
        }),
        {
          "Direct change": 1,
          "After compensation": 1 - c * d,
          "Relative gain": gain,
          "Cross relative gain": 1 - gain,
        },
      );
    },
  ),
  "at-c-4": lab(
    "Sweep the uncertainty band",
    "Raise uncertainty or resonance height until the largest product crosses one. Inspect both ends of the frequency range.",
    [
      ["Relative width", 0.05, 0.8, 0.05, 0.25],
      ["Peak gain", 1, 5, 0.25, 2],
      ["Peak location (rad/s)", 4, 20, 1, 10],
    ],
    (w, h, f) => {
      const t = curve(30, (x) => h / Math.sqrt(1 + ((x - f) / 2) ** 2));
      return trial(
        plot("Frequency (rad/s)", 30, {
          "Gain |T|": t,
          "Weight |W|": level(w),
          Product: t.map((v) => w * v),
          Threshold: level(1),
        }),
        {
          "Peak product": h * w,
          Bound: h * w < 1 ? "Below one" : "Not met",
          "Peak location": f,
        },
        "This example uses a constant uncertainty weight and an illustrative resonance envelope.",
      );
    },
  ),
  "at-c-5": lab(
    "Which peak wins after weighting?",
    "The slow band has a smaller raw error peak. Raise its importance and see where the highest weighted error occurs.",
    [
      ["Slow peak", 0.1, 1, 0.05, 0.5],
      ["Slow weight", 0.5, 5, 0.25, 3],
      ["Fast weight", 0.25, 2, 0.05, 0.8],
    ],
    (s, a, b) => {
      const peak = (x: number, f: number) =>
        Math.max(0, 1 - ((x - f) / 4) ** 2) ** 2;
      const y = curve(24, (x) => s * peak(x, 5) + peak(x, 18)),
        weighted = curve(24, (x) => s * a * peak(x, 5) + b * peak(x, 18));
      return trial(
        plot("Frequency (rad/s)", 24, {
          "Error gain": y,
          "Weighted gain": weighted,
          Threshold: level(1),
        }),
        {
          "Slow peak": s * a,
          "Fast peak": b,
          Largest: Math.max(s * a, b),
          "Worst band":
            Math.abs(s * a - b) < 1e-9 ? "Tie" : s * a > b ? "Slow" : "Fast",
        },
        "This sketch separates two frequency bands. The reading extends the same maximum test to multiple directions.",
      );
    },
  ),
  "at-c-6": lab(
    "Cancel the unwanted push",
    "Command two steps up. Its spillover arrives quickly. Try delaying the first pump or limiting its available correction.",
    [
      ["Cross gain", 0.1, 1, 0.05, 0.4],
      ["Second command", 1, 8, 0.5, 5],
      ["Correction limit", 0, 8, 0.5, 3],
      ["Extra lag (s)", 0, 1, 0.05, 0.2],
    ],
    (c, b, m, d) => {
      const u = Math.min(c * b, m),
        raw = curve(6, (t) => c * b * lag(5, t)),
        neg = curve(6, (t) => -u * lag(1 / (0.2 + d), t));
      return trial(
        time(6, {
          Spillover: raw,
          Correction: neg,
          "Net effect": raw.map((v, i) => v + neg[i]),
        }),
        { Needed: -c * b, "Available action": -u, "Settled change": c * b - u },
      );
    },
  ),
  "pi-a-3": lab(
    "Turn the nose or move sideways?",
    "Each force acts at a different distance from the centre. Try to balance the turns while keeping both forces positive.",
    [
      ["Front force (N)", 0, 2500, 50, 1500],
      ["Rear force (N)", 0, 2500, 50, 600],
      ["Yaw inertia", 900, 2700, 100, 1800],
    ],
    (a, b, j) => {
      const m = a * 1.2 - b * 1.5;
      return trial(
        time(2, {
          "Yaw rate (rad/s)": [0, (2 * m) / j],
          "With no rear force": [0, (2 * a * 1.2) / j],
        }),
        {
          "Front moment": a * 1.2,
          "Rear moment": -b * 1.5,
          "Total side force": a + b,
          "Yaw acceleration": m / j,
        },
        "The arms are 1.2 m and 1.5 m. This short illustration holds forces constant and starts with zero yaw rate.",
      );
    },
  ),
};
