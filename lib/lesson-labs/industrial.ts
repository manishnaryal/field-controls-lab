import {
  lab,
  trial,
  time,
  curve,
  plot,
  series,
  level,
  normal,
  clip,
  round,
  type Experiment,
} from "./graph";
export const industrial: Record<string, Experiment> = {
  "pi-d-1": lab(
    "Find the faulty meter",
    "The reference sweeps upward. Adjust the bias and gain so two faulty readings agree at one point. See where the frozen sensor stops responding.",
    [
      ["Offset", -4, 4, 0.25, 2],
      ["Gain", 0.5, 2, 0.05, 1.4],
      ["Freeze at", 1, 10, 0.5, 6],
    ],
    (b, g, f) =>
      trial(
        plot("Reference", 12, {
          Correct: [0, 12],
          Bias: [b, 12 + b],
          Gain: [0, 12 * g],
          Freeze: curve(12, (t) => Math.min(t, f)),
        }),
        {
          "At 5 · offset": 5 + b,
          "At 5 · gain": 5 * g,
          "At 10 · offset": 10 + b,
          "At 10 · gain": 10 * g,
        },
      ),
  ),
  "pi-d-2": lab(
    "Separate a lasting change from scatter",
    "A bias appears at sample 50. Count alerts before and after it appears. Use the same random pattern while varying the threshold.",
    [
      ["Noise spread", 0.5, 4, 0.25, 2],
      ["Bias", 0, 10, 0.5, 3],
      ["Alert threshold", 1, 5, 0.25, 3],
    ],
    (s, b, u) => {
      const random = normal(),
        gaps = series(100, (i) => Math.abs(random() + (i >= 50 ? b / s : 0))),
        alerts = (start: number) =>
          gaps.slice(start, start + 50).filter((v) => v > u).length;
      return trial(
        plot("Sample", 99, {
          "Gap in spread units": gaps,
          Threshold: level(u),
        }),
        {
          "Early alerts": alerts(0),
          "Later alerts": alerts(50),
          "Bias in spread units": b / s,
        },
      );
    },
  ),
  "pi-d-3": lab(
    "Could the signal change that fast?",
    "Slide the time between readings. The dashed bounds mark the largest change allowed by this example at each interval.",
    [
      ["Observed change", -8, 8, 0.25, 3],
      ["Interval (ms)", 10, 200, 5, 50],
      ["Model rate limit", 10, 100, 5, 40],
    ],
    (a, t, v) =>
      trial(
        plot("Interval (ms)", 200, {
          "Observed change": level(a),
          "Upper bound": [0, 0.2 * v],
          "Lower bound": [0, -0.2 * v],
          "At current interval": [0, (a * 200) / t],
        }),
        {
          "Observed rate": (1000 * a) / t,
          "Allowed change": (v * t) / 1000,
          Check: Math.abs(a) * 1000 > v * t ? "Investigate" : "Within range",
        },
        "The purple line has the observed slope. Its crossing with the blue line marks the pair of readings.",
      ),
  ),
  "pi-d-4": lab(
    "Step through a persistence counter",
    "An early pair of bad checks clears. A longer burst begins at tick 8. The example stays in reduced mode after the first trip.",
    [
      ["Required checks", 1, 6, 1, 4],
      ["Tick (ms)", 5, 50, 5, 20],
      ["Second burst length", 1, 9, 1, 5],
    ],
    (n, dt, w) => {
      let count = 0,
        first = -1;
      const bad = series(21, (i) =>
          Number(i === 2 || i === 3 || (i >= 8 && i < 8 + w)),
        ),
        counter = bad.map((v, i) => {
          count = v ? Math.min(n, count + 1) : 0;
          if (count === n && first === -1) first = i;
          return count;
        });
      return trial(
        plot("Elapsed time (ms)", 20 * dt, {
          Count: counter,
          Threshold: level(n),
          "Bad check (1)": bad,
          "Reduced mode (1)": bad.map((_, i) =>
            Number(first >= 0 && i >= first),
          ),
        }),
        {
          "Window (ms)": n * dt,
          "First to last (ms)": (n - 1) * dt,
          "Mode change": first < 0 ? "None" : first * dt + " ms",
        },
      );
    },
  ),
  "pi-d-5": lab(
    "Compare two endurance logs",
    "Drag the total hours for test A. Both lines show counts scaled by exposure. Compare them over the first 50 hours.",
    [
      ["Events in A", 0, 10, 1, 4],
      ["Hours in A", 50, 400, 10, 200],
      ["Events in B", 0, 10, 1, 2],
      ["Hours in B", 50, 300, 10, 50],
    ],
    (a, t, b, s) =>
      trial(
        plot("Exposure (hours)", 50, {
          "A · scaled count": [0, (50 * a) / t],
          "B · scaled count": [0, (50 * b) / s],
        }),
        {
          "A per hour": round(a / t, 4),
          "B per hour": round(b / s, 4),
          "Higher rate": a * s === b * t ? "Equal" : a * s > b * t ? "A" : "B",
        },
        "The lines compare the observed rates over equal exposure. They do not show actual event timestamps or estimate a safety rating.",
      ),
  ),
  "pi-d-6": lab(
    "Follow the status changes",
    "The toy model has 120 ms available. Recognition, delivery and completion are separate milestones. Add a network wait and inspect the last edge.",
    [
      ["Detection (ms)", 10, 100, 5, 60],
      ["Extra wait (ms)", 0, 50, 5, 0],
      ["Reaction (ms)", 10, 100, 5, 40],
    ],
    (a, d, b) => {
      const step = (v: number) => curve(250, (t) => Number(t >= v), 0, 500);
      return trial(
        plot("Time from fault (ms)", 250, {
          Detected: step(a),
          Delivered: step(a + d).map((v) => 0.75 * v),
          Completed: step(a + d + b).map((v) => v * 0.5),
          Deadline: step(120).map((v) => v * 0.25),
        }),
        {
          "Recognized (ms)": a,
          "Action starts (ms)": a + d,
          "Completed (ms)": a + d + b,
          "Time left (ms)": 120 - a - d - b,
        },
        "Read the time of each rising edge. Heights are separated for visibility. These numbers apply only to this classroom example.",
      );
    },
  ),
  "pi-f-1": lab(
    "Double area, then pressure",
    "The blue line widens the opening. The orange line raises pressure instead. Compare the flow at twice the original setting.",
    [
      ["Opening (mm²)", 1, 10, 0.5, 4],
      ["Pressure drop (MPa)", 0.5, 8, 0.5, 3],
    ],
    (a, p) => {
      const v = Math.sqrt((2 * p * 1e6) / 850),
        q = 0.62 * 0.06 * a * v;
      return trial(
        plot("Factor applied to one setting", 4, {
          "Scale area (L/min)": [0, 4 * q],
          "Scale pressure (L/min)": curve(4, (t) => q * Math.sqrt(t)),
        }),
        {
          "Stream term (m/s)": v,
          "Flow (L/min)": q,
          "Double area": q * 2,
          "Double drop": q * Math.SQRT2,
        },
      );
    },
  ),
  "pi-f-2": lab(
    "Fill a narrow and a wide cylinder",
    "Compare distance after equal amounts of oil. Move the time marker to see how far each piston has travelled.",
    [
      ["Flow (L/min)", 1, 20, 1, 12],
      ["Piston area (cm²)", 10, 40, 1, 20],
      ["Elapsed time (s)", 0.1, 3, 0.1, 2],
    ],
    (q, a, t) => {
      const v = q / (6 * a);
      return trial(
        time(t, {
          "Selected area (m)": [0, v * t],
          "Twice the area (m)": [0, (v * t) / 2],
        }),
        {
          "Volume (cm³)": (q * t * 1000) / 60,
          "Speed (m/s)": v,
          "Travel (m)": v * t,
        },
      );
    },
  ),
  "pi-f-3": lab(
    "Trace the outward and return strokes",
    "Increase the gap between the two opening thresholds. Compare the two heights at the same input, away from the reversal points.",
    [
      ["Opening threshold (%)", 1, 20, 1, 8],
      ["Threshold separation (%)", 0, 10, 0.5, 0],
      ["Probe (%)", 0, 40, 1, 20],
    ],
    (d, h, u) => {
      const gap = Math.min(h, d),
        up = (x: number) => Math.max(0, x - d),
        down = (x: number) => Math.max(0, Math.min(40 - d, x - d + gap));
      return trial(
        plot("Command (%)", 40, {
          "Increasing opening": curve(40, up),
          "Returning opening": curve(40, down),
          "Ideal without gap": [0, 40],
        }),
        {
          "Outward at probe": up(u),
          "Return at probe": down(u),
          Difference: down(u) - up(u),
        },
        "The return threshold cannot go below zero in this simplified sweep. The output is limited to the maximum opening reached on the way up.",
      );
    },
  ),
  "pi-f-4": lab(
    "Subtract the opposing forces",
    "Return pressure acts on two thirds of the piston area in this example. See how much push is left for the load.",
    [
      ["Drive pressure (MPa)", 1, 10, 0.25, 5],
      ["Face area (cm²)", 6, 24, 1, 12],
      ["Return pressure (MPa)", 0, 4, 0.25, 1],
      ["Opposing load (N)", 0, 7000, 250, 4500],
    ],
    (p, a, r, w) => {
      const force = p * a * 100,
        back = (r * a * 200) / 3;
      return trial(
        plot("Drive pressure (MPa)", 10, {
          "Forward (N)": [0, 1000 * a],
          "Opposing (N)": level(w + back),
          "Net (N)": [-w - back, 1000 * a - w - back],
        }),
        {
          Forward: force,
          "Back pressure force": back,
          "Net force": force - back - w,
          "Balance pressure": (w + back) / a / 100,
        },
      );
    },
  ),
  "pi-f-5": lab(
    "Share one pump between two requests",
    "The boom is moving first. At two seconds the bucket joins. At five seconds the bucket stops. Follow the boom flow while its command stays fixed.",
    [
      ["Boom (L/min)", 5, 40, 1, 24],
      ["Bucket (L/min)", 0, 35, 1, 16],
      ["Pump (L/min)", 5, 60, 1, 30],
    ],
    (a, b, p) => {
      const share = Math.min(1, p / (a + b)),
        on = (t: number) => t >= 2 && t < 5;
      return trial(
        time(7, {
          Boom: curve(7, (t) => (on(t) ? a * share : Math.min(a, p))),
          Bucket: curve(7, (t) => (on(t) ? b * share : 0)),
          Total: curve(7, (t) => Math.min(p, a + (on(t) ? b : 0))),
          "Pump ceiling": level(p),
        }),
        {
          "Delivered share": share,
          "Boom together": a * share,
          "Bucket together": b * share,
          "Unused capacity": Math.max(0, p - a - b),
        },
      );
    },
  ),
  "pi-f-6": lab(
    "Can the piston close the final gap?",
    "The target is 10 mm. The model delivers 0.5 mm/s for each active percentage point. Watch what happens as the valve enters its deadband.",
    [
      ["Gain (%/mm)", 1, 10, 0.5, 3],
      ["Deadband (%)", 0, 10, 1, 6],
      ["Maximum request (%)", 10, 60, 5, 30],
    ],
    (k, d, m) => {
      const run = (gap: number) => {
        let x = 0;
        return series(801, () => {
          const point = x;
          x += 0.005 * clip(k * (10 - x) - gap, 0, m - gap);
          return point;
        });
      };
      const path = run(d);
      return trial(
        [
          time(8, {
            "Position (mm)": path,
            "No deadband": run(0),
            Target: level(10),
          }),
          time(8, {
            "Raw command (%)": path.map((y) => k * (10 - y)),
            "Applied command (%)": path.map((y) => Math.min(m, k * (10 - y))),
            Threshold: level(d),
          }),
        ],
        {
          "Edge gap (mm)": d / k,
          "After 8 s (mm)": path.at(-1)!,
          "Remaining error": 10 - path.at(-1)!,
        },
      );
    },
  ),
};
