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
  if (name === "f-0-1") {
    const top = 188 - a * 1.5,
      voltage = round(b + a * c);
    return (
      <svg
        className="lesson-chart drawing"
        viewBox="0 0 460 222"
        role="img"
        aria-label={
          "A tank at " + a + " cm. The sensor shows " + voltage + " volts."
        }
      >
        <path d="M80 28V190H222V28" stroke={ink} strokeWidth="4" fill="white" />
        <rect x="82" y={top} width="138" height={188 - top} fill="#b5d9ff" />
        {[0, 25, 50, 75, 100].map((h) => (
          <g key={h} transform={"translate(0 " + (188 - h * 1.5) + ")"}>
            <text x="59" y="5" fontSize="14" textAnchor="end" fill={ink}>
              {h}
            </text>
            <path d="M65 0H78" stroke={ink} strokeWidth="2" />
          </g>
        ))}
        <text x="36" y="20" fontSize="14" fill={ink}>
          cm
        </text>
        <path d={"M82 " + top + "h138"} stroke={blue} strokeWidth="3" />
        <path
          d={"M222 " + top + "H251V75H278"}
          stroke={blue}
          strokeDasharray="5 4"
          strokeWidth="2"
          fill="none"
        />
        <circle cx="222" cy={top} r="5" fill={blue} />
        <rect x="278" y="40" width="161" height="76" rx="10" fill="#163759" />
        <text x="358" y="66" fill="#b3dbfa" fontSize="14" textAnchor="middle">
          Gauge reading
        </text>
        <text
          x="358"
          y="98"
          fill="white"
          fontWeight="650"
          fontSize="25"
          textAnchor="middle"
        >
          {voltage} V
        </text>
        <text x="358" y="151" textAnchor="middle" fontSize="16" fill={ink}>
          Empty at {b} V
        </text>
        <text
          x="358"
          y="179"
          textAnchor="middle"
          fontSize="16"
          fontWeight="650"
          fill={blue}
        >
          Height {a} cm
        </text>
      </svg>
    );
  }
  if (name === "f-0-4") {
    const angle = (b * Math.PI) / 180,
      x = a * Math.cos(angle),
      y = a * Math.sin(angle),
      tx = 230 + 1.7 * x,
      ty = 196 - 1.7 * y;
    return (
      <svg
        className="lesson-chart drawing"
        viewBox="0 0 460 250"
        role="img"
        aria-label={
          "Arm at " +
          b +
          " degrees. Horizontal reach " +
          round(x, 1) +
          " cm and height " +
          round(y, 1) +
          " cm."
        }
      >
        <path
          d="M28 196H432M230 12V206"
          fill="none"
          stroke="#92a9c4"
          strokeWidth="1.5"
        />
        <text x="436" y="200" fill={ink}>
          x
        </text>
        <text x="240" y="20" fill={ink}>
          y
        </text>
        <path
          d={
            "M" +
            (230 - 1.7 * a) +
            " 196a" +
            1.7 * a +
            " " +
            1.7 * a +
            " 0 0 1 " +
            3.4 * a +
            " 0"
          }
          stroke="#a4c1e9"
          fill="none"
          strokeDasharray="5 4"
        />
        <line
          x1="230"
          x2={tx}
          y1="196"
          y2="196"
          stroke={blue}
          strokeWidth="4"
        />
        <line x1={tx} x2={tx} y1="196" y2={ty} stroke={green} strokeWidth="4" />
        <line
          x1="230"
          x2={tx}
          y1="196"
          y2={ty}
          stroke={ink}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <circle
          cx="230"
          cy="196"
          r="10"
          fill="white"
          stroke={ink}
          strokeWidth="4"
        />
        <circle
          cx={tx}
          cy={ty}
          r="6"
          fill="#e97625"
          stroke="white"
          strokeWidth="2"
        />
        <g fontSize="16" fontWeight="600" textAnchor="middle">
          <text x="93" y="231" fill={blue}>
            x = {round(x, 1)} cm
          </text>
          <text x="230" y="231" fill={ink}>
            {b}°
          </text>
          <text x="365" y="231" fill={green}>
            y = {round(y, 1)} cm
          </text>
        </g>
      </svg>
    );
  }
  if (name === "f-0-5") {
    const phase = (2 * Math.PI * a * b) / 1000,
      dx = 72 * Math.cos(phase),
      dy = 72 * Math.sin(phase);
    return (
      <svg
        className="lesson-chart drawing"
        viewBox="0 0 460 210"
        role="img"
        aria-label={
          "Two unit arrows with a lag of " +
          round((phase * 180) / Math.PI) +
          " degrees. The green line shows their sum."
        }
      >
        <g transform="translate(125 105)">
          <circle r="72" fill="white" stroke="#b9cde4" strokeWidth="2" />
          <path d="M-94 0H161M0 -90V90" stroke="#b9cde4" />
          <path
            d={"M72 0l" + dx + " " + dy + "h-72"}
            fill="none"
            stroke={ink}
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          {(
            [
              [72, 0, blue],
              [dx, dy, orange],
              [72 + dx, dy, green],
            ] as const
          ).map(([x, y, color]) => (
            <g key={color} stroke={color} fill={color}>
              <line x1="0" y1="0" x2={x} y2={y} strokeWidth="3.5" />
              <circle cx={x} cy={y} r="4" />
            </g>
          ))}
        </g>
        <g fontSize="16" fontWeight="600">
          <text x="292" y="59" fill={blue}>
            Reference · 1
          </text>
          <text x="292" y="90" fill={orange}>
            Lag · {round((phase * 180) / Math.PI, 1)}°
          </text>
          <text x="292" y="121" fill={green}>
            Sum · {round(2 * Math.abs(Math.cos(phase / 2)), 2)}
          </text>
        </g>
      </svg>
    );
  }
  if (name === "f-0-6") {
    return (
      <svg
        className="lesson-chart drawing"
        viewBox="0 0 460 226"
        role="img"
        aria-label={
          "Trolley of mass " +
          c +
          " kilograms. Push right " +
          a +
          " newtons, resistance left " +
          b +
          " newtons. Weight and support balance."
        }
      >
        <path d="M165 141H295" stroke="#9bb1c8" strokeWidth="3" />
        {[203, 257].map((x) => (
          <circle key={x} cx={x} cy="130" r="10" fill={ink} />
        ))}
        <rect
          x="186"
          y="78"
          width="88"
          height="45"
          rx="8"
          fill="#d5e6ff"
          stroke={ink}
          strokeWidth="2"
        />
        <g textAnchor="middle" fontSize="16" fontWeight="600">
          <text x="230" y="106" fill={ink}>
            {c} kg
          </text>
          <text x="89" y="84" fill={orange}>
            Resistance {b} N
          </text>
          <text x="369" y="84" fill={blue}>
            Push {a} N
          </text>
          <text x="230" y="22" fill={green}>
            Support {round(c * 9.81, 1)} N
          </text>
          <text x="230" y="214" fill={ink}>
            Weight {round(c * 9.81, 1)} N
          </text>
        </g>
        <path
          d="M230 74V33m-6 8 6-8 6 8"
          fill="none"
          stroke={green}
          strokeWidth="3"
        />
        <path
          d="M230 144V190m-6 -8 6 8 6 -8"
          fill="none"
          stroke={ink}
          strokeWidth="3"
        />
        {a > 0 && (
          <path
            d={"M280 103h" + a * 5 + "m-5 -5 5 5 -5 5"}
            stroke={blue}
            strokeWidth="3"
            fill="none"
          />
        )}
        {b > 0 && (
          <path
            d={"M180 103h" + -b * 5 + "m5 -5 -5 5 5 5"}
            stroke={orange}
            strokeWidth="3"
            fill="none"
          />
        )}
      </svg>
    );
  }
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
