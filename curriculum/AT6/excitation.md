An identification experiment can fail before the first data point is recorded. A slow command may reveal the steady gain while hiding delay and flexible modes. Choose the test around the dynamics your future controller must see.

## Transient and frequency methods | §§3.2–3.3 · PDF 60

A step of size 2 changes a measured speed from 8 to 14 rad/s. The static gain estimate is $(14-8)/2=3$. For a first-order plus delay model $G(s)=Ke^{-Ls}/(\tau s+1)$ the step reaches fraction $1-e^{-1}$ of its change one time constant after the delay. If the response starts at 0.15 s and reaches 11.79 rad/s at 0.65 s, then $\tau\simeq0.5$ s. Check the remaining trace for overshoot or multiple slopes before accepting the model.

A sinusoidal test estimates one point of $G(j\omega)$. After discarding transients, fit sine and cosine coefficients to input and output over complete cycles. Divide their complex amplitudes to get gain and phase. With input amplitude 0.4 and output amplitude 0.6 lagging by 0.05 s at 2 Hz, gain is 1.5 and phase is $-360(2)(0.05)=-36$ degrees modulo a revolution. Unwrap across neighboring frequencies. Repeat at another amplitude to check linearity.

+ frequency-response-identification

? What output level in rad/s corresponds to 63.2% of the step change in this example? | 11.792~0.003 | Start at 8 and add $0.632(14-8)$. Applying the fraction to the final level alone would ignore the initial offset.

## Correlation and spectral estimates | §§3.4–3.5 · PDF 70

With zero-mean stationary input, linear plant and additive disturbance uncorrelated with the input at every relevant lag, $y_k=\sum_j g_j u_{k-j}+v_k$ gives $R_{yu}(\ell)=\sum_j g_jR_{uu}(\ell-j)$. Here $R_{yu}(\ell)=E[y_k u_{k-\ell}]$. For white input of variance $\sigma_u^2$, the cross-correlation is just the impulse response scaled by $\sigma_u^2$. Colored input blurs adjacent coefficients. Solve the correlation equations or work in the frequency domain.

The cross-spectral estimate is $\hat G=\hat S_{yu}/\hat S_{uu}$ with $S_{yu}=E[YU^*]$ in the chosen normalization. Average windowed spectra before division. Compare magnitude-squared coherence $|S_{yu}|^2/(S_{yy}S_{uu})$ with input power. Low coherence can result from output noise, nonlinearity, leakage, missing inputs or time variation. One unsmoothed segment can give spuriously perfect coherence. Under feedback, input and output noise need not be uncorrelated.

? For white input variance 4 and a lag-three cross-correlation of 0.6, what is the estimated third impulse coefficient? | 0.15 | Divide by the input variance. This shortcut depends on whiteness and uncorrelated disturbance.

## Least squares and model dimension | Ch. 4 · PDF 88

For a finite impulse response of order $p$ make each regressor row $[u_{k-1},\ldots,u_{k-p}]$. Stack output observations to solve $Y=\Phi g+e$. A full-column-rank design gives a unique least-squares solution. Under zero conditional mean and white noise of variance $\sigma^2$, the conditional covariance is $\sigma^2(\Phi^T\Phi)^{-1}$. Nearly parallel columns inflate uncertainty along weak directions. Use QR or SVD and inspect singular values.

Increasing the order captures longer memory but consumes data and adds correlated columns. Estimate the neglected tail first. For $g_k=0.2(0.8)^{k-1}$, the sum of all coefficients after lag $p$ is $0.8^p$. At $p=10$ this still omits about 10.7% of steady gain. A low-order rational model may represent this tail economically. Compare candidates on a separate input sequence and include the controller's frequency band in the comparison.

? What smallest integer order puts that omitted gain below 5%? | 14 | Solve $p>\log(0.05)/\log(0.8)\simeq13.43$. Check that the experiment can distinguish fourteen input lags.

## PRBS design and persistent excitation | Ch. 5 · PDF 124–145

A pseudo-random binary sequence uses a deterministic shift register to produce a repeatable two-level excitation. A maximal-length seven-stage register has period $2^7-1=127$ nonzero states. Holding each symbol for several ticks moves energy toward low frequencies and introduces spectral zeros. Repeating a period can average measurement noise but cannot create a missing frequency line.

@ prbs

For an order-$p$ linear regression, persistent excitation requires the information accumulated from lag vectors to have a positive lower bound in every parameter direction over suitable windows. A constant nonzero command has high power but repeated lag columns. A single real sinusoid spans at most two lag directions. In the lab, the normalized two-lag Gram matrix has diagonal equal to average power and off-diagonal equal to circular lag-one correlation. Its eigenvalues are power plus and minus that off-diagonal entry. Increase hold time and watch the smallest shrink.

Plan a simulated test using the intended sample period, allowable amplitude, record length and desired bandwidth. Check the **actual** applied command after clipping or inner-loop filtering. A nominal PRBS sent into a slow actuator may excite much less of the plant than intended.

? At 100 Hz sampling with three samples per bit, how long in seconds is one full seven-stage period? | 3.81 | There are $127(3)=381$ samples, each lasting 0.01 seconds. The fundamental line spacing is the reciprocal of the record duration.
