A range sensor returns a nonlinear function of position. Which filter should you trust when the uncertainty spans a curved part of that function? Compare several estimators on identical readings, then separate online adaptation from offline reconstruction.

## When a mean loses information | Notebook 09 · 09-Nonlinear-Filtering.ipynb

For a Gaussian $X$ of mean $m$ and variance $P$, the noiseless sensor $h(X)=X^2$ has expected value $m^2+P$. At $m=0$ and $P=4$, passing only the mean through the sensor predicts zero instead of four. A reading near nine can support positions near both −3 and +3. A single Gaussian posterior struggles to represent that ambiguity even if it gets the predicted sensor mean right.

A radar measuring slant range $h(x,z)=\sqrt{x^2+z^2}$ has gradient $[x/h,z/h]$. Near overhead flight, $x$ approaches zero and the measurement loses first-order sensitivity to horizontal position. A velocity model and measurements before and after overhead help recover it. For a bearing sensor wrap differences into a local angle interval. Two observations near opposite sides of the angle convention may be physically close.

? What is the shortest signed angular innovation in degrees for prediction +179° and measurement −179°, taking measurement minus prediction? | 2 | The raw difference is −358°. Adding one full revolution gives +2°. The filter should make a small correction.

## Unscented transform and UKF | Notebook 10 · 10-Unscented-Kalman-Filter.ipynb

For a scalar normal variable select points $m,m+\sqrt{3P},m-\sqrt{3P}$ with weights $2/3,1/6,1/6$. Their weighted mean and variance match the input. Pass each point through the nonlinear measurement law. Compute a weighted sensor mean, sensor variance plus $R$, and state-sensor cross covariance. Divide the cross covariance by sensor variance to get the gain. For multidimensional sigma points, spread along columns of a matrix square root. Scaled rules can use different weights for means and covariances.

For $X$ with mean 1 and variance 1 and $h(X)=X^2$, the three-point mean is 2. The cross covariance is 2. The transformed variance before sensor noise is 6. Adding $R=2$ gives a gain of 0.25. A sensor reading of 4 moves the state estimate to 1.5. The UKF still fits a single Gaussian after correction.

? With that measurement variance of 8 and cross covariance of 2, what is the posterior state variance? | 0.5 | Subtract $2^2/8$ from the prior variance of one. The reduction reflects the linear statistical association between state and measurement.

## Extended Kalman filter on the same record | Notebook 11 · 11-Extended-Kalman-Filters.ipynb

The EKF propagates the mean through the actual transition and propagates covariance with its Jacobian. At correction, evaluate $H=h'(\hat x^-)$, form $S=HP^-H^T+R$, and use the nonlinear residual $y-h(\hat x^-)$. For the squared example $H=2$ at the prior mean 1. With $R=2$ the gain is $2/6$, the predicted reading is 1, and a measurement of 4 moves the estimate to 2. The two methods disagree because they describe curvature differently.

The lab uses a monotone sensor $h(x)=x+cx^3$ so sign ambiguity is removed. Both Gaussian filters use $x_k=0.95x_{k-1}+0.13\cos(0.11k)+w_k$ with $\sigma_w=0.18$, initial estimate zero and variance 0.36. Each gets exactly the same 100 observations. The UKF regenerates points after the linear prediction adds process noise. The EKF uses $H=1+3c(\hat x^-)^2$.

@ comparison

Set $c=0$ as a regression check. The two Gaussian estimates coincide up to floating-point error. With record 8, $c=0.75$, measurement deviation 0.6 and 160 particles, EKF RMSE is about 0.2319 and UKF RMSE about 0.2242. Record the difference on five more records and report both mean and spread. Large changes in performance near particular states deserve a plot of error against true state.

? At $c=0.75$ and predicted state 2, what Jacobian does the EKF use? | 10 | Evaluate $1+3(0.75)2^2$. Compare the slope with the sensor value of 8. They enter different parts of the update.

## Bootstrap particle filtering | Notebook 12 · 12-Particle-Filters.ipynb

Represent a posterior by weighted possible states. Advance each particle with its own draw of process noise. In a bootstrap proposal the transition is the proposal, so the new weight is proportional to its previous weight times the current likelihood. Use log weights and subtract their maximum before exponentiating. Compute the weighted estimate before resampling.

Watch $N_{\rm eff}=1/\sum_i w_i^2$ in the comparison lab. Uniform weights give the particle count. One dominant particle drives the count toward one. Below half the population the lab performs systematic resampling. Draw one offset in $[0,1/N)$, step through the cumulative weight table at spacing $1/N$, copy selected states, and reset weights to $1/N$. This can duplicate a lucky particle many times. Resampling cannot restore hypotheses that disappeared earlier.

? With weights 0.7, 0.1, 0.1 and 0.1, what is the effective count? | 1.923~0.002 | The sum of squares is 0.52. Its reciprocal lies below half the population of four, so the lab would resample.

## Future information and adaptive tracking | Notebooks 13–14 · 13-Smoothing.ipynb and 14-Adaptive-Filtering.ipynb

A fixed-interval smoother revisits an entire recorded trajectory. A fixed-lag smoother delays the estimate by a set number of observations. A fixed-point smoother keeps updating one historical instant, such as launch time. Use the F6 offline exercise to see where uncertainty falls. A controller can only use results available at its actuation timestamp.

For online maneuver detection, look for a run of elevated innovation energy. One option temporarily increases $Q$ and gradually returns it to baseline. Fading memory inflates the propagated covariance to discount old evidence. Multiple-model adaptive estimation instead runs several motion models and updates their probabilities using measurement likelihoods. Include the likelihood normalization, since a very uncertain model can make almost any normalized residual small.

An interacting multiple-model filter mixes states before prediction. If model transition probabilities are $\pi_{ij}$ and current probabilities are $\mu_i$, the probability of predecessor $i$ given destination $j$ is $\mu_i\pi_{ij}/\sum_\ell \mu_\ell\pi_{\ell j}$. In the mixture covariance include both internal covariance and scatter of component means about the mixed mean.

> Notebook 14 intentionally tries to mix a two-state constant-velocity filter with a three-state constant-acceleration filter. FilterPy rejects incompatible state dimensions. Use a common position, velocity and acceleration representation, with a suitable prior uncertainty for any newly added component. Keep physical units and ordering consistent across models.

? Two models have equal prior probabilities and likelihoods of 0.2 and 0.8. Ignoring switching, what is the posterior probability of the second? | 0.8 | Normalize $0.5(0.8)$ by $0.5(0.2)+0.5(0.8)$. Repeatedly updating without transition probabilities can make recovery from a prior model choice slow.

## Review the H-infinity filter | Appendix D · Appendix-D-HInfinity-Filters.ipynb

The Kalman design uses a stochastic error model and a mean-square criterion. An $H_\infty$ estimator asks for an upper bound on amplification from disturbances to a selected estimation error. A representative finite-record energy ratio is

$$\frac{\sum_k\|L_k(x_k-\hat x_k)\|^2}{\|x_0-\hat x_0\|_{P_0^{-1}}^2+\sum_k(\|w_k\|_{Q^{-1}}^2+\|v_k\|_{R^{-1}}^2)}<\gamma^2.$$

Here the matrices scale disturbance energies, and $L_k$ selects the errors that matter. A smaller bound is more demanding and may be infeasible. Check positive definiteness of the design recursions for the chosen formulation. Some implementations parameterize the attenuation by its inverse square. Inspect the actual convention before comparing tunings.

As a lab extension, replay a burst of sensor bias with equal total energy to scattered noise. Record both peak error and integrated error for each estimator. A finite set of trials can falsify a proposed bound. A guarantee over all disturbances requires the appropriate analysis.

? An experiment has weighted error energy 12 and total denominator energy 3. What gain is observed on this record? | 2 | The energy ratio is four. Its square root is two, so this record rules out a strict bound of two or less.
