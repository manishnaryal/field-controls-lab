Build a sampled servo around position measurements. Work from the controller and estimator clocks separately, then connect them. A stable pole assignment can fail in implementation if the commanded voltage reaches the drive one tick late.

## Pole placement for a sampled axis | §§8.1–8.2 · PDF 238

A double integrator driven by held acceleration has $A=\begin{bmatrix}1&T\\0&1\end{bmatrix}$ and $B=[T^2/2,T]^T$. The controllability matrix $[B\ \ AB]$ has determinant $-T^3$. Position output $C=[1,0]$ gives an observability determinant $T$. Both are nonzero for positive periods, although short periods make raw position differences sensitive to noise.

Let $T=0.1$ s and $u=-k_p q-k_v v$. The trace of $A-BK$ is $2-0.005k_p-0.1k_v$, and its determinant is $1+0.005k_p-0.1k_v$. Desired poles 0.7 and 0.8 give trace 1.5 and determinant 0.56. Subtracting the coefficient equations yields $0.01k_p=0.06$. Therefore $k_p=6$ and $k_v=4.7$. At a stationary target $r$, use $u=6(r-q)-4.7v$. Verify at $q=r,v=0$ that the required acceleration vanishes.

? At $q=0.9$ m, $r=1$ m and $v=0.2$ m/s, what acceleration in m/s² is requested? | -0.34 | Position calls for 0.6 and velocity contributes −0.94. Braking before the target is the intended action.

## Prediction versus current correction | §§8.2–8.4 · PDF 244

Mark the timestamp on each estimate. A prior $\hat x_k^-$ summarizes measurements through step $k-1$. After the sensor arrives, form $\nu_k=y_k-C\hat x_k^-$, correct $\hat x_k^+=\hat x_k^-+L_c\nu_k$, and predict $\hat x_{k+1}^-=A\hat x_k^++Bu_k$. Combining the last two steps gives predictor injection $L_p=AL_c$. The prior error evolves with $A-L_p C$ under the ideal model. A controller using the prior can compute before the sensor interrupt. A current controller can exploit the newest innovation if the remaining computation fits.

For $A=0.8$, $B=0.2$, $C=1$ and desired error pole 0.2, $L_p=0.6$ and $L_c=0.75$. Under ideal conditions, plant and estimation errors form a triangular system in state and error coordinates. The combined poles are the union of the regulator and observer poles. Noise, mismatch, hard clipping or an unmodeled delay can still spoil performance.

@ predict

? A prior is 2 and the new measurement is 3. With $L_c=0.75$ and applied input 1, what prior is sent to the next tick? | 2.4 | Correct to 2.75, multiply by 0.8, then add 0.2. Using a predictor gain of 0.75 directly would count too much correction.

## Track a reference and reject a load | §§8.4–8.5 · PDF 260

Solve $x_r=Ax_r+Bu_r$ and $Cx_r=r$ together. Use $u=u_r-K(\hat x-x_r)$ to keep equilibrium inputs separate from transient correction. For the scalar lab, $x_r=u_r=r$. A constant input disturbance $d$ enters as $B(u+d)$, so ideal steady command becomes $r-d$.

One solution is to append $\eta_{k+1}=\eta_k+T(r-y_k)$. The regulation matrix has rows $[A,0]$ and $[-TC,1]$ with input $[B,0]^T$. Redesign the gain on the augmented pair. Verify reachability at $z=1$, limit the integrator during saturation and check reference feasibility.

Another solution is to estimate the load. Append a constant state $d_{k+1}=d_k$ with a small process variance for drift. The scalar augmented $A$ has rows $[0.8,0.2]$ and $[0,1]$. Position-like output $[1,0]$ gives observability determinant 0.2. Use $\hat d$ to adjust feedforward. A sensor bias and a constant load can be indistinguishable in steady data. Do an observability check before adding both.

? In the lab with perfect state information, $r=1$, $K=2$ and $d=0.6$, what is the uncorrected steady output? | 1.2 | At equilibrium $x=u+d=1+2(1-x)+0.6$. The load raises the output by $0.6/(1+2)$. A disturbance estimate of 0.6 would remove it.

## Account for sensor and actuator delay | §8.6 · PDF 281

If the new command waits one full tick, store the actuator queue $w_k=u_{k-1}$. The augmented dynamics are $x_{k+1}=Ax_k+Bw_k$ and $w_{k+1}=u_k$. With unmodified scalar feedback $u_k=-Kx_k$, the characteristic polynomial becomes $z^2-az+bK$. For $a=0.8$, $b=0.2$ and $K=6$, the undelayed pole is −0.4. The delayed pair has product 1.2, so its modulus is above one.

A sensor reporting yesterday's state requires correction at the measurement timestamp followed by replay of the actual intervening input. In a multirate system, save enough history to do that consistently. For a fractional actuator delay $\delta<T$, integrate using the old input for $\delta$ and the new one for $T-\delta$. The two input matrices must sum to the original hold matrix.

? For the delayed example, what gain puts the conjugate pair exactly on the unit circle? | 5 | The pair product is $0.2K$. At $K=5$ it is one and the discriminant is negative. This boundary is far below the undelayed upper gain limit of 9.

## Discrete LQR and optimal estimation | §§9.2–9.5 · PDF 302

Use a terminal penalty $x_N^TP_Nx_N$ and sum $x_k^TQx_k+u_k^TRu_k$. Substitute $x^+=Ax+Bu$ in the future value, collect quadratic and cross terms in $u$, then set the gradient to zero. One backward sweep gives

$$K_k=(R+B^TP_{k+1}B)^{-1}B^TP_{k+1}A,\qquad P_k=Q+A^TP_{k+1}(A-BK_k).$$

Store gains in forward application order. For the infinite-horizon case, iterate to the stabilizing fixed point under stabilizability, detectability of the state penalty, and positive input weight. Solve linear systems instead of forming inverses. If preserving a continuous cost under held input, integrate the quadratic along the intersample trajectory. This can generate a state-input cross term.

LQR weights trade physical errors against effort. Kalman weights describe uncertainty. Continuous white process noise with intensity $W$ and input matrix $G$ contributes $\int_0^T e^{A_c t}GWG^Te^{A_c^Tt}\,dt$ per tick. Recompute this matrix when the clock changes. The next book implements both recursions on a motor.

? For scalar $A=B=Q=R=P_N=1$, what is the last feedback gain? | 0.5 | The input Hessian factor is $1+1=2$. The cross coefficient is one. The previous cost coefficient becomes $1+1(1-0.5)=1.5$.
