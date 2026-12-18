A motor can meet its final speed target but run out of voltage during the ramp. Plan several future moves together and see exactly how the actuator and speed limits enter a quadratic program.

## From a regulator to a receding horizon | Ch. 1 · PDF 22

At time $k$ estimate the state, predict future states for a proposed input sequence, score the sequence and enforce limits. Apply its first command. At the next measurement, reset the initial condition and solve again. In symbols, $x_{0|k}=\hat x_k$ and $x_{i+1|k}=Ax_{i|k}+Bu_{i|k}$. The first subscript counts future intervals, while the second identifies the time at which the plan was made.

If a building will be occupied in thirty minutes, a controller with a weather and occupancy forecast can preheat before the temperature requirement changes. An input penalty accounts for energy, a temperature band expresses comfort, and equipment capacity is a hard bound. A prediction horizon shorter than the heating delay cannot see the benefit of today's action. Extending it exposes more future consequences but also increases sensitivity to forecast errors.

+ mpc-formulation

? At a 30 second sampling interval, how many prediction intervals cover thirty minutes? | 60 | Divide 1800 seconds by 30. A horizon of 30 at that clock sees only fifteen minutes.

## Formulate a convex program and verify its solution | Ch. 2–3 · PDF 50, 89

Write a condensed QP as $\min_U\frac12U^THU+f^TU$ subject to $GU\le h$. Positive semidefinite $H$ gives convexity. A positive definite Hessian gives a unique minimizing control vector on a nonempty closed polyhedron. Every feasible direction must have nonnegative first variation at a minimum. Active inequality normals can balance the cost gradient.

$$HU+f+G^T\lambda=0,\qquad GU\le h,\qquad\lambda\ge0,\qquad\lambda_i(G_iU-h_i)=0.$$

These are stationarity, primal feasibility, dual feasibility and complementary slackness. For a convex QP a candidate satisfying them is globally optimal. To minimize $\frac12(u-3)^2$ with $u\le1$, unconstrained stationarity gives 3. The active edge $u=1$ has derivative −2, balanced by multiplier 2. Relaxing that bound by a small amount initially reduces cost at approximately two units per unit relaxation.

An active-set method solves an equality-constrained quadratic for the working set, steps until another inequality blocks progress and removes active constraints with incompatible multipliers. An interior-point method instead follows iterates with positive slack variables, driving complementary products toward zero. Log primal and dual residuals as well as solver status.

? If the same objective is constrained by $u\le4$, what is the optimum multiplier? | 0 | The unconstrained optimum 3 is strictly inside. Its slack is positive so complementary slackness forces a zero multiplier.

## Prepare the prediction model | Ch. 4 · PDF 116

Use the F4 held motor, $a=e^{-0.1}$, $b=4(1-a)$, $C=1$. Its one-state reachability and observability tests are nonzero. For larger models inspect $[B,AB,\ldots,A^{n-1}B]$ and stacked $C,CA,\ldots,CA^{n-1}$. A tiny singular value after physical scaling warns that a nominally reachable direction can require excessive control. For stability it is especially important to check unstable modes for stabilizability and detectability.

Stack the next two states of a scalar model to expose the prediction structure.

$$X=\begin{bmatrix}a\\a^2\end{bmatrix}x_0+\begin{bmatrix}b&0\\ab&b\end{bmatrix}\begin{bmatrix}u_0\\u_1\end{bmatrix}=\Phi x_0+\Gamma U.$$

The upper-right zero expresses causality. A one-step actuator delay shifts the first nonzero influence down a row. Include the queued command in the initial state before computing a forecast. For an affine model retain the offset vector too.

? For $a=0.8,b=0.2,x_0=2,u_0=1,u_1=0$, what is $x_2$? | 1.44 | $x_1=1.8$ and $x_2=0.8(1.8)$. Equivalently add $0.64(2)$ and $0.16(1)$ in the second stacked row.

## Recover LQR from the QP | Ch. 5 · PDF 154

Use half the sum of squared state and input deviations with weights $\bar Q$ and $\bar R$. Substitute the prediction $X=\Phi x_0+\Gamma U$ and collect coefficients. The reference stack is $X_r$ and the equilibrium or preview command stack is $U_r$.

$$H=\Gamma^T\bar Q\Gamma+\bar R,\qquad f=\Gamma^T\bar Q(\Phi x_0-X_r)-\bar R U_r.$$

With no limits, solve $HU=-f$. Riccati recursion eliminates the same variables backward in time. To compare with a particular finite-horizon LQR, match the stage indexing, terminal cost and input reference. A sparse formulation retains all states and block-bidiagonal dynamics equalities. Condensing eliminates those equalities but generally makes the Hessian dense.

Work a two-step integrator with $x_0=2$, $x_{i+1}=x_i+u_i$ and equal penalties on $x_1,x_2,u_0,u_1$. Then $H$ has rows $[3,1]$ and $[1,2]$, while $f=[4,2]^T$. Solving gives $U=[-1.2,-0.4]^T$. Impose $|u_i|\le1$. Substituting $u_0=-1$ into the second stationarity equation gives $u_1=-0.5$. Simply clipping the original plan leaves the second command suboptimal.

? What multiplier belongs to the active inequality $-u_0\le1$ in the constrained example? | 0.5 | The first cost derivative at $[-1,-0.5]$ is $3(-1)-0.5+4=0.5$. Multiplying the outward normal −1 by 0.5 cancels it.

## Supply an initial state | Ch. 6 · PDF 174

The QP needs a timestamped state. Predict from the actual previous command, correct with the current reading and hand the posterior to the optimizer. A Kalman filter provides a mean and covariance. A nominal certainty-equivalent design simply initializes the plan with the mean. It does not reserve space for the uncertainty unless the constraints are explicitly adjusted.

For a speed estimate of 19.8 rad/s with standard deviation 0.4 and a 20 rad/s upper bound, the mean fits inside. Under a Gaussian model the boundary is only half a standard deviation away, leaving considerable exceedance probability. Tightening for a one-sided 95% pointwise requirement would reserve $1.645(0.4)=0.658$ rad/s. Such a constraint concerns a particular predicted instant. Repeated-time and joint guarantees require separate reasoning.

? What largest predicted mean in rad/s passes this tightened constraint? | 19.342~0.002 | Subtract 0.658 from 20. Recompute the predicted covariance at each future time if uncertainty varies along the horizon.
