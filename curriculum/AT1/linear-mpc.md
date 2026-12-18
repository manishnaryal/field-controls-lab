Implement constrained tracking on the same flywheel used in Foundations. The difficult case is a requested speed profile that conflicts with an operating limit. Decide what the controller should sacrifice and how to tell whether it succeeded.

## Prediction horizon and free moves | Ch. 7 · PDF 194

For the 20 ms motor model let $x_{i+1}=ax_i+bu_i$, $a=e^{-0.1}$ and $b=4(1-a)$. The target rises at 40 rad/s² to 24 rad/s, holds, then falls at the same rate. Compute feedforward $v_i=(r_{i+1}-ar_i)/b$. For $N$ predicted intervals use the objective

$$J=\frac12\sum_{i=0}^{N-1}\left[(x_{i+1}-r_{i+1})^2+0.25(u_i-v_i)^2\right].$$

Use $M\le N$ independent moves. Repeat the last move for the tail. At $N=4,M=2$ the vector applied in prediction is $[u_0,u_1,u_1,u_1]^T$. Implement that repetition as $U=DV$ with a binary expansion matrix $D$. Replace the condensed Hessian by $D^THD$, the gradient by $D^Tf$ and constraint matrix by $GD$. Repeated inputs still contribute a stage cost each time they are used.

? At $N=8,M=3$, how many of the eight prediction intervals use the final free command? | 6 | The first two commands occur once each. Intervals three through eight all use the third command.

## Enforce limits and apply only the first move | Ch. 7 · PDF 195–220

Stack $X=\Phi x+\Gamma U$. The upper state rows are $\Gamma U\le x_{\max}-\Phi x$ and the lower rows are $-\Gamma U\le\Phi x-x_{\min}$. Add $I$ and $-I$ rows for voltage limits. If voltage slew matters, difference adjacent commands and anchor the first difference to the last **applied** command. A soft tracking objective lets the optimizer accept error. A hard safety bound cannot be relaxed by reducing the tracking penalty.

@ mpc

At the defaults the voltage-limited LQR tracks the profile exactly, reaching 24 rad/s. The speed bound is 20. MPC respects that cap, incurring about 2.31 rad/s tracking RMSE over 100 samples. Increase the bound to 30 and set both horizons equal. With adequate voltage, zero initial error and exact feedforward there is a zero-cost feasible solution. Now restrict the number of free commands and inspect what happens around the corners of the profile.

The lab assembles and solves a fresh QP at each step. With no load and $|a|<1$, zero voltage keeps any admissible state in bounds, providing a feasible start. This property is specific to this model. The lab uses no terminal constraint. AT2 examines a plant where a feasible start on the next tick cannot be taken for granted.

? Can a larger state error weight force the speed to 24 while retaining a hard cap of 20? |  | No feasible state reaches the requested plateau. A larger weight changes the preferred feasible trajectory. It cannot authorize a violation.

## Output feedback and offset-free tracking | Ch. 8 · PDF 230

Suppose a resisting torque produces an unknown additive speed increment $d$ each tick. Estimate it as an extra random-walk state using transition rows $[a,1]$ and $[0,1]$, input $[b,0]^T$ and measurement $[1,0]$. The two-row observability determinant is one. Correct this augmented model with the measured speed, using a small positive disturbance process variance to allow slow change.

For a constant reference solve $x_s=ax_s+bu_s+\hat d$ and $x_s=r$. The result is $u_s=((1-a)r-\hat d)/b$. A load equivalent to −1 V gives $\hat d=-b$. Holding 20 rad/s now requires 6 V. Recompute the target and center the horizon cost on the resulting state and command. Including the load only in prediction while still penalizing deviation from an incompatible input target can leave a residual offset.

If the target violates hard constraints, solve a small steady-state optimization minimizing weighted output error subject to the equilibrium equations and bounds. Add slack only to requirements that may actually be violated, with nonnegative slack and explicit penalty. Report the chosen reachable target and actual violation separately. Successful offset removal assumes a representable disturbance, convergence of estimation and a feasible target.

? With a 5 V limit and a −1 V equivalent load, what maximum positive steady speed in rad/s is attainable? | 16 | The effective drive is 4 V. Multiply by the DC gain of 4 rad/s per volt. A target of 20 requires more authority.

## Implement the sampled flywheel loop | Ch. 9 · PDF 270–287

Start at zero speed. Every 0.02 s, call the controller with the current speed and the zero-based tick number. Its first output is a voltage. Update the simulated speed using that voltage before calling the controller again. The browser and the GNU Octave example both use the exact state and the same voltage and speed limits.

! flywheel

Save the file in the current Octave directory. This loop records the speed before each command so that sample zero lines up with the browser graph. The solver time includes building the prediction matrices.

~~~
a = exp(-0.1);
speed = 0;
trace = zeros(100, 4);
for tick = 0:99
    [volts, seconds, status] = flywheel_mpc([speed, tick]);
    assert(status > 0);
    trace(tick+1, :) = [tick*0.02, speed, volts, seconds];
    speed = a*speed + 4*(1-a)*volts;
end
disp(trace(1:10, :))
~~~

For an extension, replace perfect measurement with an estimator. The following pseudocode describes the update order. The estimator needs the voltage actually applied after clipping. Adding an extra delay to the drive path would change the plant.

~~~
[posterior, covariance] = correct(prior, covariance, measurement)
[xs, us] = feasible_target(reference, posterior.load)
[H, f, G, h] = assemble(posterior, xs, us, preview)
[plan, status] = solve_qp(H, f, G, h)
requested = select_valid_first_move_or_backup(plan, status)
applied = actuator(requested)
[prior, covariance] = predict(posterior, covariance, applied)
~~~

Compare the first ten speed and voltage samples with the browser lab at its default settings. For the initial 0.8 rad/s change, unconstrained exact tracking would require about 2.102 V. To explore the extended design, introduce a known load in the browser and compare the measured speed with the estimated speed and the feasible steady target.

? If the controller predicts with a requested 9 V but saturation applies 7 V, what is the magnitude of the one-step prediction bias in rad/s? | 0.761~0.003 | The mismatch is $2b=8(1-e^{-0.1})$. Feed the applied command into the prediction or the disturbance estimate will absorb clipping.
