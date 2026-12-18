Use successive state measurements to extract a rotating mode, then ask whether a small library of physical terms can explain nonlinear motion. Each approach learns a different object from the same idea of paired snapshots.

## Dynamic mode decomposition | §7.2 · PDF 339

Collect equally spaced state snapshots as columns $X=[x_0,\ldots,x_{m-1}]$ and $Y=[x_1,\ldots,x_m]$. DMD fits the map $A=YX^\dagger$ minimizing $\|Y-AX\|_F$. For large fields keep a rank-$r$ SVD $X\approx U_r\Sigma_r V_r^*$. Project the dynamics into the retained coordinates and solve a small eigenproblem.

$$\tilde A=U_r^*YV_r\Sigma_r^{-1},\quad\tilde A W=W\Lambda,\quad\Phi=YV_r\Sigma_r^{-1}W.$$

The columns of $\Phi$ are exact DMD modes in the snapshot coordinates for the retained nonzero eigenvalues. Fit initial amplitudes $b=\Phi^\dagger x_0$ and reconstruct $x_k\approx\Phi\Lambda^k b$. Complex conjugate pairs combine into real oscillations. A large-energy singular vector need not be a single dynamical mode. Retaining weak singular directions can amplify noise, while truncating too aggressively can erase low-energy unstable behavior.

? If the field has 5000 measured components, 200 snapshot pairs and retained rank 6, what is the dimension of the reduced square eigenproblem? | 6 | Projection gives a 6 by 6 matrix. The reconstructed modes still have 5000 components each.

## Convert eigenvalues into physical dynamics | §7.2 · frequency and decay · PDF 339

A sampled eigenvalue $\lambda=\rho e^{j\theta}$ corresponds to continuous rate $\log\rho/T$ and angular frequencies $(\theta+2\pi k)/T$. Without prior band information those branches cannot be distinguished. For $\rho=0.98$, $\theta=0.4$ and $T=0.1$ s, the principal branch gives decay −0.202 per second and frequency 4 rad/s.

@ modes

The two-coordinate experiment fits the full rank-two least-squares map directly. Its exact generator has decay −0.3 per second. Set sensor noise to zero, rotation to 12 rad/s and interval to 0.4 s. Successive snapshots rotate by 4.8 radians, which wraps to about −1.483 radians. The principal frequency magnitude is about 3.708 rad/s. A visually good sampled reconstruction can therefore hide an incorrect interpretation between samples.

Forced motion requires extra care. Regressing $Y$ on $X$ alone can attribute input effects to the plant. For a linear forced system stack the measured input underneath $X$ and estimate $[A,B]$. Check that the new rows contribute independent information, especially under feedback.

? What is the Nyquist angular frequency in rad/s at $T=0.4$ s? | 7.854~0.005 | Divide $\pi$ by the interval. The true 12 rad/s mode is above that rate, making the alias predictable.

## Build a sparse equation library | §7.3 · PDF 357

SINDy models $\dot X\approx\Theta(X)\Xi$ with samples now arranged **by row**. Candidate columns may include a constant, states, interactions, polynomials and known trigonometric terms. Choose them using units, symmetries and available measurements. For a damped nonlinear oscillator $\ddot q=-2q-0.2\dot q-0.5q^3$, sensing $q$ and $v$ allows a first equation $\dot q=v$ and a second with candidates $q,v,q^3$. A trajectory restricted to tiny $q$ makes the cubic term difficult to distinguish from sensor error.

A central difference derivative $(x_{i+1}-x_{i-1})/(2T)$ has noise variance $\sigma^2/(2T^2)$ under independent measurement errors. Smaller steps can make differentiation much noisier. Smooth with a justified bandwidth, use an integral or weak formulation, or learn a discrete map $x_{k+1}-x_k$ directly. A discrete increment coefficient depends on the clock. Dividing it by $T$ recovers a continuous coefficient only under a justified approximation.

? For measurement deviation 0.01 and interval 0.02 s, what derivative noise deviation follows from central differencing? | 0.3536~0.001 | Compute $0.01/(\sqrt2\,0.02)$. This can dwarf the acceleration term you want to discover.

## Threshold, refit and validate | §7.3 · sparse regression · PDF 357

Sequential thresholded least squares begins with a dense fit. Remove small coefficients and refit using just the remaining terms, repeating until the active set stops changing. If candidate units differ, scale training columns and convert the final coefficients back to physical units. Inspect whether highly correlated terms trade places when the trajectory or threshold changes.

~~~
import numpy as np
def sparse_fit(features, target, cutoff):
    keep = np.arange(features.shape[1])
    result = np.zeros(features.shape[1])
    while len(keep):
        w = np.linalg.lstsq(features[:,keep], target, rcond=None)[0]
        large = np.abs(w) >= cutoff
        if large.all():
            result[keep] = w
            break
        keep = keep[large]
    return result
~~~

Inspect the trade between held-out rollout error and number of terms across thresholds. Check equilibria, stability, signs of dissipative forces and responses at unseen amplitudes. A one-step derivative residual does not reveal every long-term instability. The next reading applies the sparse procedure to an input-driven map and compares it with a linear realization on the same test run.

? A fit has scaled coefficients $[0.7,0.03,-0.2,0.009]$. How many terms survive the first threshold of 0.05? | 2 | Retain magnitudes 0.7 and 0.2. Refit those two columns before applying the next threshold. The values may change because the columns are correlated.
