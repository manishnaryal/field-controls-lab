import assert from "node:assert/strict";
import { driveStep } from "../lib/simulations/classical";

// Solve y'' = k(1 - y) - p y' numerically, independently of the pole formulas.
const dt = 0.001;
const errors: number[] = [];
let worst = { error: -1, k: 0, p: 0, t: 0 };
for (const k of [0, 0.25, 1, 4, 9, 25]) {
  for (const p of [0, 0.5, 1, 2, 4, 6, 10]) {
    const acceleration = (y: number, v: number) => k * (1 - y) - p * v;
    let y = 0,
      v = 0;
    for (let i = 0; i <= 5000; i++) {
      if (i % 50 === 0) {
        const t = i * dt;
        const error = Math.abs(y - driveStep(k, p, t));
        assert.ok(Number.isFinite(error));
        errors.push(error);
        if (error > worst.error) worst = { error, k, p, t };
      }
      const a1 = acceleration(y, v);
      const v2 = v + (dt * a1) / 2,
        a2 = acceleration(y + (dt * v) / 2, v2);
      const v3 = v + (dt * a2) / 2,
        a3 = acceleration(y + (dt * v2) / 2, v3);
      const v4 = v + dt * a3,
        a4 = acceleration(y + dt * v3, v4);
      y += (dt * (v + 2 * v2 + 2 * v3 + v4)) / 6;
      v += (dt * (a1 + 2 * a2 + 2 * a3 + a4)) / 6;
    }
  }
}
errors.sort((a, b) => a - b);
const half = errors.length / 2;
console.log({
  samples: errors.length,
  median: (errors[half - 1] + errors[half]) / 2,
  worst,
});
assert.ok(
  worst.error < 1e-8,
  "Step response disagrees with the independent RK4 solution",
);
