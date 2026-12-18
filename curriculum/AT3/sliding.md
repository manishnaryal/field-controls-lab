Exact cancellation gives a simple nominal response, but a small modeling error may survive the cancellation. First establish where the input can linearize the dynamics. Then design a switching law for a bounded matched error and examine its sampled implementation.

## Input–state feedback linearization | §§6.1–6.3 · PDF 222

For a control-affine model $\dot x=f(x)+g(x)u$, define the Lie derivative $L_fh=\nabla h^Tf$. Choose a coordinate $h$ whose successive derivatives first depend on input at order $r$. If $r=n$, the map $z=(h,L_fh,\ldots,L_f^{n-1}h)$ has nonsingular Jacobian locally and $L_gL_f^{n-1}h\ne0$, then the feedback

$$u=\frac{v-L_f^nh}{L_gL_f^{n-1}h}$$

gives a chain of integrators in that coordinate chart. For general single-input systems, the existence test involves full rank of the iterated Lie-bracket directions and involutivity of the distribution before the final direction. An arbitrarily chosen output may fail even when another coordinate works.

For a pendulum $J\ddot q+b\dot q+mg\ell\sin q=u$, position has relative degree two. Command $u=Jv+b\dot q+mg\ell\sin q$ with $v=\ddot q_d-k_v(\dot q-\dot q_d)-k_p(q-q_d)$. In the nominal model the tracking error obeys $\ddot e+k_v\dot e+k_pe=0$. Saturation, errors in $J$ or unmodeled friction leave additional terms.

? With $J=2$, $b=0.5$, $mg\ell=3$, $q=\pi/2$, $\dot q=2$ and $v=-1$, what torque is requested? | 2 | The inertial, viscous and gravity contributions are −2, +1 and +3. Their sum is 2.

## Input–output linearization and hidden dynamics | §§6.4–6.5 · PDF 260

If $r<n$, the input linearizes the measured channel but leaves internal coordinates. Calculate **zero dynamics** by constraining the output and its necessary derivatives to zero and substituting the corresponding control. Unstable internal motion can destroy a perfectly tracked output once actuator limits intervene.

Take $\dot x_1=x_2+u$, $\dot x_2=x_2+x_1^2$ and $y=x_1$. Choosing $u=v-x_2$ gives $\dot y=v$. Even with $v=-2y$, the zero-output trajectory has $\dot x_2=x_2$. A tiny positive $x_2$ grows exponentially and forces the command to grow in magnitude. Replacing the second equation by $\dot x_2=-x_2+x_1^2$ changes the zero dynamics to a decaying mode.

For multiple outputs, assemble the decoupling matrix from the coefficients of each input at each output's first input-dependent derivative. Check rank, conditioning and internal stability along the desired trajectory. A nearly singular allocation can demand impractical torques.

? Starting at $x_2=0.1$ on the unstable zero-output trajectory, what is $x_2$ after $\ln 10$ seconds? | 1 | Multiply the initial value by $e^{\ln 10}=10$. The measured output can remain exactly zero throughout the idealized calculation.

## Reach a sliding surface | §7.1 · PDF 291

For a normalized axis $\ddot q=u+d$ with $|d|\le D$, define $e=q-q_d$ and $s=\dot e+\lambda e$, $\lambda>0$. On $s=0$, the error decays as $e^{-\lambda t}$. Choose $u=\ddot q_d-\lambda\dot e-k\operatorname{sgn}s$. Then $\dot s=d-k\operatorname{sgn}s$. With $V=s^2/2$,

$$\dot V\le -(k-D)|s|.$$

For $k>D$ the magnitude of $s$ decreases at least at rate $k-D$ away from zero. The ideal continuous reaching time is bounded by $|s(0)|/(k-D)$. This argument assumes the disturbance enters through the same channel as the control and the actuator can deliver the switching action. A disturbance affecting an unactuated state needs separate analysis.

? With $s(0)=2$, $k=1.5$ and $D=0.6$, what upper bound in seconds follows? | 2.222~0.003 | Divide 2 by 0.9. As the switching gain approaches the disturbance bound the guaranteed reaching time becomes long.

## Chattering, boundary layers and sampling | §§7.2–7.4 · PDF 304

Replace the discontinuous sign with $\operatorname{sat}(s/\phi)$, equal to its argument inside the unit interval and clipped outside. Inside the layer $\dot s=d-(k/\phi)s$. For constant $d$ the steady sliding variable is $d\phi/k$, giving steady position error $d\phi/(\lambda k)$. Thicker layers reduce switching sensitivity while permitting more residual error. Thin layers create a fast mode that may be poorly resolved by the controller clock.

@ sliding

With the default constant disturbance, gain and layer width, the continuous predicted position offset is 0.03. The finite-time graph still includes a transient. Compare total variation of the command with the remaining error, then change the tick interval. The simulator updates position and velocity with the exact held acceleration between ticks. A perfect sign law implemented at finite rate can overshoot the surface repeatedly.

? If the layer width doubles while the equilibrium remains inside it, what is the new predicted offset at the default gains? | 0.06 | The equilibrium error scales linearly with $\phi$. Check the switching amplitude and actuator limits as well as the tracking error.
