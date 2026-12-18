export type ControllerType =
  | "pid"
  | "pidFeedforward"
  | "gainScheduling"
  | "stateMachine"
  | "lqr"
  | "mpc"
  | "kalmanPid"
  | "fuzzy"
  | "rlSimulation";

export type ControllerMeta = {
  id: ControllerType;
  name: string;
  path: string;
  level: string;
  summary: string;
  fieldUse: string;
  lesson: string;
  caveat: string;
};

export type PlantType =
  | "firstOrder"
  | "secondOrder"
  | "integrator"
  | "timeDelay"
  | "motorSpeed"
  | "vehicleSpeed"
  | "hydraulicActuator"
  | "droneAltitude"
  | "steeringYaw"
  | "canNetworked"
  | "mimo"
  | "unstable"
  | "hybridMode"
  | "constrained";

export type PlantMeta = {
  id: PlantType;
  name: string;
  category: string;
  summary: string;
  tuningLesson: string;
  fieldSignals: string;
  defaults: Partial<SimulationParams>;
};

export type SimulationParams = {
  controllerType: ControllerType;
  plantType: PlantType;
  kp: number;
  ki: number;
  kd: number;
  feedforwardGain: number;
  scheduleStrength: number;
  estimatorTrust: number;
  actuatorDelay: number;
  saturation: number;
  sensorNoise: number;
  filterLag: number;
  loadDisturbance: number;
  deadband: number;
  hysteresis: number;
  inertia: number;
  target: number;
  duration: number;
};

export type SimulationSample = {
  time: number;
  target: number;
  actual: number;
  measured: number;
  command: number;
  actuator: number;
  controlEffort: number;
  load: number;
  secondary: number;
  saturated: boolean;
  mode: string;
};

const DEFAULT_DT = 0.01;
const BASE_PLANT_GAIN = 1.15;
const BASE_DAMPING = 0.9;
const INTEGRAL_LIMIT = 60;

export const controllerCatalog: ControllerMeta[] = [
  {
    id: "pid",
    name: "PID",
    path: "Level 1: Practical PID",
    level: "First major module",
    summary: "Proportional, integral, and derivative action on measured error.",
    fieldUse: "Motor speed, actuator position, temperature, hydraulics, vehicle speed, industrial loops.",
    lesson: "Great baseline for seeing delay, saturation, filtering, anti-windup, and command-vs-feedback mismatch.",
    caveat: "Can overshoot, wind up, amplify noise through derivative action, and hide actuator problems."
  },
  {
    id: "pidFeedforward",
    name: "PID + feedforward",
    path: "Level 2: Real machine control",
    level: "Practical power-up",
    summary: "Adds an anticipatory command before feedback error appears.",
    fieldUse: "Vehicle speed on hills, robotics, hydraulic actuation, engine/load control.",
    lesson: "Feedback corrects mistakes. Feedforward anticipates the load before speed drops.",
    caveat: "Only helps when the feedforward model or preview signal is close enough to reality."
  },
  {
    id: "gainScheduling",
    name: "Gain scheduling",
    path: "Level 2: Real machine control",
    level: "Adaptive starter",
    summary: "Uses different effective gains as load, inertia, or operating point changes.",
    fieldUse: "Engines, hydraulics, aircraft, vehicles, combines, drones.",
    lesson: "One PID tune often fails across the whole envelope; scheduled gains can stabilize the edges.",
    caveat: "Bad schedule transitions can create mode bumps and inconsistent feel."
  },
  {
    id: "stateMachine",
    name: "State machine controller",
    path: "Level 4: Field/autonomy control",
    level: "Supervisory control",
    summary: "Controls modes such as standby, ramp, auto, degraded, and fault-limited operation.",
    fieldUse: "Autonomous machines, off-highway equipment, safety systems, industrial machinery.",
    lesson: "Real machines need mode logic around the loop, especially when sensors or actuators lose authority.",
    caveat: "Mode thresholds need validation, or the machine can chatter between states."
  },
  {
    id: "lqr",
    name: "LQR",
    path: "Level 3: Modern control",
    level: "State-space",
    summary: "State feedback that balances tracking error against control effort.",
    fieldUse: "Robotics, drones, steering control, suspension control, motion systems.",
    lesson: "A controller can be intentionally less aggressive when actuator effort is expensive.",
    caveat: "Needs useful state estimates and a model that is valid near the operating point."
  },
  {
    id: "mpc",
    name: "MPC",
    path: "Level 3: Modern control",
    level: "Model-based",
    summary: "Predicts future behavior and chooses a constrained command.",
    fieldUse: "Vehicle speed planning, robotics, autonomous machines, energy optimization, MIMO systems.",
    lesson: "MPC handles limits naturally: actuator, speed, temperature, safety, and preview constraints.",
    caveat: "The real implementation is computationally heavier and depends on model quality."
  },
  {
    id: "kalmanPid",
    name: "Kalman filter + PID",
    path: "Level 3: Modern control",
    level: "Observer-based",
    summary: "Runs PID on an estimated state instead of raw noisy feedback.",
    fieldUse: "Drones, GPS/IMU fusion, robotics, autonomous vehicles, noisy speed sensors.",
    lesson: "Estimation can reduce noise without adding as much phase lag as a simple low-pass filter.",
    caveat: "A confident but wrong estimator can make the controller believe a clean lie."
  },
  {
    id: "fuzzy",
    name: "Fuzzy logic controller",
    path: "Level 5: AI control",
    level: "Rule-based intelligent control",
    summary: "Uses human-readable rules for error and error trend.",
    fieldUse: "HVAC, automotive features, appliances, systems with unclear models.",
    lesson: "Rule-based control can be intuitive, but field validation still matters.",
    caveat: "Rules can be hard to prove stable across every operating condition."
  },
  {
    id: "rlSimulation",
    name: "RL controller in simulation only",
    path: "Level 5: AI control",
    level: "Simulation research",
    summary: "Uses a fixed demo policy shaped by reward-like tradeoffs.",
    fieldUse: "Research, robotics simulation, optimization experiments.",
    lesson: "RL can look promising in simulation, but blind deployment on real machines is risky.",
    caveat: "Unsafe on real machines without constraints, fallback modes, and serious validation."
  }
];

export const plantCatalog: PlantMeta[] = [
  {
    id: "firstOrder",
    name: "First-order system",
    category: "Plant fundamentals",
    summary: "A single-lag plant that behaves like a simple speed, flow, or temperature loop.",
    tuningLesson: "Good for learning basic rise time, steady-state error, and proportional gain limits.",
    fieldSignals: "Smooth response, little overshoot unless controller action is too aggressive.",
    defaults: { inertia: 1.4, actuatorDelay: 0.12, saturation: 8, loadDisturbance: 1 }
  },
  {
    id: "secondOrder",
    name: "Second-order system",
    category: "Plant fundamentals",
    summary: "A mass-spring-damper style plant with natural overshoot and oscillation.",
    tuningLesson: "Derivative action, damping, and actuator delay become obvious.",
    fieldSignals: "Ringing after setpoint changes and a stronger command-vs-feedback phase gap.",
    defaults: { inertia: 1.1, actuatorDelay: 0.14, saturation: 9, loadDisturbance: 0.8 }
  },
  {
    id: "integrator",
    name: "Integrator",
    category: "Plant fundamentals",
    summary: "A plant where command changes the rate of the output, like position from velocity.",
    tuningLesson: "Small bias and integral action can drift or overshoot if the loop is not damped.",
    fieldSignals: "Slow correction can accumulate into a large position error.",
    defaults: { inertia: 1.7, actuatorDelay: 0.08, saturation: 5, loadDisturbance: 0.4 }
  },
  {
    id: "timeDelay",
    name: "Time-delay system",
    category: "Plant fundamentals",
    summary: "A normal plant with extra pure delay before command reaches the actuator.",
    tuningLesson: "A tune that looks fine without delay becomes late and oscillatory.",
    fieldSignals: "Command moves first, actuator feedback and actual response follow late.",
    defaults: { actuatorDelay: 0.38, saturation: 8, filterLag: 0.08, loadDisturbance: 1 }
  },
  {
    id: "motorSpeed",
    name: "Motor speed control",
    category: "Machine applications",
    summary: "A motor-like speed loop with friction, load torque, and actuator saturation.",
    tuningLesson: "PI/PID removes load error, but saturation and windup decide field behavior.",
    fieldSignals: "Load step speed droop, recovery time, and current/command limiting.",
    defaults: { inertia: 1.1, actuatorDelay: 0.12, saturation: 8, loadDisturbance: 1.4 }
  },
  {
    id: "vehicleSpeed",
    name: "Vehicle speed control",
    category: "Machine applications",
    summary: "A heavier speed plant with drag, grade/load disturbance, and slower acceleration.",
    tuningLesson: "Feedforward and gain scheduling become more useful than simply raising PID gains.",
    fieldSignals: "Hill disturbance, sluggish acceleration, and long saturation intervals.",
    defaults: { inertia: 2.6, actuatorDelay: 0.18, saturation: 7, loadDisturbance: 1.8 }
  },
  {
    id: "hydraulicActuator",
    name: "Hydraulic actuator control",
    category: "Machine applications",
    summary: "A sticky actuator with deadband, hysteresis, compliance, and load sensitivity.",
    tuningLesson: "Deadband and hysteresis make small commands disappear or reverse late.",
    fieldSignals: "Command dithering, delayed reversals, and position lag under load.",
    defaults: { inertia: 1.8, actuatorDelay: 0.2, saturation: 6, deadband: 0.35, hysteresis: 0.25, loadDisturbance: 1.5 }
  },
  {
    id: "droneAltitude",
    name: "Drone altitude control",
    category: "Machine applications",
    summary: "An altitude-like plant where command changes acceleration and damping is weak.",
    tuningLesson: "Derivative noise and estimator quality matter when the plant is lightly damped.",
    fieldSignals: "Bounce around target, noisy vertical estimate, and effort spikes.",
    defaults: { inertia: 0.9, actuatorDelay: 0.1, saturation: 10, sensorNoise: 0.14, loadDisturbance: 0.9 }
  },
  {
    id: "steeringYaw",
    name: "Steering / yaw control",
    category: "Machine applications",
    summary: "A yaw-rate style plant with damping, delay, and a lateral coupling trace.",
    tuningLesson: "Overshoot is not just ugly; it means path tracking and operator feel degrade.",
    fieldSignals: "Yaw response lag, oscillatory correction, and secondary lateral error.",
    defaults: { inertia: 1.3, actuatorDelay: 0.16, saturation: 5.5, loadDisturbance: 0.7 }
  },
  {
    id: "canNetworked",
    name: "CAN-networked control",
    category: "Machine applications",
    summary: "A normal plant with extra network delay, quantized actuator feedback, and stale measurements.",
    tuningLesson: "Logs may show command updates that the actuator does not receive immediately.",
    fieldSignals: "Stairstep feedback, network-late actuation, and command-vs-feedback mismatch.",
    defaults: { actuatorDelay: 0.28, sensorNoise: 0.05, filterLag: 0.1, saturation: 8, loadDisturbance: 1.1 }
  },
  {
    id: "mimo",
    name: "MIMO plant",
    category: "Advanced systems",
    summary: "A simplified coupled plant where the controlled axis is disturbed by a secondary axis.",
    tuningLesson: "Single-loop tuning can look mysterious when another channel is pushing the output.",
    fieldSignals: "Secondary coupling trace rises during load and steals authority from the main loop.",
    defaults: { inertia: 1.6, actuatorDelay: 0.16, saturation: 7, loadDisturbance: 1.4 }
  },
  {
    id: "unstable",
    name: "Unstable plant",
    category: "Advanced systems",
    summary: "A plant with negative damping, like a balancing or divergent attitude problem.",
    tuningLesson: "Controller delay and low gain can let the plant run away before correction arrives.",
    fieldSignals: "Actual output grows without active control and saturates quickly when recovered late.",
    defaults: { inertia: 0.9, actuatorDelay: 0.08, saturation: 10, loadDisturbance: 0.3 }
  },
  {
    id: "hybridMode",
    name: "Hybrid mode-based plant",
    category: "Advanced systems",
    summary: "A plant whose behavior changes after the disturbance, like gear, mode, or terrain transitions.",
    tuningLesson: "A good tune in one mode may be wrong after a field mode transition.",
    fieldSignals: "The same command produces a different response after the mode switch.",
    defaults: { inertia: 1.4, actuatorDelay: 0.16, saturation: 8, loadDisturbance: 1.3 }
  },
  {
    id: "constrained",
    name: "Constrained plant",
    category: "Advanced systems",
    summary: "A plant with tight rate and output constraints layered on top of actuator limits.",
    tuningLesson: "MPC-style thinking helps because limits are part of the problem, not an afterthought.",
    fieldSignals: "Flat-topped response, slow recovery, and high saturation despite reasonable gains.",
    defaults: { inertia: 2.1, actuatorDelay: 0.16, saturation: 4.5, loadDisturbance: 1.2 }
  }
];

function deterministicNoise(index: number) {
  const x = Math.sin(index * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x) - 0.5) * 2;
}

function getPlantMeta(plantType: PlantType) {
  return plantCatalog.find((plant) => plant.id === plantType) ?? plantCatalog[0];
}

export function runRealWorldPidSimulation(params: SimulationParams): SimulationSample[] {
  const dt = DEFAULT_DT;
  const profileDelay = params.plantType === "timeDelay" || params.plantType === "canNetworked" ? 0.14 : 0;
  const steps = Math.round(params.duration / dt);
  const delaySteps = Math.max(0, Math.round((params.actuatorDelay + profileDelay) / dt));
  const delayBuffer = Array.from({ length: delaySteps + 1 }, () => 0);
  const samples: SimulationSample[] = [];

  let omega = 0;
  let velocity = 0;
  let secondary = 0;
  let actuator = 0;
  let lastActuatorDirection = 1;
  let measuredFiltered = 0;
  let estimatedOmega = 0;
  let integral = 0;
  let previousError = 0;
  let mode = "auto";

  for (let i = 0; i <= steps; i += 1) {
    const time = i * dt;
    const load = time > 1 ? params.loadDisturbance : 0;
    const previewLoad = time > 0.85 ? params.loadDisturbance : 0;
    const quantizedOmega = params.plantType === "canNetworked" ? Math.round(omega / 0.08) * 0.08 : omega;
    const noisyMeasurement = quantizedOmega + deterministicNoise(i) * params.sensorNoise;
    const filterAlpha = params.filterLag <= 0 ? 1 : dt / (params.filterLag + dt);
    measuredFiltered += filterAlpha * (noisyMeasurement - measuredFiltered);

    const modelPrediction = estimatedOmega + ((BASE_PLANT_GAIN * actuator - BASE_DAMPING * estimatedOmega - load) / params.inertia) * dt;
    const estimatorBlend = Math.max(0.05, Math.min(0.95, params.estimatorTrust));
    estimatedOmega = modelPrediction + estimatorBlend * (noisyMeasurement - modelPrediction);

    const feedbackValue = params.controllerType === "kalmanPid" ? estimatedOmega : measuredFiltered;
    const error = params.target - feedbackValue;
    const derivative = (error - previousError) / dt;
    integral = Math.max(-INTEGRAL_LIMIT, Math.min(INTEGRAL_LIMIT, integral + error * dt));

    const scheduledGain = 1 + params.scheduleStrength * (load / 3 + (params.inertia - 1.4) / 4);
    const pidCommand =
      params.kp * error * scheduledGain +
      params.ki * integral * (params.controllerType === "gainScheduling" ? Math.max(0.55, scheduledGain * 0.85) : 1) +
      params.kd * derivative * (params.controllerType === "gainScheduling" ? Math.max(0.4, 1 / scheduledGain) : 1);

    const feedforwardCommand = params.feedforwardGain * ((BASE_DAMPING * params.target + previewLoad) / BASE_PLANT_GAIN);
    const stateFeedbackCommand = 4.8 * (params.target - feedbackValue) - 1.35 * actuator - 0.5 * derivative;
    const mpcCommand = computeMpcCommand({
      actuator,
      omega: feedbackValue,
      target: params.target,
      load: previewLoad,
      inertia: params.inertia,
      saturation: params.saturation
    });
    const fuzzyCommand = computeFuzzyCommand(error, derivative, params.saturation);
    const rlCommand = computeRlDemoPolicy(error, derivative, load, params.saturation);

    if (params.controllerType === "stateMachine") {
      if (time < 0.25) {
        mode = "standby";
      } else if (Math.abs(error) > 2.5) {
        mode = "ramp";
      } else if (Math.abs(pidCommand) > params.saturation * 1.4 || params.sensorNoise > 0.28) {
        mode = "degraded";
      } else {
        mode = "auto";
      }
    } else {
      mode = params.controllerType === "rlSimulation" ? "sim-only-policy" : "auto";
    }

    let rawCommand = pidCommand;
    if (params.controllerType === "pidFeedforward") rawCommand = feedforwardCommand + pidCommand * 0.72;
    if (params.controllerType === "gainScheduling") rawCommand = pidCommand;
    if (params.controllerType === "stateMachine") {
      const modeLimit = mode === "degraded" ? params.saturation * 0.58 : params.saturation;
      const rampScale = mode === "standby" ? 0 : mode === "ramp" ? Math.min(1, time / 0.9) : 1;
      rawCommand = Math.max(-modeLimit, Math.min(modeLimit, pidCommand * rampScale));
    }
    if (params.controllerType === "lqr") rawCommand = stateFeedbackCommand;
    if (params.controllerType === "mpc") rawCommand = mpcCommand;
    if (params.controllerType === "kalmanPid") rawCommand = pidCommand;
    if (params.controllerType === "fuzzy") rawCommand = fuzzyCommand;
    if (params.controllerType === "rlSimulation") rawCommand = rlCommand;

    const command = Math.max(-params.saturation, Math.min(params.saturation, rawCommand));
    const saturated = Math.abs(rawCommand) > params.saturation;

    // Back-calculation style anti-windup keeps the integrator from fighting a pinned actuator.
    if (saturated && params.ki > 0) {
      integral += (command - rawCommand) * 0.08 * dt;
      integral = Math.max(-INTEGRAL_LIMIT, Math.min(INTEGRAL_LIMIT, integral));
    }

    delayBuffer.push(command);
    const delayedCommand = delayBuffer.shift() ?? command;
    const actuatorTau = 0.08 + Math.max(0, params.actuatorDelay) * 0.45;
    const deadbandedCommand = applyDeadbandAndHysteresis(delayedCommand, params.deadband, params.hysteresis, lastActuatorDirection);
    if (Math.sign(deadbandedCommand - actuator) !== 0) lastActuatorDirection = Math.sign(deadbandedCommand - actuator);
    actuator += (dt / (actuatorTau + dt)) * (deadbandedCommand - actuator);

    const nextPlantState = stepPlant({
      plantType: params.plantType,
      omega,
      velocity,
      secondary,
      actuator,
      load,
      dt,
      inertia: params.inertia,
      saturation: params.saturation,
      time
    });
    omega = nextPlantState.omega;
    velocity = nextPlantState.velocity;
    secondary = nextPlantState.secondary;

    previousError = error;

    if (i % 2 === 0) {
      samples.push({
        time: Number(time.toFixed(2)),
        target: params.target,
        actual: Number(omega.toFixed(3)),
        measured: Number(measuredFiltered.toFixed(3)),
        command: Number(command.toFixed(3)),
        actuator: Number(actuator.toFixed(3)),
        controlEffort: Number(rawCommand.toFixed(3)),
        load: Number(load.toFixed(3)),
        secondary: Number(secondary.toFixed(3)),
        saturated,
        mode: params.plantType === "hybridMode" && time > 1 ? "plant-mode-b" : mode
      });
    }
  }

  return samples;
}

function computeMpcCommand({
  actuator,
  omega,
  target,
  load,
  inertia,
  saturation
}: {
  actuator: number;
  omega: number;
  target: number;
  load: number;
  inertia: number;
  saturation: number;
}) {
  const candidates = Array.from({ length: 17 }, (_, index) => -saturation + (index * saturation * 2) / 16);
  let bestCommand = 0;
  let bestCost = Number.POSITIVE_INFINITY;

  for (const candidate of candidates) {
    const predictedActuator = actuator + 0.35 * (candidate - actuator);
    const predictedSpeed = omega + ((BASE_PLANT_GAIN * predictedActuator - BASE_DAMPING * omega - load) / inertia) * 0.18;
    const trackingCost = (target - predictedSpeed) ** 2;
    const effortCost = 0.045 * candidate ** 2;
    const moveCost = 0.08 * (candidate - actuator) ** 2;
    const cost = trackingCost + effortCost + moveCost;

    if (cost < bestCost) {
      bestCost = cost;
      bestCommand = candidate;
    }
  }

  return bestCommand;
}

function computeFuzzyCommand(error: number, derivative: number, saturation: number) {
  const errorScale = Math.max(-1, Math.min(1, error / 4));
  const trendScale = Math.max(-1, Math.min(1, derivative / 12));
  const ruleOutput =
    0.75 * Math.sign(errorScale) * Math.abs(errorScale) ** 0.65 -
    0.24 * Math.sign(trendScale) * Math.abs(trendScale) ** 0.8;

  return Math.max(-saturation, Math.min(saturation, ruleOutput * saturation));
}

function computeRlDemoPolicy(error: number, derivative: number, load: number, saturation: number) {
  const cautiousErrorAction = 0.58 * saturation * Math.tanh(error / 2.8);
  const dampingAction = -0.12 * saturation * Math.tanh(derivative / 8);
  const loadBonus = load > 0 ? 0.18 * saturation : 0;

  return Math.max(-saturation, Math.min(saturation, cautiousErrorAction + dampingAction + loadBonus));
}

function applyDeadbandAndHysteresis(command: number, deadband: number, hysteresis: number, lastDirection: number) {
  const threshold = Math.max(0, deadband) + Math.max(0, hysteresis) * 0.5;
  if (Math.abs(command) <= threshold) return 0;
  return command - Math.sign(command || lastDirection) * threshold;
}

function stepPlant({
  plantType,
  omega,
  velocity,
  secondary,
  actuator,
  load,
  dt,
  inertia,
  saturation,
  time
}: {
  plantType: PlantType;
  omega: number;
  velocity: number;
  secondary: number;
  actuator: number;
  load: number;
  dt: number;
  inertia: number;
  saturation: number;
  time: number;
}) {
  const hybridGain = plantType === "hybridMode" && time > 1 ? 0.72 : 1;
  const gain =
    plantType === "vehicleSpeed" ? 0.75 :
    plantType === "hydraulicActuator" ? 0.95 :
    plantType === "droneAltitude" ? 1.35 :
    plantType === "steeringYaw" ? 1 :
    plantType === "constrained" ? 0.7 :
    BASE_PLANT_GAIN;
  const damping =
    plantType === "unstable" ? -0.32 :
    plantType === "droneAltitude" ? 0.28 :
    plantType === "secondOrder" ? 0.55 :
    plantType === "vehicleSpeed" ? 1.15 :
    BASE_DAMPING;

  if (plantType === "secondOrder" || plantType === "droneAltitude" || plantType === "steeringYaw") {
    const stiffness = plantType === "droneAltitude" ? 0.08 : plantType === "steeringYaw" ? 0.35 : 1.15;
    const acceleration = (gain * hybridGain * actuator - damping * velocity - stiffness * omega - load) / inertia;
    velocity += acceleration * dt;
    omega += velocity * dt;
  } else if (plantType === "integrator" || plantType === "hydraulicActuator") {
    const rate = (gain * hybridGain * actuator - 0.28 * omega - load) / inertia;
    omega += rate * dt;
  } else {
    const acceleration = (gain * hybridGain * actuator - damping * omega - load) / inertia;
    omega += acceleration * dt;
  }

  if (plantType === "mimo") {
    secondary += (0.42 * actuator - 0.75 * secondary + 0.35 * load) * dt;
    omega -= 0.16 * secondary * dt;
  } else if (plantType === "steeringYaw") {
    secondary += (omega - 0.8 * secondary) * dt;
  } else {
    secondary += (0 - secondary) * 0.8 * dt;
  }

  if (plantType === "constrained") {
    const outputLimit = saturation * 0.85;
    omega = Math.max(-outputLimit, Math.min(outputLimit, omega));
  }

  return { omega, velocity, secondary };
}

export const defaultRealWorldPidParams: SimulationParams = {
  controllerType: "pid",
  plantType: "motorSpeed",
  kp: 2.4,
  ki: 1.2,
  kd: 0.12,
  feedforwardGain: 0.9,
  scheduleStrength: 0.45,
  estimatorTrust: 0.32,
  actuatorDelay: 0.18,
  saturation: 8,
  sensorNoise: 0.08,
  filterLag: 0.08,
  loadDisturbance: 1.2,
  deadband: 0,
  hysteresis: 0,
  inertia: 1.4,
  target: 5,
  duration: 5
};
