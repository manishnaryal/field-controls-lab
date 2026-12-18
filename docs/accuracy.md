# Step-response check

Run `npm run check:accuracy` after installing the locked packages. The script compares [the plotted step response](../lib/simulations/classical.ts) with a [separate fourth-order Runge–Kutta integration](../scripts/check-accuracy.ts).

Both start from zero displacement and velocity. The target changes to a unit step at time zero. The numerical reference integrates `y'' = k(1 − y) − p y'` directly with a fixed 0.001 s step. The course formula evaluates the analytic solution for distinct, repeated or complex poles. The output is normalized and dimensionless.

| Quantity | Values |
| --- | --- |
| Gain k in s⁻² | 0, 0.25, 1, 4, 9, 25 |
| Damping coefficient p in s⁻¹ | 0, 0.5, 1, 2, 4, 6, 10 |
| Sample times | 0 through 5 s at 0.05 s intervals |
| Coverage | 42 combinations × 101 samples = 4,242 |
| Median absolute difference | 2.78 × 10⁻¹⁵ |
| Largest absolute difference | 1.22 × 10⁻¹⁰ at k = 25, p = 0, t = 4.7 s |
| Acceptance threshold | Maximum below 10⁻⁸ |

Recorded on Windows with Node.js 24.16.0. All samples are included. The largest discrepancy occurs in an undamped case where phase error can accumulate. Sampling and integration have finite precision. This comparison exercises one idealized continuous-time model. Delays, saturation, sensor noise, hardware limits and the other labs require separate analysis.

## Flywheel controller

For this optional comparison install GNU Octave with `octave-cli` on PATH. After `npm ci`, run `npm run check:flywheel` from the project root. The [test](../tests/check_flywheel.m) executes the [downloadable controller](../public/practice/flywheel_mpc.m) and the [comparison script](../scripts/check-flywheel.ts) checks its voltage trace against the [browser solver](../lib/studies/predictive.ts).

Both controllers start from rest. For every 0.02 s interval the modeled speed changes from x to ax + 4(1 − a)u, with a = exp(−0.1). The horizon spans eight steps with five independent voltage moves. Voltage is limited to ±8 V and speed to ±20 rad/s. The target ramps to 24 rad/s, holds and returns to zero. The test also starts from each speed boundary and checks rejection of 11 invalid inputs.

| Measurement | Windows, GNU Octave 11.3.0 and Node.js 24.16.0 |
| --- | --- |
| Samples | All 100 commands, ticks 0 through 99 |
| Median absolute difference | 8.88 × 10⁻¹⁶ V |
| Largest absolute difference | 2.46 × 10⁻¹³ V at tick 21 |
| Acceptance threshold | Maximum below 10⁻⁸ V |

Octave uses its built-in quadratic programming solver. The two solvers use the same ideal plant, constraints and objective. Agreement checks the numerical implementation for this trace. It cannot establish hardware behavior, solve-time guarantees or performance under disturbances.

Run a single step in GNU Octave from the project root with the following commands.

```octave
addpath(fullfile(pwd, 'public', 'practice'));
[volts, elapsedSeconds, status] = flywheel_mpc([0, 0])
```

A positive status means the optimization succeeded. A negative status means the example chose its zero-input fallback. Use `run('tests/check_flywheel.m')` for a full simulated trace. This release supports GNU Octave and the browser. It provides no MATLAB or Simulink integration.
