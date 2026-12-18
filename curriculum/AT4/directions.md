Two valves influence two temperatures. Each valve moves either reading substantially when tested alone, yet asking one temperature to rise while the other falls can exhaust both valves. Analyze the direction of the command and the physical scaling before assigning loops.

## Move from one loop to a matrix | Ch. 1–2, §3.2 · PDF 17, 31, 84

For $y=G(s)u+d$ and $u=K(s)(r-y)$, solve for the output. The output sensitivity is $S_o=(I+GK)^{-1}$ and complementary sensitivity is $T_o=I-S_o$. Then $y=T_or+S_od$. A measurement error entering alongside $y$ affects the physical output through $-T_o$. At the actuator side $S_i=(I+KG)^{-1}$. Matrix order matters. The identity $KS_o=S_iK$ follows by multiplying $(I+KG)K=K(I+GK)$ by the inverses.

For temperatures measured in kelvin and pressures in kilopascals, a raw Euclidean norm has no useful common interpretation. Let $D_y$ contain allowed output deviations and $D_u$ available input changes, both diagonal and positive. With $y=D_y\tilde y$ and $u=D_u\tilde u$, the scaled plant is $\tilde G=D_y^{-1}GD_u$. A scaled input of magnitude one in one channel uses that actuator's full chosen change.

? A gain is 3 K per volt, actuator allowance 2 V and acceptable output deviation 4 K. What is that entry in the scaled matrix? | 1.5 | Multiply by input scale and divide by output scale. Changing measurement units together with their allowed deviation preserves the result.

## Singular values and input directions | §3.3 · PDF 87

At each frequency write $G(j\omega)=U\Sigma V^*$. A unit right singular vector $v_i$ produces $Gv_i=\sigma_i u_i$. The largest singular value gives maximum gain over all unit inputs. The smallest gives minimum gain over those directions for a square plant. Complex singular vectors specify relative amplitudes and phases. The ratio $\kappa=\bar\sigma/\underline\sigma$ measures directional disparity after scaling.

For $G=\begin{bmatrix}1&c\\c&1\end{bmatrix}$ with $0<c<1$, the common direction $[1,1]^T/\sqrt2$ has gain $1+c$ and the differential direction $[1,-1]^T/\sqrt2$ has gain $1-c$. At $c=0.8$ the same unit output change takes nine times the input norm in the weak direction. If $c$ reaches one, the output difference cannot be controlled independently.

@ directions

? With $c=0.8$ and equal actuator scales, what input norm is needed for a unit output in the weak singular direction? | 5 | The weak singular value is 0.2. Inverting it gives 5. Compare this with the normalized actuator limits before using an inverse-based decoupler.

## Relative gain and loop pairing | §§3.4–3.5 · PDF 98

Compare the gain from input $j$ to output $i$ with the other inputs fixed versus the gain when the other outputs are held by perfect control. For a nonsingular square steady-state plant the relative gain array is $\Lambda=G\circ(G^{-1})^T$, with elementwise product. For a two-by-two plant with entries $a,b,c,d$, $\lambda_{11}=ad/(ad-bc)$ and $\lambda_{12}=-bc/(ad-bc)$. Each row and column sums to one.

At symmetric coupling 0.8, diagonal relative gain is 2.778 and off-diagonal gain is −1.778. The negative value indicates a gain sign change when the remaining output is held. Prefer pairings with relative gain near positive one in the operating band, while checking delays, actuators and failures. Large entries signal substantial interaction even for the preferred pairing. Scale one column in the lab. The RGA is unchanged because the corresponding inverse row scales reciprocally. Singular values can change greatly.

? For $G$ with rows $[1,2]$ and $[2,1]$, what is the off-diagonal relative gain? | 1.333~0.001 | The determinant is −3 and the off-diagonal term is $-4/(-3)=4/3$. The cross-pairing looks preferable at DC. Check dynamic interaction before committing.

## Poles, zeros and internal stability | Ch. 4 · PDF 135

A state realization gives $G=C(sI-A)^{-1}B+D$. Reachability and observability determine whether a state mode appears in a minimal input-output model. A transmission zero at $z$ can be characterized for a minimal square system through rank loss of the system matrix. A nonzero pair $(x,u)$ then satisfies $(zI-A)x-Bu=0$ and $Cx+Du=0$. The input can sustain internal dynamics while the selected output is zero.

A full-rank matrix can lose rank at a frequency without any individual entry vanishing. Take $G(s)$ with rows $[1,1]$ and $[1,2/(s+1)]$. At $s=1$ both rows coincide. Input $[1,-1]^T$ gives zero response, and a stable exact inverse would require an unstable pole. Check all internal maps from reference, disturbances and sensor noise. An apparently stable command response can conceal an unstable cancelled state.

? What is the normal rank of this example away from its pole and zero? | 2 | Its determinant is $(1-s)/(s+1)$. It has rank two generically and loses one direction at the right-half-plane zero.
