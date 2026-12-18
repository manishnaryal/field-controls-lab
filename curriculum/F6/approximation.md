Bayes' prediction integral is exact, but it may be expensive to evaluate. Decide which approximation to spend computation on by separating local derivatives, global moments and the shape of the distribution.

## Local and statistical linearization | §§5.1–5.4 · PDF 84

For a differentiable sensor $h$, a first-order Taylor approximation at $m$ gives $h(x)\simeq h(m)+J(x-m)$. The EKF uses $J$ to propagate covariance and $h(m)$ for the predicted reading. Expanding one term further shows the leading bias in a scalar predicted mean is approximately $h''(m)P/2$. The width of the distribution controls how much curvature matters.

Statistical linearization chooses $Ax+b$ to minimize $E[\|h(x)-Ax-b\|^2]$ under the current belief. Setting the mean residual and its correlation with $x-m$ to zero yields $A=\operatorname{Cov}(h,x)P^{-1}$ and $b=E[h]-Am$. Retain the covariance of the approximation error, $\operatorname{Var}(h)-APA^T$, in the sensor uncertainty. The best slope can agree with the tangent while the intercept and noise differ.

For a normal input and $h(x)=x^2$, expanding around $m$ gives slope $2m$ and statistical intercept $P-m^2$. The tangent intercept is $-m^2$. The extra variance is $2P^2$. At $m=0$ the slope vanishes and the measured magnitude still contains information. A linear mean correction alone cannot exploit the full posterior.

? For $m=2$ and $P=3$, what is the statistical intercept for the square-law sensor? | -1 | Compute $3-2^2$. The corresponding slope is 4, so the predicted mean is 7.

## Unscented transform and Gaussian update | §§5.5–5.6 · PDF 101

Choose sigma points $\chi_i$ with weights reproducing the input mean and covariance. Map them to $z_i=h(\chi_i)$. Accumulate $\bar z=\sum_i w_i z_i$, $S=\sum_i w_i^c(z_i-\bar z)(z_i-\bar z)^T+R$ and $C=\sum_i w_i^c(\chi_i-m)(z_i-\bar z)^T$. The UKF then uses $K=CS^{-1}$ and the Gaussian conditioning equations. For additive process noise, include its covariance before generating the points for measurement prediction.

@ moments

To check the scalar rule, write $X=m+\xi$ with $\xi$ normal and centered. Odd central moments vanish, $E[\xi^2]=P$, and $E[\xi^4]=3P^2$. Expanding $(m+\xi)^4$ gives $m^4+6m^2P+3P^2$. Subtract $(m^2+P)^2$ to get the transformed variance $4m^2P+2P^2$. The three-point rule in the lab reproduces these moments. A higher-degree sensor or a different rule can break this agreement.

? For a zero-mean input of variance 2, what is the exact variance of the squared reading before sensor noise? | 8 | The tangent term vanishes and the remaining term is $2(2)^2$. A zero result here indicates lost curvature.

## Moment matching and integration rules | Ch. 6 · PDF 116

A Gaussian filter approximates the required joint distribution by its first two moments. The expectation integrals can use analytic formulas or quadrature. A practical pattern is to generate standard-normal points $\xi_i$, transform them as $m+L\xi_i$ with $LL^T=P$, evaluate the nonlinear function at each point, and accumulate means and centered covariances. Add independent noise once.

A tensor-product Gauss–Hermite rule with three points in each coordinate requires $3^n$ function evaluations in $n$ dimensions. A spherical cubature rule with equally weighted points $\pm\sqrt n\,e_j$ uses $2n$ evaluations. Both integrate constants and second moments correctly. The cheaper rule can miss higher moments. For one dimension its two points are ±1, whose fourth moment is one instead of three. Check that the points and weights are normalized to the standard-normal convention used by your library.

? For an eight-state model, how many more evaluations does three-point tensor quadrature require than spherical cubature per transform? | 6545 | $3^8=6561$ and $2(8)=16$. A high-dimensional filter can spend most of its time in model evaluations.

## Importance sampling and resampling | §§7.1–7.4 · PDF 136

Sample from a proposal $q$ that covers the important posterior region. For each ancestor draw $x_k^i$ and multiply its previous weight by the ratio of the target transition and likelihood to the proposal density.

$$\tilde w_k^i=w_{k-1}^i\frac{p(y_k\mid x_k^i)p(x_k^i\mid x_{k-1}^i)}{q(x_k^i\mid x_{k-1}^i,y_k)},\qquad w_k^i=\tilde w_k^i/\sum_j\tilde w_k^j.$$

A bootstrap filter proposes from the transition, cancelling the second density in the numerator. If a precise measurement lands deep in the transition tail, most proposals receive negligible weight. Use an observation-aware proposal or a larger population. Compute in log space, monitor effective count and resample only as needed. Systematic sampling uses evenly spaced positions on the cumulative distribution with a shared random offset. Stratified sampling jitters each position independently inside its bin.

? Two equally weighted particles have likelihoods 0.2 and 0.4 and transition-to-proposal ratios 3 and 0.5. What normalized weight goes to the first? | 0.75 | The unnormalized values are 0.3 and 0.1. Ignoring the proposal correction would reverse their ranking.

## Keep the tractable part analytic | §7.5 · PDF 149

In a switching vehicle model, let a discrete maneuver mode select linear Gaussian motion matrices. Conditional on a mode history, a Kalman filter can estimate continuous motion. A Rao–Blackwellized particle filter samples only the mode history and carries a conditional Gaussian mean and covariance with each particle. Weight particles by their predictive measurement likelihood, then resample complete triples of mode history, mean and covariance.

For two equally plausible modes with means 0 and 4 and conditional variances 1 and 1, the mixture mean is 2. Averaging the conditional variances gives only 1. The between-mode spread contributes an additional 4. Ignoring it can make an ambiguous track look deceptively certain. Retain the mixture when the two hypotheses imply different actions.

? What total variance should be reported for that mixture? | 5 | Add the expected within-mode variance of 1 and the variance of the two conditional means, which is 4.
