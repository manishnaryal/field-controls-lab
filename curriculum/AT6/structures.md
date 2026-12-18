A sensor adds white measurement error after the plant dynamics. A least-squares autoregression is convenient, but its assumed noise path can pull the estimated pole toward zero. Fit two structures and check their ability to reproduce a fresh experiment.

## Separate plant and noise dynamics | §§6.1–6.2 · PDF 174

Use $q^{-1}$ for a one-sample delay. A useful common description is $y=G(q,\theta)u+H(q,\theta)e$ with white innovation $e$ and monic noise model $H$. A general polynomial form is $A y=q^{-d}(B/F)u+(C/D)e$, with constant terms normalized where appropriate.

- **ARX** sets $C=D=F=1$. The plant is $q^{-d}B/A$ and the noise model is $1/A$. Plant and disturbance share poles.
- **ARMAX** permits a moving-average polynomial $C$ in the noise numerator. Disturbance dynamics become $C/A$.
- **Output error** sets $A=C=D=1$. The plant is $q^{-d}B/F$ and the additive output noise path is unity.
- **Box–Jenkins** sets $A=1$ and fits separate plant $B/F$ and noise $C/D$ dynamics with the input delay.

For $x_k=ax_{k-1}+bu_{k-2}$ and $y_k=x_k+v_k$, substitution gives $y_k=ay_{k-1}+bu_{k-2}+v_k-av_{k-1}$. Even when $v_k$ is white, the effective ARX equation error shares $v_{k-1}$ with the output regressor. This violates the usual orthogonality condition.

? If $a=0.8$ and measurement noise variance is 0.25, what is the covariance of $v_{k-1}$ with $v_k-av_{k-1}$? | -0.2 | Independence kills the cross-time term. The remaining covariance is $-a\operatorname{Var}(v)$. This contributes to errors-in-variables bias.

## Identifiability and uniqueness | §§6.3–6.4 · PDF 189

Structural identifiability asks whether distinct admissible parameter vectors imply distinct observable models under an informative experiment. If both numerator and denominator can be multiplied by any scalar, the transfer function has infinitely many descriptions. Fix the leading denominator coefficient. If both share a cancellable polynomial, remove it or constrain the order. State coordinates also admit similarity transformations. A physically meaningful parameterization may require additional measurements.

Practical identifiability asks whether finite noisy data actually distinguish those parameters. In $x_{k+1}=ax_k+bu_k$, choosing $u_k=-Kx_k$ with no external excitation reveals the combination $a-bK$ from an ideal transient. Infinitely many pairs give the same closed-loop pole. More records at the identical feedback gain and excitation pattern may add little information. Vary the reference, use another known gain or supply independent input variation within the experiment design.

? With $K=2$, observed pole 0.4 and proposed $b=0.15$, what $a$ gives the same closed-loop transient? | 0.7 | Rearrange $a-2b=0.4$. A second candidate $a=0.8,b=0.2$ is observationally identical for this test.

## Prediction-error methods | §§7.1–7.4 · PDF 213

For a causal, monic, stably invertible noise model, the one-step prediction error is $\epsilon=H^{-1}(y-Gu)$. The corresponding predictor is $\hat y=(1-H^{-1})y+H^{-1}Gu$. The leading term of $H^{-1}$ is one, so the output-dependent term uses past measurements. Fit parameters by minimizing the mean squared prediction errors after handling initial conditions.

For ARX with $A=1-aq^{-1}$ this becomes $y_k-ay_{k-1}-bu_{k-d}$. Form rows of measured past outputs and delayed inputs and solve once by QR. For output error simulate $\hat y_k=a\hat y_{k-1}+bu_{k-d}$ from the initial state. Past measured outputs never reset the simulation. The pole now enters nonlinearly over repeated steps. More general noise models weight different residual frequencies through $H^{-1}$, so a mismatch can distort the plant estimate.

? A measured previous output is 1, the model's simulated previous output is 0.5, $a=0.8$ and the input term is 0.2. By how much does the ARX prediction exceed the free simulation? | 0.4 | Compute $0.8(1-0.5)$. Identical coefficients can produce different predictions because their histories differ.

## Fit ARX and output error on the same plant | §§7.5–7.6 · PDF 230

@ arxoe

The true plant has pole 0.82, input coefficient 0.18 and delay two. Training uses 380 samples starting at rest. A second record has 180 samples, a different binary sequence phase, faster bit timing and independent sensor noise. Both models get identical training observations. The test graph compares their free simulations against the underlying clean trajectory, which is available in this synthetic experiment.

For output error hold a trial pole $a$ fixed and simulate $w$ using $b=1$. Then $\hat y=bw$ and the best coefficient is $(w^Ty)/(w^Tw)$. Search the pole on a coarse grid, refine near the best candidate within $[-0.99,0.99]$ and compare residuals. This one-dimensional profiling technique exploits a special structure. Higher-order models need further attention to local minima and stability.

At zero noise and the right delay both models recover the plant. At the default noise deviation 0.15 the ARX and OE poles are around 0.755 and 0.825, with free test errors around 0.087 and 0.007. Change the delay to one. A flexible noise model cannot generally repair a timing error in the deterministic response. With white process disturbances driving the plant instead, a shared plant and noise denominator can favor ARX.

? What is the DC gain of the true plant? | 1 | Substitute $q^{-1}=1$ to obtain $0.18/(1-0.82)$. The delay changes phase while preserving DC gain. Validate timing separately.
