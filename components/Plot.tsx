import { fmt, models } from "@/lib/models";
import type { Lesson } from "@/lib/course";
import { ArrowRight } from "lucide-react";
export const colors = ["#1869ea", "#ea7626", "#008976", "#7849cf"];
export function Plot({
  lines,
  names,
  axis = "Time (s)",
  end = 1,
  start = 0,
  dot,
  yLabel,
  hiddenLines = [],
  toggleLine,
}: {
  lines: number[][];
  names: string[];
  axis?: string;
  end?: number;
  start?: number;
  dot?: [number, number];
  yLabel?: string;
  hiddenLines?: number[];
  toggleLine?: (i: number) => void;
}) {
  const all = lines.filter((_, i) => !hiddenLines.includes(i)).flat(),
    top = Math.max(...all, 0),
    bottom = Math.min(0, ...all);
  const hi = top === bottom ? 1 : top,
    lo = bottom;
  const x = (t: number) => 62 + 432 * t,
    y = (v: number) => 20 + (160 * (hi - v)) / (hi - lo);
  return (
    <div className="plot">
      <div className="legend">
        {names.map((n, i) => {
          const label = (
            <>
              <i style={{ background: colors[i] }} />
              {n}
            </>
          );
          return toggleLine && names.length > 1 ? (
            <button
              key={n}
              type="button"
              title={"Toggle " + n}
              aria-pressed={!hiddenLines.includes(i)}
              onClick={() => toggleLine(i)}
            >
              {label}
            </button>
          ) : (
            <span key={n}>{label}</span>
          );
        })}
      </div>
      <svg
        viewBox="0 0 520 226"
        role="img"
        aria-label={
          names.filter((_, i) => !hiddenLines.includes(i)).join(" and ") +
          " by " +
          axis
        }
      >
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <g key={t} stroke="#dae4f0" fill="#54647c" fontSize="12">
            <path d={"M62 " + (20 + 160 * t) + "h432 M" + x(t) + " 20v160"} />
            <text x={55} y={24 + 160 * t} textAnchor="end" stroke="none">
              {fmt(hi - (hi - lo) * t)}
            </text>
            <text x={x(t)} y={198} textAnchor="middle" stroke="none">
              {fmt(start + (end - start) * t)}
            </text>
          </g>
        ))}
        {lines.map((line, i) =>
          hiddenLines.includes(i) ? null : (
            <polyline
              key={i}
              points={line
                .map(
                  (v, j) =>
                    x(j / (line.length - 1)).toFixed(2) + "," + y(v).toFixed(2),
                )
                .join(" ")}
              fill="none"
              stroke={colors[i]}
              strokeDasharray={
                toggleLine &&
                /^(target|reference|upper bound|lower bound|critical|threshold|wall|[+−]95%)/i.test(
                  names[i],
                )
                  ? "6 5"
                  : undefined
              }
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          ),
        )}
        {dot && (
          <circle
            cx={x((dot[0] - start) / (end - start))}
            cy={y(dot[1])}
            r="6"
            fill={colors[0]}
            stroke="white"
            strokeWidth={2}
          />
        )}
        <text x={278} y={220} textAnchor="middle" fill="#415774" fontSize="13">
          {axis}
        </text>
      </svg>
      {yLabel && <small>{yLabel}</small>}
    </div>
  );
}
export function Slider({
  name,
  v,
  min = 0,
  max,
  step = 1,
  set,
}: {
  name: string;
  v: number;
  min?: number;
  max: number;
  step?: number;
  set: (n: number) => void;
}) {
  return (
    <label className="knob">
      <span>
        {name}
        <b>{fmt(v)}</b>
      </span>
      <input
        type="range"
        aria-label={name}
        min={min}
        max={max}
        step={step}
        value={v}
        onChange={(e) => set(+e.target.value)}
      />
    </label>
  );
}
export function MiniDiagram({ l }: { l: Lesson }) {
  const m = models[l.model];
  if (l.model === "f-a-1")
    return (
      <svg
        className="arm-canvas"
        role="img"
        aria-label="Motor turns the drive roller. Belt motion opposes the load torque."
        viewBox="0 0 600 195"
      >
        <defs>
          <marker
            id="tip"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M0 0L10 5L0 10Z" fill="context-stroke" />
          </marker>
        </defs>
        <rect
          x="104"
          y="60"
          rx="49"
          width="405"
          height="98"
          stroke="#4f6b8c"
          fill="#e4eefb"
          strokeWidth="6"
        />
        {[153, 460].map((x) => (
          <g key={x}>
            <circle
              cx={x}
              cy="109"
              r="43"
              fill="#aecaf4"
              stroke="#3d6296"
              strokeWidth="2"
            />
            <circle
              cx={x}
              cy="109"
              r="12"
              fill="#fff"
              stroke="#3d6296"
              strokeWidth="3"
            />
            {[0, 90, 180, 270].map((a) => (
              <path
                key={a}
                d={"M" + x + " 77 v13"}
                transform={"rotate(" + a + " " + x + " 109)"}
                stroke="#618aba"
                strokeWidth={5}
              />
            ))}
          </g>
        ))}
        <g fill="none" strokeWidth="3.5" markerEnd="url(#tip)">
          <path d="M98 145 A65 65 0 0 1 153 44" stroke="#1561e8" />
          <path d="M520 141 A67 67 0 0 0 460 43" stroke="#df702c" />
          <path d="M241 42h128" stroke="#138775" />
        </g>
        <g fontSize="15" fontWeight="600" textAnchor="middle">
          <text x="105" y="25" fill="#1559bd">
            Motor torque
          </text>
          <text x="306" y="25" fill="#087765">
            Belt motion
          </text>
          <text x="491" y="25" fill="#ac551c">
            Load torque
          </text>
          <text x="152" y="183" fill="#3d5674">
            Drive roller
          </text>
          <text x="458" y="183" fill="#3d5674">
            Driven roller
          </text>
        </g>
      </svg>
    );
  if (l.id === "r8")
    return (
      <div className="mini-diagram">
        <div>Shoulder and elbow demands</div>
        <ArrowRight size={20} />
        <div>
          Coupled arm
          <br />+ payload
        </div>
      </div>
    );
  return (
    <div className="mini-diagram">
      <div>
        {m.a}
        <br />
        {m.b}
      </div>
      <ArrowRight size={20} />
      <div>{m.y}</div>
    </div>
  );
}
