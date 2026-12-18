// Receding-horizon control of an integrator. For N moves and unit weights,
// the terminal error and the input energy give N identical optimal inputs.
// A symmetric move bound clips this common value.
export function plan(steps: number, limit: number) {
  const state = [0];
  for (let k = 0; k < 25; k++) {
    const target = k + steps >= 15 ? 10 : 0;
    const u = (target - state[k]) / (steps + 1);
    state.push(state[k] + Math.max(-limit, Math.min(limit, u)));
  }
  return state;
}

export function localize(speed: number, biasPercent: number, drop: boolean) {
  const x = [0, 0, 0],
    wheel = [0, 0, 0],
    actual = [0, 0, 0];
  let p = [
    [0.5, 0, 0],
    [0, 0.5, 0],
    [0, 0, 0.01],
  ];
  const fused: number[] = [],
    odom: number[] = [],
    uncertainty: number[] = [];
  const dt = 0.05;
  function advance(pose: number[], d: number, yaw: number) {
    pose[0] += d * Math.cos(pose[2]);
    pose[1] += d * Math.sin(pose[2]);
    pose[2] += yaw;
  }
  for (let k = 0; k <= 200; k++) {
    if (k > 0) {
      const d = dt * speed * (1 + biasPercent / 100);
      const yaw = 0.32 * dt * Math.cos(k * 0.015);
      const a = -d * Math.sin(x[2]),
        b = d * Math.cos(x[2]);
      advance(actual, speed * dt, yaw);
      advance(wheel, d, yaw + 0.0004);
      advance(x, d, yaw + 0.0004);
      // F P Fᵀ + Q for the nonlinear unicycle prediction.
      const F = [
        [1, 0, a],
        [0, 1, b],
        [0, 0, 1],
      ];
      const fp = F.map((r) =>
        r.map((_, j) => r.reduce((sum, f, i) => sum + f * p[i][j], 0)),
      );
      p = fp.map((r, i) =>
        F.map(
          (s, j) =>
            s.reduce((sum, f, h) => sum + f * r[h], 0) +
            (i === j ? [0.003, 0.003, 0.00004][i] : 0),
        ),
      );
    }
    if (k % 10 === 0 && (!drop || k < 60 || k > 140)) {
      // Independent x and y observations, applied sequentially.
      for (const axis of [0, 1]) {
        const innovation =
          actual[axis] + 0.4 * Math.sin(k * 1.233 + axis * 3.9) - x[axis];
        const gain = p.map((row) => row[axis] / (p[axis][axis] + 0.16));
        for (let i = 0; i < 3; i++) x[i] += gain[i] * innovation;
        p = p.map((row, i) => row.map((v, j) => v - gain[i] * p[axis][j]));
      }
    }
    fused.push(Math.hypot(x[0] - actual[0], x[1] - actual[1]));
    odom.push(Math.hypot(wheel[0] - actual[0], wheel[1] - actual[1]));
    uncertainty.push(Math.sqrt(p[0][0] + p[1][1]));
  }
  return { fused, odom, uncertainty };
}

export function phaseTrace(position: number, velocity: number) {
  let x = position,
    v = velocity;
  const trace = [[x, v]];
  for (let k = 0; k < 1300; k++) {
    v -= 0.008 * (x ** 3 + v);
    x += 0.008 * v;
    trace.push([x, v]);
  }
  return trace;
}
export function fitStep(gain: number, tau: number, noise: number) {
  const times = Array.from({ length: 101 }, (_, i) => i / 20);
  const data = times.map(
    (t, i) =>
      gain * (1 - Math.exp(-t / tau)) +
      noise * (Math.sin(i * 2.43) + 0.4 * Math.cos(i * 4.78)),
  );
  let loss = Infinity,
    fit: number[] = [],
    fittedGain = 0,
    fittedTau = 0;
  for (let j = 1; j <= 160; j++) {
    const basis = times.map((t) => 1 - Math.exp(-t / (j * 0.025)));
    const coefficient =
      basis.reduce((v, x, i) => v + x * data[i], 0) /
      basis.reduce((v, x) => v + x * x, 0);
    const estimate = basis.map((x) => coefficient * x);
    const sse = estimate.reduce((v, x, i) => v + (x - data[i]) ** 2, 0);
    if (sse < loss) {
      loss = sse;
      fit = estimate;
      fittedGain = coefficient;
      fittedTau = j * 0.025;
    }
  }
  return { data, fit, fittedGain, fittedTau };
}
