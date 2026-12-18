import type { SimulationSample } from "@/lib/simulations/realWorldPid";

export type ResponseMetrics = {
  overshoot: number;
  settlingTime: number | null;
  steadyStateError: number;
  saturationPercentage: number;
  challengePassed: boolean;
};

export function computeResponseMetrics(samples: SimulationSample[], tolerance = 0.1): ResponseMetrics {
  if (samples.length === 0) {
    return {
      overshoot: 0,
      settlingTime: null,
      steadyStateError: 0,
      saturationPercentage: 0,
      challengePassed: false
    };
  }

  const target = samples[0].target;
  const peak = Math.max(...samples.map((sample) => sample.actual));
  const overshoot = target === 0 ? 0 : Math.max(0, ((peak - target) / Math.abs(target)) * 100);
  const finalValue = samples[samples.length - 1].actual;
  const steadyStateError = Math.abs(target - finalValue);
  const toleranceBand = Math.abs(target) * tolerance;
  const saturatedCount = samples.filter((sample) => sample.saturated).length;

  let settlingTime: number | null = null;
  for (let i = 0; i < samples.length; i += 1) {
    const remainingInsideBand = samples
      .slice(i)
      .every((sample) => Math.abs(sample.actual - target) <= toleranceBand);
    if (remainingInsideBand) {
      settlingTime = samples[i].time;
      break;
    }
  }

  return {
    overshoot: Number(overshoot.toFixed(1)),
    settlingTime,
    steadyStateError: Number(steadyStateError.toFixed(2)),
    saturationPercentage: Number(((saturatedCount / samples.length) * 100).toFixed(1)),
    challengePassed: overshoot < 10 && settlingTime !== null && settlingTime <= 2
  };
}

export function diagnoseResponse(metrics: ResponseMetrics, samples: SimulationSample[]) {
  const final = samples[samples.length - 1];
  const notes: string[] = [];

  if (metrics.saturationPercentage > 20) {
    notes.push("The controller is spending a lot of time pinned at the actuator limit. More gain will not create more torque; it usually adds recovery delay and integral stress.");
  }

  if (samples.some((sample) => Math.abs(sample.command - sample.actuator) > 1.2)) {
    notes.push("Command and actuator feedback are separating. That is the field signal for lag, delay, or a rate-limited actuator hiding behind a clean command trace.");
  }

  if (metrics.overshoot > 10) {
    notes.push("Overshoot is above the challenge target. Delay, filtering lag, and inertia are turning aggressive gains into late corrective action.");
  }

  if (metrics.settlingTime === null || metrics.settlingTime > 2) {
    notes.push("The response is not settling fast enough. Check whether the loop is underpowered, too noisy to trust derivative action, or fighting the load step after one second.");
  }

  if (final && Math.abs(final.measured - final.actual) > 0.2) {
    notes.push("Filtered feedback no longer matches the actual state closely. Filtering cleaned the signal, but it also delayed what the controller thinks the machine is doing.");
  }

  if (notes.length === 0) {
    notes.push("This tune is behaving like a practical field candidate: command tracks actuator feedback, saturation is limited, and the machine settles inside the challenge window.");
  }

  return notes;
}
