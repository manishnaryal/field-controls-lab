A tachometer reports speed with noise. A motor can only deliver a bounded voltage. Design the estimator from measured uncertainty and the regulator from the cost of errors, then run both in a single 20 ms loop.

## Quantify uncertainty and fuse readings | §§9.1–9.5 · PDF 168

For the flywheel, use $x_{k+1}=ax_k+bu_k+w_k$ and $y_k=x_k+v_k$ with $a=e^{-0.1}$ and $b=4(1-a)$. Treat the disturbances as independent zero-mean sequences with per-sample variances $Q_f$ and $R_f$. Measure sensor scatter under constant speed. Estimate process scatter from one-step model error after accounting for measurement error. A repeatable load causes bias that a zero-mean noise model cannot fully explain.

For two unbiased independent readings with variances 4 and 1, weight their precisions $1/4$ and 1. The second receives fraction 0.8 and the fused variance is $1/(1/4+1)=0.8$. The scalar Kalman update applies that logic with the predicted state as the first reading. Repeated measurements sharing a common calibration error violate independence. Track the bias explicitly when observable.

? A prior of 20 with variance 4 meets a measurement of 23 with variance 1. What is the posterior speed in rad/s? | 22.4 | The innovation is 3. Correct by $0.8(3)=2.4$. The estimated variance falls below either input variance.

## Correct, actuate and predict | §9.6 · PDF 188

Initialize the prior mean and a positive variance. The innovation variance is $S=P^-+R_f$. Compute $L=P^-/S$ and update $P^+=(1-L)P^-$. Next propagate $P^-_{\rm next}=a^2P^++Q_f$. A numerically safer general covariance update is the Joseph form $(I-LC)P^-(I-LC)^T+LR_fL^T$. For missing data, skip the correction and propagate the growing uncertainty.

~~~
def tick(y, prior, variance, r, next_r, gain, a, b, Qf, Rf):
    L = variance/(variance + Rf)
    speed = prior + L*(y-prior)
    corrected = (1-L)*variance
    ff = (next_r-a*r)/b
    u = max(-12, min(12, ff + gain*(r-speed)))
    return u, a*speed + b*u, a*a*corrected + Qf
~~~

Use the returned prior and variance on the next call. If the driver reports another applied voltage, substitute it in the prediction. A stale measurement should be corrected at its own timestamp. A fixed command delay can be modeled with a queue of states or compensated by predicting to actuation with the known held command.

? With $P^+=0.8$, $Q_f=0.09$ and $a=e^{-0.1}$, what is the next prior variance? | 0.745~0.002 | Compute $0.8e^{-0.2}+0.09$. The transition acts on both sides of a covariance.

## Compute the regulator offline | §7.7, App. B.1–B.4 · PDF 125, 306

Minimize the sum of $q(x-r)^2+\rho(u-u_{ff})^2$. With a consistent reference, the deviation dynamics use the same $a,b$. If the future penalty is $p$, minimize $qe^2+\rho v^2+p(ae+bv)^2$ over the deviation input $v$. Completing the square yields $v=-Ke$, $K=abp/(\rho+b^2p)$. Iterate to convergence before entering the periodic loop.

~~~
def lqr(a, b, q=1., rho=1.):
    p = q
    for _ in range(500):
        new = q + a*a*p*rho/(rho + b*b*p)
        if abs(new-p) < 1e-12:
            return a*b*new/(rho+b*b*new)
        p = new
    raise ArithmeticError("Riccati iteration failed")
~~~

Start with inverse squared acceptable errors. A speed error of 2 rad/s and voltage correction of 4 V suggest $q=1/4$ and $\rho=1/16$. Multiplying both by four leaves the same law. For a vector output penalty $y^TWy$, use $Q=C^TWC$ when there is no feedthrough. Check that unstable modes remain visible in the cost.

? If $q$ is normalized to 1 in that tolerance example, what is the equivalent input penalty? | 0.25 | Preserve the ratio by multiplying $1/16$ by four. Changing the Kalman process variance instead changes a different part of the controller.

## Commission the combined loop | §9.6, App. B.2, B.5 · PDF 188, 310, 317

@ regulator

Set the load to zero and match the assumed process deviation to 0.12. Record estimation error and tracking error. Raise only the assumed process deviation to trust the sensor more. Observe how the voltage follows measurement fluctuations. Next restore the load and compare with a smaller input penalty. The initial transient can improve while the input becomes noisier. A steady discrepancy calls for a disturbance model or integral correction.

The regulator gain and observer gain are computed separately for the ideal linear problem. Hard saturation, unmodeled latency and uncertain plant dynamics require checking the assembled loop. Record the largest voltage, response to a load step, RMS speed error, and performance after an extra tick of delay. Classical full-state LQR margin results do not automatically transfer to the observer-based digital implementation.

? If measured speed becomes noisier while the assumed process model stays fixed, in which direction should the Kalman gain move when the measured variance is updated? |  | At a fixed prior, increasing $R_f$ enlarges the denominator. The gain falls. Recheck innovation statistics afterwards because the future prior covariance also changes.
