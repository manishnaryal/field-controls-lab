export type LabRoadmapItem = {
  slug: string;
  title: string;
  level: string;
  status: "Interactive" | "Planned";
  summary: string;
  outcome: string;
  targetUsers: string[];
  concepts: string[];
  machineEffects: string[];
  controllers: string[];
  fieldSignals: string[];
  challenge: string;
};

export type LabLevel = {
  slug: string;
  title: string;
  subtitle: string;
  scope: string;
  outcomes: string[];
  labSlugs: string[];
};

export const labRoadmap: LabRoadmapItem[] = [
  {
    slug: "real-world-pid",
    title: "Why PID Works in Simulation but Fails on Real Machines",
    level: "Level 1: Practical PID",
    status: "Interactive",
    summary: "Tune a loop against actuator delay, saturation, noisy sensors, filtering lag, load disturbance, and inertia.",
    outcome: "Build a field-ready PID tune using plots, metrics, command-vs-feedback evidence, and validation checks.",
    targetUsers: ["Mechanical engineers", "Embedded engineers", "Vehicle-control engineers"],
    concepts: ["PID", "anti-windup", "filtering", "delay", "saturation"],
    machineEffects: ["Actuator lag", "pure delay", "sensor noise", "load step", "saturation"],
    controllers: ["PID", "PID + feedforward", "gain scheduling", "Kalman + PID", "MPC"],
    fieldSignals: ["target vs actual", "command vs actuator feedback", "raw effort", "saturation percentage"],
    challenge: "Reach target with less than 10% overshoot and settle within 2 seconds."
  },
  {
    slug: "basic-feedback-controllers",
    title: "On/Off, P, PI, PD, PID: What Each Controller Actually Fixes",
    level: "Level 1: Fundamentals",
    status: "Planned",
    summary: "Compare the first controllers engineers should learn on the same plant and disturbance.",
    outcome: "Understand what each controller fixes and what new failure mode it can introduce.",
    targetUsers: ["Controls beginners", "Mechanical engineers", "Job prep learners"],
    concepts: ["On/off control", "P", "PI", "PD", "PID"],
    machineEffects: ["oscillation", "steady-state error", "overshoot", "noise sensitivity"],
    controllers: ["On/off", "P", "PI", "PD", "PID"],
    fieldSignals: ["error band", "oscillation count", "settling time", "steady-state error"],
    challenge: "Pick the simplest controller that meets a target without unnecessary effort or noise amplification."
  },
  {
    slug: "saturation-windup",
    title: "Actuator Saturation and Integral Windup",
    level: "Level 1: Practical PID",
    status: "Planned",
    summary: "See why an actuator limit changes the meaning of controller output and why integral action can keep pushing after the machine is pinned.",
    outcome: "Diagnose saturation-dominated loops and compare integrator clamp, conditional integration, and back-calculation.",
    targetUsers: ["Embedded engineers", "Hydraulic controls engineers", "Field-test engineers"],
    concepts: ["saturation", "integral windup", "anti-windup", "command limits"],
    machineEffects: ["pinned actuator", "slow recovery", "load step", "authority limit"],
    controllers: ["PI", "PID", "PID with anti-windup"],
    fieldSignals: ["raw effort", "limited command", "saturation time", "recovery delay"],
    challenge: "Recover from a load step without spending more than 15% of the run saturated."
  },
  {
    slug: "sensor-noise-filtering",
    title: "Sensor Noise, Filtering Lag, and Derivative Trouble",
    level: "Level 2: Real Machine Effects",
    status: "Planned",
    summary: "Explore the tradeoff between clean feedback and late feedback when derivative action is involved.",
    outcome: "Choose a filter or estimator that reduces noise without making the loop unstable from lag.",
    targetUsers: ["Robotics learners", "Drone engineers", "Autonomy learners"],
    concepts: ["low-pass filtering", "derivative noise", "estimation", "phase lag"],
    machineEffects: ["sensor noise", "filter lag", "quantization", "hidden state"],
    controllers: ["PD", "PID", "Kalman + PID"],
    fieldSignals: ["raw measurement", "filtered measurement", "actual state", "control effort spikes"],
    challenge: "Reduce noisy effort while keeping settling time inside the target window."
  },
  {
    slug: "command-feedback-diagnostics",
    title: "Command vs Actuator Feedback Diagnostics",
    level: "Level 2: Real Machine Effects",
    status: "Planned",
    summary: "Read logs to identify actuator lag, deadband, hysteresis, rate limits, and CAN latency.",
    outcome: "Stop tuning against command traces alone and learn to validate actuator response directly.",
    targetUsers: ["Field-test engineers", "Embedded engineers", "Off-highway engineers"],
    concepts: ["command-vs-feedback", "deadband", "hysteresis", "CAN latency"],
    machineEffects: ["actuator delay", "deadband", "rate limit", "network jitter"],
    controllers: ["PID", "state machine", "fault-tolerant control"],
    fieldSignals: ["command", "actuator feedback", "feedback delay", "mode state"],
    challenge: "Identify which field effect is causing the response mismatch from plot evidence."
  },
  {
    slug: "disturbance-rejection",
    title: "Disturbance Rejection Under Load",
    level: "Level 2: Real Machine Control",
    status: "Planned",
    summary: "Inject load steps like hills, crop load, hydraulic load, or engine load and compare recovery strategies.",
    outcome: "Tune for recovery behavior, not just clean setpoint tracking.",
    targetUsers: ["Vehicle-control engineers", "Ag engineers", "Machine controls engineers"],
    concepts: ["load disturbance", "recovery time", "feedforward", "gain scheduling"],
    machineEffects: ["grade step", "crop load", "engine load", "hydraulic load"],
    controllers: ["PI", "PID", "PID + feedforward", "gain scheduling"],
    fieldSignals: ["droop", "recovery time", "effort reserve", "steady-state error"],
    challenge: "Recover from a load step without excessive overshoot or actuator saturation."
  },
  {
    slug: "vehicle-speed-hill-preview",
    title: "Vehicle Speed Control With Hill Preview",
    level: "Level 3: Machine Applications",
    status: "Planned",
    summary: "Control vehicle speed across a grade disturbance using feedback, feedforward, and preview information.",
    outcome: "Learn why feedback corrects mistakes while feedforward anticipates predictable load.",
    targetUsers: ["Vehicle-control engineers", "Autonomy learners", "Off-highway engineers"],
    concepts: ["vehicle inertia", "grade preview", "feedforward", "constraints"],
    machineEffects: ["hill load", "drag", "actuator limit", "slow plant"],
    controllers: ["PID", "PID + feedforward", "MPC"],
    fieldSignals: ["speed droop", "throttle command", "effort reserve", "grade timing"],
    challenge: "Maintain speed through a hill while minimizing throttle saturation."
  },
  {
    slug: "hydraulic-actuator",
    title: "Hydraulic Actuator Control: Deadband, Hysteresis, and Stick-Slip",
    level: "Level 3: Machine Applications",
    status: "Planned",
    summary: "Tune a hydraulic actuator with valve deadband, hysteresis, compliance, and load-dependent behavior.",
    outcome: "Recognize why small commands do not always become motion and validate reversal behavior.",
    targetUsers: ["Hydraulic controls engineers", "Ag/off-highway engineers", "Field-test engineers"],
    concepts: ["deadband", "hysteresis", "stick-slip", "dither", "position control"],
    machineEffects: ["valve deadband", "load pressure", "delayed reversal", "compliance"],
    controllers: ["PID", "state machine", "fuzzy logic"],
    fieldSignals: ["position", "valve command", "actuator feedback", "reversal delay"],
    challenge: "Tune a position step and reversal without limit cycling around the target."
  },
  {
    slug: "state-estimation",
    title: "State Estimation for Noisy Machines",
    level: "Level 4: Modern Controls",
    status: "Planned",
    summary: "Compare raw feedback, low-pass filtering, observers, and Kalman-style estimates.",
    outcome: "Understand when estimating hidden state is better than filtering one noisy measurement.",
    targetUsers: ["Robotics learners", "Autonomy engineers", "Drone engineers"],
    concepts: ["observer", "Kalman filter", "sensor fusion", "hidden state"],
    machineEffects: ["noisy sensor", "unmeasured velocity", "measurement lag", "model mismatch"],
    controllers: ["PID", "state feedback", "Kalman + PID", "LQG"],
    fieldSignals: ["raw sensor", "estimate", "actual state", "innovation/residual"],
    challenge: "Control a noisy plant using an estimate that avoids both jitter and excessive lag."
  },
  {
    slug: "supervisory-degraded-modes",
    title: "Supervisory Control, Faults, and Degraded Modes",
    level: "Level 5: Field Autonomy / Safety",
    status: "Planned",
    summary: "Build the mode logic around the loop: manual, standby, auto, degraded, fault, and safe stop.",
    outcome: "Design field-machine behavior when sensors lose confidence or actuators lose authority.",
    targetUsers: ["Autonomy engineers", "Off-highway engineers", "Safety-critical controls engineers"],
    concepts: ["state machines", "sensor confidence", "fault handling", "degraded modes"],
    machineEffects: ["sensor dropout", "actuator fault", "mode transition", "safe stop"],
    controllers: ["state machine", "rule-based supervisory", "fault-tolerant control"],
    fieldSignals: ["mode state", "fault flag", "sensor confidence", "authority limit"],
    challenge: "Keep the machine safe and useful after a partial sensor or actuator failure."
  }
];

export const labLevels: LabLevel[] = [
  {
    slug: "practical-pid",
    title: "Level 1: Practical PID",
    subtitle: "The first controls toolkit: feedback, limits, and stability instincts.",
    scope: "This level teaches how basic feedback controllers behave before adding modern control machinery. Learners compare controller types, see why integral action helps and hurts, and learn to validate a PID tune against actuator limits instead of idealized plots.",
    outcomes: ["Select the simplest feedback controller that fits the job", "Recognize saturation and windup from plots", "Tune PID using validation metrics, not vibes"],
    labSlugs: ["real-world-pid", "basic-feedback-controllers", "saturation-windup"]
  },
  {
    slug: "real-machine-effects",
    title: "Level 2: Real Machine Effects",
    subtitle: "The field problems that make clean simulations lie.",
    scope: "This level focuses on noisy sensors, filtering lag, command-vs-feedback mismatch, disturbances, deadband, hysteresis, and CAN-style timing issues. The point is to read logs like an engineer debugging a real machine.",
    outcomes: ["Separate command from actuator response", "Choose filtering or estimation without hiding instability", "Tune for disturbance recovery under load"],
    labSlugs: ["sensor-noise-filtering", "command-feedback-diagnostics", "disturbance-rejection"]
  },
  {
    slug: "machine-applications",
    title: "Level 3: Machine Applications",
    subtitle: "Vehicle and hydraulic systems where control meets hardware.",
    scope: "This level applies the same controls thinking to machine-specific plants. Learners see why vehicle speed, hill load, hydraulic deadband, and reversal behavior require different evidence than a generic PID exercise.",
    outcomes: ["Use feedforward for predictable vehicle load", "Validate hydraulic reversal and stick-slip behavior", "Connect tuning choices to physical machine behavior"],
    labSlugs: ["vehicle-speed-hill-preview", "hydraulic-actuator"]
  },
  {
    slug: "modern-controls",
    title: "Level 4: Modern Controls",
    subtitle: "State estimation and model-based thinking for noisy machines.",
    scope: "This level introduces observers and Kalman-style estimates as practical tools for noisy and partially measured systems. The emphasis stays on validation: whether the estimate improves control without creating false confidence.",
    outcomes: ["Compare raw, filtered, and estimated feedback", "Use hidden-state estimates in a control loop", "Identify when model mismatch makes an estimator risky"],
    labSlugs: ["state-estimation"]
  },
  {
    slug: "field-autonomy-safety",
    title: "Level 5: Field Autonomy / Safety",
    subtitle: "The supervisory layer most control courses ignore.",
    scope: "This level teaches state machines, degraded modes, sensor confidence, and fault handling. Learners design behavior around the loop so a machine stays safe and useful when sensors, actuators, or automation authority degrade.",
    outcomes: ["Design mode transitions around a controller", "Use degraded modes instead of brittle all-or-nothing automation", "Produce validation evidence for faulted operation"],
    labSlugs: ["supervisory-degraded-modes"]
  }
];

export function getLabBySlug(slug: string) {
  return labRoadmap.find((lab) => lab.slug === slug);
}

export function getLevelBySlug(slug: string) {
  return labLevels.find((level) => level.slug === slug);
}

export function getLabsForLevel(level: LabLevel) {
  return level.labSlugs.map((slug) => getLabBySlug(slug)).filter((lab): lab is LabRoadmapItem => Boolean(lab));
}
