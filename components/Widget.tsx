"use client";
import { plan, phaseTrace, fitStep } from "@/lib/simulations/learning";
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import type { Lesson } from "@/lib/course";
import { fmt } from "@/lib/models";
import { Plot, Slider } from "./Plot";
import { RootLocus, BodeLab } from "./ClassicalLab";
import { RobotLab } from "./RobotLab";
import { StudyLab } from "./StudyLab";
import { lessonLabs, textbookLabs } from "@/lib/lesson-labs";
import { series } from "@/lib/studies/experiments";
import { driveStep } from "@/lib/simulations/classical";

function PoleMap() {
  const [a, A] = useState(2),
    [b, B] = useState(5),
    [zero, Z] = useState(0);
  const k = a * a + b * b;
  const y = series(601, (i) => driveStep(k, 2 * a, i / 100));
  const result = y.map(
    (v, i) =>
      v + ((zero * k) / b) * Math.exp((-a * i) / 100) * Math.sin((b * i) / 100),
  );
  return (
    <>
      <h3>Move a pair of poles and add a zero</h3>
      <p>
        Drag within the map or use the controls below. Compare the same poles
        with a zero on either side of the origin. A right-hand zero can make the
        first move go backwards.
      </p>
      <svg
        className="arm-canvas"
        role="img"
        aria-label="Pole pair on the complex plane"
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
        {zero !== 0 && (
          <circle
            cx={250 - 43 / zero}
            cy={56}
            r={4}
            fill="white"
            stroke="#da670e"
            strokeWidth={2}
          />
        )}
      </svg>
      <div className="controls">
        <Slider name="Decay rate" v={a} min={0.2} max={5} step={0.1} set={A} />
        <Slider
          name="Damped frequency"
          v={b}
          min={0.5}
          max={12.5}
          step={0.1}
          set={B}
        />
      </div>
      <div className="choice-bar">
        {[0, 1, -1].map((v) => (
          <button key={v} aria-pressed={zero === v} onClick={() => Z(v)}>
            {v === 0 ? "No zero" : v > 0 ? "Zero at −1" : "Zero at +1"}
          </button>
        ))}
      </div>
      <Plot
        lines={[y, ...(zero ? [result] : []), [1, 1]]}
        names={["Original step", ...(zero ? ["With zero"] : []), "Target"]}
        end={6}
      />
      <p>
        Poles at −{fmt(a)} ± {fmt(b)}j · Natural frequency {fmt(Math.sqrt(k))}{" "}
        rad/s
      </p>
    </>
  );
}
function Mobility() {
  const [a, A] = useState(2),
    [b, B] = useState(2);
  return (
    <>
      <div className="controls">
        <Slider name="Moving planar links" min={1} max={6} v={a} set={A} />
        <Slider name="Revolute joints" min={1} max={8} v={b} set={B} />
      </div>
      <p>
        Mobility · {3 * a - 2 * b} independent choices by this count.{" "}
        {3 * a < 2 * b ? "These constraints cannot all be independent." : ""}
      </p>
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
              .map(
                ([x, y]) =>
                  (220 + x * scale).toFixed(3) +
                  "," +
                  (150 - y * scale).toFixed(3),
              )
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

  return null;
}
const prompts: Record<string, string> = {
  "at-b-2":
    "Predict the first direction of travel. Change the starting point and trace the path back to the origin.",
  "at-d-2":
    "Compare the measured points with a fitted lag. Add noise and see how much the time constant estimate moves.",
  "f-c-6":
    "Compare three clocks at the same feedback gain. Turn up the gain until the slowest loop begins to swing.",
  "f-d-4":
    "Follow the estimate through two jumps in the true position. Raise the measurement variance to make the blue line rely more on prediction.",
  "f-d-5":
    "Compare noise before the jump with delay after the jump. Change Q first and then change R.",
  "at-a-6":
    "The target jumps at sample 15. Count how many moves the planner uses to reach it. Shorten the preview and check again.",
};
export function Widget({ l }: { l: Lesson }) {
  const [version, set] = useState(0);
  const id = l.model,
    name = textbookLabs[id] || id;
  if (lessonLabs[id] || textbookLabs[id])
    return (
      <StudyLab key={name} name={name} course modelOverride={lessonLabs[id]} />
    );
  return (
    <div className="sandbox">
      <div className="between">
        <span className="tag">Interactive lab</span>
        <button className="text-link" onClick={() => set(version + 1)}>
          <RotateCcw size={14} />
          Reset
        </button>
      </div>
      <div key={version}>
        {id === "f-a-5" ? (
          <PoleMap />
        ) : id === "f-a-6" ? (
          <RootLocus />
        ) : id === "f-a-7" ? (
          <BodeLab />
        ) : l.module === "PI-E" ? (
          <>
            <p>{l.prompt}</p>
            <RobotLab n={l.order} />
            {l.order === 1 && <Mobility />}
          </>
        ) : (
          <>
            <p>{prompts[id]}</p>
            <Extra id={id} />
          </>
        )}
      </div>
    </div>
  );
}
