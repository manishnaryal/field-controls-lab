"use client";
import { useState } from "react";
import {
  bodeAt,
  bodeTypes,
  driveStep,
  freqGrid,
  poles,
  type BodeType,
  type Pole,
} from "@/lib/simulations/classical";
import { series, round } from "@/lib/studies/experiments";
import { Typeset } from "./Equation";
import { Plot, Slider } from "./Plot";
const blue = "#1863ce",
  teal = "#008773",
  orange = "#d55d11",
  ink = "#354c69";
export function Readouts({ values }: { values: [string, string][] }) {
  return (
    <div className="bench-metrics" aria-live="polite">
      {values.map(([label, value]) => (
        <div key={label}>
          <small>{label}</small>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  );
}
function showPole(p: Pole) {
  return (
    round(p.re, 2) +
    (p.im ? (p.im > 0 ? " + " : " − ") + round(Math.abs(p.im), 2) + "j" : "")
  );
}
export function RootLocus() {
  const [p, P] = useState(2),
    [k, K] = useState(5);
  const meet = (p * p) / 4,
    [a, b] = poles(k, p);
  const response = series(401, (i) => driveStep(k, p, i / 40));
  const x = (v: number) => 352 + 69 * v,
    y = (v: number) => 161 - 33 * v;
  return (
    <div className="concept-lab">
      <h3>Move the poles and watch the motor</h3>
      <p>
        Select Start to try zero gain. The blue branch starts at 0 and the green
        branch starts at −p. The circles mark where the two poles are now.
      </p>
      <div className="choice-bar">
        {[
          [0, "Start"],
          [meet / 2, "Before meeting"],
          [meet, "Meet"],
          [meet + 4, "After meeting"],
        ].map(([v, name]) => (
          <button key={name} onClick={() => K(+v)} aria-pressed={k === v}>
            {name}
          </button>
        ))}
      </div>
      <div className="controls">
        <Slider
          name="Loop gain K"
          v={k}
          set={K}
          min={0}
          max={16}
          step={0.03125}
        />
        <Slider name="Pole rate p" v={p} set={P} min={1} max={4} step={0.5} />
      </div>
      <div className="root-grid">
        <svg
          className="lesson-chart"
          role="img"
          aria-label={
            "Root locus in the s-plane, with poles at " +
            showPole(a) +
            " and " +
            showPole(b)
          }
          viewBox="0 0 460 330"
        >
          <rect x="26" y="26" width="326" height="270" fill="#ecf8f5" />
          <rect x="352" y="26" width="83" height="270" fill="#fff2e8" />
          <g fontSize={12} fill={ink} textAnchor="middle">
            {[-4, -3, -2, -1, 0, 1].map((i) => (
              <g key={i}>
                <path
                  d={"M" + x(i) + " 26v270"}
                  stroke={i ? "#d9e6e9" : "#65829a"}
                />
                <text x={x(i)} y="311">
                  {i}
                </text>
              </g>
            ))}
            {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => (
              <g key={i}>
                <path
                  d={"M26 " + y(i) + "H435"}
                  stroke={i ? "#d9e6e9" : "#65829a"}
                />
                <text x="14" y={y(i) + 4}>
                  {i}
                </text>
              </g>
            ))}
            <text x="231" y="326">
              Real part · decay or growth
            </text>
            <text x="27" y="16" textAnchor="start">
              Imaginary part · oscillation (rad/s)
            </text>
            <text x="91" y="49" fill={teal}>
              Fades away
            </text>
            <text x="393" y="49" fill="#994315">
              Grows
            </text>
          </g>
          {[0, 1].map((i) => {
            const color = i ? teal : blue,
              sign = i ? -1 : 1,
              start = i ? -p : 0,
              end = -p / 2,
              h = x(end),
              pole = i ? b : a;
            const pts = series(201, (j) =>
              j <= 100
                ? (meet * j) / 100
                : meet + ((16 - meet) * (j - 100)) / 100,
            ).map((v) => poles(v, p)[i]);
            return (
              <g key={i} fill={color}>
                <polyline
                  stroke={color}
                  strokeWidth={3.5}
                  fill="none"
                  points={pts
                    .map((q) => x(q.re).toFixed(3) + "," + y(q.im).toFixed(3))
                    .join(" ")}
                />
                <path
                  transform={"translate(" + x(start) + " " + y(0) + ")"}
                  d="M-6 -6L6 6 M-6 6L6 -6"
                  stroke={color}
                  strokeWidth="3"
                />
                <path
                  transform={
                    "translate(" +
                    (x(start) + h) / 2 +
                    " " +
                    y(0) +
                    ") scale(" +
                    sign +
                    ")"
                  }
                  d="M-6 0L5 -6V6Z"
                />
                <path
                  transform={
                    "translate(" +
                    h +
                    " " +
                    y(sign * 2.8) +
                    ") scale(" +
                    sign +
                    ")"
                  }
                  d="M0 -7L-6 5H6Z"
                />
                <circle
                  cx={x(pole.re)}
                  cy={y(pole.im)}
                  r={k === meet ? 9 : 7}
                  stroke="white"
                  strokeWidth="2"
                  fill={k === meet ? orange : color}
                />
              </g>
            );
          })}
          <path
            d={"M" + x(-p / 2) + " 165l-24 25h-25"}
            stroke={orange}
            strokeDasharray="3 3"
            fill="none"
          />
          <text
            x={x(-p / 2) - 53}
            y="195"
            fontSize="12"
            fill="#a94312"
            textAnchor="end"
          >
            Meet at −{round(p / 2)}
          </text>
        </svg>
        <div>
          <b>The same gain in time</b>
          <Plot
            end={10}
            names={["Position", "Target"]}
            lines={[response, [1, 1]]}
          />
        </div>
      </div>
      <Readouts
        values={[
          [a.im ? "Upper pole" : "Right pole", showPole(a)],
          [b.im ? "Lower pole" : "Left pole", showPole(b)],
          ["Meet at K", round(meet, 4)],
          [
            "Overshoot",
            round(a.im ? 100 * Math.exp((-Math.PI * p) / (2 * a.im)) : 0, 1) +
              "%",
          ],
        ]}
      />
      <p className="result-note">
        {k === 0
          ? "With zero gain the motor receives no correction. The pole at zero has not moved into the stable half of the plane."
          : k === meet
            ? "The poles meet. This is the fastest response with no overshoot for this model at the chosen p."
            : k < meet
              ? "Both poles are real. The one nearer zero makes the last part of the motion slow."
              : "The poles have the same real part and opposite imaginary parts. As K rises here, they move vertically and the ripples get closer together."}
      </p>
    </div>
  );
}
function Spectrum({
  title,
  lines,
  probe,
  marks,
}: {
  title: string;
  lines: number[][];
  probe: number;
  marks: number[];
}) {
  const low = Math.floor(Math.min(...lines.flat(), 0) / 10) * 10,
    high = Math.max(0, Math.ceil(Math.max(...lines.flat()) / 10) * 10);
  const range = Math.max(10, high - low),
    x = (u: number) => 58 + 119 * (1 + Math.log10(u)),
    y = (v: number) => 30 + (128 * (high - v)) / range;
  return (
    <svg
      role="img"
      aria-label={title + " versus frequency on a logarithmic scale"}
      className="lesson-chart"
      viewBox="0 0 568 206"
    >
      <g fontSize="12" fill={ink}>
        <text x={58} y={17} fontWeight={650}>
          {title}
        </text>
        {[0, 0.25, 0.5, 0.75, 1].map((i) => (
          <g key={i}>
            <path d={"M58 " + (30 + 128 * i) + "H534"} stroke="#d7e2f1" />
            <text x="50" y={34 + 128 * i} textAnchor="end">
              {round(high - range * i, 1)}
            </text>
          </g>
        ))}
        {freqGrid
          .filter((_, i) => i % 80 === 0)
          .map((w) => (
            <g key={w}>
              <path d={"M" + x(w) + " 30v128"} stroke="#d7e2f1" />
              <text x={x(w)} y="176" textAnchor="middle">
                {round(w)}
              </text>
            </g>
          ))}
        <text x="296" y="196" textAnchor="middle">
          Frequency (rad/s) · each step is ×10
        </text>
      </g>
      <path d={"M58 " + y(0) + "H534"} stroke="#6c829f" strokeDasharray="4 4" />
      {lines.map((v, j) => (
        <polyline
          key={j}
          points={v
            .map((u, i) => x(freqGrid[i]).toFixed(3) + "," + y(u).toFixed(3))
            .join(" ")}
          stroke={j ? teal : blue}
          strokeWidth={2.5}
          fill="none"
          strokeDasharray={j ? "6 4" : undefined}
        />
      ))}
      <path
        d={"M" + x(probe) + " 30v128"}
        stroke={orange}
        strokeDasharray="4 3"
      />
      {marks.map((v, i) => (
        <circle
          key={i}
          cx={x(probe)}
          cy={y(v)}
          r={5}
          stroke="#fff"
          strokeWidth={1.5}
          fill={i ? teal : blue}
        />
      ))}
    </svg>
  );
}
export function BodeLab() {
  const [type, setType] = useState<BodeType>("Low-pass"),
    [wc, C] = useState(10),
    [logW, W] = useState(1),
    [z, Z] = useState(0.3),
    [gain, G] = useState(1),
    [delay, D] = useState(0),
    [compare, toggle] = useState(false);
  const w = 10 ** logW,
    fn = (q: number) => bodeAt(type, q, wc, z, gain, delay / 1000);
  const samples = freqGrid.map(fn),
    baseline = freqGrid.map((v) => bodeAt("Low-pass", v, wc, 1)),
    at = fn(w),
    base = bodeAt("Low-pass", w, wc, 1);
  const y = series(
    301,
    (i) => at.ratio * Math.sin((i * Math.PI) / 75 + at.phase),
  );
  return (
    <div className="concept-lab">
      <h3>Listen to one frequency at a time</h3>
      <p>
        Watch the orange guide line on both graphs. Start at the corner, then
        change the filter. The wave below uses the gain and phase at that line.
      </p>
      <div className="choice-bar">
        {bodeTypes.map((v) => (
          <button key={v} aria-pressed={type === v} onClick={() => setType(v)}>
            {v}
          </button>
        ))}
      </div>
      <div className="controls">
        <label className="knob">
          <span>
            Test frequency <b>{round(w, 2)} rad/s</b>
          </span>
          <input
            aria-label="Test frequency on a logarithmic scale"
            type="range"
            min={-1}
            max={3}
            step="any"
            value={logW}
            onChange={(e) => W(+e.target.value)}
          />
        </label>
        <Slider
          name="Corner or natural rate (rad/s)"
          v={wc}
          min={1}
          max={40}
          set={C}
        />
        <Slider
          name="Gain factor"
          v={gain}
          min={0.1}
          max={4}
          step={0.1}
          set={G}
        />
        <Slider
          name="Extra delay (ms)"
          v={delay}
          min={0}
          max={10}
          step={1}
          set={D}
        />
        {type === "Resonance" && (
          <Slider
            name="Damping ratio"
            v={z}
            min={0.1}
            max={1.5}
            step={0.05}
            set={Z}
          />
        )}
      </div>
      <div className="between">
        <button className="text-link" onClick={() => W(Math.log10(wc))}>
          Test at {wc} rad/s
        </button>
        <label className="compare-check">
          <input
            type="checkbox"
            checked={compare}
            onChange={(e) => toggle(e.target.checked)}
          />
          Compare with a simple low-pass
        </label>
      </div>
      <div className="spectrum">
        <div className="legend">
          <span>
            <i style={{ background: blue }} />
            {type}
          </span>
          {compare && (
            <span>
              <i style={{ background: teal }} />
              Low-pass · unit gain, no delay
            </span>
          )}
        </div>
        {(["db", "degrees"] as const).map((key) => (
          <Spectrum
            key={key}
            title={key === "db" ? "Magnitude (dB)" : "Phase (degrees)"}
            lines={[samples, ...(compare ? [baseline] : [])].map((list) =>
              list.map((v) => v[key]),
            )}
            marks={[at, ...(compare ? [base] : [])].map((v) => v[key])}
            probe={w}
          />
        ))}
      </div>
      <Readouts
        values={[
          ["Amplitude ratio", round(at.ratio, 4) + "×"],
          ["Magnitude", round(at.db, 2) + " dB"],
          ["Phase", round(at.degrees, 1) + "°"],
          ["Period", round((2 * Math.PI) / w, 4) + " s"],
        ]}
      />
      <Plot
        names={["Input", "Output"]}
        lines={[series(301, (i) => Math.sin((i * Math.PI) / 75)), y]}
        axis="Time (s) · two cycles at the test frequency"
        end={(4 * Math.PI) / w}
      />
      <p className="result-note">
        {at.ratio < 0.999
          ? "The output wave is smaller."
          : at.ratio > 1.001
            ? "The output wave is larger."
            : "The heights match."}{" "}
        {at.degrees < -0.1
          ? "Its phase lags the input."
          : at.degrees > 0.1
            ? "Its phase leads the input."
            : "The phases match."}{" "}
        {delay > 0
          ? "Delay adds phase lag while leaving the wave height alone."
          : "Change the delay and watch which graph stays put."}
      </p>
      <details>
        <summary>What each curve represents</summary>
        <p>
          The selected system is <strong>{type}</strong>. Let x be the test
          frequency divided by the chosen corner or natural rate. The letter j
          marks the imaginary direction.
        </p>
        <Typeset
          display
          tex={
            "G(j\\omega)=" +
            {
              "Low-pass": String.raw`\frac{1}{1+jx}`,
              "High-pass": String.raw`\frac{jx}{1+jx}`,
              "Two lags": String.raw`\frac{1}{(1+jx)^2}`,
              Resonance: String.raw`\frac{1}{1-x^2+2j\zeta x}`,
            }[type] +
            "\\,\\times " +
            gain +
            "\\,e^{-j\\omega(" +
            delay / 1000 +
            ")}"
          }
        />
        <p>
          The last factor turns the phase by the chosen delay in seconds. Set
          delay to zero and it becomes one.
        </p>
        <p>
          All four systems use the chosen gain and delay. The low-pass has one
          pole. The high-pass has the same pole and a zero at the origin. Two
          lags puts two identical low-pass stages in series. Resonance models a
          mass on a spring, with the damping slider setting the strength of the
          brake.
        </p>
      </details>
    </div>
  );
}
