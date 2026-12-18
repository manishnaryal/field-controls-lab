import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { motorComparison } from "../lib/studies/predictive";

// Optional independent QP solver. Keep this out of the Node-only build.
const output = execFileSync(
  "octave-cli",
  [
    "--no-gui", "--no-history", "--no-init-file", "--quiet", "--eval",
    "run('tests/check_flywheel.m'); fprintf('V %.17g\\n', controls);",
  ],
  { encoding: "utf8" },
);
const reference = output.split(/\r?\n/).filter(line => line.startsWith("V "))
  .map(line => Number(line.slice(2)));
const { controls } = motorComparison(8, 5, 8, 20);
assert.equal(reference.length, 100);
assert.equal(controls.length, reference.length);
const errors = controls.map((v, i) => Math.abs(v - reference[i]));
const max = Math.max(...errors);
const tick = errors.indexOf(max);
const sorted = [...errors].sort((a, b) => a - b);
console.log("100 voltage samples. Median error (V)", (sorted[49] + sorted[50]) / 2);
console.log("Maximum error (V)", max, "at tick", tick);
assert.ok(max < 1e-8, "Flywheel voltages disagree with the Octave solution");
