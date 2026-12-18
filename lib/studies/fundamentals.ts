import {
  type Experiment,
  series,
  round,
  clip,
  normal,
  rms,
} from "./experiments";
export const fundamentals: Record<string, Experiment> = {
  cruise: {
    title: "Cruise control on a grade",
    task: "At 4 s the road rises. Compare proportional feedback with a grade estimate and with integral action. Lower the force limit until even perfect preview cannot restore speed.",
    knobs: [
      ["Uphill grade (%)", 0, 10, 0.5, 4],
      ["Mass (kg)", 900, 2400, 50, 1500],
      ["Available drive force (N)", 800, 4500, 100, 3000],
      ["Estimated grade (%)", 0, 10, 0.5, 4],
    ],
    run(grade, m, limit, preview) {
      const target = 20,
        b = 40,
        k = 350,
        ki = 75;
      function simulate(mode: number) {
        let v = target,
          I = 0;
        const force: number[] = [],
          speed: number[] = [];
        for (let i = 0; i <= 400; i++) {
          const e = target - v,
            g = i >= 80 ? (9.81 * m) / 100 : 0;
          const request =
            b * target +
            k * e +
            (mode === 1 ? g * preview : 0) +
            (mode === 2 ? I : 0);
          const applied = clip(request, 0, limit);
          speed.push(v);
          force.push(applied);
          if (mode === 2) I += 0.05 * (ki * e + 2 * (applied - request));
          v += (0.05 * (applied - b * v - g * grade)) / m;
        }
        return { force, speed };
      }
      const results = [0, 1, 2].map(simulate),
        names = ["P", "P + preview", "PI"];
      const required = b * target + (m * 9.81 * grade) / 100;
      return {
        plots: [
          {
            axis: "Time (s) · speed in m/s",
            end: 20,
            names: [...names, "Target"],
            lines: [...results.map((r) => r.speed), [20, 20]],
          },
          {
            axis: "Time (s) · drive force in N",
            end: 20,
            names,
            lines: results.map((r) => r.force),
          },
        ],
        metrics: [
          ["Force to hold 20 m/s", round(required, 1) + " N"],
          ["Reserve", round(limit - required, 1) + " N"],
          ["PI error at 20 s", round(target - results[2].speed[400]) + " m/s"],
        ],
        note:
          limit < required
            ? "The required steady force exceeds the drive limit. No gain can hold the target here."
            : "Integral action can remove a constant mismatch. Only the preview path knows about the hill at entry.",
      };
    },
  },
  bicycle: {
    title: "Steering a leaning bicycle",
    task: "Compare uncontrolled lean with steering into the fall. Lower speed and find where a previously stable gain loses authority. The linearized model stops being credible at large lean.",
    knobs: [
      ["Speed (m/s)", 1, 10, 0.5, 5],
      ["Steer per radian of lean", 0.1, 3, 0.1, 1.2],
      ["Rate feedback (s)", 0, 0.8, 0.02, 0.22],
      ["Initial lean (°)", 1, 8, 1, 4],
    ],
    run(v, k, d, initial) {
      const h = 0.9,
        L = 1.1,
        g = 9.81,
        authority = (v * v) / L;
      function sim(closed: boolean) {
        let angle = (initial * Math.PI) / 180,
          rate = 0;
        return series(401, () => {
          const y = (angle * 180) / Math.PI;
          if (Math.abs(y) < 15) {
            const steer = closed ? clip(k * angle + d * rate, -0.35, 0.35) : 0;
            rate += (0.005 * (g * angle - authority * steer)) / h;
            angle += 0.005 * rate;
          }
          return y;
        });
      }
      return {
        plots: [
          {
            axis: "Time (s) · lean in degrees",
            end: 2,
            names: ["With steering", "Free lean"],
            lines: [sim(true), sim(false)],
          },
        ],
        metrics: [
          ["Minimum proportional gain", round(g / authority)],
          ["Restoring coefficient", round((k * authority - g) / h) + " s⁻²"],
          ["Damping coefficient", round((d * authority) / h) + " s⁻¹"],
        ],
        note: "The trace freezes at ±15° to flag departure from the small-angle region. The model ignores trail, frame flex and wheel gyroscopic effects.",
      };
    },
  },
  observer: {
    title: "Control from position alone",
    task: "Watch the rate estimate converge from the wrong initial condition. Increase observer bandwidth, then add the same deterministic position noise. Compare accuracy and actuator effort.",
    knobs: [
      ["Observer pole rate (1/s)", 1, 35, 1, 8],
      ["Position noise σ (m)", 0, 0.04, 0.002, 0.01],
      ["Feedback pole rate (1/s)", 1, 8, 0.5, 3],
    ],
    run(w, sig, c) {
      const noise = normal(),
        dt = 0.002;
      let x = 0,
        v = 0.7,
        xh = 0,
        vh = 0;
      const vel: number[] = [],
        est: number[] = [],
        act: number[] = [],
        pos: number[] = [];
      for (let i = 0; i <= 2500; i++) {
        const residual = x + sig * noise() - xh,
          u = c * c * (1 - xh) - 2 * c * vh;
        if (i % 5 === 0) {
          vel.push(v);
          est.push(vh);
          act.push(u);
          pos.push(x);
        }
        x += dt * v + 0.5 * u * dt * dt;
        v += dt * u;
        xh += dt * (vh + 2 * w * residual);
        vh += dt * (u + w * w * residual);
      }
      return {
        plots: [
          {
            axis: "Time (s) · velocity (m/s)",
            end: 5,
            names: ["Actual", "Observer"],
            lines: [vel, est],
          },
          {
            axis: "Time (s) · acceleration (m/s²)",
            end: 5,
            names: ["Command"],
            lines: [act],
          },
        ],
        metrics: [
          ["Final position", round(pos.at(-1)!) + " m"],
          [
            "Rate RMSE after 2 s",
            round(rms(vel.slice(200).map((v, i) => v - est[i + 200]))),
          ],
          [
            "Peak acceleration",
            round(Math.max(...act.map(Math.abs))) + " m/s²",
          ],
        ],
        note: "A one-metre step drives a double integrator. The observer uses Euler integration at 500 Hz. Both simulated gains are continuous-time gains.",
      };
    },
  },
  nyquist: {
    title: "Count turns around the critical point",
    task: "Increase K through one. Follow the frequency marker from a negative frequency through zero to a positive one. Compare the encirclement with the actual closed-loop pole.",
    knobs: [
      ["Loop gain K", 0.2, 3, 0.05, 1.5],
      ["Frequency ω (rad/s)", -8, 8, 0.1, 1],
    ],
    run(k, w) {
      const a = series(361, (i) => (Math.PI * i) / 180);
      return {
        plots: [
          {
            axis: "Contour angle (degrees)",
            end: 360,
            names: ["Real L", "Imaginary L"],
            lines: [
              a.map((v) => (k * (Math.cos(v) - 1)) / 2),
              a.map((v) => (k * Math.sin(v)) / 2),
            ],
          },
        ],
        metrics: [
          ["Clockwise N", k === 1 ? "On −1" : k > 1 ? "−1" : "0"],
          ["Closed pole", round(1 - k)],
          ["Distance to −1", round(Math.min(1, Math.abs(k - 1)))],
          [
            "At marker",
            round(-k / (1 + w * w), 2) +
              (w <= 0 ? " + " : " − ") +
              round((k * Math.abs(w)) / (1 + w * w), 2) +
              "j",
          ],
        ],
        note:
          "Orange marks −1. The blue dot is L(jω). The upper arc corresponds to negative frequencies. " +
          (k === 1
            ? "A pole lies at the origin. The usual encirclement count is undefined."
            : k > 1
              ? "One counterclockwise turn cancels the one unstable open-loop pole in the count."
              : "No encirclement. The open-loop unstable pole leaves one unstable closed-loop pole."),
      };
    },
  },
  loop: {
    title: "Shape a loop with delay",
    task: "Raise gain and compare the measured crossover with the phase margin. Add pure delay without changing the magnitude. Find the gain where sensitivity peaks sharply.",
    knobs: [
      ["Loop gain K", 0.2, 10, 0.1, 2],
      ["Pole time constant τ (s)", 0.05, 1, 0.05, 0.25],
      ["Delay (ms)", 0, 500, 5, 60],
    ],
    run(k, t, d) {
      const w = series(501, (i) => 10 ** (-2 + (4 * i) / 500));
      const mag = w.map((v) => k / (v * Math.hypot(1, v * t)));
      const phase = w.map(
        (v) => -90 - ((Math.atan(v * t) + (v * d) / 1000) * 180) / Math.PI,
      );
      const sensitivity = mag.map(
        (v, i) =>
          1 /
          Math.hypot(
            1 + v * Math.cos((phase[i] * Math.PI) / 180),
            v * Math.sin((phase[i] * Math.PI) / 180),
          ),
      );
      const wc = Math.sqrt(
        (Math.sqrt(1 + 4 * t * t * k * k) - 1) / (2 * t * t),
      );
      const pm = 90 - ((Math.atan(wc * t) + (wc * d) / 1000) * 180) / Math.PI;
      const axis = "log₁₀ ω · rad/s";
      return {
        plots: [
          {
            axis,
            start: -2,
            end: 2,
            names: ["Loop (dB)", "Sensitivity (dB)", "0 dB"],
            lines: [
              mag.map((v) => 20 * Math.log10(v)),
              sensitivity.map((v) => 20 * Math.log10(v)),
              [0, 0],
            ],
          },
          {
            axis,
            start: -2,
            end: 2,
            names: ["Phase (°)", "−180°"],
            lines: [phase, [-180, -180]],
          },
        ],
        metrics: [
          ["Crossover", round(wc) + " rad/s"],
          ["Phase margin", round(pm, 1) + "°"],
          ["Peak |S| on grid", round(Math.max(...sensitivity))],
        ],
        note:
          pm <= 0
            ? "The nominal closed loop is marginal or unstable. These frequency samples no longer describe a stable steady response."
            : "The peak is an estimate on a finite log grid. Check stability before interpreting attenuation.",
      };
    },
  },
  windup: {
    title: "Release from saturation",
    task: "The command asks for 1.5 units, then drops to 0.4 at 5 s. Compare the accumulated integral state and recovery with two anti-windup methods.",
    knobs: [
      ["Limit", 0.5, 2, 0.1, 1],
      ["Integral gain", 0.5, 6, 0.25, 2],
      ["Tracking time (s)", 0.1, 3, 0.1, 0.4],
    ],
    run(limit, ki, tt) {
      function simulate(mode: number) {
        let y = 0,
          z = 0;
        const out: number[] = [],
          store: number[] = [];
        for (let i = 0; i <= 600; i++) {
          const e = (i < 250 ? 1.5 : 0.4) - y,
            raw = 2 * e + z,
            u = clip(raw, 0, limit);
          out.push(y);
          store.push(z);
          if (mode !== 1 || (raw - u) * e <= 0)
            z += 0.02 * (ki * e + (mode === 2 ? (u - raw) / tt : 0));
          y += (1 - Math.exp(-0.02)) * (u - y);
        }
        return { out, store };
      }
      const names = ["Plain PI", "Conditional", "Back-calculation"],
        r = [0, 1, 2].map(simulate);
      return {
        plots: [
          {
            axis: "Time (s) · output",
            end: 12,
            names: [...names, "Reference"],
            lines: [
              ...r.map((a) => a.out),
              series(601, (i) => (i < 250 ? 1.5 : 0.4)),
            ],
          },
          {
            axis: "Time (s) · stored I contribution",
            end: 12,
            names,
            lines: r.map((a) => a.store),
          },
        ],
        metrics: r.map((a, i) => [
          names[i] + " I at release",
          round(a.store[250]),
        ]),
        note: "The first-order plant has unit gain and a one-second time constant. The raw demand is clipped before entering the plant.",
      };
    },
  },
};
