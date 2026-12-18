Two tests can expose a bad digital implementation even when the linear design is sound. Remove the input and look for persistent motion. Then run the same control law at several clock rates, logging both the observed response and the calculated stability margin.

## Quantization, roundoff and coefficients | §§10.1–10.2 · PDF 349

A 12-bit ADC dividing a 10 V span into 4096 equal bins has step $\Delta=2.441$ mV. Away from clipping, ideal rounding limits error to half a step. For a busy signal spanning many codes, the uniform error model gives variance $\Delta^2/12$ by integrating $e^2/\Delta$ between the half-step boundaries. A nearly stationary encoder often violates the independence assumption.

Roundoff inside a recursion recirculates. For $e_{k+1}=ae_k+w_k$ with independent zero-mean roundoff of variance $q$, setting steady variance $V=a^2V+q$ gives $V=q/(1-a^2)$. Close to the unit circle even small noise can accumulate. Coefficient errors have another effect. A stored pole of 0.998 rounded to two decimals becomes 1.00 and loses decay. Scale the states, keep guard bits for sums and evaluate the actual rounded poles. Simulate saturation and wrap separately because their failure modes differ.

? What is the approximate RMS error in mV for the ADC under the uniform model? | 0.705~0.002 | Divide the step by $\sqrt{12}$. Confirm with a histogram from a varying signal before using the value for a Kalman measurement covariance.

## Zero-input limit cycles | §10.3 · PDF 360

Set $y_{k+1}=\operatorname{round}_{\Delta}(-0.8y_k)$. Exact arithmetic would shrink the envelope by 20% each tick. Starting at one positive grid step, the product is −0.8 steps, which rounds to −1. On the next tick it returns to +1. The finite-state implementation has a period-two orbit. Starting farther away may settle into a larger orbit depending on rounding convention.

@ fixed

Try increasing word length by halving the grid. The physical amplitude can shrink even when the pattern remains. A little independent dither before rounding can break deterministic locking at the cost of broadband fluctuations. The experiment uses a fixed random sequence for repeatability. For deployment, inspect several seeds and initial states. Check whether accumulating in wider precision and rounding only at the output is preferable.

? With nearest rounding and a pole of −0.4, what is the next value in grid steps from a state of +1 step with no dither? | 0 | The magnitude of the product is less than half a step. The state rounds to zero and stays there.

## Sampling rate and exact discrete margin | §§11.1–11.4 · PDF 368

Hold $K$ fixed for $G(s)=10/(s+10)$. Define $a=e^{-10T}$, $b=1-a$ and $d$ extra command ticks. The sampled loop is $L(z)=Kbz^{-d}/(z-a)$. On the unit circle, squaring $|L|=1$ gives

$$\cos\theta_c=\frac{1+a^2-(Kb)^2}{2a},\qquad \mathrm{PM}=\pi-\operatorname{atan2}(\sin\theta_c,\cos\theta_c-a)-d\theta_c.$$

Convert radians to degrees and use $f_c=\theta_c/(2\pi T)$. If the cosine is outside $[-1,1]$, this loop has no corresponding crossover. Check the poles directly. The lab already includes the hold in $a,b$. Adding a second half-sample penalty would count it twice.

@ timing

Record 200, 100, 50 and 20 Hz with $K=4$ and one tick of delay. At 20 Hz, $a\simeq0.607$, $Kb\simeq1.574$, and the delayed conjugate poles have radius about 1.255. With the delay removed, the pole is about −0.967, barely stable and highly oscillatory. Report overshoot relative to the achieved steady output of 0.8, separately from the tracking error of 0.2.

? How many degrees does a full sample of delay consume at a crossover angle of $\pi/4$ radians per sample? | 45 | A pure tick multiplies the loop by $e^{-j\theta}$. Its magnitude is one. Its lag at this crossover is 45 degrees.

## Anti-alias filters, sensor noise and timing | §§11.5–11.6 · PDF 380

Suppose the wanted motion lies below 10 Hz and the clock is 100 Hz. An 88 Hz motor tone folds to 12 Hz. A first-order analog low-pass with a 20 Hz corner gives gain $1/\sqrt{1+(88/20)^2}\simeq0.222$ at that tone. At 10 Hz the same filter costs $\arctan(10/20)=26.6$ degrees. Include it in the loop model before accepting the margin. If attenuation is inadequate, consider oversampling, analog rejection and digital filtering before decimation.

A position difference divided by $T$ has noise standard deviation $\sqrt{2}\sigma/T$ for independent sample noise of standard deviation $\sigma$. Faster clocks can produce noisier raw velocity even as delay shrinks. Measure the actual sensor spectrum, timestamp jitter, worst computation time and missed updates. In a multirate controller, close the fast inner loop first and include its closed response and update latency when designing the slower outer loop.

? For position noise of 0.1 mm RMS and a 5 ms interval, what velocity noise in mm/s does simple differencing produce? | 28.284~0.02 | The independent noise variances add. Divide $\sqrt{2}(0.1)$ by 0.005. A filtered derivative or a model-based estimate trades noise against lag.
