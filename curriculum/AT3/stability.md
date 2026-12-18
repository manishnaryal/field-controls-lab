A linearization predicts what happens very close to an operating point. A nonlinear phase portrait can reveal another equilibrium, a separate basin of attraction or a periodic orbit farther away. Use both tools, then justify what the plots suggest with a stability argument.

## Equilibria and phase portraits | Ch. 1–2 · PDF 15, 31

For a planar autonomous system $\dot x=f(x,y)$ and $\dot y=g(x,y)$, draw each nullcline where one component vanishes. Equilibria lie at intersections. Off the vertical nullcline the local slope is $dy/dx=g/f$. A phase curve omits timing. Recover traversal time on a monotone segment by integrating $dx/f$ along the curve. For a locally Lipschitz vector field, distinct solutions cannot cross at the same state with different directions.

For $\dot q=v,\dot v=q-q^3-v$, the nullclines are $v=0$ and $v=q-q^3$. Their intersections give $q=-1,0,1$. The Jacobian has rows $[0,1]$ and $[1-3q^2,-1]$. At zero its determinant is negative, giving a saddle. At either outer equilibrium the characteristic polynomial is $s^2+s+2$ with a stable complex pair. A small nudge near the middle can send the system toward a different well.

+ phase-plane-analysis

The embedded spring uses $\dot v=-q^3-v$. Compare its equilibria with the double-well example. The change is just one linear term in acceleration, yet it removes two equilibria and makes the origin's linear test inconclusive.

? In the double-well model, what is the acceleration at $q=0.5,v=0$? | 0.375 | Compute $0.5-0.5^3$. The trajectory initially points upward in the phase plane. Zero velocity alone is not an equilibrium.

## Separate a limit cycle from a family of orbits | §§2.5–2.6 · PDF 46

Consider $\dot r=r(1-r^2)$ and $\dot\theta=2$. For $0<r<1$ the radius grows. For $r>1$ it shrinks. The circle $r=1$ attracts neighboring trajectories and has period $\pi$. The origin remains an unstable equilibrium of the corresponding Cartesian system. The attracting closed orbit is isolated. For the undamped harmonic oscillator every energy level gives a nearby periodic orbit, so none of these closed curves is isolated.

A return map samples the radius on a fixed ray once per revolution. Linearizing the radial equation at one gives derivative −2. After one period a small radial perturbation is multiplied approximately by $e^{-2\pi}$, well below one. The phase of a perturbed trajectory can remain shifted indefinitely. Attraction to an orbit and convergence to a particular time schedule differ.

In a simply connected planar domain, a strictly signed divergence rules out closed orbits under the usual smoothness assumptions. For the double-well system the divergence is −1 throughout the plane. Oscillations visible there are decaying transients.

? What is the radial derivative $\dot r$ at $r=2$ for the attracting-circle system? | -6 | $2(1-4)=-6$. The motion is inward. It approaches the circle while continuing to rotate.

## Direct Lyapunov reasoning and the basin | Ch. 3 · PDF 54

Lyapunov stability means sufficiently close starts remain close. Asymptotic stability adds convergence. Global asymptotic stability requires that attraction hold for all initial conditions in the domain. A smooth positive definite function with negative definite derivative gives a local certificate around the equilibrium. Properness, or radial unboundedness on Euclidean space, supplies bounded sublevel sets for a global argument.

For the single-well spring choose $V=q^4/4+v^2/2$. Then $\dot V=q^3v+v(-q^3-v)=-v^2$. The derivative vanishes along an entire line. Apply LaSalle's invariance principle on compact sublevel sets. Remaining on $v=0$ requires $\dot v=-q^3=0$, leaving only the origin. Thus the equilibrium is globally asymptotically stable even though the linearization has a zero eigenvalue.

For the double well use $V=(q^2-1)^2/4+v^2/2$. Its derivative is again $-v^2$, but both wells have zero energy. The barrier at the origin has energy 0.25. Starts with $q>0$ and energy strictly below the barrier cannot cross to the left. This gives a sufficient region of attraction for the positive well.

? Starting at $q=1$, what is the positive speed at the energy threshold? | 0.7071~0.001 | Solve $v^2/2=1/4$. The strict sublevel proof uses speeds below that threshold. Higher energy by itself does not guarantee crossing.

## Time-varying stability and convergence | §§4.1–4.5 · PDF 115

For $\dot x=f(t,x)$, compute $\dot V=\partial V/\partial t+\nabla_x V^Tf(t,x)$. Uniform stability uses a starting neighborhood independent of initial time. To certify uniform exponential decay, look for time-independent quadratic bounds on $V$ and a decrease $\dot V\le-cV$ with fixed positive $c$.

For $\dot x=-(1+\sin^2 t)x$, $V=x^2/2$ satisfies $\dot V\le-2V$. In contrast, $\dot x=-x/(1+t)$ on $t\ge0$ gives $x(t)=x(t_0)(1+t_0)/(1+t)$. It converges for each fixed start, but the time to halve the initial magnitude grows with $t_0$. A negative derivative at every instant alone does not give a uniform convergence rate.

In adaptive systems one often proves $\int_0^\infty s^2dt<\infty$. If $s$ and $\dot s$ are bounded, $s^2$ is uniformly continuous. Barbalat's lemma then gives $s\to0$. Check the boundedness assumptions rather than inferring convergence from finite energy alone.

? In the second example, start at $t_0=9$ s. How many additional seconds are required to halve the amplitude? | 10 | Solve $10/(1+t)=1/2$ to obtain $t=19$. The elapsed time is 10 seconds.
