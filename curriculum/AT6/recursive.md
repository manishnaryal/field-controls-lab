A closed loop actively pushes back against disturbances. That makes the measured plant input statistically related to sensor noise. Use an independent reference to identify the plant, then track a change in gain without confusing adaptation speed with correctness.

## Instrumental variables | Ch. 8 · PDF 288

For $y_k=\phi_k^T\theta+e_k$, least squares uses the regressor itself to enforce a zero sample correlation with residuals. If $E[\phi_k e_k]\ne0$, this is the wrong population equation. Choose instruments $z_k$ that correlate with the informative part of the regressors and satisfy $E[z_k e_k]=0$. In a just-identified system with sufficient rank, solve

$$\left(\sum_k z_k\phi_k^T\right)\hat\theta=\sum_k z_k y_k.$$

Suppose $y_k=x_k+v_k$, $x_{k+1}=0.65x_k+b u_k$ and $u_k=K(r_k-y_k)$. The regression target $y_{k+1}-0.65y_k$ equals $b u_k+v_{k+1}-0.65v_k$. Input includes $-Kv_k$, producing nonzero covariance with the error. An external command independent of sensor noise supplies a candidate instrument. Check that the reference actually moves the actuator. A weak denominator gives an unstable estimate even when independence holds.

? If $\sum r_k u_k=40$ and $\sum r_k(y_{k+1}-0.65y_k)=14$, what gain does the instrument estimate? | 0.35 | Divide the instrument-target moment by the instrument-input moment. A denominator near zero would make the result unreliable.

## Recursive least squares | §§9.1–9.3 · PDF 348

At each sample minimize an exponentially weighted sum of past squared prediction errors, with older observations weighted by $\lambda^{k-i}$. Updating the inverse information matrix with the matrix inversion lemma yields

$$K_k=\frac{P_{k-1}\phi_k}{\lambda+\phi_k^TP_{k-1}\phi_k},\quad\hat\theta_k=\hat\theta_{k-1}+K_k(y_k-\phi_k^T\hat\theta_{k-1}),$$

$$P_k=(P_{k-1}-K_k\phi_k^TP_{k-1})/\lambda.$$

A large positive initial $P$ expresses little initial information. With $\lambda=1$ and a matched prior, RLS reproduces batch least squares. For $\lambda<1$ a rough memory scale is $1/(1-\lambda)$ samples. A smaller value follows change faster but increases scatter. During long intervals without excitation, division by $\lambda$ can inflate uncertainty repeatedly. Monitor conditioning, keep symmetry and use square-root updates or justified bounds where needed.

? With $P=4$, scalar regressor 2, $\lambda=1$, prior estimate 0.5 and observed target 2, what is the next estimate? | 0.9706~0.001 | The gain is $8/(1+16)=8/17$. The prediction is 1 and the innovation is 1, so add $8/17$ to 0.5.

## Online identification during a gain change | §§9.4–9.7 · PDF 355

@ online

The simulator knows the pole and estimates the input coefficient. It changes from 0.15 to 0.35 at tick 120. The late batch estimates use only the final 120 transitions. The online estimate has seen both regimes and uses the selected forgetting rate. First set sensor noise to zero and compare $\lambda=1$ with 0.98 and 0.9. Then restore noise and inspect how much the estimates fluctuate after the change.

Set reference amplitude to zero. Noise can still move the feedback input even though there is no independent reference instrument. An apparently smooth RLS estimate can be biased, and the IV ratio is undefined. With both reference and noise at zero, no data identify the gain. A practical update rule should check excitation and residuals before accepting a parameter change.

Recursive IV replaces the regressor moment with the instrument-regressor moment, while recursive prediction-error methods update using sensitivities of a dynamic predictor. A gradient calculation must include any dependence of past simulated states on the parameters. A quiet parameter trace alone cannot certify convergence.

? At a 50 Hz clock and $\lambda=0.98$, what is the approximate memory scale in seconds? | 1 | The rough effective record length is 50 samples. Divide by 50 samples per second. This is a heuristic time scale rather than an exact settling time.

## Direct and indirect closed-loop identification | Ch. 10 · PDF 409

A **direct** method uses recorded $u,y$ to fit the plant inside the operating loop. Closed-loop data can support consistent prediction-error estimates with adequate excitation, correct dynamics and noise model, and appropriate timing. An input-noise independence assumption borrowed blindly from an open-loop test can invalidate simpler estimators.

An **indirect** method first identifies closed-loop responses to an exogenous command. With unity negative feedback and known controller $C$, $T=GC/(1+GC)$. Solving gives $G=T/[C(1-T)]$. When $T$ is near one, small errors in its estimate are magnified. Check that controller dynamics, filters and delays match the actual software. Alternatively fit both $T_{yr}$ and $T_{ur}$ from the same external reference. For SISO, $G=T_{yr}/T_{ur}$ where actuator response has adequate magnitude and no extra reference-to-output path exists.

For a controller gain 2 and measured closed-loop DC gain 0.8, the reconstructed plant gain is 2. Changing the measured gain to 0.82 raises it to about 2.28. This sensitivity justifies uncertainty intervals in reconstructed open-loop models.

? For $C=2$ and $T=0.9$, what indirect plant gain follows? | 4.5 | $0.9/[2(1-0.9)]=4.5$. Close to unity, measurement errors in $T$ have a large effect on the denominator.
