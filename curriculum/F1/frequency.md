You measured a response on the bench and have a candidate model. Predict its gain and phase, decide whether the feedback loop is stable and estimate how much delay would consume the remaining margin.

## Transfer functions, poles and zeros | §§9.1–9.5 · PDF 299

For a linear time-invariant state model, transform $\dot x=Ax+Bu$ and keep the initial condition until you have separated free and forced motion.

$$Y(s)=C(sI-A)^{-1}x_0+\left[C(sI-A)^{-1}B+D\right]U(s).$$

The bracketed term is the transfer function. Poles of the reduced transfer function describe visible, excitable modes. An unstable internal mode can disappear from an input–output formula through cancellation. Check the state model when internal stability matters. Zeros describe inputs or frequencies suppressed by the transfer path.

Compare $G_1=(1+s/2)/(1+s)^2$ and $G_2=(1-s/2)/(1+s)^2$. For imaginary $s$ their numerator magnitudes agree, so Bode magnitude alone cannot distinguish them. The second has a right-half-plane zero at +2. For a unit step its initial slope, computed from the high-frequency limit of $sG_2(s)$, is $-0.5$ even though the final value is +1. This inverse response limits fast tracking.

? The transfer function is $6/(s^2+5s+6)$. What is the final output of a stable zero-state step of amplitude 3? | 3 | Factor the denominator as $(s+2)(s+3)$. Both poles decay and the DC gain is $6/6=1$. Multiply by the step amplitude.

## Construct a Bode plot | §9.6 · PDF 327

For the loop $L(s)=K e^{-sD}/[s(1+\tau s)]$, the integrator contributes a slope of −20 dB/decade and −90°. The real pole adds another −20 dB/decade beyond $1/\tau$. Delay rotates the complex response without changing its magnitude.

$$20\log_{10}|L|=20\log_{10}K-20\log_{10}\omega-10\log_{10}(1+\omega^2\tau^2).$$

$$\angle L=-\frac{\pi}{2}-\arctan(\omega\tau)-\omega D.$$

With $K=2,\tau=0.25$ s and $D=0.06$ s at 4 rad/s, the magnitude is $2/(4\sqrt2)=0.354$, or −9.03 dB. Phase is −90°−45°−13.75° = −148.75°. On the plot, a horizontal coordinate of 1 denotes 10 rad/s because the axis is logarithmic.

? At 10 rad/s, how many degrees of lag come from 50 ms of pure delay? Enter the positive magnitude. | 28.648~0.01 | Multiply 10 by 0.05 to get 0.5 rad, then convert to degrees. There is no amplitude loss from the pure delay.

## Nyquist stability with an unstable plant | §§10.1–10.2 · PDF 343

Closing negative feedback creates the characteristic equation $1+L(s)=0$. The Nyquist contour maps the boundary of the right half-plane through $L$. Count encirclements of $-1$. With clockwise traversal around the right half-plane and clockwise encirclements counted positive, $N=Z-P$. Here $P$ counts open-loop right-half-plane poles and $Z$ counts closed-loop right-half-plane poles. Indent the contour around any imaginary-axis poles. A curve through $-1$ is a boundary case.

### Why an encirclement can be necessary

For $L=K/(s-1)$ with $K>0$, the Nyquist curve is a circle centered at $-K/2$ with radius $K/2$. It is traversed counterclockwise as frequency goes from negative to positive infinity. The open loop has one unstable pole. For $K>1$ the circle encloses $-1$ once counterclockwise, giving $Z=1-1=0$. Directly solving $s-1+K=0$ verifies this.

@ nyquist

The contour is parameterized by $\theta$ from 0 to 360 degrees for export. The corresponding frequency is $\omega=-\cot(\theta/2)$, with the two endpoints representing the infinite-frequency limit. Substitute $L(j\omega)=K(-1-j\omega)/(1+\omega^2)$ to check the marker coordinates.

? At $K=0.6$, how many closed-loop poles are in the right half-plane? | 1 | The leftmost point of the circle is −0.6, so $N=0$. The pole at $1-0.6=0.4$ remains unstable. The rule about avoiding encirclement applies directly only when $P=0$.

## Gain, phase and delay margins | §§10.3–10.4 · PDF 356

A gain crossover satisfies $|L|=1$. The angular distance from the phase there to −180° is phase margin for the usual single-crossover negative-feedback case. At a phase crossover the gain margin factor is $1/|L|$. Multiply its base-ten logarithm by 20 for dB. Evaluate every relevant crossing and check the Nyquist count when the open loop is unstable or the trace folds back.

For the lab loop, square the magnitude equation and solve $\tau^2\omega_c^4+\omega_c^2-K^2=0$. With $K=2$ and $\tau=0.25$ the positive solution gives approximately 1.82 rad/s. Pure delay consumes $\omega_cD$ radians of margin. Additional permissible delay is approximately the remaining margin in radians divided by crossover frequency.

@ loop

? A loop is at −180° with magnitude 0.4. What factor multiplies its present gain to reach the boundary at that crossing? | 2.5 | $1/0.4=2.5$, about 7.96 dB. A positive gain margin at one crossing is not by itself a stability proof.
