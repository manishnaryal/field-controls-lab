export const tracks = ["Foundations", "Advanced theory", "Practice & industry"];
export const definitions = [
  [
    "F-0",
    "Maths and physics prerequisites",
    "Start here for a refresher, or try the quiz first and revisit the topics you miss. You can open any later module at any time.",
    "",
    "F1 F2 F3 F4 F5",
  ],
  [
    "F-A",
    "Classical control",
    "Start with a spinning wheel. Use forces, graphs and simple equations to predict how a machine starts, settles and sometimes overshoots.",
    "F-0",
    "F1 F2",
  ],
  [
    "F-B",
    "Feedback systems",
    "Follow a cyclist up a hill and a camera tracking a star. Learn how a controller corrects errors and when a stronger correction can make things worse.",
    "F-A",
    "F1 F2",
  ],
  [
    "F-C",
    "Digital control",
    "See what a computer misses between readings. Choose a clock rate, update a PID controller and measure the cost of a late message.",
    "F-B",
    "F2 F3 F4",
  ],
  [
    "F-D",
    "State estimation",
    "Work out a cart’s speed from two pictures. Learn to improve a prediction and combine readings when two sensors disagree.",
    "F-C",
    "F4 F5 F6",
  ],
  [
    "AT-A",
    "MPC and optimal control",
    "Balance tracking and effort, then plan moves subject to physical limits.",
    "F-D",
    "AT1 AT2",
  ],
  [
    "AT-B",
    "Nonlinear control",
    "Analyze motion away from equilibrium and design controllers for nonlinear machines.",
    "F-B",
    "AT3",
  ],
  [
    "AT-C",
    "Robust MIMO control",
    "Measure loop interaction and test a design against uncertainty in multiple directions.",
    "F-B AT-A",
    "AT4",
  ],
  [
    "AT-D",
    "System identification",
    "Design an experiment, fit a dynamic model and check its predictions against fresh data.",
    "F-C",
    "AT5 AT6",
  ],
  [
    "PI-A",
    "Vehicle dynamics",
    "Model tire forces and vehicle motion, then track a lane under changing speed.",
    "F-B",
    "PI1",
  ],
  [
    "PI-B",
    "Practical design",
    "Tune a motion axis, address resonance and plan a commissioning experiment.",
    "F-B F-C",
    "PI2 PI7",
  ],
  [
    "PI-C",
    "Industrial PID",
    "Implement a PID loop that handles constraints, changes of operating point and manual transfer.",
    "F-B",
    "PI3 PI8",
  ],
  [
    "PI-D",
    "Diagnosis and safety",
    "Distinguish sensor faults from disturbances and reason about a degraded operating mode.",
    "F-D",
    "PI4 PI5",
  ],
  [
    "PI-E",
    "Robotics and autonomy",
    "Model an arm and a wheeled base, plan motion and test tracking with payloads, joint limits and noisy sensors.",
    "F-B F-D PI-A",
    "PI6",
  ],
  [
    "PI-F",
    "Hydraulic actuators",
    "Relate valve command to flow and cylinder motion under pressure and pump limits.",
    "F-B AT-B",
    "PI9",
  ],
].map(([id, title, goal, prereq, books]) => ({
  id,
  title,
  goal,
  prereq: prereq ? prereq.split(" ") : [],
  books: books.split(" "),
  track: id.startsWith("F") ? 0 : id.startsWith("AT") ? 1 : 2,
}));
export const pathOrder = ["F-0", "F-A", "F-B", "PI-C", "F-C", "F-D"];
export const library: Record<string, string> = {
  F1: "Åström & Murray · Feedback Systems, 2nd ed.",
  F2: "Chen & Tomizuka · Introduction to Modern Controls (three-chapter preview)",
  F3: "Franklin, Powell & Workman · Digital Control of Dynamic Systems, 3rd ed.",
  F4: "Veness · Controls Engineering in the FIRST Robotics Competition",
  F5: "Labbe · Kalman and Bayesian Filters in Python",
  F6: "Särkkä · Bayesian Filtering and Smoothing, 1st ed.",
  AT1: "Küçükdemiral · Model Predictive Control",
  AT2: "Rawlings, Mayne & Diehl · Model Predictive Control, 2nd ed.",
  AT3: "Slotine & Li · Applied Nonlinear Control",
  AT4: "Skogestad & Postlethwaite · Multivariable Feedback Control, 2nd ed.",
  AT5: "Brunton & Kutz · Data-Driven Science and Engineering, 2nd ed.",
  AT6: "Söderström & Stoica · System Identification",
  PI1: "Rajamani · Vehicle Dynamics and Control, 2nd ed.",
  PI2: "Ellis · Control System Design Guide, 3rd ed.",
  PI3: "Åström & Hägglund · Advanced PID Control",
  PI4: "Fu, You, Chen & Zhu · On-board charger functional safety (TI SFFSAY3)",
  PI5: "Isermann · Fault-Diagnosis Systems (selected chapters)",
  PI6: "Lynch & Park · Modern Robotics",
  PI7: "Medioli & Goodwin · Practical Control System Design (Ch. 1 sample)",
  PI8: "Kuphaldt · Lessons in Industrial Instrumentation",
  PI9: "Manring & Fales · Hydraulic Control Systems, 2nd ed. (Ch. 1 sample)",
};
export function readingCodes(reading: string) {
  const codes = Array.from(new Set(reading.match(/\b(?:PI|AT|F)\d+\b/g)));
  if (!codes.length || codes.some((code) => !library[code]))
    throw Error("Unknown reading reference in " + reading);
  return codes;
}

export type Card = {
  q: string;
  answer: string;
  distractor: string;
  why: string;
  alt?: string;
};
export type Lesson = {
  id: string;
  module: string;
  order: number;
  title: string;
  reading: string;
  minutes: number;
  formula: string;
  tex: string;
  bridges: string;
  applications?: string[];
  challenge: Card;
  model: string;
  problem: string;
  intuition: string;
  note: string;
  field: string;
  objectives: string[];
  cards: Card[];
  prompt: string;
  body: string;
};
export type Summary = Pick<
  Lesson,
  "id" | "order" | "title" | "minutes" | "module"
>;
export type CourseModule = (typeof definitions)[number] & {
  lessons: Summary[];
};
export const route = (l: Summary) => "/course/" + l.module + "/" + l.id;
export const num = (l: Summary) =>
  l.module === "PI-E"
    ? l.id === "capstone"
      ? "Capstone"
      : "R" + l.order
    : l.module + " · " + l.order;
export const duration = (m: number) =>
  (m >= 60 ? Math.floor(m / 60) + "h " : "") +
  (m % 60 ? (m % 60) + " min" : "");
export const scenario = (id: string) =>
  "/labs/real-world-pid?scenario=" +
  ({
    "PI-F": "hydraulicStick",
    "PI-A": "vehicleHill",
    "PI-E": "noisySensor",
    "F-D": "noisySensor",
    "F-C": "canLatency",
    "F-A": "cleanBench",
  }[id] || "delayedActuator");
