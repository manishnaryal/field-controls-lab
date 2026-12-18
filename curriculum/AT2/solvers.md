A feasible optimal-control formulation can still miss its deadline. Trace a candidate from the continuous dynamics to the numerical solver and decide what to do when only one improvement step fits in the available time.

## Distributed and explicit MPC | Ch. 6–7 · PDF 413, 495

Two zones each choose heating power $u_i$, sharing $u_1+u_2\le6$. If each independently requests 4, the combination violates the supply constraint. For equal quadratic penalties $\frac12(u_i-4)^2$, a common multiplier $\lambda$ gives $u_i=4-\lambda$ in the interior. Summing gives $\lambda=1$ and both choose 3. Distributed coordination can communicate prices or shared trajectories. Include a feasible reconciliation rule for early termination. A locally optimal move can harm the other subsystem when dynamics are coupled.

An explicit MPC law solves a parametric problem offline. For scalar $x^+=x+u$ and one-step objective $(x+u)^2+u^2$, stationarity gives $u=-x/2$. With $|u|\le1$, three regions result from clipping at thresholds $x=\pm2$. More generally a fixed active set of a strictly convex parametric QP gives an affine input on a polyhedral region. Online evaluation searches those regions. The number of regions and required memory can grow quickly with horizon and dimension.

+ explicit-and-online-mpc

? For the shared supply example, what multiplier follows if capacity drops to 5 and the solution remains interior for each zone? | 1.5 | The shared constraint is active. Solve $2(4-\lambda)=5$. The corresponding inputs are 2.5 each.

## Integrate and check sensitivities | §§8.2–8.4 · PDF 545

For $\dot x=-2x+u$ with constant $u$ over $T=0.2$, forward Euler gives $x^+=0.6x+0.2u$. Exact integration gives $x^+=e^{-0.4}x+(1-e^{-0.4})u/2$. At $x=1,u=0$ the difference is about 0.0703 in one interval. A solver can optimize the inaccurate discrete model very precisely. Refine the integration step and compare the rolled trajectory on a separate integrator.

With an implicit discretization $R(x^+,x,u)=0$, solve the nonlinear residual with Newton steps and obtain input sensitivity from $R_{x^+}F_u=-R_u$. For explicit code, forward sensitivities propagate perturbations into downstream states. Reverse accumulation is attractive for a scalar objective with many inputs. Test derivatives along a direction $v$ by comparing $Jv$ with $(F(w+hv)-F(w-hv))/(2h)$ over several $h$. Truncation dominates at large steps and cancellation at very small ones.

? What is the exact one-step derivative with respect to the held input for this example? | 0.16484~0.0001 | It is $(1-e^{-0.4})/2$. The Euler prediction of 0.2 overstates input authority.

## Direct transcriptions and nonlinear optimization | §§8.5–8.8 · PDF 580

**Single shooting** chooses controls and integrates implicitly defined states along the trajectory. It uses fewer decision variables, but long unstable rollouts produce large derivatives. **Multiple shooting** adds states at interval boundaries, integrates each segment and imposes defect constraints $x_{i+1}-F_i(x_i,u_i)=0$. The linearized row has blocks $[-A_i,-B_i,I]$. **Direct collocation** instead introduces polynomial coefficients or interior stage values and enforces differential equations at selected nodes. Validate between nodes if path constraints matter.

Sequential quadratic programming linearizes constraints and approximates the Lagrangian Hessian, solves a QP for a step, then uses a line search or trust region to control nonlinear error. A Gauss–Newton Hessian $J^TWJ$ is positive semidefinite for least-squares objectives. Interior-point methods introduce positive slacks for inequalities. Both benefit from sparse stage coupling. Scale metres, radians and voltages so feasibility tolerances have physical meaning.

? For a four-state, two-input problem with the initial state fixed, how many decision variables are added by retaining every successor state over ten steps compared with single shooting? | 40 | Ten four-component successor states add 40 variables and 40 dynamics equalities. The 20 free input components are shared by both formulations.

## Run within a deadline | §8.9 · PDF 617

A real-time iteration scheme shifts the old solution, prepares dynamics and derivative evaluations, then updates the initial condition after the new observation and performs a limited feedback step. One SQP step is an approximation to the nonlinear optimum. Its quality depends on the previous solution and the size of the change. Compare constraint violation and cost against a fully converged offline solve on difficult cases.

~~~
prepare: shift previous controls and states, linearize, factor reusable blocks
measure: validate timestamp, update estimate, insert measured initial state
solve:   run bounded iterations, check primal feasibility and residuals
apply:   use a verified move or an admissible backup before the deadline
record:  elapsed time, active constraints, solver status and actual input
~~~

Warm starts can help with slowly changing references. A changed obstacle or input limit can make the previous plan inadmissible. Validate any shifted plan before using it as a backup. Check cold starts, active-set changes, timing jitter and the response to a deliberately interrupted optimization.

? A preparation phase takes 7 ms before the reading arrives. Feedback computation and dispatch then take 3 ms and 1 ms. What is the measurement-to-command latency in ms if preparation has already finished? | 4 | Only feedback and dispatch lie on this latency path. The preparation work still consumes processor time and must fit into the overall schedule.
