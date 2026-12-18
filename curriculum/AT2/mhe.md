The optimizer receives a state estimate. A delayed or biased estimate can consume the constraint margin before a disturbance reaches the plant. Compare worst-case protection, probabilistic constraints and estimating the missing load on a moving window.

## Nominal robustness, min–max and tube control | §§3.2–3.6 · PDF 254

A nominal controller can tolerate small perturbations when it has sufficient slack and a strict decrease property. If the nominal value decreases by $\alpha(\|x\|)$ and a bounded perturbation changes the next value by at most $L\|w\|$, the decrease survives outside the region where $\alpha(\|x\|)\le L\|w\|$. This type of argument suggests practical stability. It needs valid bounds and successor feasibility, especially near constraints.

A min–max design selects a policy minimizing worst-case cost over allowed disturbance sequences. The controller can react only to observations already received. In a scenario tree, branches sharing the same history must share the same move. Choosing one independent initial command for every future scenario grants impossible advance knowledge. Conversely, insisting on one fixed sequence for every disturbance can be overly conservative.

Tube MPC restricts the policy to a nominal plan plus an error correction. For $e^+=0.4e+w$, $|w|\le0.12$, a radius 0.2 is invariant because $0.4(0.2)+0.12=0.2$. The nominal path must leave this room at every state boundary. Also reserve the input used by the ancillary controller.

? With a physical bound of 3, how large a symmetric nominal state limit remains for this tube? | 2.8 | Subtract the radius 0.2. Check that the initial error is already inside the tube.

## Stochastic constraints and risk allocation | §3.7 · PDF 296

For a Gaussian predicted state with mean $m$ and covariance $P$, the scalar projection $c^Tx$ has variance $c^TPc$. The chance requirement $\Pr(c^Tx\le b)\ge1-\epsilon$ becomes

$$c^Tm+\Phi^{-1}(1-\epsilon)\sqrt{c^TPc}\le b.$$

At 99% one-sided confidence the multiplier is about 2.326. For a standard deviation of 0.2 and limit 3, the mean must stay below 2.535. A Gaussian model has unbounded tails, so this is a probability statement. A bounded-disturbance guarantee uses a different uncertainty assumption.

For a joint violation budget of 5% over ten rows or times, allocating 0.5% to each gives an upper bound by the union inequality even with correlated events. It can be conservative. Check whether the budget concerns a single horizon, a single time or a full mission. Replanning changes the conditional distribution at later times.

? For a 95% one-sided row with standard deviation 0.4, what margin is needed using multiplier 1.645? | 0.658~0.001 | Multiply 1.645 by 0.4. If this makes the target infeasible, revisit the target or reduce uncertainty.

## From full information to moving-horizon estimation | §§4.2–4.3 · PDF 319

Full-information estimation fits all states and process disturbances since initialization. MHE keeps only a recent window and summarizes earlier evidence with an **arrival cost**. A typical objective is squared initial mismatch weighted by $P_a^{-1}$ plus sums of squared process and observation residuals weighted by $Q^{-1}$ and $R^{-1}$. Enforce the dynamics and known state or disturbance bounds as constraints.

For a small worked instance assume $x_{j+1}=0.85x_j+u_j+d$ with $d$ constant within a window. Each predicted measurement is $f_j x_0+g_jd+c_j$. Start with $(f,g,c)=(1,0,0)$ and update to $(0.85f,0.85g+1,0.85c+u_j)$. Fit two coefficients by least squares, adding a weighted penalty on the starting state and $0.25d^2$. In the lab, the starting estimate from the earlier online pass serves as an approximate arrival center. Costs are expressed relative to the measurement residual weight.

@ mhe

For normal equations with rows $[A,B]$ and $[B,D]$ and right side $[s,t]$, eliminate $x_0=(s-Bd)/A$. Then $d=(At-Bs)/(AD-B^2)$. Since this reduced objective is a convex scalar quadratic, clip $d$ to its interval and recompute $x_0$. Clipping an arbitrary multivariable solution component by component would generally fail.

? What coefficient multiplies the disturbance in the measurement two transitions after the window starts? | 1.85 | The first transition contributes 1. The next propagates it by 0.85 and adds another 1. This accumulated influence helps distinguish a persistent load from initial state.

## Couple MHE to output-feedback MPC | §4.5, Ch. 5 · PDF 362, 383

Pass the estimated current state, disturbance and timestamp to the controller. Use the measured applied inputs from the estimator window. For an output target $r$, solve the steady equations with the estimated disturbance and check feasibility. Then use the same disturbance in the prediction. A longer window averages noise but can lag a real change because it forces a single $d$ to explain data on both sides of the change. Observe this after sample 30 in the lab. A single outlier at sample 50 can instead bias a short window.

For a nominal controller $u=v-K(\hat x-z)$, define tracking error $e=x-z$ and estimation error $\tilde x=x-\hat x$. Substitution gives $e^+=(A-BK)e+BK\tilde x+w$. A bounded estimate error enters like another disturbance. With scalar $A-BK=0.4$, $BK=0.5$, $|\tilde x|\le0.1$ and $|w|\le0.12$, reserve $0.17/(1-0.4)=0.2833$ of state width. The input depends on $e-\tilde x$ and needs its own allowance.

? If the estimation error bound doubles to 0.2, what invariant radius follows from the same scalar bound? | 0.367~0.001 | The disturbance allowance rises to $0.12+0.5(0.2)=0.22$. Divide by $1-0.4$. Controller feasibility can change even though the plant disturbance did not.
