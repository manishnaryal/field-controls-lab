Design a position tracker that estimates velocity without differencing adjacent sensor readings. Use a known simulation to distinguish the effect of maneuvering from a mistaken noise model.

## Choose the state and measurement | Notebook 06 · 06-Multivariate-Kalman-Filters.ipynb

Use $x=[p,v]^T$ in metres and metres per second, one position observation every $T=0.2$ s, and an unknown acceleration held over each interval. With independent acceleration samples of deviation $\sigma_a$, write

$$F=\begin{bmatrix}1&T\\0&1\end{bmatrix},\quad G=\begin{bmatrix}T^2/2\\T\end{bmatrix},\quad H=[1\ \ 0],\quad Q=\sigma_a^2GG^T,\quad R=[\sigma_z^2].$$

Each increment shares one acceleration. This makes the position and velocity process errors correlated. At $\sigma_a=0.35$ the diagonal entries of $Q$ are 0.000049 and 0.0049, with cross term 0.00049. The matrix has rank one. It represents one source of uncertainty acting in two coordinates. Position-only observations can infer velocity through $F$ over multiple steps.

If the physical model instead uses continuous white acceleration of spectral density $q$, integrate the transition covariance to get $Q=q\begin{bmatrix}T^3/3&T^2/2\\T^2/2&T\end{bmatrix}$. Changing the sampling period exposes the different units of the parameters. Include a measured acceleration through the input term and represent its residual uncertainty once.

? At $\sigma_z=0.6$ m, what value belongs in the single measurement covariance entry? | 0.36 | Square the deviation. $R$ has measurement units squared even though $Q$ mixes position and velocity units.

## Build one complete Kalman step | Notebook 07 · 07-Kalman-Filter-Math.ipynb

The joint Gaussian of predicted state and measurement has off-diagonal block $P^-H^T$. Conditional expectation multiplies the residual by that cross covariance divided by the residual covariance. For a two-state estimate and one sensor, $K$ is a two-row column. The following function uses one-dimensional NumPy vectors for states and two-dimensional arrays for matrices.

~~~
import numpy as np
def step(x, P, z, T=0.2, sa=0.35, sz=0.6):
    F = np.array([[1., T], [0., 1.]])
    G = np.array([T*T/2, T])
    H = np.array([[1., 0.]])
    Q = sa**2 * np.outer(G,G)
    R = np.array([[sz**2]])
    x, P = F@x, F@P@F.T + Q
    if z is None:
        return x, P, None
    nu = np.array([z]) - H@x
    S = H@P@H.T + R
    K = np.linalg.solve(S, H@P).T
    A = np.eye(2) - K@H
    return x + K@nu, A@P@A.T + K@R@K.T, nu[0]/np.sqrt(S[0,0])
~~~

For a hand check take an already predicted state $[2,1]$, covariance rows $[4,1]$ and $[1,2]$, measurement 5 and $R=1$. The innovation is 3, its variance is 5 and the gain is $[0.8,0.2]^T$. The updated position becomes 4.4 and speed becomes 1.6. The corrected speed variance drops from 2 to 1.8.

? What is the normalized innovation squared (NIS) for that hand check? | 1.8 | Divide the squared innovation by its predicted variance, $9/5$. For one scalar observation a single value of 1.8 is quite plausible.

## Tune by inspecting innovations | Notebook 08 · 08-Designing-Kalman-Filters.ipynb

The **innovation** is formed before using the reading. Plot $\nu_k/\sqrt{S_k}$ for a scalar measurement. Under a well-calibrated linear Gaussian model these values are centered near zero, approximately unit variance and uncorrelated across time. For multiple channels, whiten using a Cholesky factor of $S_k$. The quadratic statistic $\nu_k^TS_k^{-1}\nu_k$ has expected value equal to the number of independent measurement components under the model.

@ innovations

First set maneuver to zero. Match the simulated deviations and record mean NIS, lag-one correlation and velocity error for three records. Understate the sensor deviation, then restore it and understate the acceleration deviation. Both can enlarge normalized residuals, but a sluggish estimate often leaves runs of same-sign errors. Add a maneuver and check when those runs occur. A gravity or calibration bias calls for a different model than occasional acceleration.

The default record with a maneuver produces mean NIS about 1.73. A short record is noisy evidence. Check lag structure, initialization and coverage over repeated runs before adjusting covariance. A filter can make NIS tiny by exaggerating uncertainty. Compare physical errors and uncertainty together.

? A scalar innovation is 1.2 m and its predicted standard deviation is 0.6 m. What is its NIS? | 4 | Normalize to two standard deviations and square. Flag sustained runs separately from isolated excursions.

## Debug a multichannel implementation | Notebook 08 · 08-Designing-Kalman-Filters.ipynb

For planar motion you might store $[x,y,v_x,v_y]^T$ or $[x,v_x,y,v_y]^T$. Both conventions work. In the first, $H$ selects columns 1 and 2 using one-based indexing. In the second, it selects 1 and 3. Generate a synthetic state with four distinct entries and verify that the reported coordinates are correct before updating real data.

For column-vector states, each two-coordinate observation must have shape (2,1). Subtracting a flat length-two array from a two-row column can broadcast into a 2 by 2 residual, silently creating extra state columns. With a batch of 100 observations, record the convention at the boundary. In the local notebook run we made the two-channel measurement dimension and column layout explicit for the installed FilterPy version.

? A state with four components receives two independent range readings. How many scalar entries are in its gain matrix? | 8 | $P^-H^T$ has four rows and two columns. Solving the two-channel innovation system preserves that gain shape.
