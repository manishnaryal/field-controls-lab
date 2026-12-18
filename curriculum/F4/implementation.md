The same PID gains can behave differently on two robots when one sensor counts rotations and the other counts radians. Commission a simulated flywheel by checking units, signs, actuator limits and timestamps before tuning.

## Measure the right quantity | §§1.1–1.5 · PDF 27

Take an encoder with 2048 decoded counts per motor revolution and a 3:1 reduction. For a difference of 120 counts in 20 ms, the output shaft speed is $(120/2048)(2\pi/3)/0.02=6.136$ rad/s. Keep the gear conversion in one place. A second application inside the controller quietly scales every feedback error.

Trace a positive simulated input through the signs of the gearbox, encoder and software. With $e=r-y$, an increase in positive voltage should reduce positive error when the mechanism is free to move. A negative sensor convention can turn a stabilizing gain into positive feedback. Check zero offsets and the actual interval after re-enabling. The first derivative calculation should use a fresh measurement history.

? With this encoder and gearing, how many decoded counts correspond to a quarter turn of the output shaft? | 1536 | There are $3(2048)$ counts per output revolution. Divide by four.

## Estimate feedforward from data | §1.4, §2.7 · PDF 29, 40

Use an illustrative voltage model $V=k_S\operatorname{sgn}(\omega)+k_V\omega+k_A\alpha$. At two positive steady speeds 10 and 30 rad/s, measured voltages are 3 and 8 V. Subtract the equations to eliminate static friction. The slope is $5/20=0.25$ V per rad/s and the intercept is 0.5 V. At 20 rad/s with acceleration 40 rad/s², a 7.5 V sample leaves $7.5-0.5-5=2$ V for acceleration. Thus $k_A=0.05$ V per rad/s².

Use many points in both directions and exclude clipped commands when fitting. Check residual voltage against speed and acceleration. A constant gravity term suits a vertical elevator. A pivoting arm instead needs a configuration-dependent torque, often proportional to the cosine of angle measured from horizontal. Near zero speed, blindly changing the friction sign with noisy velocity can produce chatter. Use the intended motion and a small rest band.

? What voltage does this fit predict at 24 rad/s and zero acceleration, moving positively? | 6.5 | The velocity term requires 6 V. Add 0.5 V for friction. A feedback correction can now be reserved for model error and disturbances.

## Implement a timed PID | §§2.1–2.6 · PDF 33

Write the integral state in volts. Each step adds $K_i e\,\Delta t$. A derivative on measurement avoids a spike when a position target changes. Low-pass the measured slope with $\alpha=\Delta t/(\tau+\Delta t)$, the backward-Euler update of a single lag. The following Python function expects a positive measured interval, an available voltage magnitude and a state initialized as (first reading, 0, 0). The gains illustrate the implementation.

~~~
def tick(target, y, ff, dt, bus, state):
    previous, slope, integral = state
    e = target - y
    slope += dt/(0.04+dt) * ((y-previous)/dt - slope)
    requested = ff + 0.2*e + integral - 0.003*slope
    applied = max(-bus, min(bus, requested))
    integral += dt*(0.7*e + 8*(applied-requested))
    return applied, (y, slope, integral)
~~~

Start with feedforward, then increase proportional action while watching rise time and oscillation. Add damping if overshoot dominates, checking noise on the applied command. Use integral action for persistent bias after ruling out an infeasible command. Verify how quickly the actuator exits saturation after reversing the reference. Back-calculation makes the integrator track the available correction.

+ digital-pid-implementation

? If the request is 14 V, the bus is 12 V and error is zero, how far in volts does back-calculation move the integral over 20 ms? Give a signed change. | -0.32 | Multiply $8(12-14)$ by 0.02. Unwinding continues even though the tracking error is momentarily zero.

## Distinguish tuning from mechanics | Ch. 3 · PDF 42

Log target, measured velocity, feedforward, feedback, unclipped request, actual voltage and timestamps. Plot error against direction of approach. A reversal dead zone suggests backlash. Current spikes with little motion can indicate binding. Voltage pinned to the bus during the entire acceleration segment calls for a slower profile or a change in gearing. Repeat with the same target on a lower simulated battery.

For a positive 30 rad/s motion the fit consumes 8 V before acceleration. On a 10 V bus that leaves 2 V, or 40 rad/s² of acceleration before reserving any feedback authority. A trajectory at that exact bound has no spare voltage for disturbances. A motion profile can budget the remaining voltage explicitly.

? On a 10 V bus at 30 rad/s, what acceleration in rad/s² remains if 1 V must be reserved for feedback? | 20 | Subtract 8 V for steady motion and 1 V reserve. Divide the remaining volt by $k_A=0.05$.
