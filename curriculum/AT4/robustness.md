A controller meets its nominal step specification. Does it keep the plant stable for every allowed perturbation? Does it also meet the error requirement across that family? Separate those questions and see why the permitted structure of the uncertainty can change the answer.

## Fit a frequency-dependent uncertainty model | §§7.1–7.4 · PDF 275

Collect transfer responses under several loads and temperatures, then select a nominal $G_0$. For SISO multiplicative variation write $G=G_0(1+W_m\Delta)$ with stable normalized $\|\Delta\|_\infty\le1$. A frequency envelope should cover $|G_i/G_0-1|$ for the family. Fit a stable realizable weight and check intermediate frequencies. Near a nominal zero, relative errors can become huge even for a modest absolute discrepancy. An additive model $G=G_0+W_a\Delta$ can describe that feature more naturally.

In MIMO systems distinguish $G_0(I+W_i\Delta_i)$ from $(I+W_o\Delta_o)G_0$. The first distorts actuator coordinates. The second distorts output coordinates. Matrix products generally cannot be reordered. Preserve repeated real parameters when one uncertain mass enters several equations. Treating every entry as independently complex permits perturbations the physical parameter cannot produce.

? At one frequency a scalar nominal gain is 2 and a real measured gain is 2.6 with the same phase. What minimum multiplicative envelope magnitude is required at that point? | 0.3 | Take $|2.6/2-1|$. A magnitude-only ratio without phase would miss complex differences when phases disagree.

## Four different claims | §§7.5–7.6, 8.4–8.6 · PDF 290, 315

- **Nominal stability** requires all relevant internal closed-loop maps to be stable for the central model.
- **Nominal performance** additionally requires the chosen weighted transfer from disturbance to error to meet its bound at the central model.
- **Robust stability** requires internal stability for every admissible perturbation.
- **Robust performance** requires both stability and the performance bound across that family.

For scalar multiplicative uncertainty with nominal sensitivity $S_0$ and complement $T_0$, the perturbed sensitivity is $S_0/(1+W_mT_0\Delta)$. A sufficient small-gain stability test is $\|W_mT_0\|_\infty<1$ assuming nominal internal stability. For the unit complex uncertainty disk, the smallest possible denominator magnitude at a frequency with $|W_mT_0|<1$ is $1-|W_mT_0|$. The weighted performance condition becomes $|W_pS_0|+|W_mT_0|<1$ at every frequency for a strict uniform bound.

? At one frequency the two magnitudes are 0.55 and 0.6 respectively. What worst-case weighted error gain follows from the disk calculation? | 1.375 | Divide 0.55 by $1-0.6$. Nominal performance passes at this frequency. The uncertainty can violate the weighted performance target even without singularity here.

## The structured singular value | §§8.7–8.9 · PDF 321

After closing the nominal controller, expose the return map $M$ around the uncertainty ports. For an allowed block family $\mathcal D$, the structured singular value is the reciprocal of the smallest norm of a perturbation that makes the return difference singular.

$$\mu_{\mathcal D}(M)=\left(\min_{\Delta\in\mathcal D}\{\bar\sigma(\Delta):\det(I-M\Delta)=0\}\right)^{-1}.$$

If no such perturbation exists, set $\mu=0$. For one full complex block the answer is $\bar\sigma(M)$. Now take $M=\begin{bmatrix}0&a\\b&0\end{bmatrix}$ and independent scalar diagonal blocks $\Delta=\operatorname{diag}(\delta_1,\delta_2)$. Singularity requires $ab\delta_1\delta_2=1$. Equal block magnitudes achieve the smallest maximum magnitude, $1/\sqrt{|ab|}$. Thus the structured result is $\sqrt{|ab|}$.

@ structure

At $a=2,b=0.2$, a full block allows a short return path with gain 2. The diagonal blocks must complete the two-link path, giving $\mu=\sqrt{0.4}$. A unit-radius diagonal perturbation passes this example's strict test. The corresponding full-block family fails. This analytic result is special to the chosen matrix.

? For $a=3$ and $b=0.12$, what structured value follows for these diagonal complex blocks? | 0.6 | Take $\sqrt{3(0.12)}$. The critical uncertainty radius is its reciprocal, approximately 1.667.

## Robust performance and synthesis bounds | §§8.10–8.13 · PDF 332

To analyze performance, add a fictitious full block from weighted performance outputs back to exogenous inputs. The enlarged structured stability test captures whether a permitted plant perturbation can push the specified gain to one. Keep the real uncertainty blocks and the performance block distinct in the interconnection.

For general structured problems, software often reports upper and lower bounds. A scaling $D$ commuting with every allowed block gives $\mu(M)\le\bar\sigma(DMD^{-1})$. In the off-diagonal example with positive $a,b$, choose $D=\operatorname{diag}(\sqrt{b/a},1)$. The scaled off-diagonal entries both become $\sqrt{ab}$, making the bound exact. For a larger problem the gap can remain substantial. D–K iteration alternates controller synthesis on a scaled plant and adjustment of compatible scalings. It generally gives no global optimum guarantee.

? If the computed lower bound is 0.93 and the upper bound is 1.08 at one frequency, is the strict unit test decided? |  | The bounds straddle one. Refine the analysis or seek a concrete perturbation. An upper bound below one over the full frequency range would support a pass under the model assumptions.
