An arm picks up an unknown payload. A fixed controller sees a new inertia. Can a parameter estimate change online while the tracking error stays bounded? Build a scalar proof, test its assumptions and extend the construction to coupled robot joints.

## Cancel the parameter-error cross term | §§8.1–8.3 · PDF 326

Consider $\dot x=\theta x+u$ with unknown constant $\theta$. For reference $r$ define $e=x-r$ and use $u=\dot r-\hat\theta x-ke$. With $\tilde\theta=\hat\theta-\theta$, the error satisfies $\dot e=-ke-\tilde\theta x$. A fixed coefficient mismatch can act as an unwanted positive feedback term.

Choose $V=e^2/2+\tilde\theta^2/(2\gamma)$ with $k,\gamma>0$. The derivative contains $-e\tilde\theta x+\tilde\theta\dot{\hat\theta}/\gamma$. Selecting $\dot{\hat\theta}=\gamma xe$ cancels the unknown term exactly. Then $\dot V=-ke^2$. Both errors stay bounded and $e$ has finite squared integral. For bounded reference and appropriate smoothness the error derivative is bounded, allowing the convergence argument from Ch. 4.

? With $\gamma=2$, $x=1.5$ and $e=-0.2$, what is the instantaneous estimate derivative? | -0.6 | Multiply the regressor by the signed tracking error and adaptation rate. Reversing the parameter-error convention requires checking the cancellation again.

## Tracking, excitation and robust adaptation | §§8.4–8.8 · PDF 353

When $x$ settles near zero, the scalar regressor also vanishes and many parameter estimates become compatible with the data. For a vector regressor $\phi$ a persistent excitation condition is $\int_t^{t+T}\phi\phi^T\,d\tau\succeq\alpha I$ for fixed positive $T,\alpha$ and every starting time. Tracking a constant may never excite enough independent directions. Good tracking alone is weak evidence that physical parameters have converged.

Unmodeled friction, sensor noise and delays can sustain a small error that slowly drives estimates away. Projection limits outward updates at a credible parameter boundary. A dead zone suspends adaptation inside a residual band justified by measurement uncertainty. Leakage adds $-\sigma(\hat\theta-\theta_0)$ and pulls estimates toward a nominal value. Its derivative term changes the exact cancellation proof. Expect a bias and seek an ultimate bound. Composite adaptation combines tracking and prediction errors so identification uses more measured information.

? At $\hat\theta=3$, nominal value 1 and leakage coefficient 0.2, what signed term is added to the update? | -0.4 | The pull is $-0.2(3-1)$. This term remains active even when the tracking error is zero.

## A payload experiment | §§9.1–9.2 · PDF 407

For a single joint $m\ddot q=\tau$, define $e=q-q_d$, $\dot q_r=\dot q_d-\lambda e$ and $s=\dot q-\dot q_r$. The reference acceleration is $\ddot q_r=\ddot q_d-\lambda\dot e$. Command $\tau=\hat m\ddot q_r-k_s s$. The filtered error now satisfies $m\dot s=\tilde m\ddot q_r-k_s s$. Its parameter term has the opposite sign from the first-order example. Choose $\dot{\hat m}=-\gamma\ddot q_r s$.

@ adaptive

The experiment uses $\lambda=2$, $k_s=5$ and $q_d=A\sin(2t)$. At $A=0$ the initial angle error excites a brief transient. With the default true inertia 2 the estimated value settles near 0.905 even though the error vanishes. At amplitude one and zero leakage the estimate approaches 2. Repeat with a different inertia and then with leakage. Report final tracking error and parameter error separately.

? If $\ddot q_r=3$, $s=-0.2$ and $\gamma=2$, what is the inertial update rate without leakage? | 1.2 | Evaluate $-2(3)(-0.2)$. The positive change increases the commanded inertia compensation for this regressor.

## Extend the proof to a robot manipulator | §§9.2–9.3 · PDF 417

Write $M(q)\ddot q+C(q,\dot q)\dot q+g(q)=\tau$. The inertia matrix is symmetric positive definite. With a standard Coriolis choice $\dot M-2C$ is skew-symmetric, so $s^T(\dot M-2C)s=0$. For rigid-body dynamics the reference torque can be expressed using a known regressor and an unknown constant base parameter vector.

$$Y(q,\dot q,\dot q_r,\ddot q_r)\theta=M\ddot q_r+C\dot q_r+g.$$

Use $\tau=Y\hat\theta-Ks$ and $\dot{\hat\theta}=-\Gamma Y^Ts$. The error equation becomes $M\dot s+Cs=Y\tilde\theta-Ks$. Differentiate $V=s^TMs/2+\tilde\theta^T\Gamma^{-1}\tilde\theta/2$. The skew-symmetry identity removes the mechanical cross term, and the adaptation law cancels the parameter cross term. The remainder is $-s^TKs$. With bounded signals and regularity this drives the filtered tracking error to zero.

For two joints, shared link or payload parameters contribute to **both** torque rows. Check torque limits, joint ranges and neglected elastic modes during simulation. A flexible joint can invalidate the rigid-body cancellation even if the estimated inertia is plausible.

? A two-joint system uses a regressor with five parameter columns. How many entries does $Y^Ts$ have? | 5 | $Y$ has two rows and five columns. Its transpose maps the two joint errors to five parameter update directions. Independent excitation of those directions remains a separate question.
