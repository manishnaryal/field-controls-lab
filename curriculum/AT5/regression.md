A calibration polynomial can hit nearly every training point and still predict poorly between them. Treat model selection as an experiment with separate fitting, validation and final test records.

## Linear regression and geometry | Ch. 4 · PDF 186

For observations $y_i$, choose features $\phi(x_i)$ and stack them as rows of $X$. Ordinary least squares chooses coefficients minimizing $\|y-X\beta\|_2^2$. Differentiation gives $X^T(y-X\hat\beta)=0$. At a solution, the residual is perpendicular to every fitted column. This is a property of the fitting calculation and cannot serve as independent validation.

Fit a line $b+mx$ to $x=[-1,0,1]$ and $y=[1,1,4]$. The columns are orthogonal. The intercept is the mean 2 and slope is $(-1+4)/2=1.5$. Predicted values are 0.5, 2 and 3.5. The residual vector $[0.5,-1,0.5]$ sums to zero and has zero inner product with the input column. Its structured curvature suggests a feature to test on additional data.

? What is the sum of squared residuals for the fitted line? | 1.5 | Add $0.5^2+(-1)^2+0.5^2$. An interpolating quadratic would drive this training quantity to zero with only three observations.

## Nonlinear features, rank and regularization | Ch. 4 · PDF 194–212

A polynomial is nonlinear in its argument but linear in its unknown coefficients. Add columns for $x^2,x^3$ or physically motivated terms and solve the linear problem. A model $a e^{-bt}$ has a nonlinear parameter $b$. Its Jacobian columns are $e^{-bt}$ and $-at e^{-bt}$. Fit increments with Gauss–Newton and check the updated cost, or search over $b$ while solving for $a$ exactly at each trial.

With nearly dependent columns, small singular values amplify observation errors. Forming normal equations squares the condition number for a full-column-rank matrix. QR solves the least-squares problem without this amplification. SVD exposes weak directions and gives the minimum-norm solution under rank deficiency. Ridge adds $\lambda\|\beta\|_2^2$. In SVD coordinates its gain for a singular value $\sigma$ becomes $\sigma/(\sigma^2+\lambda)$ instead of $1/\sigma$. Penalizing absolute coefficients with an L1 term can produce exact zeros. Normalize columns before comparing coefficient penalties and usually leave an intercept unpenalized.

? For singular value 0.1 and ridge penalty 0.01, what is the regularized gain? | 5 | Divide 0.1 by $0.01+0.01$. The unregularized gain was 10. Ridge trades bias for reduced sensitivity.

## Choose complexity on independent data | Ch. 4 · PDF 216

@ polynomial

The experiment uses independent noise records and a smooth underlying law. Eighteen readings form the training set. Compare degree 1, 3, 9 and 14 using validation RMSE. Record the coefficient norm and inspect endpoint behavior. At degree 14 increase the ridge penalty over several decades. The implementation solves an augmented least-squares problem by Householder QR, leaving the intercept free. Select a configuration using validation evidence and then reveal the final test once.

For independently sampled data, split before estimating normalization statistics, feature selection or penalty values. In cross-validation, refit those operations on the training portion of each fold. For a dynamical system, nearby samples share state and disturbances. Split by complete run, operating condition or ordered blocks separated by adequate gaps. Construct delay features within each block or carry only history that would have been available at forecast time.

? Why is choosing the best of twenty settings from the displayed final test errors a problem? |  | Selection has used the test noise, making that record another validation set. Freeze the configuration and collect or reserve a fresh record for an honest final estimate.

## Information criteria and control relevance | Ch. 4 · PDF 221

With independent Gaussian residuals and the same $n$ observations across candidates, a common AIC expression up to constants is $n\log(\mathrm{RSS}/n)+2k$ for $k$ fitted parameters. BIC replaces $2k$ with $k\log n$. Count estimated nuisance parameters consistently. For correlated time series use a valid likelihood or an innovation model. Comparing scores from incompatible records or transformations can invalidate the ranking.

Suppose a second model adds two coefficients and cuts RSS from 100 to 96 on 100 observations. Its AIC change is $100\log(0.96)+4\simeq-0.08$, nearly tied. The BIC change is about +5.13. Inspect predictive errors at the frequencies used by the controller. Even excellent average accuracy can hide a missed phase lag near crossover. A simpler model with an explicit uncertainty envelope may suffice.

? How large is the additional BIC complexity penalty alone when adding two parameters at $n=100$? | 9.21~0.01 | Compute $2\ln100$. The RSS improvement is evaluated separately.
