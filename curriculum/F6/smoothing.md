A test rig has already finished its run. Reconstruct what happened at each timestamp using the full log, and keep that estimate distinct from the one the controller could have used in real time.

## The backward information path | §8.1 · PDF 154

The forward filter gives $p(x_k\mid y_{1:k})$. For the smoothed estimate integrate $p(x_k\mid x_{k+1},y_{1:k})$ against $p(x_{k+1}\mid y_{1:N})$. Given the next state, future observations add no information about the present under the Markov model. This conditional independence is what makes a backward pass possible.

At the final timestamp, filtering and smoothing condition on exactly the same data. Start the backward recursion by copying the final filtered estimate. At earlier times, an unexpected observation can revise which past states were plausible. The correction travels through the cross covariance between adjacent states. Independent successive states would transmit no revision.

? If $F=0$ and process noises are independent across steps with known parameters, how large is the linear smoothing gain from the next state? | 0 | The adjacent state cross covariance $P_kF^T$ vanishes. No future observation informs this particular earlier state.

## Rauch–Tung–Striebel smoother | §8.2 · PDF 155

Store each filtered pair $(m_k,P_k)$ and next predicted pair $(m^-_{k+1},P^-_{k+1})$. For a linear transition $F_k$, the joint distribution of the current and next states, given observations through $k$, has cross covariance $P_kF_k^T$. Condition its first block on the second, then average over the smoothed next state.

$$G_k=P_kF_k^T(P^-_{k+1})^{-1},\quad m^s_k=m_k+G_k(m^s_{k+1}-m^-_{k+1}).$$

$$P^s_k=P_k+G_k(P^s_{k+1}-P^-_{k+1})G_k^T.$$

The covariance formula combines the conditional covariance with uncertainty in the next smoothed mean. For a scalar random walk, take $m_k=3$, $P_k=2$, $Q=1$. The next prediction is 3 with variance 3. Suppose the next smoothed result is 4.5 with variance 0.75. Then $G=2/3$, $m_k^s=4$, and $P_k^s=2+(4/9)(0.75-3)=1$.

? For the same prior, if the next smoothed mean were 1.5 instead of 4.5, what would the current smoothed mean become? | 2 | The discrepancy is −1.5 relative to the stored prediction. Scale it by $2/3$ and add it to 3. The covariance is unchanged.

## Offline exercise with a saved forward pass | §8.2 · implementation · PDF 155

@ rts

Reproduce the computation with a one-dimensional sequence of observations. In this code the same index in the prior and posterior arrays denotes the same timestamp. Use the **next** entry in both prior arrays for the backward step.

~~~
import numpy as np
def reconstruct(y, a=.96, q=.09, r=.64):
    m, p = 0., 1.
    mp, pp, mf, pf = np.empty((4,len(y)))
    for k, z in enumerate(y):
        mp[k], pp[k] = a*m, a*a*p + q
        K = pp[k]/(pp[k]+r)
        m = mp[k] + K*(z-mp[k])
        p = (1-K)*pp[k]
        mf[k], pf[k] = m, p
    ms, ps = mf.copy(), pf.copy()
    for k in range(len(y)-2, -1, -1):
        G = pf[k]*a/pp[k+1]
        ms[k] += G*(ms[k+1]-mp[k+1])
        ps[k] += G*G*(ps[k+1]-pp[k+1])
    return mf, pf, ms, ps
~~~

On record 6 at the default settings, the raw, filtered and smoothed RMSEs are approximately 0.772, 0.495 and 0.424. Change the record. Check endpoint equality and $0\le P_k^s\le P_k$ for every timestamp. Expected squared error improves under the assumed model. A realized trajectory need not improve at every point. Never feed future data into an evaluation intended to reproduce online performance.

? Which mistake is likely if the last smoothed and filtered means differ? |  | Check the terminal copy and the loop bounds. Start at the penultimate element and leave the last untouched. Check for shared arrays that overwrite the forward pass.

## Nonlinear, Gaussian and particle alternatives | Ch. 9–11 · PDF 164, 174, 185

An extended RTS smoother uses the local transition Jacobian to approximate adjacent cross covariance. A statistically linearized smoother uses a fitted slope. Unscented, Gauss–Hermite and cubature smoothers propagate weighted points through the dynamics, retaining the cross covariance between each point and its mapped image. Use the same forward model and noise convention in the backward gain.

A particle filter stores ancestry. Tracing final particles backward along resampling links is simple but many lineages may merge. Backward simulation instead samples an earlier particle index with probabilities proportional to filtered weight times transition density into the already selected next state. Reweighting methods average across these possibilities. Conditional linear submodels can again be smoothed analytically.

When only a fixed delay is available, smooth a sliding window and return its oldest state. A longer lag captures more future evidence at the price of latency and memory. Compare the lag to the physical time over which the dynamics remain correlated.

? Two earlier particles have weights 0.6 and 0.4. Their transition densities into the selected next state are 0.1 and 0.6. What backward probability belongs to the second? | 0.8 | Normalize $0.4(0.6)$ by $0.6(0.1)+0.4(0.6)$. The most likely ancestor can differ from the largest forward weight.

## Parameter estimation from a log | Ch. 12 · PDF 194

A filter supplies predictive densities $p(y_k\mid y_{1:k-1},\theta)$. Multiply them to obtain a likelihood for parameters such as drag or noise intensity. For Gaussian innovations, minimize the sum of $\log\det S_k+\nu_k^TS_k^{-1}\nu_k$ up to constants and scaling. A large assumed noise level shrinks the normalized residual but pays a determinant penalty. Add a negative log prior for a MAP objective.

Expectation maximization alternates a smoothing step at current parameters with an update of expected complete-data likelihood. For a scalar autoregression, the transition estimate uses $\sum E[x_k x_{k-1}\mid y]/\sum E[x_{k-1}^2\mid y]$. The numerator needs lag-one covariance as well as smoothed means. Parameter augmentation can track slow change online. Posterior sampling captures parameter uncertainty when a single optimized value hides ambiguity. Validate each fit on a different log.

? For expected cross-products summing to 18 and expected previous squares summing to 20, what coefficient follows from this scalar M-step? | 0.9 | Divide 18 by 20. Check the residuals on independent data before interpreting the coefficient as a physical time constant.
