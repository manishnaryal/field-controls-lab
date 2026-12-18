A drive can track its target in a clean simulation and still recover slowly from a limit or amplify a flexible mode. Tune the low-frequency behavior, test saturation, and check what the design demands at higher frequencies.

## Tune PI and implement derivative action | §§11.1–11.3 · PDF 375

Take a delay-free nominal process $P=K/(\tau s+1)$ and a PI controller $C=K_p(1+1/(T_i s))$. Choosing $T_i=\tau$ cancels the nominal stable lag, giving $L=K K_p/(\tau s)$. Matching the target closed-loop time constant $\lambda$ gives $K_p=\tau/(K\lambda)$ and $K_i=K_p/T_i$. For process gain 2, lag 4 s and desired response 2 s, use $K_p=1,K_i=0.25$. Delay, uncertain poles and saturation require a second check.

For PID, taking the derivative of measured output avoids an impulse from an ideal reference step. Filter the derivative as $-K_dsY/(1+T_fs)$. Its high-frequency gain approaches $K_d/T_f$, so a very small filter time still passes substantial noise. Setpoint weighting changes the proportional response to the reference while leaving the full tracking error in the integrator.

? Keep $K=2$ and $\tau=4$ s. Double the target time constant from 2 s to 4 s. What is the new parallel integral gain? | 0.125 | $K_p=4/(2\cdot4)=0.5$. Divide by $T_i=4$ s. A slower target reduces the commanded effort.

## Anti-windup at the output limit | §§11.4–11.5 · PDF 389

A PI command $u_c=K_p e+I$ can grow while the applied signal $u_a$ stays at its limit. Positive error then keeps adding to $I$ even though it cannot increase physical effort. After a setpoint reduction the integral must unwind before the actuator can follow the new request.

**Conditional integration** freezes accumulation when the actuator is limited and the error would drive it farther into saturation. Permit accumulation when the error helps it recover. **Back-calculation** instead drives the integral toward a state consistent with the applied signal.

$$\dot I=K_i e+(u_a-u_c)/T_t.$$

At $u_c=3,u_a=1,K_i=2,e=0.5,T_t=0.4$, the rate is $1-5=-4$. A 20 ms Euler step removes 0.08 command units. Avoid a tracking time that is too fast for the implementation period.

@ windup

? At $u_c=2,u_a=1,K_i=1,e=0.2,T_t=0.5$ s, what is the integral-state increment over 0.1 s? | -0.18~0.001 | The derivative is $0.2-2=-1.8$. Multiplying by the sample period gives −0.18. Check whether a vendor reports the integral state before or after multiplication by the gain.

## Sensitivity targets and loop shaping | §§12.1–12.3 · PDF 401

Translate requirements into frequency bands. At low frequency require small $S=1/(1+L)$ for tracking and disturbance rejection. At high frequency reduce $T=L/(1+L)$ for sensor noise and uncertainty. Also check $CS$, since actuator effort can grow even while output noise is small. The maximum sensitivity $M_s$ is the reciprocal of the closest approach of the Nyquist curve to $-1$ for a stable loop.

A lead network $C_l=(1+s/\omega_z)/(1+s/\omega_p)$ adds positive phase for $\omega_p>\omega_z$. Its peak occurs at the geometric mean. With a ratio of four, the maximum lead is $\sin^{-1}(3/5)=36.87°$. Choose corners at 2 and 8 rad/s to center it at 4 rad/s. Magnitude there doubles. Reduce the remaining gain if crossover must stay at 4 rad/s. A lag network reverses the ordering to increase low-frequency gain relative to high frequency, at the cost of some phase.

+ lead-and-lag-compensation

? The closest distance of $L(j\omega)$ to −1 is 0.4. What is $M_s$? | 2.5 | $|S|=1/|1+L|$, so the maximum is the inverse of the minimum distance. A narrow frequency grid can miss that minimum.

## Feedforward design and root locus | §§12.4–12.5 · PDF 418

A two-degree-of-freedom controller $u=C(r-y)+Fr$ yields $y/r=T+PSF$. A nominal inverse $F=P^{-1}$ makes the expression one where that inverse can be realized. If the plant is strictly proper, exact inversion differentiates the target. If the plant contains delay or a right-half-plane zero, exact inversion may require preview or unstable dynamics. Choose a feasible filtered target and validate the command.

For a drive $P=1/[s(s+2)]$ and proportional gain $K$, the root locus solves $s^2+2s+K=0$. The roots are $-1\pm\sqrt{1-K}$. They meet at $K=1$ and move vertically thereafter. Increasing gain beyond this point raises oscillation frequency while holding decay rate fixed. Add phase compensation if faster decay is necessary.

? With $K=5$, what is the magnitude of the imaginary part of either closed-loop pole in rad/s? | 2 | $1-K=-4$, so the poles are $-1\pm2j$. Raising gain alone has not changed the real part.

## Robust performance and fundamental limits | §§13.1–13.4, 14.2–14.4 · PDF 435, 469

Represent a family of scalar plants as $P=P_0(1+W_m\Delta)$ where stable uncertainty has norm at most one. The perturbed characteristic equation factors into the nominal term and $1+W_mT_0\Delta$. For a nominally internally stable loop, $\|W_mT_0\|_\infty<1$ is a small-gain robust-stability test. A performance weight $W_p$ asks for small error as well. A sufficient pointwise check for the scalar complex uncertainty model is $|W_pS_0|+|W_mT_0|<1$ across frequency.

The **Bode sensitivity integral** explains the cost of suppression. For a stable closed loop with a suitable rational loop of relative degree at least two and no imaginary-axis poles, $\int_0^\infty \ln|S(j\omega)|\,d\omega=\pi\sum \operatorname{Re}(p_i)$ over unstable open-loop poles. With none, the signed area is zero. Attenuating by a factor of two across 4 rad/s costs an area of $4\ln2$. Recovering it across only 2 rad/s would require a geometric mean sensitivity of four there if the rest remains unity.

> A right-half-plane zero forces inverse response or a tracking penalty. Delay consumes phase in direct proportion to bandwidth. Trying to cancel either with a faster controller can make performance less robust. Compare these limits with the directional MIMO case in AT4.

? At one frequency $|W_pS_0|=0.48$ and $|W_mT_0|=0.61$. By how much does the combined test exceed one? | 0.09~0.001 | The sum is 1.09. The sufficient performance check fails even though the uncertainty product by itself is below one at this frequency. A single frequency cannot certify robust stability.
