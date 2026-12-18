A proposed bandwidth may be compatible with one actuator direction and impossible in another. Start with a phase calculation, add the interpolation constraints forced by unstable zeros and poles, then check the input authority needed to reject disturbances.

## Sensitivity and the price of bandwidth | §§5.1–5.5 · PDF 179

For a SISO unity feedback loop, the peak sensitivity $M_s=\sup_\omega |1/(1+L)|$ is the reciprocal of the closest approach of the Nyquist curve to −1. If the closest distance is 0.4, $M_s=2.5$. High gain can attenuate low-frequency output disturbances, but it must roll off while keeping this distance acceptable. Maximum sensitivity and phase margin capture different aspects of the curve.

Suppose $|S|$ must be below 0.1 through 2 rad/s. Since $|1+L|\le1+|L|$, a necessary gain is at least 9 over that band. Near a phase of −180°, a gain of nine gives $|S|=1/8$, missing the target. Verify magnitude **and** phase. Define closed-loop bandwidth precisely, for example by the first −3 dB drop from a specified tracking gain. Gain crossover and closed-loop bandwidth are related but need not coincide.

? With minimum Nyquist distance 0.625, what peak sensitivity follows? | 1.6 | Take the reciprocal. A frequency sweep must cover the closest approach, which may lie away from the unity-gain crossing.

## Delays and right-half-plane zeros | §§5.6–5.9 · PDF 198

Pure delay $e^{-s\tau}$ consumes $\omega\tau$ radians at frequency $\omega$. A stable all-pass factor $(z-s)/(z+s)$ with $z>0$ has unit magnitude and phase $-2\arctan(\omega/z)$. Multiply both by a nominal integrator with gain chosen to cross at $\omega_c$. Its original phase margin is 90°. The remaining margin is

$$\mathrm{PM}=\pi/2-\omega_c\tau-2\arctan(\omega_c/z).$$

@ delay

At 5 rad/s with 80 ms delay and zero at 20 rad/s, the losses are about 22.9° and 28.1°. Only 39° remain. Reducing crossover to about 4.4 rad/s restores 45° for this controller family. A pure delay cannot be causally inverted for an unknown disturbance. Reference preview can help when the future command is genuinely known.

? For this nominal integrator with delay alone of 0.1 s, what crossover in rad/s uses exactly 45° of phase allowance? | 7.854~0.005 | Set $\omega_c(0.1)=\pi/4$. The calculation omits any additional sensor lag or zero.

## Interpolation limits and inverse response | §§5.7–5.12 · PDF 199

With internal stability and no forbidden cancellations, a right-half-plane plant zero $z$ forces $T(z)=0$ and $S(z)=1$. An unstable pole $p$ forces $S(p)=0$ and $T(p)=1$. These statements concern transfer functions at points in the complex half-plane. They imply restrictions on the attainable frequency responses through analyticity.

For a positive real zero and a unit step, $Y(s)=T(s)/s$ gives $\int_0^\infty e^{-zt}y(t)\,dt=0$. A nonzero stable step response that eventually reaches a positive target must therefore have a negative part somewhere. A shorter allowed settling time leaves less opportunity to compensate that weighted negative area. An unstable pole pushes toward faster correction while a nearby unstable zero penalizes it.

An instructive scalar bound comes from factoring the zero of $S$ at $p>0$. Let $S=(s-p)/(s+p)\,S_0$ with $S_0$ stable. The all-pass factor preserves boundary magnitude. At a distinct positive real plant zero $z$, $|S_0(z)|=|(z+p)/(z-p)|$, giving a lower bound on $M_s$ by the maximum modulus principle.

? For $p=2$ and $z=3$ what minimum peak sensitivity does this argument imply? | 5 | The bound is $|(3+2)/(3-2)|=5$. A proposed peak of two is incompatible with these pole and zero locations under the assumptions.

## Coupling, direction and actuator limits | Ch. 6 · PDF 237

For multivariable loops use $\bar\sigma(S_o)$ to bound the worst output disturbance direction. If $w^*G(z)=0$ then $w^*T_o(z)=0$ and $w^*S_o(z)=w^*$ under the usual internal stability conditions. A zero constrains specific combinations of outputs. Whether it conflicts strongly with an unstable pole depends on their directions as well as locations. Assess both strong and weak channels across the intended bandwidth.

For a unit-norm actuator budget, a plant with singular values 4 and 0.1 can cancel at most 0.1 units of disturbance in its weak output direction using that budget. An aligned disturbance of size 0.35 leaves at least 0.25 even with perfect frequency knowledge. Componentwise box constraints need their own allocation calculation. A practical redesign may move an actuator, relax a weak output requirement or introduce a faster inner loop. Compare the result against uncertainty at the proposed crossover.

? What input norm would exact cancellation of that 0.35 disturbance require in the weak direction? | 3.5 | Divide the disturbance magnitude by the weak gain of 0.1. Increasing feedback gain cannot create the missing actuator authority.
