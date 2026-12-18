A cart moves between markers. A single range reading gives neither its velocity nor a guarantee that the marker was identified correctly. Start with a hand-tuned predictor, then keep track of what is still uncertain.

## Predict and correct with g and h | Notebook 01 · 01-g-h-filter.ipynb

Suppose the last estimated position is 8 m, speed is 1.5 m/s, and the next reading arrives 2 s later at 13 m. Predict $8+2(1.5)=11$ m. The difference $13-11=2$ m is the **innovation**. Apply fraction $g$ of this discrepancy to position and fraction $h$ of the implied velocity correction to speed.

$$x^-_k=x_{k-1}+T v_{k-1},\quad e_k=z_k-x^-_k,\quad x_k=x^-_k+g e_k,\quad v_k=v_{k-1}+(h/T)e_k.$$

With $g=0.6$ and $h=0.2$ the corrected position is 12.2 m and speed is 1.7 m/s. The factor $1/T$ is required for units. A small $g$ gives a smooth track but takes longer to remove a starting error. Large $h$ lets the velocity chase individual noisy readings. A fixed pair of gains cannot express growing uncertainty during an outage.

@ gh

? With those corrected values and a new interval of 2 seconds, what is the next predicted position in metres? | 15.6 | Add $2(1.7)$ to 12.2. Predict with the corrected velocity even if the next sensor packet is delayed.

## Discrete Bayes on a corridor | Notebook 02 · 02-Discrete-Bayes.ipynb

Let $p=[0.2,0.5,0.3]$ describe a cart on a circular three-cell test track. It advances one cell with probability 0.8 and stays put otherwise. To find the next probability of cell zero, collect mass from the previous last cell and the part already there. This gives $0.8(0.3)+0.2(0.2)=0.28$. The complete prediction is $[0.28,0.26,0.46]$.

A detector flashes with likelihoods $[0.9,0.1,0.2]$ for the three cells. After a flash, multiply entry by entry to get $[0.252,0.026,0.092]$. The sum 0.37 is the marginal probability of a flash. Divide each entry by 0.37. The most likely position moves from cell two to cell zero, although neither the motion nor the detector is certain.

~~~
p = [0.2, 0.5, 0.3]
prior = [0.8*p[i-1]+0.2*p[i] for i in range(3)]
w = [a*b for a,b in zip(prior, [0.9,0.1,0.2])]
posterior = [v/sum(w) for v in w]
~~~

An ambiguous landmark may leave two separated peaks. A mean between them can sit in a physically implausible location. Preserve the full grid until the observations resolve the ambiguity. Investigate a zero normalizer as a model or numerical problem.

? What is the posterior probability of cell zero to three decimals? | 0.681~0.001 | Divide 0.252 by 0.37. A likelihood of 0.9 alone is insufficient because the other cells can also produce flashes.

## Gaussian uncertainty | Notebook 03 · 03-Gaussians.ipynb

A scalar normal density is proportional to $\exp[-(x-\mu)^2/(2\sigma^2)]$. Its area integrates to one. The height at an exact point is a density with reciprocal units. Estimate the probability of an interval by integrating over that interval. For a Gaussian, roughly 95% lies within 1.96 standard deviations of the mean. Use this as a calibration check over repeated independent trials.

For independent normal variables, adding a noisy displacement adds means and variances. If the starting variance is 4 m² and independent travel error variance is 9 m², the predicted deviation is $\sqrt{13}$ m. Correlation changes the calculation. A shared wheel scale error can make increments move together, so include twice their covariance when forming the variance of a sum.

? A position estimate has standard deviation 3 cm. What is its variance in square millimetres? | 900 | Convert the deviation to 30 mm before squaring. Variances scale with the square of a unit conversion.

## Scalar Kalman recursion | Notebook 04 · 04-One-Dimensional-Kalman-Filters.ipynb

For a random walk with known displacement $d$, predict $m^-=m+d$ and $P^-=P+Q$. Multiplying a Gaussian prior by a Gaussian likelihood adds precisions. Rearranging the resulting mean gives $K=P^-/(P^-+R)$, $m^+=m^-+K(z-m^-)$, $P^+=(1-K)P^-$. Unlike a fixed position gain, the correction changes with confidence.

Start at 10 m with variance 4, move 2 m with variance 1, and observe 14 m with variance 5. The prior is $12\pm\sqrt5$ m, so gain 0.5 moves the estimate to 13 with variance 2.5. Skip two measurements while moving with the same uncertainty and the variance increases to 4.5. On recovery the filter will trust the sensor more than after a long uninterrupted sequence.

? With prior variance 4.5 and sensor variance 5, what fraction of the next innovation enters the estimate? | 0.474~0.001 | Compute $4.5/(4.5+5)$. Use the variance values directly.

## Covariance and tilted ellipses | Notebook 05 · 05-Multivariate-Gaussians.ipynb

A position-speed vector has covariance $P=E[(x-m)(x-m)^T]$. The diagonal contains variances. The off-diagonal entries measure co-movement, which is what lets a position reading correct speed. For $P=\begin{bmatrix}4&1.2\\1.2&1\end{bmatrix}$ the correlation is $1.2/(2\cdot1)=0.6$. The determinant is positive and the ellipse tilts toward joint increases.

For a linear projection $c^Tx$ the variance is $c^TPc$. After one second of constant velocity, position is a sum of position and speed times one second. Its variance is $4+2(1.2)+1=7.4$ m² before additional process noise. Omitting the cross term would underestimate uncertainty. Ellipse axes align with eigenvectors, and squared distances measured by $P^{-1}$ give the Mahalanobis geometry. In two dimensions the contour of squared distance one contains about 39% for a Gaussian. Use a chi-square quantile for joint coverage.

? With that covariance and sensor variance 2, what is the velocity component of the gain for a position measurement? | 0.2 | Divide covariance 1.2 by innovation variance $4+2$. If the cross covariance were zero, this reading would leave velocity unchanged.
