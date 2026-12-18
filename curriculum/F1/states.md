A positioning stage has a motor and an encoder, but no velocity sensor. Design a regulator assuming both states are known. Then reconstruct velocity, close the loop around the estimate and check what noise does to the command.

## Reachability and the choice of actuator | §7.1 · PDF 229

Write $x=[p,v]^T$ with $\dot p=v,\ \dot v=u$. An acceleration command first changes velocity and only gradually changes position. The direction matrix $B$ and its image through $A$ reveal both paths.

$$A=\begin{bmatrix}0&1\\0&0\end{bmatrix},\quad B=\begin{bmatrix}0\\1\end{bmatrix},\qquad \mathcal R=[B\ AB]=\begin{bmatrix}0&1\\1&0\end{bmatrix}.$$

Full row rank means an unconstrained input can reach any state in finite time. For $n$ states keep columns through $A^{n-1}B$. If $B$ instead equals $[1,0]^T$, then $AB=0$. An input injected directly into position cannot change velocity in this model. State feedback cannot relocate that uncontrollable velocity mode.

Rank is a structural test. Even with full rank, a short move might require a physically unavailable force. For example, a symmetric acceleration and braking move of duration $T$ covers $u_{\max}T^2/4$ from rest to rest.

? For a one-metre rest-to-rest move in one second, what acceleration magnitude does this two-segment profile require in m/s²? | 4 | Each half lasts 0.5 s. Peak velocity is $0.5u_{\max}$. The triangular area is one quarter of the acceleration magnitude, so it must be 4.

## State feedback, pole placement and reference gain | §§7.2–7.3 · PDF 237

Set $u=-k_px_1-k_vx_2+Nr$. The closed-loop state matrix is $A-BK$, and its characteristic polynomial is $s^2+k_vs+k_p$. Target poles at $-2,-3$ imply $k_v=5$ and $k_p=6$. At rest, $0=-6p+Nr$, so choose $N=6$ for zero nominal step error. More generally, with no direct feedthrough and an invertible steady-state gain, $N=-[C(A-BK)^{-1}B]^{-1}$.

A fast pole assignment can demand a large initial acceleration. From rest at zero a one-metre step commands 6 m/s². Clipping that command changes the response from the one implied by the chosen poles.

? Keep the chosen feedback gains and set $N=1$. What is the final position for a reference of 3 m? | 0.5 | Set acceleration and velocity to zero. Force balance gives $6p=3$. Pole placement fixed dynamics, while $N$ sets the nominal equilibrium.

## Integral augmentation and LQR | §§7.4–7.5 · PDF 252

A constant adverse acceleration of 0.6 m/s² leaves a 0.1 m deficit with the gains above. To learn a missing bias, augment the state with $\dot z=r-p$ and add $+k_i z$ to the command. The characteristic polynomial becomes $s^3+5s^2+6s+k_i$. The cubic stability conditions give $0<k_i<30$. A stable equilibrium now requires $p=r$, provided the actuator can supply the missing effort. Stop or unwind the integral during saturation.

**Linear quadratic regulation** chooses gains by charging for motion and effort. For deviations from an equilibrium, minimize the infinite-horizon integral of $x^TQx+u^TRu$. Take $Q$ positive semidefinite and $R$ positive definite. With stabilizability and detectability, a stabilizing Riccati solution gives

$$A^TP+PA-PBR^{-1}B^TP+Q=0,\qquad K=R^{-1}B^TP.$$

For the double integrator, $Q=\operatorname{diag}(4,1)$ and $R=1$, write $P$ as a symmetric two-by-two matrix. The top-left and bottom-right equations give $p_{12}^2=4$ and $p_{22}^2=2p_{12}+1$. Choose the stabilizing branch. Then $K=[2,\sqrt5]$. The off-diagonal equation gives $p_{11}=2\sqrt5$. Substitution checks all three entries. LQR needs a separate reference or tracking formulation for nonzero motion.

? With a 1 m step and zero speed, what initial acceleration follows from this LQR applied to tracking error? | 2 | $u=-2(p-r)-\sqrt5v$ gives 2 m/s². Compare this with 6 m/s² from the pole assignment. The objective functions differ, so compare both settling and effort.

## Observability and a velocity observer | §§8.1–8.3 · PDF 265

With $C=[1,0]$, the matrix obtained by stacking $C$ over $CA$ is the identity. Position samples contain velocity information. A velocity-only sensor $C=[0,1]$ loses absolute position because translating every position by a constant leaves all readings unchanged.

Propagate a copy of the model and add an innovation, the measured output minus the predicted output. Subtracting the observer from the plant reveals why feeding it the applied command matters.

$$\dot{\hat x}=A\hat x+Bu+L(y-C\hat x),\qquad \dot{\tilde x}=(A-LC)\tilde x-Ln.$$

Here $\tilde x=x-\hat x$. For the double integrator the error polynomial is $s^2+l_1s+l_2$. A repeated pole at $-8$ gives $L=[16,64]^T$. With $u=-K\hat x+Nr$, the combined state and error dynamics are block triangular with diagonal blocks $A-BK$ and $A-LC$. Their poles can be selected separately for this nominal linear model. Saturation or a delayed measurement can invalidate the assumptions.

@ observer

? Choose a repeated error pole at $-12$. What is the second component of the observer gain? | 144 | Expand $(s+12)^2$. The velocity correction multiplies measured position error by 144. Doubling observer speed quadruples this injection coefficient.

## From a fixed observer to Kalman feedback | §§8.4–8.5 · PDF 281

The Kalman filter obtains its gain from uncertainty. Given a Gaussian prior with mean $\hat x^-$ and covariance $P^-$ and independent zero-mean measurement noise with covariance $R$, project uncertainty into sensor space. Solve for a correction that minimizes posterior error covariance.

$$S=CP^-C^T+R,\qquad K=P^-C^TS^{-1},\qquad \hat x^+=\hat x^-+K(y-C\hat x^-).$$

Suppose $P^-$ has first row $(4,1)$ and second row $(1,2)$, with a position measurement of variance 1. The innovation variance is 5 and $K=[0.8,0.2]^T$. A 0.5 m innovation changes position by 0.4 m and velocity by 0.1 m/s. The cross-covariance is what updates an unmeasured velocity.

? If the true measurement variance rises to 6 and the filter is updated accordingly, what is the new position gain? | 0.4 | $4/(4+6)=0.4$. The measurement now receives less weight. The uncertainty propagation and numerical implementation are developed in F5 and F6.
