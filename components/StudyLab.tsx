"use client";
import { useState } from "react";
import type { Trace, Trial, Experiment } from "@/lib/studies/experiments";
import { Download, RotateCcw } from "lucide-react";
import { Mechanism } from "./Mechanism";
import { Plot, Slider } from "./Plot";
import { experiments } from "@/lib/studies";
import { motorComparison } from "@/lib/studies/predictive";
function saveRun(
  name: string,
  model: Experiment,
  values: number[],
  result: Trial,
) {
  const quote = (s: string) => '"' + s.replaceAll('"', '""') + '"';
  const headers = ["Axis", "Series", "X", "Y", ...model.knobs.map((k) => k[0])];
  const rows = [headers.map(quote).join(",")];
  for (const { axis, names, lines, start = 0, end } of result.plots) {
    lines.forEach((line, i) =>
      line.forEach((value, j) => {
        const x = start + ((end - start) * j) / (line.length - 1);
        rows.push(
          [quote(axis), quote(names[i]), x, value, ...values].join(","),
        );
      }),
    );
  }
  const blob = new Blob(["\uFEFF" + rows.join("\r\n")], {
    type: "text/csv;charset=utf-8",
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name + "-traces.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}
function Nyquist({ plot, k, w }: { plot: Trace; k: number; w: number }) {
  const scale = 240 / Math.max(1.3, k),
    cx = 312;
  const x = (v: number) => cx + scale * v,
    y = (v: number) => 146 - scale * v;
  const mid = x(-k / 2);
  return (
    <svg
      className="arm-canvas"
      viewBox="0 0 415 300"
      role="img"
      aria-label="Nyquist curve with equal real and imaginary scales. The critical point at minus one is orange."
    >
      <g stroke="#a9bcd7" fill="none">
        <path d="M22 146H400 M312 10V288" />
      </g>
      <g fontSize="12" fill="#3d536e">
        <text x="318" y="24">
          Imaginary
        </text>
        <text x="362" y="139">
          Real
        </text>
        <text x="317" y="161">
          0
        </text>
        <text x={x(-1)} y="168" textAnchor="middle" fill="#ac4907">
          −1
        </text>
        <text x={x(-k)} y="132" textAnchor="end">
          −K
        </text>
      </g>
      <polyline
        points={plot.lines[0]
          .map((v, i) => x(v).toFixed(3) + "," + y(plot.lines[1][i]).toFixed(3))
          .join(" ")}
        stroke="#1561e8"
        strokeWidth="2.5"
        fill="none"
      />
      <g fill="#1561e8">
        <path
          transform={"translate(" + mid + " " + y(k / 2) + ")"}
          d="M-7 0 5 -5V5Z"
        />
        <path
          transform={"translate(" + mid + " " + y(-k / 2) + ")"}
          d="M7 0 -5 -5V5Z"
        />
      </g>
      <circle cx={x(-1)} cy={146} r="6" fill="#e67725" />
      <circle
        cx={x(-k / (1 + w * w))}
        cy={y((-k * w) / (1 + w * w))}
        r="5"
        fill="#0a498e"
        stroke="#fff"
        strokeWidth="2"
      />
    </svg>
  );
}
function ExperimentPlot({ plot }: { plot: Trace }) {
  const [hidden, set] = useState<number[]>([]);
  function toggle(i: number) {
    if (hidden.includes(i)) set(hidden.filter((j) => i !== j));
    else if (hidden.length === plot.lines.length - 1) set([]);
    else set([...hidden, i]);
  }
  return <Plot {...plot} hiddenLines={hidden} toggleLine={toggle} />;
}
export function StudyLab({
  name,
  course = false,
  modelOverride,
}: {
  name: string;
  course?: boolean;
  modelOverride?: Experiment;
}) {
  const model = modelOverride ?? experiments[name];
  if (!model) throw Error("Unknown experiment " + name);
  const initial = model.knobs.map((k) => k[4]);
  const [values, set] = useState(initial);
  const [revision, resetPlots] = useState(0);
  const result = model.run(...values);
  return (
    <section
      className={course ? "sandbox" : "sandbox experiment"}
      data-experiment={name}
      id={"lab-" + name}
    >
      <div className={course ? "experiment course-experiment" : undefined}>
        <div className="between">
          <span className="tag">Interactive lab</span>
          <button
            className="text-link"
            onClick={() => {
              set(initial);
              resetPlots((v) => v + 1);
            }}
          >
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
        <h3>{model.title}</h3>
        <p>{model.task}</p>
        <div className="controls">
          {model.knobs.map(([label, min, max, step], i) => (
            <Slider
              key={label}
              name={label}
              min={min}
              max={max}
              step={step}
              v={values[i]}
              set={(v) => set(values.map((old, j) => (j === i ? v : old)))}
            />
          ))}
        </div>
        {course && <Mechanism name={name} values={values} />}
        <div className="between plot-help">
          <small>
            {name !== "nyquist" && result.plots.some((p) => p.names.length > 1)
              ? "Select a legend label to hide or show a trace."
              : ""}
          </small>
          <button
            type="button"
            className="text-link"
            onClick={() => saveRun(name, model, values, result)}
          >
            <Download size={15} />
            Download CSV
          </button>
        </div>
        {name === "nyquist" ? (
          <Nyquist plot={result.plots[0]} k={values[0]} w={values[1]} />
        ) : (
          result.plots.map((p, i) => (
            <ExperimentPlot key={revision + "-" + i} plot={p} />
          ))
        )}
        <div className="bench-metrics" aria-live="polite">
          {result.metrics.map(([label, value]) => (
            <div key={label}>
              <small>{label}</small>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
        {result.note && <p>{result.note}</p>}
        {name === "mpc" && (
          <BenchTimer key={values.join(",")} settings={values} />
        )}
      </div>
    </section>
  );
}
function BenchTimer({ settings }: { settings: number[] }) {
  const [timing, set] = useState("");
  function run() {
    const [n, m, u, cap] = settings;
    motorComparison(n, m, u, cap);
    const samples = Array.from(
      { length: 5 },
      () => motorComparison(n, m, u, cap, true).times,
    )
      .flat()
      .sort((a, b) => a - b);
    const mean = samples.reduce((s, t) => s + t, 0) / samples.length;
    set(
      "500 solves after warm-up. Mean " +
        mean.toFixed(3) +
        " ms per step · 95th percentile " +
        samples[474].toFixed(3) +
        " ms · maximum " +
        samples[499].toFixed(3) +
        " ms. Includes QP assembly and solve. Browser timer resolution can round short solves to zero.",
    );
  }
  return (
    <div>
      <button type="button" className="btn outline-btn" onClick={run}>
        Measure solve time
      </button>
      <p role="status">{timing}</p>
    </div>
  );
}
