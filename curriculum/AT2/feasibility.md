A car is below its position limit today. Its current plan satisfies every predicted bound. One tick later there may be no plan that can stop it. Reproduce this failure, then identify the precise assumption that makes the next solve feasible.

## Finite-horizon regulation and the missing tail | §§2.1–2.3 · PDF 139

Define the horizon cost $V_N(x)=\min\sum_{i=0}^{N-1}\ell(x_i,u_i)+V_f(x_N)$ subject to $x_0=x$, $x_{i+1}=f(x_i,u_i)$, admissible state-input pairs and $x_N\in X_f$. Shift a constant equilibrium to zero before using a positive definite regulation cost. The terminal penalty prices what happens after the last planned move. The terminal set restricts the states from which a continuation is known.

Dynamic programming gives $V_j(x)=\min_u\{\ell(x,u)+V_{j-1}(f(x,u))\}$, starting from $V_0=V_f$ inside the terminal set and infinity outside. The finite-valued domain expands backward through predecessor sets when there is an admissible terminal policy. This separates **existence** of a plan from its cost.

For $x^+=x+u$, $|x|\le5$, $|u|\le1$ and $X_f=[-1,1]$, one predecessor is $[-2,2]$. At $x=2$, applying −1 reaches the set. At 2.1 no admissible move reaches it in one tick. With two steps the feasible interval becomes $[-3,3]$.

? What is the minimum number of steps required to reach this terminal set from 4.4? | 4 | The distance to its nearest edge is 3.4. With at most one unit of movement per tick the required count is the ceiling of 3.4.

## Construct a terminal set and cost | §2.4 · PDF 162

Use the same integrator, stage cost $\ell=x^2+u^2$ and local policy $\kappa_f(x)=-x/2$. On $X_f=[-2,2]$ the input respects its bound and $x^+=x/2$ remains in the set. This is positive invariance under the chosen policy. To prove a decrease choose $V_f=Px^2$ and require

$$V_f(f(x,\kappa_f(x)))-V_f(x)\le-\ell(x,\kappa_f(x)).$$

Here the left side is $-3Px^2/4$ and the right side is $-5x^2/4$. Any $P\ge5/3$ suffices. For a multidimensional stabilizing $K$, solve a discrete Lyapunov equation or use an LQR cost matrix. Intersect state and feedback-input bounds, then remove points whose closed-loop successor falls outside. Repeat the predecessor intersection until invariant or until a verified inner approximation is available.

? At $x=2$ and $P=2$, by how much does the terminal value decrease in one step? Give a positive number. | 6 | $V_f$ falls from 8 to 2. The stage cost is 5. The decrease pays the full stage cost with one unit left over.

## Shift the plan to prove recursive feasibility | §§2.4–2.5 · PDF 162, 181

Suppose an optimal sequence $u_0^*,\ldots,u_{N-1}^*$ gives states $x_0^*,\ldots,x_N^*$. Apply $u_0^*$. For exact deterministic dynamics and exact state information the next measured state equals $x_1^*$. Construct a candidate by dropping the first input and appending $\kappa_f(x_N^*)$. The inherited constraints hold by the old solution. The appended move is admissible and returns to $X_f$ by invariance. Thus there is at least one feasible plan on the next tick.

The candidate cost equals the old optimum minus the first stage cost plus the terminal stage and change in terminal value. The last two terms sum to at most zero. Since the new optimum is no larger than this candidate,

$$V_N(x^+)-V_N(x)\le-\ell(x,u_0^*).$$

Under the usual positive-definite cost, bounds on the value function and regularity assumptions, this gives asymptotic stability on the feasible region. Invariance alone proved feasibility. The extra cost inequality supports stability. With approximate solvers, keep a feasible shifted candidate and require appropriate decrease before replacing it. Disturbances break the equality between measured and predicted next state, so a nominal shift may fail.

? The old optimum is 12 and the first stage costs 2.5. What upper bound on the new optimum follows from this argument? | 9.5 | The shifted candidate costs at most 9.5. The new optimizer can improve on it. This assumes the terminal inequality and exact transition hold.

## Remove the terminal condition and try to brake | §§2.6, 2.9 · PDF 194, 210

Use $p^+=p+v$, $v^+=v+u$, $u\in\{-1,0,1\}$, $|p|\le5$ and $|v|\le3$. Start at $(1,2)$. Penalize $(p^+-5)^2+0.2u^2$ at each stage. The lab enumerates all command sequences, which makes the optimum exact for this finite action set. The optional terminal condition is $v_N=0$, allowing a zero input thereafter.

@ terminal

With two steps and terminal stopping disabled, coasting predicts positions 3 and 5. Braking would increase the position error, so the optimizer coasts. At the next solve from $(3,2)$ even immediate full braking predicts positions 5 and 6. The second violates the wall. With the terminal requirement enabled, the initial plan must brake twice to reach zero speed. Replanning after the first move leaves room to approach the target and stop.

A longer horizon can expose the impending violation even without a terminal constraint. Some systems admit stability results for sufficiently long horizons under additional controllability and cost assumptions. This finite example proves why deleting the terminal condition needs fresh justification. The stopped set is invariant, but a stopped car away from the goal still has stage cost. Do not infer the earlier strict value-decrease proof from this stop constraint alone.

? From $(3,2)$ what is the smallest possible second predicted position? | 6 | The first update reaches 5 independently of the new command. The smallest next speed is 1, so the second position is at least 6.
