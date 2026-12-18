"use client";
import { plan, phaseTrace, fitStep } from "@/lib/simulations/learning";
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import type { Lesson } from "@/lib/course";
import { models, fmt } from "@/lib/models";
import { Plot, Slider } from "./Plot";
import { RobotLab } from "./RobotLab";
import {
  defaultRealWorldPidParams,
  runRealWorldPidSimulation,
} from "@/lib/simulations/realWorldPid";
function Explorer({ l }: { l: Lesson }) {
  const m = models[l.model];
  const [a, A] = useState(m.av),
    [b, B] = useState(m.bv);
  const start = m.count ? 1 : m.av / 10,
    end = m.max[0],
    value = m.calc(a, b);
  const curve = Array.from({ length: 121 }, (_, i) =>
    m.calc(start + (i / 120) * (end - start), b),
  );
  const pole = l.model === "f-a-5",
    response = l.model === "f-a-4" || pole;
  const sigma = pole ? a : a * b,
    freq = pole ? b : b * Math.sqrt(1 - a * a);
  const step = Array.from(
    { length: 301 },
    (_, i) =>
      1 -
      Math.exp((-sigma * i) / 50) *
        (Math.cos((freq * i) / 50) +
          (sigma / freq) * Math.sin((freq * i) / 50)),
  );
  const special = l.model === "f-a-1";
  const gain = l.model === "f-b-2";
  const discrete = l.model === "f-c-6";
  const first = l.model === "at-d-2";
  const plot = special ? (
    <Plot
      names={["Speed from rest (rad/s)"]}
      lines={[[0, value * 5]]}
      end={5}
    />
  ) : response ? (
    <Plot lines={[step, [1, 1]]} names={["Unit step", "Target"]} end={6} />
  ) : gain ? (
    <Plot
      lines={[curve, curve.map((v) => b - v)]}
      names={["S × disturbance", "T × disturbance"]}
      start={start}
      end={end}
      axis={m.a}
    />
  ) : discrete ? (
    <Plot
      lines={[
        curve,
        curve.map((_, i) =>
          Math.exp((-(start + (i / 120) * (end - start)) * b) / 1000),
        ),
      ]}
      names={["Tustin", "Exact ZOH"]}
      start={start}
      end={end}
      axis={m.a}
    />
  ) : first ? (
    <Plot
      lines={[curve.map((_, i) => a * (1 - Math.exp(-i / 30)))]}
      names={["Output at fixed τ = 1 s"]}
      end={4}
    />
  ) : (
    <Plot
      lines={[curve]}
      names={[m.y]}
      axis={m.a}
      start={start}
      end={end}
      dot={[a, value]}
    />
  );
  return (
    <>
      <div className="between">
        <b>{m.y}</b>
        <strong className="blue">{fmt(value)}</strong>
      </div>
      {pole && (
        <svg
          className="arm-canvas"
          viewBox="0 0 300 112"
          style={{ touchAction: "none", cursor: "crosshair" }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!e.buttons) return;
            const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
              e.currentTarget.getScreenCTM()!.inverse(),
            );
            A(Math.max(0.2, Math.min(5, (250 - p.x) / 43)));
            B(Math.min(12.5, Math.max(0.5, Math.abs(p.y - 56) / 4)));
          }}
        >
          <path stroke="#768fab" d="M10 56H290 M250 5V106" />
          <text x="8" y="17" fontSize="9">
            Drag a pole
          </text>
          <text x="257" y="12" fontSize={9}>
            Im
          </text>
          <text x="277" y="68" fontSize={9}>
            Re
          </text>
          {[-1, 1].map((k) => (
            <text
              key={k}
              x={250 - a * 43}
              y={62 + k * b * 4}
              textAnchor="middle"
              fontSize={20}
              fill="#1561e8"
            >
              ×
            </text>
          ))}
        </svg>
      )}
      {!m.count && plot}
      <div className="controls">
        <Slider
          name={m.a}
          min={start}
          max={end}
          step={m.count ? 1 : m.av / 50}
          v={a}
          set={A}
        />
        <Slider
          name={m.b}
          min={m.count ? 1 : m.bv / 10}
          max={m.max[1]}
          step={m.count ? 1 : m.bv / 50}
          v={b}
          set={B}
        />
      </div>
      {m.count && (
        <p>
          Planar Grübler count with one additional ground link and independent
          revolute joints.{" "}
          {value < 0 ? "These constraints cannot all be independent." : ""}
        </p>
      )}
      {l.model === "at-c-2" && (
        <p>
          Relative gain array · [{fmt(value)}, {fmt(1 - value)}] [
          {fmt(1 - value)}, {fmt(value)}]
        </p>
      )}
      {l.model === "f-a-6" && (
        <p>
          Closed-loop poles · {fmt(-b / 2)} ± {b * b >= 4 * a ? "" : "j"}
          {fmt(Math.sqrt(Math.abs(b * b - 4 * a)) / 2)}
        </p>
      )}
      {l.model === "pi-c-4" && (
        <p>
          Correction assumes a 1 s tracking time and the applied signal shown.
          Above the request, a positive correction would represent externally
          forced actuation.
        </p>
      )}
      {l.model === "f-c-1" && (
        <p>
          Nyquist frequency {fmt(b / 2)} Hz ·{" "}
          {a > b / 2 ? "Aliased" : "In band"}
        </p>
      )}
    </>
  );
}
function Extra({ id }: { id: string }) {
  const [a, A] = useState(4),
    [b, B] = useState(2),
    [rate, R] = useState(100);
  if (id === "at-b-2") {
    const trace = phaseTrace(a - 2, b - 1);
    const scale = 130 / Math.max(...trace.flat().map(Math.abs), 2);
    return (
      <>
        <svg
          className="arm-canvas"
          viewBox="0 0 440 305"
          aria-label="Phase trajectory with velocity plotted against position"
        >
          <path d="M20 150h400 M220 12v276" stroke="#a6bed9" />
          <text x="230" y="25" fontSize="12">
            Velocity
          </text>
          <text x="366" y="166" fontSize="12">
            Position
          </text>
          <polyline
            points={trace
              .map(([x, y]) => 220 + x * scale + "," + (150 - y * scale))
              .join(" ")}
            stroke="#146ae8"
            strokeWidth={2}
            fill="none"
          />
          <circle
            cx={220 + (a - 2) * scale}
            cy={150 - (b - 1) * scale}
            r={5}
            fill="#ed8530"
          />
        </svg>
        <div className="controls">
          <Slider
            name="Initial position"
            min={-4}
            max={4}
            step={0.1}
            v={a - 2}
            set={(v) => A(v + 2)}
          />
          <Slider
            name="Initial velocity"
            min={-5}
            max={5}
            step={0.1}
            v={b - 1}
            set={(v) => B(v + 1)}
          />
        </div>
        <p>
          Follow the trajectory from the orange starting point toward
          equilibrium. Each tick of simulated time advances the damped cubic
          spring by 8 ms.
        </p>
      </>
    );
  }
  if (id === "at-d-2") {
    const { data, fit, fittedGain, fittedTau } = fitStep(a, b / 2, rate / 200);
    return (
      <>
        <Plot
          lines={[data, fit]}
          names={["Noisy unit-step data", "Least-squares fit"]}
          end={5}
        />
        <p>
          Estimated gain {fmt(fittedGain)} · estimated time constant{" "}
          {fmt(fittedTau)} s
        </p>
        <div className="controls">
          <Slider name="True gain" min={1} max={8} v={a} set={A} />
          <Slider
            name="Lag (s)"
            min={0.25}
            max={4}
            step={0.05}
            v={b / 2}
            set={(v) => B(v * 2)}
          />
          <Slider
            name="Noise amplitude"
            v={rate / 200}
            step={0.05}
            max={2}
            set={(v) => R(v * 200)}
          />
        </div>
      </>
    );
  }
  if (id === "f-d-4" || id === "f-d-5") {
    let x = 0,
      p = 1;
    const truth = Array.from({ length: 101 }, (_, i) =>
        i < 35 ? 2 : i < 70 ? 7 : 4,
      ),
      z = truth.map((v, i) => v + 1.6 * Math.sin(2.33 * i) + 0.5 * Math.cos(i));
    const estimate = z.map((v) => {
      p += a / 10;
      const k = p / (p + b);
      x += k * (v - x);
      p *= 1 - k;
      return x;
    });
    return (
      <>
        <Plot
          lines={[estimate, z, truth]}
          names={["Kalman estimate", "Observation", "Truth"]}
          axis="Sample"
          end={100}
        />
        <div className="controls">
          <Slider
            name="Process variance Q"
            min={0.01}
            step={0.01}
            max={2}
            v={a / 10}
            set={(n) => A(n * 10)}
          />
          <Slider
            name="Sensor variance R"
            min={0.1}
            max={10}
            step={0.1}
            v={b}
            set={B}
          />
        </div>
      </>
    );
  }
  if (id === "f-c-6") {
    return (
      <>
        <Plot
          lines={[10, 100, 1000].map((n) => {
            let x = 0;
            return Array.from({ length: 1001 }, (_, i) => {
              if (i > 0 && i % (1000 / n) === 0)
                x =
                  Math.exp(-10 / n) * x + (1 - Math.exp(-10 / n)) * a * (1 - x);
              return x;
            });
          })}
          names={["10 Hz", "100 Hz", "1000 Hz"]}
        />
        <Slider
          name="Feedback gain"
          min={0.5}
          max={4}
          v={a}
          step={0.1}
          set={A}
        />
        <p>
          Held P command on a 0.1 s lag. The staircase shows the sampled output.
          At high gain the 10 Hz loop can diverge.
        </p>
      </>
    );
  }
  if (id === "at-a-6") {
    const line = plan(rate / 10, b);
    return (
      <>
        <Plot
          lines={[line, line.map((_, k) => (k >= 15 ? 10 : 0))]}
          names={["Predicted tracking", "Target"]}
          axis="Sample"
          end={25}
        />
        <Slider
          name="Preview steps"
          min={1}
          max={12}
          v={rate / 10}
          set={(n) => R(n * 10)}
        />
        <Slider name="Move limit" min={0.2} max={3} step={0.1} v={b} set={B} />
        <p>
          Unit integrator with a terminal tracking cost and a squared move
          penalty. Each solve applies only the first bounded move.
        </p>
      </>
    );
  }
  if (id === "pi-c-4" || id === "pi-f-3") {
    const samples = runRealWorldPidSimulation({
      ...defaultRealWorldPidParams,
      kp: a,
      saturation: b * 2,
      ...(id === "pi-f-3"
        ? { plantType: "hydraulicActuator", deadband: 0.42, hysteresis: 0.32 }
        : {}),
    });
    return (
      <>
        <Plot
          lines={[
            samples.map((s) => s.command),
            samples.map((s) => s.actuator),
            samples.map((s) => s.actual),
          ]}
          names={["Raw command", "Actuator", "Response"]}
          end={5}
        />
        <div className="controls">
          <Slider
            name="Master Lab Kp"
            min={0.2}
            max={8}
            step={0.2}
            v={a}
            set={A}
          />
          <Slider
            name="Saturation limit"
            min={1}
            max={15}
            v={b * 2}
            set={(n) => B(n / 2)}
          />
        </div>
      </>
    );
  }
  return null;
}
export function Widget({ l }: { l: Lesson }) {
  const [version, set] = useState(0);
  return (
    <div className="sandbox">
      <div className="between">
        <span className="tag">Try this</span>
        <button onClick={() => set(version + 1)} className="text-link">
          <RotateCcw size={14} /> Reset
        </button>
      </div>
      <p>{l.prompt}</p>
      <div key={version}>
        {l.module === "PI-E" ? (
          <RobotLab n={l.order} />
        ) : (
          <Extra id={l.model} />
        )}
        {l.module === "PI-E" ||
        [
          "at-b-2",
          "at-d-2",
          "f-c-6",
          "f-d-4",
          "f-d-5",
          "pi-c-4",
          "at-a-6",
          "pi-f-3",
        ].includes(l.model) ? (
          <details open={l.id === "r1"}>
            <summary>Calculation explorer</summary>
            <Explorer l={l} />
          </details>
        ) : (
          <Explorer l={l} />
        )}
      </div>
    </div>
  );
}
