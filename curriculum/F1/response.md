A stage appears to return to center after every small push. That observation does not tell you whether it will recover after a large displacement. Start with the nonlinear force balance, examine energy and then use a local linear model to calculate the motion.

## Equilibria, stability and basins | §§5.2–5.3 · PDF 156

For a fixed input $u_e$, a continuous equilibrium solves $f(x_e,u_e)=0$. A discrete equilibrium solves $x_e=f_d(x_e,u_e)$. These conditions say the state stays put if initialized exactly there. Stability asks what happens to nearby starts.

**Lyapunov stability** means every sufficiently small initial perturbation stays within a prescribed neighborhood for all future time. **Attraction** means trajectories approach the equilibrium. **Asymptotic stability** requires both. Exponential stability additionally bounds the decay by a constant times a decaying exponential. Global claims quantify over the entire allowed state domain.

Consider $\dot x=x-x^3$. Factoring gives three equilibria at $-1,0,1$. Between zero and one, the derivative is positive. Above one, it is negative. Both intervals therefore flow toward one. Negative starts flow toward minus one, while exactly zero stays zero. The origin divides two basins. A plot near one would miss the other stable equilibrium entirely.

? For $\dot x=x-x^3$, find the linearized pole at $x_e=-1$. | -2 | The derivative is $1-3x_e^2$. The negative pole predicts local exponential attraction. It cannot tell you which equilibrium a positive initial condition approaches.

## Energy and Lyapunov’s direct method | §5.4 · PDF 170

A candidate $V$ should be zero at the target and positive nearby. Compute its rate along trajectories using $\dot V=\nabla V^T f$. A strictly negative derivative away from the target proves local asymptotic stability under the usual smoothness conditions. A nonpositive derivative alone allows steady or periodic motion.

### A spring with nonlinear restoring force

For $\dot x=v,\ \dot v=-x^3-cv$, take kinetic plus stored potential energy. Integrating the restoring force gives the fourth-power term.

$$V=\tfrac12v^2+\tfrac14x^4,\qquad \dot V=v(-x^3-cv)+x^3v=-cv^2.$$

With $c>0$ the derivative is zero along the whole line $v=0$. At a point on that line with $x\ne0$, the acceleration is nonzero, so the state immediately leaves it. The origin is the only invariant subset. Energy sublevel sets are compact and invariant. LaSalle’s invariance principle therefore yields global asymptotic convergence. At $c=0$ the energy is conserved, which explains sustained oscillation.

+ phase-plane-analysis

? Starting at $x=2,v=0$ with $c=1$, calculate the initial energy. | 4 | $2^4/4=4$. The initial derivative is zero even though the initial acceleration is $-8$. Check the first bend in the phase trace.

## Linearize at an operating point | §6.4 · PDF 218

Suppose a fan obeys $J\dot\omega=u-c\omega^2$ at positive speeds. For a desired equilibrium $\omega_e$, the bias torque must be $u_e=c\omega_e^2$. Define $\delta\omega=\omega-\omega_e$ and $\delta u=u-u_e$. Expand the square, cancel the bias and divide by inertia.

$$\delta\dot\omega=-\frac{2c\omega_e}{J}\delta\omega+\frac1J\delta u-\frac cJ(\delta\omega)^2.$$

Drop only the last, second-order term for the local model. With $J=2$, $c=0.1$ and $\omega_e=10$, the pole is $-1$ per second and the input gain in the differential equation is 0.5. A 2 N·m step predicts a steady speed change of 1 rad/s. The exact change is $\sqrt{120}-10=0.954$ rad/s.

At zero speed the linear drag derivative vanishes. A zero eigenvalue makes the linearization test inconclusive. The nonlinear term then deserves direct analysis.

? At the same inertia and drag coefficient, what is the local time constant at 20 rad/s? | 0.5 | The decay rate doubles to 2 per second, so the small-signal time constant halves. Recompute the bias as well.

## Matrix exponential and forced response | §§6.2–6.3 · PDF 196

A scalar exponential becomes a matrix power series. The order of multiplication matters. In general, exponentiating each entry separately gives the wrong result. For constant $A$, the series differentiates to $Ae^{At}$ and equals the identity at zero.

$$e^{At}=I+At+\frac{A^2t^2}{2!}+\cdots,\qquad x(t)=e^{At}x_0+\int_0^t e^{A(t-\tau)}Bu(\tau)\,d\tau.$$

To derive the second expression, differentiate $e^{-At}x(t)$, substitute $\dot x=Ax+Bu$, integrate and multiply by $e^{At}$. The first term propagates the initial state. The second adds each past input after propagating it for the remaining time. Apply $y=Cx+Du$ to see both state response and direct feedthrough.

### A double integrator you can compute by hand

For position and speed with acceleration input, $A$ has one nonzero entry $A_{12}=1$ and $B=[0,1]^T$. Since $A^2=0$, the series stops at the linear term. The input integral with constant acceleration $a$ gives

$$x(t)=\begin{bmatrix}1&t\\0&1\end{bmatrix}x_0+\begin{bmatrix}t^2/2\\t\end{bmatrix}a.$$

For $x_0=[1,2]^T$ and $a=3$, the state after 0.4 s is position $1+0.8+0.24=2.04$ m and speed $2+1.2=3.2$ m/s. This is also the exact held-input update used in a digital controller. Forming $A^{-1}$ would fail here because the matrix is singular.

? From the same initial state and acceleration, what is position at 0.8 s? | 3.56~0.001 | The free response gives $1+2(0.8)=2.6$ m. The forced term adds $3(0.8)^2/2=0.96$ m. Two successive 0.4 s updates must give the same answer.
