An encoder reports the same noisy displacement fifty times. Should you save all fifty values, keep only a running estimate or give extra weight to the latest reading? The answer depends on which quantity you believe stays constant and which information is available at decision time.

## Define the inference problem | Ch. 1 · PDF 21

Use $x_k$ for a hidden state and $y_{1:k}$ for all observations through time $k$. Filtering asks for $p(x_k\mid y_{1:k})$. Prediction asks for a future state under the same information. Smoothing asks for an earlier state after additional measurements arrive. The physical model can be the same for all three. Only the conditioning information differs.

For a lead screw, position and velocity change within a move. Pitch error may be essentially constant for one experiment. Treating the pitch as a parameter means every observation informs the same quantity. Treating it as a state with small random steps permits thermal drift. A single observation often cannot separate position, pitch and encoder bias. Design informative motions or add an independent reference.

? At time 20 you estimate position at time 17 using data through time 20. What is the lag in samples? | 3 | The target time precedes the last available observation by three samples. This is a fixed-lag smoothing problem if repeated at every tick.

## Prior, likelihood, posterior and loss | Ch. 2 · PDF 37

Bayes' rule is $p(x\mid y)=p(y\mid x)p(x)/p(y)$. The likelihood describes sensor outcomes given each candidate state. The evidence $p(y)=\int p(y\mid x)p(x)\,dx$ provides the normalizer. Maximum likelihood chooses the value most consistent with measurements. Maximum a posteriori estimation also weights the prior. A posterior mean minimizes expected squared error, whereas a median minimizes expected absolute error. They need not agree for skewed or multimodal beliefs.

Consider a prior $x\sim\mathcal N(0,4)$ and a measurement of 3 with variance one. The negative log posterior, ignoring constants, is $x^2/8+(3-x)^2/2$. Its derivative $x/4+x-3$ vanishes at 2.4. The second derivative is 1.25, giving variance 0.8. For this Gaussian the mean and mode coincide. A flat prior would place the estimate at the measurement itself.

? If the same observation instead has variance 4, what posterior mean follows? | 1.5 | Equal prior and likelihood variances give equal precision. The posterior mean is the midpoint of 0 and 3.

## Batch versus recursive estimation | §§3.1–3.5 · PDF 47

For a fixed vector $\theta$ and independent linear observations $y_i=H_i\theta+v_i$, store precision $\Lambda=P^{-1}$ and information vector $\eta=\Lambda m$. Expand each squared residual in the negative log likelihood. Its quadratic and linear terms add directly to these quantities.

$$\Lambda_k=\Lambda_{k-1}+H_k^TR_k^{-1}H_k,\qquad \eta_k=\eta_{k-1}+H_k^TR_k^{-1}y_k,\qquad \Lambda_k m_k=\eta_k.$$

Starting with a proper Gaussian prior, adding terms one at a time gives the same posterior as stacking all the measurements and solving once. Order drops out in exact arithmetic. Correlated observations require a joint covariance or suitable whitening. Counting overlapping averages as independent readings exaggerates precision.

@ inference

A random-walk model predicts $P^-=P+Q$ before correction. That lowers precision and lets recent data move the estimate. The corresponding batch model would fit a **sequence** of parameters with penalties on adjacent differences. Comparing this recursion to a batch fit of a single constant compares different physical assumptions.

? With prior mean zero and variance 4, and two independent readings 2 and 4 each of variance 1, what is the batch posterior mean? | 2.667~0.001 | Precision is $0.25+2=2.25$. The information vector is 6, so the mean is $6/2.25$. Processing the readings in reverse order yields the same result.

## Derive Bayesian prediction and update | §§3.6, 4.1–4.2 · PDF 59, 71

A first-order hidden Markov model assumes the next state depends on the past through its predecessor and the sensor depends on the current state. Condition on known commands throughout. The joint distribution factors into $p(x_0)\prod_k p(x_k\mid x_{k-1})p(y_k\mid x_k)$. Marginalize the previous state to predict, then apply Bayes' rule to update.

$$p(x_k\mid y_{1:k-1})=\int p(x_k\mid x_{k-1})p(x_{k-1}\mid y_{1:k-1})\,dx_{k-1}.$$

$$p(x_k\mid y_{1:k})=\frac{p(y_k\mid x_k)p(x_k\mid y_{1:k-1})}{\int p(y_k\mid x)p(x\mid y_{1:k-1})\,dx}.$$

Discrete hidden states replace the integrals with sums. Linear Gaussian models close the integrals analytically. Particle filters approximate them with weighted samples. When a sensor has colored noise, current readings still depend on past disturbances after conditioning on a bare mechanical state. Include a noise state or reformulate the model before applying these equations.

? A two-state chain has prior probabilities 0.7 and 0.3. The probabilities of moving to state one from those two states are 0.8 and 0.1. What is the predicted probability of state one? | 0.59 | Marginalize both possibilities to obtain $0.7(0.8)+0.3(0.1)$. A sensor likelihood would enter only after this prediction.

## Derive the Kalman equations by conditioning | §4.3 · PDF 76

Under a linear transition $x_k=Fx_{k-1}+Bu+w$, propagate the prior mean and covariance as $m^-=Fm+Bu$ and $P^-=FPF^T+Q$. Independent Gaussian $w$ makes the result Gaussian. A measurement $y=Hx+v$ with independent Gaussian noise has mean $Hm^-$, covariance $S=HP^-H^T+R$, and cross covariance $P^-H^T$ with the state.

Form $e=x-m^--K(y-Hm^-)$. Choose $K$ so the covariance of $e$ with the innovation is zero. This gives $KS=P^-H^T$. Joint normality turns that lack of correlation into independence. Conditioning on the observed innovation therefore shifts the mean but leaves the residual covariance unchanged.

$$m^+=m^-+K(y-Hm^-),\qquad P^+=P^--KSK^T.$$

The subtraction removes a positive semidefinite term. Measurement values affect the mean, while in this fixed linear model the covariance depends only on the sensor schedule and noise assumptions. Use a symmetric linear solve and the Joseph update in finite precision. Audit dimensions with the implementation in F5.

? A prior variance is 2, $H=3$ and sensor noise variance is 2. What is the gain? | 0.3 | $S=3^2(2)+2=20$ and cross covariance is $2(3)=6$. This gain has units of state per sensor unit.
