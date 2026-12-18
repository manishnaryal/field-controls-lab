import { round } from "@/lib/studies/experiments";
const blue = "#195cc0",
  green = "#097764",
  ink = "#2e486a",
  orange = "#bd5409";
export function Mechanism({
  name,
  values,
}: {
  name: string;
  values: number[];
}) {
  const [a, b, c, d] = values;
  if (name === "pi-a-1") {
    const angle = (b * Math.PI) / 180,
      r = a / Math.tan(angle),
      L = 146 * Math.tan(angle),
      x = 68 + L;
    return (
      <svg
        className="lesson-chart drawing"
        viewBox="0 0 500 222"
        role="img"
        aria-label="Turning geometry viewed from above. Both wheel directions are perpendicular to the radii to the same centre."
      >
        <path
          d="M68 34 A146 146 0 0 1 214 180"
          fill="none"
          stroke="#bcd4f7"
          strokeWidth="10"
        />
        <path
          d={
            "M" +
            x +
            " 34 A" +
            Math.hypot(L, 146) +
            " " +
            Math.hypot(L, 146) +
            " 0 0 1 " +
            (68 + Math.hypot(L, 146)) +
            " 180"
          }
          fill="none"
          stroke={green}
          strokeWidth={2}
          strokeDasharray="5 4"
        />
        <path
          d={"M68 34V180L" + x + " 34Z"}
          stroke="#7d95b6"
          strokeDasharray="4 3"
          strokeWidth={1.8}
          fill="#1561e809"
        />
        <path d={"M68 34H" + x} stroke={blue} strokeWidth={3} />
        <g fill={ink}>
          <rect x={58} y={30} width={20} height={8} rx={3} />
          <rect
            transform={"translate(" + x + " 34) rotate(" + b + ")"}
            x={-10}
            y={-4}
            width={20}
            height={8}
            rx={3}
          />
        </g>
        <path
          d={
            "M" + x + " 34l" + 48 * Math.cos(angle) + " " + 48 * Math.sin(angle)
          }
          stroke={orange}
          strokeWidth="2"
        />
        <circle cx="68" cy="180" fill={orange} r={5} />
        <g fontSize={14} fontWeight={550} fill={ink}>
          <text x="62" y="19">
            Wheelbase {a} m
          </text>
          <text x="39" y="207">
            Turn centre
          </text>
          <text transform="translate(49 152) rotate(-90)">
            Radius {round(r, 1)} m
          </text>
          <text x="295" y="57" fill={orange}>
            Front angle {b}°
          </text>
          <text x="295" y="91" fill={green}>
            – – Front wheel path
          </text>
          <text x="295" y="118" fill={blue}>
            ━ Rear wheel path
          </text>
          <text x="295" y="158">
            Tighter turn
          </text>
          <text x="295" y="178">
            = shorter radius
          </text>
        </g>
      </svg>
    );
  }
  if (name === "pi-f-2" || name === "pi-f-4" || name === "pi-f-6") {
    const distance = name === "pi-f-2" ? (a * c) / (6 * b) : 0,
      source =
        name === "pi-f-4" ? a + " MPa" : name === "pi-f-6" ? "Valve" : "Flow",
      left =
        name === "pi-f-4"
          ? a * b * 100 + " N"
          : name === "pi-f-2"
            ? a + " L/min"
            : round(Math.min(10 * a, c)) + "% drive";
    const back =
      name === "pi-f-4"
        ? round(a * b * 100 - (c * b * 200) / 3 - d, 0) + " N net"
        : name === "pi-f-2"
          ? round(distance * 100, 1) + " cm travel"
          : round(b / a, 2) + " mm gap";
    const split =
      name === "pi-f-2"
        ? 100 + distance * 208
        : name === "pi-f-6"
          ? 100 + (10 - b / a) * 19
          : 245;
    return (
      <svg
        className="lesson-chart drawing"
        viewBox="0 0 500 174"
        role="img"
        aria-label={"Cylinder schematic. " + source + " " + left + ", " + back}
      >
        <g fill={ink} fontSize={14} fontWeight="600">
          <text x={82} y={24}>
            {source} · {left}
          </text>
          <text x={323} y={24}>
            {back}
          </text>
        </g>
        <path
          d="M75 50H360V132H75Z"
          stroke="#344b62"
          strokeWidth="5"
          fill="#e5edf7"
        />
        <rect x="78" y="53" width={split - 78} height="76" fill="#a3cdff" />
        <rect x={split} y={53} width="14" height={76} rx="3" fill="#1c3958" />
        <rect
          x={split + 14}
          y={81}
          width={438 - split}
          height={20}
          rx="3"
          fill="#839ab2"
          stroke="#425a78"
        />
        <path
          d="M15 91H74m-11 -8 11 8-11 8"
          stroke={blue}
          strokeWidth={4}
          fill="none"
        />
        {name === "pi-f-4" && (
          <path
            d="M493 91h-36l9 -8m-9 8 9 8"
            stroke={orange}
            strokeWidth={4}
            fill="none"
          />
        )}
        {name === "pi-f-6" && (
          <path
            d="M297 40v101"
            stroke={green}
            strokeWidth={2}
            strokeDasharray="4 3"
          />
        )}
        <g fontSize={14} fill={ink}>
          <text x={75} y={158}>
            {name === "pi-f-6"
              ? "Dashed line · target"
              : "Face area · " + b + " cm²"}
          </text>
          <text x={392} y={123}>
            Rod
          </text>
        </g>
      </svg>
    );
  }
  if (name === "at-a-5") {
    const x = (n: number) => 29 + n * 22,
      start = x(a),
      end = x(a + Math.min(8, b, c - a));
    return (
      <svg
        className="lesson-chart drawing"
        viewBox="0 0 500 146"
        role="img"
        aria-label="Cart on a track with a wall and allowed finish"
      >
        <path d="M28 93H470" stroke={ink} strokeWidth={2} />
        {Array.from({ length: 21 }, (_, n) => (
          <g key={n}>
            <path d={"M" + x(n) + " 94v6"} stroke={ink} />
            <text x={x(n)} y={118} textAnchor="middle" fontSize={12} fill={ink}>
              {n}
            </text>
          </g>
        ))}
        <rect x={x(c) + 5} y={38} width={12} height={55} fill={orange} rx={2} />
        <text x={x(c)} y={25} textAnchor="end" fontSize={14} fill={orange}>
          Wall at {c}
        </text>
        <path
          d={"M" + start + " 50H" + end}
          stroke={green}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <rect x={start - 17} y={63} width={34} height={19} rx={4} fill={blue} />
        {[-10, 10].map((n) => (
          <circle key={n} cx={start + n} cy={86} r={6} fill={ink} />
        ))}
        <path
          d={"M" + end + " 43V93"}
          stroke={green}
          strokeDasharray="4 3"
          strokeWidth="2"
        />
        <text x={start} y="39" fontSize="13" fill={blue} textAnchor="middle">
          Start
        </text>
      </svg>
    );
  }
  if (name === "f-b-1" || name === "f-b-4" || name === "pi-c-4") {
    const bike = name === "f-b-1",
      belt = name === "f-b-4";
    const output = bike
      ? (a * b * c) / (1 + b * c)
      : belt
        ? 20 - a / (1 + c)
        : 0;
    return (
      <svg
        viewBox="0 0 510 162"
        className="lesson-chart drawing"
        role="img"
        aria-label="Closed control loop. Compare target with output, apply correction and send measurement back."
      >
        <g stroke={ink} strokeWidth="2" fill="none">
          <path d="M17 66H216M307 66H476V132H122V86" />
          <circle fill="white" cx={122} cy={66} r={20} />
        </g>
        <g fill={ink}>
          {[99, 202, 339, 468].map((x) => (
            <path
              key={x}
              transform={"translate(" + x + " 66)"}
              d="M0 0l-8 -5v10Z"
            />
          ))}
          <path d="M122 88l-5 8h10Z" />
        </g>
        <rect x="204" y="39" width={110} height="54" rx="10" fill="#dfedff" />
        <rect x="341" y="39" width={110} height="54" rx="10" fill="#cff4ea" />
        <g textAnchor="middle" fontSize="14" fontWeight={600}>
          <text x="122" y="71" fill={ink}>
            Σ
          </text>
          <text x="95" y="55" fill={blue}>
            +
          </text>
          <text x="108" y="103" fill={orange}>
            −
          </text>
          <text x="52" y="51" fill={ink}>
            {bike ? "Goal " + a : belt ? "Goal 20" : "Target"}
          </text>
          <text x="172" y="51" fill={orange}>
            {bike ? round(a - output, 2) : "Error"}
          </text>
          <text x="259" y="71" fill={blue}>
            {bike ? "Gain × " + b : belt ? "Gain × " + c : "PI control"}
          </text>
          <text x="396" y="71" fill={green}>
            {bike ? "Bike × " + c : belt ? "Belt" : "Actuator"}
          </text>
          <text x="301" y="151" fill={ink}>
            {bike || belt
              ? "Measured speed · " + round(output, 2)
              : "Measured output"}
          </text>
        </g>
      </svg>
    );
  }
  return null;
}
