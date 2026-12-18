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
