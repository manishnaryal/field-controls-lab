A technician wants to raise the proportional gain. The identified model fits its training data, but it may have absorbed a missed delay into the pole. Challenge it with an independent input record, test residual structure and try the proposed controller on both models in simulation.

## Test residuals against past information | §§11.1–11.2 · PDF 450

Form one-step prediction errors $\epsilon_k=y_k-\hat y_{k|k-1}$ for a stochastic model. Under a correct innovation model they should have approximately zero mean and little correlation at nonzero lags. Check correlation with **past** inputs and any genuinely exogenous reference. Under feedback, future inputs respond to current errors and need not be independent. For a deterministic free simulation, colored output disturbances can remain even when the plant dynamics are correct. State which residual you are testing.

Normalize residual autocovariance by its lag-zero value. A rough pointwise 95% guide for white residuals is $\pm1.96/\sqrt N$. Lag estimates share samples, and inspecting many lags increases the chance of a spurious crossing. Account for autocorrelated inputs, fitted parameters and repeated tests before making formal claims. An isolated spike has a different interpretation from a coherent pattern around the expected delay.

? For 240 residual samples what is the approximate positive correlation guide? | 0.1265~0.002 | Divide 1.96 by $\sqrt{240}$. This pointwise guide is a diagnostic, not a simultaneous bound over the whole graph.

## Choose structure, order and delay | §§11.3–11.5, §12.5 · PDF 461, 515

Compare candidates on the same usable timestamps after accounting for their different lag requirements. Vary delay separately from pole order. A wrong delay can make an extra pole appear useful. Compare training and validation scores, uncertainty in the fitted coefficients and whether a higher order merely creates a nearly cancelling pole-zero pair. Penalized likelihood and a separate simulation check answer complementary questions.

@ validation

The model is fitted by output-error minimization on 380 training observations with sensor deviation 0.06. The independent 240-sample validation run uses different excitation timing and noise. Its true delay is two. At the default settings the residual RMS is about 0.063 and the largest absolute input correlation about 0.165. One value can cross a pointwise guide by chance. Set the assumed delay to one and inspect the pattern. The RMS rises to about 0.163 and the largest input correlation to about 0.707. The systematic effect and prediction error together support revisiting the delay.

After using this run to choose the delay, freeze the model and reserve a fresh record for a final check. In a real experiment preserve the raw timestamps, applied commands and synchronization method. A software logging offset can imitate a physical delay.

? For a 10 ms clock, what phase lag in degrees does one missed delay sample add at 10 Hz? Give the positive magnitude. | 36 | One sample spans a tenth of a cycle at 10 Hz, which is 36°. This error has no DC signature.

## Handle drift, offsets and initial conditions | §§12.2–12.6 · PDF 496

Run three separate challenges. First set test initial state to 1 and leave drift zero. A zero-state simulation misses the starting transient. At gap $k$ an initial condition error contributes approximately $a^k\Delta x_0$. Fit the initial condition using an explicitly allowed prefix, propagate from a known prior history or exclude a documented warm-up period when evaluating steady behavior. If startup matters, report it separately.

Next restore the starting state and introduce sensor drift. A linearly changing residual suggests an offset, thermal effect or changing load. Compare against an independent reference channel. Subtracting separate means from every record can hide a genuine DC gain problem. Detrending can also remove the low-frequency dynamics you intended to identify. Estimate preprocessing parameters on the training set or from an explicitly available calibration period.

Finally change the input spectrum and amplitude within the simulation. A model fitted at one operating point may fail at another. Vary one factor at a time and preserve a baseline experiment for repeatability. Distinguish trial-to-trial drift from deterministic nonlinearities by repeating amplitudes in a different order.

? With pole 0.82 and starting error 1, what error magnitude remains after ten samples from initialization alone? | 0.1374~0.001 | The homogeneous response is $0.82^{10}$. A residual that continues growing after this transient needs another explanation.

## Decide whether a model supports retuning | §§12.7–12.10 · PDF 521

Repeat the optimization from several initial conditions when nonlinear parameters admit local minima. Inspect the frequency response of credible alternatives near the proposed crossover. Compare delays, gain uncertainty, sensitivity peaks, actuator demand and the effect of saturation. Use the lab's final panel to compare the model's closed-loop step with the known simulation plant. The candidate gain changes only this test, leaving the identification experiment untouched.

With $y_k=0.82y_{k-1}+0.18u_{k-2}$ and $u_k=K(r_k-y_k)$, the true closed-loop polynomial is $z^2-0.82z+0.18K$. For positive gain the Jury inequalities reduce here to $0.18K<1$ because the other two tests, $1\pm0.82+0.18K>0$, hold. The pole radius of a complex pair is $\sqrt{0.18K}$. At gain six the true model is unstable. A fit with one missing delay can predict a radically different response.

Write a short decision using the validation record, largest systematic residual, evidence near crossover and worst case over credible models. A gain that fails the true simulated plant is rejected even if a fitted curve looks good. A passing simulation still calls for a separate commissioning process on actual equipment.

? At which positive gain does this idealized two-sample plant reach its stability boundary? | 5.556~0.003 | Solve $0.18K=1$. The boundary is excluded from the stable interval. Real model uncertainty, sampling jitter and actuator limits require a separate robustness margin.
