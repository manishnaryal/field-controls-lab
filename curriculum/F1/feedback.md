A car enters a grade at the commanded speed. The driver knows about the hill before the speedometer shows an error. A second machine, a bicycle, can fall while its speed stays exactly on target. These two examples show how the choice of output, sensor and actuator determines what feedback can accomplish.

## Trace a signal around the loop | §§1.1–1.6 · PDF 13

Draw a boundary around the machine. The **plant** maps the manipulated input $u$ to the physical output $y$. The reference $r$ expresses the desired output. The sensor supplies $y_m=y+n$, where $n$ is measurement error. A feedback controller changes the command in response to $e=r-y_m$. With negative feedback, an increase in measured speed reduces the drive request.

A **feedforward** path uses information available before a tracking error develops. A throttle table can use desired speed, while a second input can use a road-grade estimate. These paths require a model of how torque makes motion. Feedback can correct a model error after it appears in the measurement. Use both when a predictable load and an uncertain residual coexist.

Write $P$ for the plant, $C$ for the controller and $F$ for reference feedforward. Distinguish an input disturbance $d_i$ from an output disturbance $d_o$. Substitution gives

$$u=C(r-y-n)+Fr,\qquad y=P(u+d_i)+d_o.$$

$$y=\frac{P(C+F)}{1+PC}r+\frac{P}{1+PC}d_i+\frac{1}{1+PC}d_o-\frac{PC}{1+PC}n.$$

The denominator is shared. Reference feedforward changes the first numerator while preserving the characteristic equation, assuming a stable realizable feedforward path. Changing feedback alters all four paths. A sign mistake changes the denominator to $1-PC$ and can make a disturbance reinforce itself.

? For real static gains $P=2,C=4,F=0$ and zero reference, what output does a +3 unit input disturbance produce? Round to three decimals. | 0.66667~0.001 | Multiply by the input-disturbance gain $2/(1+8)$. The output is $6/9$. Adding the same disturbance at the output instead gives $3/9$.

## Disturbance rejection, tracking and robustness | §§2.3–2.5 · PDF 54

With $L=PC$, define the sensitivity $S=1/(1+L)$ and complementary sensitivity $T=L/(1+L)$. The identity $S+T=1$ holds for complex values at each frequency. Their magnitudes need not add to one. In the plain unity feedback loop, the error due to a reference alone is $Sr$. Sensor noise reaches the actual output through $-T$.

Robustness asks how these conclusions survive model changes. Differentiate $T$ with respect to $P$ at fixed $C$. Dividing the fractional change in closed-loop gain by the fractional plant change gives $S$ to first order. This is a local calculation. Stability under a large model perturbation requires a separate test.

### Check the approximation on a changed plant

Take $P=2$ and $C=4$. The closed-loop gain is $8/9$. Increasing plant gain by 20% changes the exact gain to $9.6/10.6$. Relative to $8/9$, that is about 1.89%. The linear sensitivity estimate gives $20/9=2.22$ percent. Their difference shows how the local approximation deteriorates with perturbation size.

? In a frequency band with real $L=19$, a sensor bias of +0.1 appears. What is the resulting physical output change with a fixed reference? | -0.095~0.0001 | $T=19/20$. Negative feedback drives the real output down by $T$ times the positive sensor bias. Inspecting only the measured output would hide most of this motion.

## Build the state-space model before tuning | §§3.1–3.4 · PDF 73

Choose the smallest set of variables that, together with future input, allows prediction. Speed is enough for a rigid car with instantaneous force actuation and a locally uniform road. Position is also needed if grade depends on distance. A slow actuator introduces another state because the force already being produced matters even if the next command is known.

For a car with mass $m$, linearized drag $bv$, road angle $\theta$ and force lag $\tau$, use states $x=[v,f]^T$ and requested force $u$. The longitudinal balance and actuator model give

$$\dot x=\begin{bmatrix}-b/m&1/m\\0&-1/\tau\end{bmatrix}x+\begin{bmatrix}0\\1/\tau\end{bmatrix}u+\begin{bmatrix}-g\\0\end{bmatrix}\sin\theta,\quad y=\begin{bmatrix}1&0\end{bmatrix}x.$$

At constant speed, the commanded and actual forces coincide. During a request step, the force rate changes immediately but speed is continuous. An instantaneous-force approximation is useful when $\tau$ is short relative to the response being studied. Check that assumption with command and measured-force logs. Remove the actuator state only after comparing their timing.

? With $m=1500$ kg, $b=40$ N·s/m, $v=20$ m/s and $f=1100$ N on level ground, what is the instantaneous acceleration in m/s²? | 0.2 | Drag is 800 N. The remaining force is 300 N, so acceleration is $300/1500$. A jump in requested force changes $\dot f$ first.

## Cruise control on a grade | §4.1 · PDF 121

For this lab, replace the actuator by a force limit and approximate $\sin\theta$ by fractional road grade $s$. The controller starts with a level-road bias $br$. Under proportional feedback of gain $K$, the speed equation becomes $m\dot v=(b+K)(r-v)-mgs$. At equilibrium the tracking error is $mgs/(b+K)$ and the time constant is $m/(b+K)$.

### Predict the three traces

With 1500 kg, 4% grade, $b=40$ and $K=350$, the extra force is $588.6$ N. Proportional control leaves $588.6/390=1.51$ m/s of error. Correct grade feedforward supplies the 588.6 N immediately. PI builds the extra force from accumulated error. It takes time to learn a load that the preview path already measured.

@ cruise

? Reduce the force ceiling to 1200 N. On a 4% grade, what is the greatest sustainable speed in m/s in this model? | 15.285~0.01 | At equilibrium $1200=40v+588.6$, so $v=15.285$. Integral action cannot supply the missing 188.6 N. The mounting speed error is evidence of infeasibility.

## Bicycle balance and steering authority | §4.2 · PDF 125

Let lean $\phi$ and steer $\delta$ be positive toward the same side. When the bicycle leans, gravity rotates its center of mass farther away from the support line. Steering toward the fall curves the path, bringing the support line under the mass. For small angles the lateral acceleration is approximately $v^2\delta/L$, where $L$ is wheelbase.

A reduced model with center-of-mass height $h$ is $h\ddot\phi=g\phi-v^2\delta/L$. The state is lean and lean rate. The uncontrolled poles are $\pm\sqrt{g/h}$, so upright balance is unstable. Substitute $\delta=k_p\phi+k_d\dot\phi$ to obtain

$$\ddot\phi+\frac{v^2 k_d}{Lh}\dot\phi+\frac{v^2 k_p/L-g}{h}\phi=0.$$

Both coefficients after the leading term must be positive for asymptotic stability. The proportional term supplies restoring action only above a speed-dependent threshold. Rate feedback dissipates motion. At standstill this steering model has no authority at all.

@ bicycle

? With $L=1.1$ m and $k_p=1.2$, at what speed in m/s does the restoring term change sign? | 2.999~0.01 | Solve $v=\sqrt{gL/k_p}$. The result is about 3.00 m/s. A positive damping coefficient cannot stabilize a negative stiffness.

> **Compare the examples.** In cruise control a force limit can make the requested equilibrium impossible. In bicycle balance the equilibrium still exists at low speed but a chosen steering law can fail to stabilize it. Test existence and stability separately.
