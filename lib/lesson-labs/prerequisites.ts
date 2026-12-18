import {
  curve,
  lab,
  level,
  plot,
  series,
  time,
  trial,
  turn,
  deg,
  type Experiment,
} from "./graph";
import { driveStep, poles } from "../simulations/classical";

export const prerequisites: Record<string, Experiment> = {
  "f-0-1": lab(
    "Calibrate a tank gauge",
    "Set a known water height. Compare the calibrated result with the percentage obtained by dividing the voltage by its reading at full height.",
    [
      ["Water height (cm)", 0, 100, 1, 50],
      ["Empty reading (V)", 0, 3, 0.1, 1],
      ["Sensitivity (V/cm)", 0.01, 0.08, 0.01, 0.04],
    ],
    (x, offset, k) => {
      const volts = (h: number) => offset + k * h;
      const wrong = (h: number) => (100 * volts(h)) / volts(100);
      return trial(
        plot("True height (cm) · estimated height (cm)", 100, {
          Calibrated: curve(100, (h) => (volts(h) - offset) / k),
          "Using full voltage": curve(100, wrong),
          "Selected height": level(x),
        }),
        {
          "Sensor reading (V)": volts(x),
          "Correct height (cm)": (volts(x) - offset) / k,
          "Using full voltage (cm)": wrong(x),
        },
      );
    },
  ),
  "f-0-2": lab(
    "Race two bicycles",
    "One cyclist accelerates evenly from rest, then cruises. The other rides at the final speed from the start. Read the same instant on both graphs.",
    [
      ["Final speed (m/s)", 1, 10, 0.5, 6],
      ["Time to reach speed (s)", 1, 6, 0.5, 4],
    ],
    (v, r) => {
      const distance = (t: number) =>
        t <= r ? (v * t * t) / (2 * r) : v * (t - r / 2);
      return trial(
        [
          time(7, {
            "Rider speed (m/s)": curve(7, (t) => v * Math.min(1, t / r)),
            "Constant speed (m/s)": level(v),
          }),
          time(7, {
            "Rider distance (m)": curve(7, distance),
            "Constant rider (m)": curve(7, (t) => v * t),
          }),
        ],
        {
          "Initial acceleration (m/s²)": v / r,
          "Distance on ramp (m)": distance(r),
          "Distance at 7 s (m)": distance(7),
        },
      );
    },
  ),
  "f-0-3": lab(
    "Read a cooling curve",
    "Compare the gap above room temperature with a sensor whose time constant is one second. Find the time at which only one eighth of the gap remains.",
    [
      ["Starting gap (°C)", 10, 80, 5, 40],
      ["Time constant (s)", 0.5, 5, 0.1, 2],
    ],
    (x, tau) =>
      trial(
        time(12, {
          "Gap (°C)": curve(12, (t) => x * Math.exp(-t / tau)),
          "One-second sensor (°C)": curve(12, (t) => x * Math.exp(-t)),
          "One eighth": level(x / 8),
        }),
        {
          "Gap at 2 s (°C)": x * Math.exp(-2 / tau),
          "Half-life (s)": tau * Math.log(2),
          "Time to one eighth (s)": tau * Math.log(8),
        },
      ),
  ),
  "f-0-4": lab(
    "Turn a robot arm",
    "Turn the arm from right to left. Compare the tip with the projected lengths and find the angle at which both components are equal.",
    [
      ["Arm length (cm)", 20, 100, 5, 80],
      ["Angle (°)", 0, 180, 1, 60],
    ],
    (l, a) => {
      const x = (theta: number) => l * Math.cos(theta * deg),
        y = (theta: number) => l * Math.sin(theta * deg);
      return trial(
        plot("Arm angle (degrees) · projection (cm)", 180, {
          Horizontal: curve(180, x),
          Vertical: curve(180, y),
          "Selected height": level(y(a)),
        }),
        {
          "Horizontal (cm)": x(a),
          "Vertical (cm)": y(a),
          "Angle (rad)": a * deg,
        },
      );
    },
  ),
  "f-0-5": lab(
    "Add two sound waves",
    "Delay one wave without changing its amplitude. Try to make the sum flat. Then change frequency while keeping that same delay.",
    [
      ["Frequency (Hz)", 1, 10, 0.5, 5],
      ["Delay (ms)", 0, 250, 5, 50],
    ],
    (f, d) => {
      const wave = (t: number) => Math.sin(turn * f * t),
        delay = d / 1000;
      return trial(
        time(0.6, {
          "First wave": curve(0.6, wave),
          "Delayed wave": curve(0.6, (t) => wave(t - delay)),
          Sum: curve(0.6, (t) => wave(t) + wave(t - delay)),
        }),
        {
          "Period (ms)": 1000 / f,
          "Lag (°)": 360 * f * delay,
          "Amplitude of sum": 2 * Math.abs(Math.cos(Math.PI * f * delay)),
        },
      );
    },
  ),
  "f-0-6": lab(
    "Push two trolleys",
    "Each starts at 1 m/s. The second has twice the mass. Compare speeds after three seconds. A stopped trolley stays at rest in this experiment.",
    [
      ["Push (N)", 0, 30, 1, 18],
      ["Resistance (N)", 0, 15, 1, 8],
      ["First mass (kg)", 2, 15, 1, 5],
    ],
    (f, r, m) => {
      const a = (f - r) / m,
        speed = (t: number) => Math.max(0, 1 + a * t);
      return trial(
        time(3, {
          "First speed (m/s)": curve(3, speed),
          "Twice the mass (m/s)": curve(3, (t) => speed(t / 2)),
        }),
        {
          "Net force while rolling (N)": f - r,
          "Initial acceleration (m/s²)": a,
          "First speed at 3 s (m/s)": speed(3),
        },
      );
    },
  ),
  "f-0-7": lab(
    "Move a weight along an arm",
    "Compare accelerating a load about a vertical shaft with holding it out against gravity on a horizontal hinge. Ignore the weight of the arm.",
    [
      ["Mass (kg)", 0.5, 5, 0.5, 2],
      ["Distance (m)", 0.1, 1, 0.05, 0.5],
      ["Angular acceleration (rad/s²)", 1, 12, 0.5, 4],
    ],
    (m, r, a) => {
      const spin = (x: number) => m * x * x * a,
        hold = (x: number) => m * 9.81 * x;
      return trial(
        plot("Distance (m) · torque (N·m)", 1, {
          "Spin up": curve(1, spin),
          "Hold against gravity": curve(1, hold),
          "Selected spin torque": level(spin(r)),
        }),
        {
          "Inertia (kg·m²)": m * r * r,
          "Spin torque (N·m)": spin(r),
          "Holding torque (N·m)": hold(r),
        },
      );
    },
  ),
  "f-0-8": lab(
    "Exchange motion and spring energy",
    "A one-kilogram platform starts from rest on a 100 N/m spring. Track where each joule goes. Raise damping and compare the mechanical total with heat released.",
    [
      ["Release distance (cm)", 2, 20, 1, 10],
      ["Damping (N·s/m)", 0, 12, 0.5, 1],
    ],
    (cm, d) => {
      // Exact free response for the underdamped range offered above.
      const x0 = cm / 100,
        h = d / 2,
        w = Math.sqrt(100 - h * h),
        initial = 50 * x0 * x0;
      const spring = curve(
        3,
        (t) => 50 * (x0 * (1 - driveStep(100, d, t))) ** 2,
        0,
        600,
      );
      const motion = curve(
        3,
        (t) => 0.5 * ((100 * x0 * Math.exp(-h * t) * Math.sin(w * t)) / w) ** 2,
        0,
        600,
      );
      const total = motion.map((v, i) => v + spring[i]);
      return trial(
        time(3, {
          "Spring (J)": spring,
          "Motion (J)": motion,
          "Mechanical total (J)": total,
          "Heat released (J)": total.map((v) => Math.max(0, initial - v)),
        }),
        {
          "Initial energy (J)": initial,
          "First peak speed (m/s)": Math.sqrt(2 * Math.max(...motion)),
          "Energy left at 3 s (J)": total.at(-1)!,
        },
      );
    },
  ),
  "f-0-9": lab(
    "Follow power through a motor",
    "Use a 12 V supply with a back-voltage constant of 0.1 V per rad/s and a torque constant of 0.1 N·m per ampere. Each speed is a separate steady operating point.",
    [
      ["Speed (rad/s)", 0, 120, 1, 80],
      ["Resistance (Ω)", 1, 6, 0.5, 2],
    ],
    (speed, r) => {
      const current = (s: number) => (12 - 0.1 * s) / r;
      const input = (s: number) => 12 * current(s),
        heat = (s: number) => current(s) ** 2 * r,
        shaft = (s: number) => 0.1 * current(s) * s;
      return trial(
        plot("Speed (rad/s) · power (W)", 120, {
          Supply: curve(120, input),
          Heat: curve(120, heat),
          Shaft: curve(120, shaft),
          "Selected shaft power": level(shaft(speed)),
        }),
        {
          "Current (A)": current(speed),
          "Torque (N·m)": 0.1 * current(speed),
          "Shaft power (W)": shaft(speed),
          "Heat (W)": heat(speed),
        },
      );
    },
  ),
  "f-0-10": lab(
    "Trade piston speed for force",
    "Compare equal-area pistons supplied at an ideal flow and pressure difference. The two graphs use different units. Read the selected operating point below.",
    [
      ["Pressure difference (MPa)", 0.5, 5, 0.5, 2],
      ["Flow (L/min)", 1, 30, 1, 12],
      ["Piston area (cm²)", 5, 30, 1, 10],
    ],
    (p, q, a) => {
      const force = (x: number) => p * 100 * x,
        speed = (x: number) => q / (6 * x);
      return trial(
        [
          plot(
            "Area (cm²) · force (N)",
            30,
            { Force: curve(30, force, 5), "Selected force": level(force(a)) },
            5,
          ),
          plot(
            "Area (cm²) · speed (m/s)",
            30,
            { Speed: curve(30, speed, 5), "Selected speed": level(speed(a)) },
            5,
          ),
        ],
        {
          "Force (N)": force(a),
          "Speed (m/s)": speed(a),
          "Power (W)": force(a) * speed(a),
        },
      );
    },
  ),
  "f-0-11": lab(
    "Read the motion from the roots",
    "The mass starts one metre from equilibrium with zero velocity. Find the smallest damping that avoids crossing zero for this release.",
    [
      ["Damping coefficient b", 0, 10, 0.1, 5],
      ["Stiffness coefficient c", 1, 16, 1, 4],
    ],
    (b, c) => {
      const [a, z] = poles(c, b);
      return trial(
        time(6, {
          "Position (m)": curve(6, (t) => 1 - driveStep(c, b, t)),
          "Critical damping (m)": curve(
            6,
            (t) => 1 - driveStep(c, 2 * Math.sqrt(c), t),
          ),
          Equilibrium: level(0),
        }),
        {
          Discriminant: b * b - 4 * c,
          "Critical b": 2 * Math.sqrt(c),
          "Real part 1": a.re,
          "Real part 2": z.re,
        },
        a.im
          ? "The roots have opposite imaginary parts. The platform swings through its centre."
          : a.re === z.re
            ? "The roots coincide."
            : "Two real roots give a smooth return for this release.",
      );
    },
  ),
  "f-0-12": lab(
    "Repeat a correction",
    "Start with a gap of 16 mm. At each tick multiply the gap by p, then add the disturbance. Only whole ticks are updates.",
    [
      ["Multiplier p", -1.1, 1.1, 0.05, 0.5],
      ["Added gap per tick (mm)", 0, 4, 0.5, 1],
    ],
    (p, u) => {
      let x = 16;
      const values = series(13, (i) => {
        if (i) x = p * x + u;
        return x;
      });
      return trial(
        plot("Tick · gap (mm)", 12, {
          "With disturbance": values,
          "Without disturbance": series(13, (i) => 16 * p ** i),
          Zero: level(0),
        }),
        {
          "First update (mm)": values[1],
          "Third update (mm)": values[3],
          "After 12 updates (mm)": values[12],
        },
      );
    },
  ),
  "f-0-13": lab(
    "Compare two directions",
    "The two motors affect one another equally. Try equal commands and opposite commands to see which direction loses authority as coupling increases.",
    [
      ["Coupling", 0, 1, 0.01, 0.5],
      ["Command size", 0.5, 5, 0.5, 1],
    ],
    (c, u) =>
      trial(
        plot("Coupling · first output", 1, {
          "Equal commands": curve(1, (x) => u * (1 + x)),
          "Opposite commands": curve(1, (x) => u * (1 - x)),
          "Selected opposite output": level(u * (1 - c)),
        }),
        {
          Determinant: 1 - c * c,
          "Equal output": u * (1 + c),
          "Opposite output": u * (1 - c),
          "Opposite command for +1": c === 1 ? "Impossible" : 1 / (1 - c),
        },
      ),
  ),
  "f-0-14": lab(
    "Separate bias from spread",
    "The true position stays at 10 m. The simulated sensor alternates either side of its mean. Read the individual errors before looking at the scores.",
    [
      ["Bias (m)", -3, 3, 0.25, 1],
      ["Standard deviation (m)", 0, 3, 0.25, 1],
    ],
    (bias, sigma) => {
      const y = series(12, (i) => 10 + bias + (i % 2 ? 1 : -1) * sigma);
      return trial(
        plot(
          "Reading number · position (m)",
          12,
          { Reading: y, "True mark": level(10), Mean: level(10 + bias) },
          1,
        ),
        {
          "Mean (m)": 10 + bias,
          "Variance (m²)": sigma ** 2,
          "RMSE (m)": Math.hypot(bias, sigma),
        },
      );
    },
  ),
  "f-0-15": lab(
    "Find the cheapest allowed move",
    "Minimise the sum of the two costs for a target of eight. The horizontal line shows the score at the best allowed command. Read both choices below.",
    [
      ["Effort weight", 0, 4, 0.1, 1],
      ["Maximum move", 0, 8, 0.25, 3],
    ],
    (weight, limit) => {
      const free = 8 / (1 + weight),
        best = Math.min(free, limit),
        miss = (x: number) => (8 - x) ** 2,
        effort = (x: number) => weight * x * x,
        cost = (x: number) => miss(x) + effort(x);
      return trial(
        plot("Command · cost", 8, {
          Miss: curve(8, miss),
          Effort: curve(8, effort),
          Total: curve(8, cost),
          "Best allowed cost": level(cost(best)),
        }),
        {
          "Free optimum": free,
          "Best allowed move": best,
          "Minimum feasible cost": cost(best),
          "Extra cost of limit": cost(best) - cost(free),
        },
      );
    },
  ),
};
