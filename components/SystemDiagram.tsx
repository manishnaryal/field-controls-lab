type SystemDiagramProps = {
  controllerName: string;
  plantName: string;
  hasDelay: boolean;
  hasNoise: boolean;
  hasDeadband: boolean;
  hasLoad: boolean;
};

export function SystemDiagram({
  controllerName,
  plantName,
  hasDelay,
  hasNoise,
  hasDeadband,
  hasLoad
}: SystemDiagramProps) {
  const actuatorLabel = [
    "saturation",
    hasDelay ? "delay" : "lag",
    hasDeadband ? "deadband" : null
  ]
    .filter(Boolean)
    .join(" + ");

  const sensorLabel = [hasNoise ? "noise" : null, "filter lag"].filter(Boolean).join(" + ");

  return (
    <section className="min-w-0 rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-signal">System diagram</p>
          <h2 className="mt-1 text-sm font-semibold text-ink">Textbook closed-loop view with field effects</h2>
        </div>
        <p className="text-xs font-semibold text-steel">r(t) {"->"} e(t) {"->"} u(t) {"->"} y(t)</p>
      </div>

      <div className="mt-4 overflow-x-auto" tabIndex={0}>
        <svg
          className="min-w-[760px]"
          viewBox="0 0 980 390"
          role="img"
          aria-label="Closed loop control diagram with controller, actuator, plant, sensor feedback, and disturbance"
        >
          <defs>
            <marker id="arrow" markerHeight="10" markerWidth="10" orient="auto" refX="9" refY="3">
              <path d="M0,0 L0,6 L9,3 z" fill="#3f5666" />
            </marker>
            <marker id="arrowSignal" markerHeight="10" markerWidth="10" orient="auto" refX="9" refY="3">
              <path d="M0,0 L0,6 L9,3 z" fill="#d94f30" />
            </marker>
          </defs>

          <text x="26" y="112" className="fill-slate-700 text-[15px] font-semibold">target r(t)</text>
          <line x1="105" y1="130" x2="168" y2="130" stroke="#3f5666" strokeWidth="2.5" markerEnd="url(#arrow)" />

          <circle cx="205" cy="130" r="28" fill="#ffffff" stroke="#101820" strokeWidth="2.5" />
          <line x1="187" y1="130" x2="223" y2="130" stroke="#101820" strokeWidth="2" />
          <line x1="205" y1="112" x2="205" y2="148" stroke="#101820" strokeWidth="2" />
          <text x="193" y="105" className="fill-slate-700 text-[18px] font-semibold">+</text>
          <text x="194" y="164" className="fill-signal text-[18px] font-semibold">-</text>
          <text x="192" y="197" className="fill-slate-700 text-[14px] font-semibold">e(t)</text>

          <line x1="233" y1="130" x2="286" y2="130" stroke="#3f5666" strokeWidth="2.5" markerEnd="url(#arrow)" />
          <Block x={300} y={88} width={150} height={84} title={controllerName} subtitle="C(s) / control law" accent="#d94f30" />

          <line x1="450" y1="130" x2="500" y2="130" stroke="#3f5666" strokeWidth="2.5" markerEnd="url(#arrow)" />
          <text x="462" y="112" className="fill-slate-700 text-[14px] font-semibold">u_cmd</text>
          <Block x={515} y={88} width={165} height={84} title="Actuator path" subtitle={actuatorLabel} accent="#b77b3b" />

          <line x1="680" y1="130" x2="730" y2="130" stroke="#3f5666" strokeWidth="2.5" markerEnd="url(#arrow)" />
          <text x="692" y="112" className="fill-slate-700 text-[14px] font-semibold">u_act</text>
          <Block x={745} y={88} width={170} height={84} title={plantName} subtitle="G(s) / machine" accent="#101820" />

          <line x1="915" y1="130" x2="956" y2="130" stroke="#3f5666" strokeWidth="2.5" markerEnd="url(#arrow)" />
          <text x="922" y="112" className="fill-slate-700 text-[15px] font-semibold">actual y(t)</text>

          {hasLoad && (
            <>
              <line x1="830" y1="34" x2="830" y2="82" stroke="#d94f30" strokeWidth="2.5" markerEnd="url(#arrowSignal)" />
              <text x="772" y="26" className="fill-signal text-[15px] font-semibold">disturbance d(t)</text>
            </>
          )}

          <polyline
            points="935,130 935,275 620,275"
            fill="none"
            stroke="#3f5666"
            strokeWidth="2.5"
            markerEnd="url(#arrow)"
          />
          <Block x={455} y={233} width={165} height={84} title="Sensor + filter" subtitle={sensorLabel} accent="#3f5666" />
          <polyline
            points="455,275 205,275 205,160"
            fill="none"
            stroke="#3f5666"
            strokeWidth="2.5"
            markerEnd="url(#arrow)"
          />
          <text x="668" y="268" className="fill-slate-700 text-[14px] font-semibold">measured y_m(t)</text>

          <DashedNote x={303} y={204} text="controller changes here" />
          <DashedNote x={520} y={204} text="machine effects live here" />
          <DashedNote x={745} y={204} text="plant choice changes G(s)" />
        </svg>
      </div>
    </section>
  );
}

function Block({
  x,
  y,
  width,
  height,
  title,
  subtitle,
  accent
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  subtitle: string;
  accent: string;
}) {
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} rx="4" fill="#ffffff" stroke="#101820" strokeWidth="2.5" />
      <rect x={x} y={y} width="8" height={height} rx="4" fill={accent} />
      <text x={x + 18} y={y + 34} className="fill-ink text-[15px] font-bold">
        {title.length > 19 ? `${title.slice(0, 18)}...` : title}
      </text>
      <text x={x + 18} y={y + 58} className="fill-slate-600 text-[13px] font-semibold">
        {subtitle}
      </text>
    </g>
  );
}

function DashedNote({ x, y, text }: { x: number; y: number; text: string }) {
  return (
    <g>
      <line x1={x} y1={y - 18} x2={x} y2={y - 4} stroke="#cbd5e1" strokeWidth="2" strokeDasharray="4 4" />
      <text x={x} y={y + 12} className="fill-slate-500 text-[12px] font-semibold">
        {text}
      </text>
    </g>
  );
}
