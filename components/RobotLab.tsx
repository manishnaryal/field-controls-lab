"use client";
import { localize } from "@/lib/simulations/learning";
import { useState } from "react";
import { deg, simulateArm, dynamics, blend } from "@/lib/simulations/arm";
import { fmt } from "@/lib/models";
import { Typeset } from "./Equation";
import { Plot, Slider } from "./Plot";
const { cos, sin, atan2, acos, hypot, abs } = Math;
const samples = (fn: (t: number) => number) =>
  Array.from({ length: 201 }, (_, i) => fn(i / 200));
function Pose({ n }: { n: number }) {
  const [a, A] = useState(20),
    [b, B] = useState(55),
    [c, C] = useState(-40),
    [p, P] = useState(2);
  const [target, T] = useState([1.2, 1]),
    [branch, setBranch] = useState(1),
    [iterations, setIterations] = useState(0);
  const [tx, ty] = target,
    dist = hypot(tx, ty),
    reachable = dist <= 2 && dist > 0.001;
  const elbow = branch * acos(Math.min(1, (dist * dist) / 2 - 1));
  const q = n === 5 ? atan2(ty, tx) - elbow / 2 : a * deg,
    r = n === 5 ? elbow : b * deg;
  let iq = 0.3,
    ir = branch * 1.1;
  for (let i = 0; i < iterations; i++) {
    const x = tx - cos(iq) - cos(iq + ir),
      y = ty - sin(iq) - sin(iq + ir),
      det = sin(ir);
    if (abs(det) < 1e-5) break;
    const da = (cos(iq + ir) * x + sin(iq + ir) * y) / det;
    const db =
      (-(cos(iq) + cos(iq + ir)) * x - (sin(iq) + sin(iq + ir)) * y) / det;
    const scale = Math.max(1, abs(da), abs(db));
    iq += da / scale;
    ir += db / scale;
  }
  const three = n === 3,
    scale = three ? 46 : n === 4 ? 50 : 66;
  const angles = three ? [q, q + r, q + r + c * deg] : [q, q + r],
    joints = [[170, 155]];
  for (const f of angles) {
    const [x, y] = joints.at(-1)!;
    joints.push([
      x + (n === 6 && joints.length === 2 ? scale * 0.8 : scale) * cos(f),
      y - (n === 6 && joints.length === 2 ? scale * 0.8 : scale) * sin(f),
    ]);
  }
  // POE in the space frame. Apply each rotation to the home endpoint,
  // beginning with the rightmost exponential (the wrist).
  let px = 3,
    py = 0;
  if (three)
    for (const [pivot, angle] of [
      [2, c * deg],
      [1, r],
      [0, q],
    ]) {
      const dx = px - pivot;
      px = pivot + dx * cos(angle) - py * sin(angle);
      py = dx * sin(angle) + py * cos(angle);
    }
  const [x, y] = joints.at(-1)!,
    m = dynamics(q, r, 0, 0, p);
  const [drag, setDrag] = useState(-1);
  function update(e: React.PointerEvent<SVGSVGElement>, joint: number) {
    if (joint < 0) return;
    const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      e.currentTarget.getScreenCTM()!.inverse(),
    );
    if (n === 5) {
      T([(point.x - 170) / scale, (155 - point.y) / scale]);
      setIterations(0);
      return;
    }
    const [xx, yy] = joints[joint];
    const f = atan2(yy - point.y, point.x - xx) / deg - (joint ? a : 0);
    if (joint) B(Math.round(((f + 540) % 360) - 180));
    else A(Math.round(f));
  }
  const ellipse = samples((t) => t).map((t) => {
    const u = t * 2 * Math.PI;
    return [
      x - 27 * ((sin(q) + sin(q + r)) * cos(u) + sin(q + r) * sin(u)),
      y - 27 * ((cos(q) + cos(q + r)) * cos(u) + cos(q + r) * sin(u)),
    ].join(",");
  });
  return (
    <>
      <div className="robot-grid">
        <svg
          className="arm-canvas"
          viewBox="0 0 340 310"
          aria-label="Interactive planar robot"
          style={{ touchAction: n === 5 || n === 1 ? "none" : "auto" }}
          onPointerDown={(e) => {
            if (n === 5) {
              e.currentTarget.setPointerCapture(e.pointerId);
              setDrag(0);
              update(e, 0);
            }
          }}
          onPointerMove={(e) => update(e, drag)}
          onPointerUp={() => setDrag(-1)}
          onPointerCancel={() => setDrag(-1)}
        >
          <path stroke="#c5d4e6" d="M0 155H340 M170 0v310" />
          <circle
            cx="170"
            cy="155"
            r={three ? 138 : 132}
            fill="none"
            stroke="#9cb3ce"
            strokeDasharray="4 5"
          />
          {n === 5 && iterations > 0 && (
            <polyline
              points={
                "170,155 " +
                [170 + scale * cos(iq), 155 - scale * sin(iq)].join(",") +
                " " +
                [
                  170 + scale * (cos(iq) + cos(iq + ir)),
                  155 - scale * (sin(iq) + sin(iq + ir)),
                ].join(",")
              }
              stroke="#ed8633"
              opacity=".65"
              strokeWidth={8}
              fill="none"
            />
          )}
          {n === 5 && !reachable ? null : (
            <>
              <polyline
                points={joints.map((j) => j.join(",")).join(" ")}
                fill="none"
                stroke="#1b3d67"
                strokeWidth="15"
                strokeLinejoin="round"
              />
              {joints.map(([x, y], i) => (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r="10"
                  fill={i ? "#246df5" : "#0c2545"}
                  stroke="white"
                  strokeWidth="3"
                  style={{ cursor: i && n === 1 ? "grab" : "default" }}
                  onPointerDown={(e) => {
                    if (n === 1 && i) {
                      e.currentTarget.ownerSVGElement!.setPointerCapture(
                        e.pointerId,
                      );
                      setDrag(i - 1);
                    }
                  }}
                />
              ))}
            </>
          )}
          {n === 4 && (
            <polyline
              points={ellipse.join(" ")}
              fill="#16b39633"
              stroke="#008c74"
              strokeWidth={2}
            />
          )}
          {n === 5 && (
            <circle
              cx={170 + tx * scale}
              cy={155 - ty * scale}
              r={6}
              fill="#f28937"
            />
          )}
          {n === 6 && (
            <rect
              x={x - 10}
              y={y + 9}
              width={20}
              height={6 + 4 * p}
              rx={3}
              fill="#de8532"
            />
          )}
        </svg>
        <div>
          {n === 5 ? (
            <>
              <p>Click a target or move its coordinates.</p>
              <Slider
                name="Target x (m)"
                min={-2.2}
                max={2.2}
                step={0.05}
                v={tx}
                set={(v) => {
                  T([v, ty]);
                  setIterations(0);
                }}
              />
              <Slider
                name="Target y (m)"
                min={-2.2}
                max={2.2}
                step={0.05}
                v={ty}
                set={(v) => {
                  T([tx, v]);
                  setIterations(0);
                }}
              />
              <button
                className="text-link"
                onClick={() => {
                  setBranch(-branch);
                  setIterations(0);
                }}
              >
                Switch elbow · {branch > 0 ? "positive" : "negative"} angle
              </button>
              {reachable ? (
                <>
                  <p>
                    q₁ = {fmt(q / deg)}° · q₂ = {fmt(r / deg)}°
                  </p>
                  <button
                    className="btn outline-btn"
                    onClick={() => setIterations((iterations + 1) % 13)}
                  >
                    Newton step {iterations}/12
                  </button>
                  {iterations > 0 && (
                    <p>
                      Orange estimate · residual{" "}
                      {fmt(
                        hypot(
                          tx - cos(iq) - cos(iq + ir),
                          ty - sin(iq) - sin(iq + ir),
                        ),
                      )}{" "}
                      m
                    </p>
                  )}
                </>
              ) : (
                <p>
                  {dist > 2
                    ? "Outside reach"
                    : "Infinitely many shoulder angles at the origin"}
                </p>
              )}
            </>
          ) : (
            <>
              <Slider name="Shoulder (°)" v={a} min={-180} max={180} set={A} />
              <Slider name="Elbow (°)" v={b} min={-180} max={180} set={B} />
              {three && (
                <Slider name="Wrist (°)" v={c} min={-180} max={180} set={C} />
              )}
              {n === 1 && (
                <svg viewBox="0 0 200 100" className="arm-canvas">
                  <path stroke="#809bbc" d="M0 50H200 M100 0v100" />
                  <circle
                    cx={100 + a / 1.8}
                    cy={50 - b / 3.6}
                    r="4"
                    fill="#1464e6"
                  />
                  <text x={164} y={68} fontSize={11}>
                    q₁ →
                  </text>
                  <text x={105} y={14} fontSize={11}>
                    q₂ ↑
                  </text>
                </svg>
              )}
              {n === 4 && (
                <p>
                  Ellipse area scale · {fmt(abs(sin(r)))}
                  <br />
                  {abs(sin(r)) < 0.001 ? "Singular configuration" : "Full rank"}
                </p>
              )}
              {n === 6 && (
                <>
                  <Slider
                    name="Payload (kg)"
                    v={p}
                    max={5}
                    step={0.1}
                    set={P}
                  />
                  <p>
                    0.5 m + 0.4 m links · gravity torque ({fmt(m.g1)},{" "}
                    {fmt(m.g2)}) N·m
                    <br />M (kg·m²) = [[{fmt(m.M11)}, {fmt(m.M12)}], [
                    {fmt(m.M12)}, {fmt(m.M22)}]]
                  </p>
                </>
              )}
              {n !== 6 && (
                <p>
                  Unit links · tip ({fmt((x - 170) / scale)},{" "}
                  {fmt((155 - y) / scale)}) m
                </p>
              )}
            </>
          )}
        </div>
      </div>
      {three && (
        <>
          <div className="controls">
            <div className="report">
              DH chain
              <br />({fmt((x - 170) / scale)}, {fmt((155 - y) / scale)}) m
            </div>
            <div className="report">
              Space-frame POE
              <br />({fmt(px)}, {fmt(py)}) m
            </div>
          </div>
          <p>
            With planar revolute joints, multiplying each rotation and
            translation (DH) gives the same endpoint as rotating about the three
            home joint axes (product of exponentials). Tool yaw is {a + b + c}°.
          </p>
        </>
      )}
    </>
  );
}
function Frames() {
  const [a, A] = useState(40),
    [b, B] = useState(25),
    [x, X] = useState(3),
    [y, Y] = useState(2);
  const c = cos(a * deg),
    s = sin(a * deg),
    k = cos(b * deg),
    h = sin(b * deg);
  const matrix = [
    [c * k, -s, c * h, x],
    [s * k, c, s * h, y],
    [-h, 0, k, 0],
    [0, 0, 0, 1],
  ];
  const project = (x: number, y: number, z: number) => [
    140 + 10 * x - 6 * y,
    130 - 4 * x - 4 * y - 10 * z,
  ];
  const o = project(x, y, 0);
  return (
    <>
      <div className="robot-grid">
        <svg viewBox="0 0 300 220" className="arm-canvas">
          {["x", "y", "z"].map((v, i) => {
            const p = project(
                x + matrix[0][i] * 6,
                y + matrix[1][i] * 6,
                matrix[2][i] * 6,
              ),
              base = project(i === 0 ? 6 : 0, i === 1 ? 6 : 0, i === 2 ? 6 : 0);
            return (
              <g key={v}>
                <path
                  d={"M140 130 L" + base.join(" ")}
                  stroke="#9aafc3"
                  strokeDasharray="3 3"
                />
                <path
                  d={"M" + o.join(" ") + " L" + p.join(" ")}
                  stroke={["#e17f2b", "#149a7a", "#146bec"][i]}
                  strokeWidth={3}
                />
                <text x={p[0] + 2} y={p[1] - 4}>
                  {v}
                </text>
              </g>
            );
          })}
        </svg>
        <div>
          <Slider name="Yaw (°)" min={-180} max={180} v={a} set={A} />
          <Slider name="Pitch (°)" min={-90} max={90} v={b} set={B} />
          <Slider name="X (cm)" min={-5} max={5} v={x} set={X} />
          <Slider name="Y (cm)" min={-5} max={5} v={y} set={Y} />
        </div>
      </div>
      <Typeset
        display
        tex={
          "T=\\begin{bmatrix}" +
          matrix
            .map((row) => row.map((v) => Number(v.toFixed(3))).join("&"))
            .join("\\\\") +
          "\\end{bmatrix}"
        }
      />
    </>
  );
}
function Motion() {
  const [t, T] = useState(2),
    [d, D] = useState(1),
    [type, set] = useState("Quintic");
  return (
    <>
      <select
        aria-label="Profile"
        value={type}
        onChange={(e) => set(e.target.value)}
      >
        {["Cubic", "Quintic", "Trapezoid"].map((n) => (
          <option key={n}>{n}</option>
        ))}
      </select>
      <Plot
        lines={[0, 1, 2].map((i) =>
          samples((u) => (blend(u, type)[i] * d) / t ** i),
        )}
        names={["Position (m)", "Velocity (m/s)", "Acceleration (m/s²)"]}
        end={t}
      />
      <Slider name="Travel (m)" min={0.1} v={d} max={3} step={0.1} set={D} />
      <Slider name="Duration (s)" v={t} min={0.5} max={6} step={0.1} set={T} />
    </>
  );
}
function Control({ cap }: { cap: boolean }) {
  const [p, P] = useState(2),
    [e, E] = useState(0),
    [kp, K] = useState(150),
    [kd, D] = useState(25),
    [joint, J] = useState(0);
  const [noise, N] = useState(0.1),
    [limit, L] = useState(45),
    [time, T] = useState(1);
  const modes = ["PID", "Computed torque", "Impedance"] as const;
  const results = modes.map((mode) =>
      simulateArm(
        mode,
        p,
        e,
        kp,
        kd,
        cap,
        cap ? noise : 0,
        cap ? limit : 55,
        time,
      ),
    ),
    result = results[1];
  const passed =
    result.peak < 5 &&
    result.peak2 < 5 &&
    result.maxAngle <= 60 &&
    !result.clipped;
  const report = {
    model: "Planar two-link arm, computed torque, quintic reach and return",
    thresholds:
      "Peak errors < 5 deg, abs(joint) <= 60 deg, no clipped commands",
    payloadKg: p,
    modelErrorPercent: e,
    noiseAmplitudeDeg: noise,
    torqueLimitNm: limit,
    secondsPerLeg: time,
    kp,
    kd,
    pickupSeconds: time + 0.1,
    shoulderPeakDeg: result.peak,
    elbowPeakDeg: result.peak2,
    maxJointDeg: result.maxAngle,
    clippedMilliseconds: result.clipped,
    passed,
  };
  return (
    <>
      <div className="between">
        <b>Joint error (°)</b>
        <button className="text-link" onClick={() => J(1 - joint)}>
          {joint ? "Elbow" : "Shoulder"} · switch joint
        </button>
      </div>
      <Plot
        lines={results.map((r) => r.points.map((row) => row[joint]))}
        names={modes.map(
          (m, i) =>
            m +
            " · " +
            fmt(joint ? results[i].peak2 : results[i].peak) +
            "° peak",
        )}
        end={result.total}
      />
      <div className="controls">
        <Slider name="Payload (kg)" v={p} max={5} set={P} step={0.1} />
        <Slider
          name="Payload model error (%)"
          min={-50}
          max={50}
          v={e}
          set={E}
        />
        {cap ? (
          <>
            <Slider
              name="Sensor ripple (°)"
              max={2}
              v={noise}
              set={N}
              step={0.05}
            />
            <Slider
              name="Torque limit (N·m)"
              min={10}
              max={80}
              v={limit}
              set={L}
            />
            <Slider
              name="Time per move (s)"
              min={0.4}
              max={2}
              step={0.1}
              v={time}
              set={T}
            />
          </>
        ) : (
          <>
            <Slider
              name="Kp (s⁻²)"
              v={kp}
              min={10}
              max={900}
              step={5}
              set={K}
            />
            <Slider name="Kd (s⁻¹)" min={5} v={kd} max={80} set={D} />
          </>
        )}
      </div>
      <p>
        Two rigid links, 0.5 and 0.4 m, with a point load. The PID loop uses
        fixed diagonal gains and integral limits. The impedance loop uses
        gravity compensation and joint springs. Computed torque uses the full
        coupled model.{" "}
        {cap
          ? "The arm picks up the load at " +
            fmt(time + 0.1) +
            " s and returns."
          : "Each motor clips at ±55 N·m. The traces are simulated, independent of the example measurement."}
      </p>
      {cap && (
        <div className="report">
          <h3>Validation report · {passed ? "Pass" : "Review required"}</h3>
          <p>
            Computed torque · errors below 5°, joint angles within ±60°, no
            clipping.
          </p>
          <p>
            Peak errors {fmt(result.peak)}° and {fmt(result.peak2)}° · maximum
            joint angle {fmt(result.maxAngle)}° · clipped for {result.clipped}{" "}
            ms
          </p>
          <a
            className="text-link"
            download="pick-and-place.json"
            href={
              "data:application/json;charset=utf-8," +
              encodeURIComponent(JSON.stringify(report, null, 2))
            }
          >
            Download report ↓
          </a>
        </div>
      )}
    </>
  );
}
function Tracking({ gps }: { gps: boolean }) {
  const [gain, G] = useState(2);
  const [a, A] = useState(3),
    [v, V] = useState(4),
    [drop, S] = useState(true);
  function simulate(stanley: boolean) {
    let y = 1.5,
      heading = 0;
    return samples(() => {
      const steer = stanley
        ? -heading - Math.atan2(gain * y, v)
        : Math.atan2(-y, a) - heading;
      const yaw = stanley ? steer : (2 * v * sin(steer)) / hypot(a, y);
      y += 0.05 * v * sin(heading);
      heading += 0.05 * Math.max(-1, Math.min(1, yaw));
      return y;
    });
  }
  const { fused, odom, uncertainty } = localize(v, a * 2, drop);
  return (
    <>
      {gps ? (
        <>
          <Plot
            lines={[odom, fused, uncertainty]}
            names={[
              "Odom error (m)",
              "Fused error (m)",
              "Position uncertainty (m)",
            ]}
            end={10}
          />
          <button className="text-link" onClick={() => S(!drop)}>
            GPS dropout (3–7 s) · {drop ? "on" : "off"}
          </button>
          <p>
            The extended Kalman filter propagates x, y and heading around a
            turn. GPS updates arrive every 0.5 s. Combined position uncertainty
            at the end is {fmt(uncertainty.at(-1)!)} m. Increase slip and
            compare error during the outage.
          </p>
        </>
      ) : (
        <>
          <Plot
            lines={[simulate(false), simulate(true)]}
            names={["Pure pursuit (m)", "Stanley-style (m)"]}
            end={10}
          />
          <p>
            Cross-track error on a straight row. The unicycle uses a yaw-rate
            limit of 1 rad/s. The comparison applies a heading and cross-track
            correction to the same model.
          </p>
        </>
      )}
      <Slider
        name={gps ? "Wheel bias (%)" : "Look-ahead (m)"}
        min={0.5}
        max={8}
        step={0.5}
        v={gps ? 2 * a : a}
        set={(x) => A(gps ? x / 2 : x)}
      />
      {!gps && (
        <Slider
          name="Stanley gain"
          min={0.5}
          max={8}
          step={0.5}
          v={gain}
          set={G}
        />
      )}
      <Slider name="Speed (m/s)" min={1} max={10} v={v} set={V} />
    </>
  );
}
export function RobotLab({ n }: { n: number }) {
  if (n === 2) return <Frames />;
  if (n < 7) return <Pose n={n} />;
  if (n === 7) return <Motion />;
  if (n === 8 || n === 11) return <Control cap={n === 11} />;
  return <Tracking gps={n === 10} />;
}
