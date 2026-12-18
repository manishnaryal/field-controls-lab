Two actuators share a strong common mode and a weak differential mode. Decide what to measure, what to manipulate and how rapidly to control each combination. Test a weighted design, then consider how much of the plant model must stay in the controller.

## Pick controlled variables and actuator pairings | §§10.1–10.5 · PDF 399

Distinguish quantities that define successful operation from measurements available at control rate. For a two-zone furnace, product temperature may define quality, wall thermocouples may be faster and heater duty may be the manipulated input. A regulatory inner loop can control a fast measured surrogate while the slower outer loop corrects product temperature. Verify the surrogate remains informative as loading changes.

List hard operating limits and count independent actuator directions remaining after active constraints. Select controlled combinations with meaningful tolerances. An average temperature can govern throughput while the zone difference protects uniformity. At full power on both heaters the ability to increase average temperature disappears. A controller must handle that active set explicitly. For a square candidate pairing, check scaled singular values, relative gains at DC and crossover, delays, sensor noise and operation with one loop in manual.

? Both heater commands are at their upper bounds. Can the system increase the sum of heater commands by redistributing power alone? |  | No positive change in the sum is feasible. Reducing either command can create a differential adjustment at the cost of lost total power. The target calculator should reflect the available directions.

## Decentralized control or a modal controller | §§9.1–9.2, 10.6 · PDF 357, 445

For $G=\begin{bmatrix}1&c\\c&1\end{bmatrix}/(s+1)$, rotate coordinates using $U=2^{-1/2}\begin{bmatrix}1&1\\1&-1\end{bmatrix}$. The transformed plant is diagonal with entries $g_i/(s+1)$ where $g_1=1+c$ and $g_2=1-c$. In these coordinates choose $K_i=k_i(s+1)/(g_i s)$ to give loop $k_i/s$ in each mode. Transform the controller back as $UK_{\rm diag}U^T$.

A decentralized physical controller closes each measured zone around its own heater. This reduces communication and can simplify maintenance. Verify stability when the other loop opens or saturates and check interaction as both gains increase. A modal design coordinates both actuators and exposes the weak direction, but changes in relative plant dynamics can make the fixed rotation inaccurate. Exact inversion of a weak mode can amplify high-frequency noise. An LQG design supplies an alternative with explicit stochastic and effort weights.

? With $c=0.75$ and differential crossover gain $k_2=1.5$, what is the high-frequency gain of the differential controller? | 6 | Compute $k_2/(1-c)=1.5/0.25$. The gain grows rapidly as the plant approaches rank deficiency.

## Mixed sensitivity and H-infinity loop shaping | §§9.3–9.4 · PDF 368

For a stable transfer matrix, $\|M\|_\infty=\sup_\omega\bar\sigma(M(j\omega))$. One design minimizes the norm of the vertical stack of $W_pS$, $W_uKS$ and $W_tT$. These channels respectively penalize tracking sensitivity, command demand and transmission of high-frequency errors. A stack bound below one implies the same bound on each subchannel. Checking each separately can miss the energy of their combination.

The lab evaluates the modal controllers above with $W_p=(0.5s+1)/(s+0.02)$, constant $W_u$ and $W_t=0.2$. In each mode $S=s/(s+k)$, $T=k/(s+k)$ and $KS=k(s+1)/[g(s+k)]$. Orthogonal modal coordinates with scalar weights make the largest stack gain the larger of the two column norms.

@ weighted

At default settings the sampled differential peak is about 1.033, slightly above the design target. Increase differential crossover modestly, then raise coupling to 0.95. Watch the control penalty dominate. The experiment evaluates a parameterized design. Full synthesis would search over stabilizing controllers. In normalized coprime-factor loop shaping, first choose pre- and post-compensators to obtain the desired open-loop singular values, then robustly stabilize the shaped plant and fold those weights into the final controller. Recheck original physical channels and margins after either approach.

? At a frequency with scalar weighted magnitudes 0.8, 0.6 and 0.3, what is the combined column norm? | 1.044~0.002 | Compute $\sqrt{0.64+0.36+0.09}$. Each channel is individually below one, but the stack exceeds it.

## Reduce order without losing important dynamics | Ch. 11 · PDF 471

For a stable minimal realization, the controllability and observability Gramians measure the effort needed to reach states and the output energy those states can produce. Balanced coordinates make both Gramians diagonal with equal entries, the Hankel singular values. Truncating states with small values discards dynamics that are jointly difficult to excite and observe. Under standard stable balanced truncation assumptions the absolute transfer error satisfies $\|G-G_r\|_\infty\le2\sum_{i>r}\sigma_i^H$.

For values $8,2,0.05,0.01$, retaining two states gives an upper bound 0.12. Check this against required accuracy near crossover and in the weak direction. Residualization solves the truncated state equations at steady state to preserve DC behavior when that block is invertible. Preserve unstable modes exactly in a separate subsystem and reduce the stable part. Reconnect the original high-order plant for the final closed-loop test.

? What bound follows if three states are retained instead? | 0.02 | Only the Hankel singular value 0.01 is discarded. A small absolute bound can still be significant relative to a weak channel.
