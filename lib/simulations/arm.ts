// Two uniform planar links in a vertical plane with a point payload at the tool.
// Angles are relative to the preceding link, measured from horizontal at the base.
const { sin, cos, PI } = Math;
export const deg = PI / 180;
export function dynamics(
  q: number,
  r: number,
  v: number,
  w: number,
  payload: number,
) {
  const l = 0.5,
    h = 0.4,
    m = 2,
    n = 1.2,
    p = payload;
  const d = (n / 3 + p) * h * h,
    b = (n / 2 + p) * l * h;
  const a = (m / 3 + n + p) * l * l + d;
  const M11 = a + 2 * b * cos(r),
    M12 = d + b * cos(r),
    M22 = d;
  const g2 = 9.81 * (n / 2 + p) * h * cos(q + r);
  const g1 = 9.81 * (m / 2 + n + p) * l * cos(q) + g2;
  return {
    M11,
    M12,
    M22,
    g1,
    g2,
    h1: g1 - b * sin(r) * (2 * v * w + w * w),
    h2: g2 + b * sin(r) * v * v,
  };
}
export function blend(u: number, type = "Quintic") {
  if (u <= 0 || u >= 1) return [u <= 0 ? 0 : 1, 0, 0];
  if (type === "Cubic")
    return [3 * u * u - 2 * u ** 3, 6 * u * (1 - u), 6 - 12 * u];
  if (type === "Trapezoid") {
    const z = Math.min(u, 1 - u),
      f = z < 0.25 ? (8 * z * z) / 3 : ((z - 0.125) * 4) / 3;
    return [
      u > 0.5 ? 1 - f : f,
      (Math.min(z, 0.25) * 16) / 3,
      z < 0.25 ? ((u > 0.5 ? -1 : 1) * 16) / 3 : 0,
    ];
  }
  return [
    10 * u ** 3 - 15 * u ** 4 + 6 * u ** 5,
    30 * u * u * (1 - u) ** 2,
    60 * u * (1 - u) * (1 - 2 * u),
  ];
}
export function simulateArm(
  mode: "PID" | "Computed torque" | "Impedance",
  payload: number,
  error: number,
  kp: number,
  kd: number,
  cap = false,
  noise = 0,
  limit = 55,
  duration = 1,
) {
  const dt = 0.001,
    total = cap ? 2 * duration + 0.6 : duration + 0.6;
  let q = 0.15,
    r = 0.35,
    v = 0,
    w = 0,
    i = 0,
    j = 0,
    peak = 0,
    peak2 = 0,
    clipped = 0,
    maxAngle = 0;
  const points: number[][] = [];
  for (let k = 0; k <= Math.round(total / dt); k++) {
    const t = k * dt,
      picked = cap && t >= duration + 0.1,
      mass = cap && !picked ? 0 : payload;
    const [s, vel, acc] = blend((picked ? t - duration - 0.1 : t) / duration);
    const f = picked ? 1 - s : s,
      df = ((picked ? -1 : 1) * vel) / duration,
      ddf = ((picked ? -1 : 1) * acc) / (duration * duration);
    const e = 0.15 + 0.85 * f - q,
      z = 0.35 + 0.65 * f - r;
    const eq = e + noise * deg * sin(173 * t),
      er = z + noise * deg * sin(133 * t);
    const plant = dynamics(q, r, v, w, mass);
    const model = dynamics(q, r, v, w, mass * (1 + error / 100));
    const u = kp * eq + kd * (0.85 * df - v),
      y = kp * er + kd * (0.65 * df - w);
    const A = 0.85 * ddf + u,
      B = 0.65 * ddf + y;
    const { M11: a, M12: b, M22: d, h1, h2 } = plant;
    // Fixed diagonal PID tuned at the unloaded configuration. Impedance uses
    // gravity compensation and joint springs/dampers with no acceleration preview.
    let t1 = model.M11 * A + model.M12 * B + model.h1,
      t2 = model.M12 * A + model.M22 * B + model.h2;
    if (mode === "PID") {
      i = Math.max(-0.5, Math.min(0.5, i + eq * dt));
      j = Math.max(-0.5, Math.min(0.5, j + er * dt));
      t1 = 0.7 * u + 22 * i;
      t2 = 0.09 * y + 7 * j;
    } else if (mode === "Impedance") {
      t1 = model.g1 + 0.7 * u;
      t2 = model.g2 + 0.09 * y;
    }
    if (Math.max(Math.abs(t1), Math.abs(t2)) > limit) clipped++;
    const x = Math.min(limit, Math.max(-limit, t1)) - h1;
    const yy = Math.min(limit, Math.max(-limit, t2)) - h2;
    v += ((d * x - b * yy) / (a * d - b * b)) * dt;
    w += ((a * yy - b * x) / (a * d - b * b)) * dt;
    q += v * dt;
    r += w * dt;
    peak = Math.max(peak, Math.abs(e) / deg);
    peak2 = Math.max(peak2, Math.abs(z) / deg);
    maxAngle = Math.max(maxAngle, Math.abs(q) / deg, Math.abs(r) / deg);
    if (k % 5 === 0) points.push([e / deg, z / deg, q / deg, r / deg]);
  }
  return { points, peak, peak2, maxAngle, clipped, total };
}
