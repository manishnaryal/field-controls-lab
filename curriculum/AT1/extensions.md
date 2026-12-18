Stress the motor controller with a bounded disturbance, a nonlinear load and a learned model correction. Each extension changes what can be guaranteed about the predicted trajectory. Keep an independent baseline and measure the work required at every control step.

## Robust and tube MPC | Ch. 10 · PDF 290

Write the actual scalar plant $x^+=0.9x+u+w$ with $|w|\le0.2$. Plan a nominal center $z^+=0.9z+v$ and apply $u=v-K(x-z)$. Then $e=x-z$ evolves as $e^+=(0.9-K)e+w$. A symmetric tube $|e|\le R$ is invariant if $|0.9-K|R+0.2\le R$. Use the smallest such radius for a stable error pole.

@ tube

At $K=0.6$, the error pole is 0.3 and $R=0.2/0.7\simeq0.286$. A physical position bound of five becomes $|z|\le4.714$. The correction uses up to $KR\simeq0.171$ units of input, leaving $|v|\le1.829$ under a two-unit limit. To maintain a constant center, $v=0.1z$. Check that this command fits too. In multiple dimensions the corresponding construction subtracts the error set and its feedback image from the state and input sets using Pontryagin differences.

? With $K=0.9$ and disturbance bound 0.2, what nominal input limit remains under the same two-unit cap? | 1.82 | The error pole is zero, so the tube radius equals 0.2. The correction budget is $0.9(0.2)=0.18$. Faster error decay can consume more actuator authority.

## Nonlinear prediction and iterative refinement | Ch. 11 · PDF 312

Suppose the speed model gains a quadratic drag term, $F(x,u)=ax+bu-cx|x|$. At a nominal trajectory $\bar x,\bar u$ the derivatives are $A_i=a-2c|\bar x_i|$ and $B_i=b$. In absolute coordinates include the affine remainder $F(\bar x,\bar u)-A_i\bar x-B_i\bar u$. Dropping it moves the point about which the approximation is supposed to be exact.

Start from a shifted feasible plan. Roll out the nonlinear model, differentiate along the rollout, solve a constrained quadratic for increments, and limit the step if the nonlinear cost or violation worsens. Repeat until convergence or a defined time budget. One successive linearization per tick can work near a slowly moving solution. A strong change in reference can require additional iterations. Validate candidate inputs on the original nonlinear dynamics and retain a feasible fallback.

For $a=0.9$, $c=0.01$, $\bar x=10$ and $\bar u=0$, the nonlinear next state is 8. The local slope is 0.7. The affine offset of one makes the local model predict 8 at the expansion point.

? At $x=12$ and zero input, by how much does this local affine prediction exceed the nonlinear next state? | 0.04~0.001 | The linearization predicts $0.7(12)+1=9.4$. The nonlinear update is $0.9(12)-0.01(144)=9.36$.

## Learning a correction or a trajectory | Ch. 12 · PDF 332

Train a residual model on $x_{k+1}-F_{\rm physics}(x_k,u_k)$ with synchronized applied commands. Split complete runs before training. For Gaussian process regression, define the kernel matrix of training inputs $K$, the cross-kernel vector $k_*$ and measurement variance $\sigma^2$. The predicted residual mean is $k_*^T(K+\sigma^2I)^{-1}y$ and latent variance is $k_{**}-k_*^T(K+\sigma^2I)^{-1}k_*$. Solve through a factorization. Evaluate uncertainty on withheld trajectories before converting it into constraint margins. A posterior deviation alone is not a hard disturbance bound.

Data-enabled predictive control uses a different construction. Stack past and future segments of a persistently exciting input-output record into Hankel blocks. Choose coefficients $g$ matching the current past, then optimize future $U_f g,Y_f g$ with constraints and cost. The exact spanning result relies on a suitable controllable LTI system, sufficient excitation and noise-free data. Noisy records motivate regularization and past-output slack.

For repeated tasks, learning MPC can store successful trajectories, their remaining costs and a terminal region with known continuation policies. A convex combination of safe trajectories needs additional dynamic and constraint assumptions. Recheck the stored continuation after changing payload or actuator limits.

? A physics model predicts 8.0 and the learned mean residual is −0.3. What is the corrected one-step mean? | 7.7 | Add the learned residual once. Evaluate the resulting forecast on a new run before shrinking the robustness margin.

## Compare performance and benchmark solve time | Ch. 10–12 · application · PDF 303, 328, 381

@ mpc

Use the same reference, initial condition and 20 ms sample period for both controllers. First relax the speed bound to 30 and match free moves to horizon. Then restore the 20 rad/s cap. Finally lower the voltage limit to 5 V. For each trial record tracking RMSE, largest state violation, peak input and observed solve times. A controller with a smaller tracking error may be following an infeasible request. Keep constraint violations in the report.

Select **Measure solve time** for each horizon. The benchmark warms up once and times the matrix assembly and active-set optimization independently at each of 500 steps, over five repetitions of the same 100-sample record. Mean, 95th percentile and maximum reflect this browser, clock resolution, machine and background load. They exclude sensing, state estimation, communication and display. Re-run on the intended processor with those costs included before making a real-time claim.

? If a 20 ms cycle reserves 4 ms for sensing and communications and 2 ms for estimation, how many milliseconds remain for optimization and dispatch? | 14 | Subtract both budgets. A low mean solve time alone cannot cover long outliers. Define how the controller responds to an unfinished solve.
