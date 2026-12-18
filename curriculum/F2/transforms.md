An exponential decay appears as a pole in a transform, a coefficient in code and a slope on a semilog plot. Use a single actuator to translate among these descriptions and keep its initial condition separate from its transfer function.

## Laplace transform of a differential equation | Ch. 3 · PDF 45

For causal signals use $Y(s)=\int_{0^-}^{\infty}y(t)e^{-st}dt$. The real part of $s$ must make the integral converge. Integration by parts gives $\mathcal L\{\dot y\}=sY-y(0^-)$. The initial term is the memory carried into the experiment. Applying the rule a second time yields $s^2Y-sy(0^-)-\dot y(0^-)$.

Take $\dot y+2y=4u$ with $y(0^-)=3$. Then $(s+2)Y=4U+3$. With zero input the response is $3e^{-2t}$. With a unit step from that same initial state the output approaches 2 from above. To form the transfer function, first set initial conditions to zero, obtaining $G=4/(s+2)$. The units of 2 in the denominator are inverse seconds. Its reciprocal is the time constant.

? At what time in seconds has the excess above 2 fallen to $1/e$ of its starting value? | 0.5 | For this step $y=2+e^{-2t}$. Set the exponent to $-1$. The answer is independent of the starting amplitude.

## Partial fractions and inversion | Ch. 3 · PDF 55–60

For a proper rational expression with distinct simple poles, isolate the coefficient of $1/(s-p)$ by multiplying by $s-p$ and evaluating at $p$. For a zero-state step into two cascaded lags, decompose

$$Y=\frac{6}{s(s+2)(s+3)}=\frac{1}{s}-\frac{3}{s+2}+\frac{2}{s+3}.$$

The middle residue is $6/[(-2)(1)]=-3$. Invert term by term to get $1-3e^{-2t}+2e^{-3t}$. The initial value is zero and the initial derivative is $6-6=0$. The final value is one, consistent with the DC gain of the cascade. The final-value shortcut $\lim_{s\to0}sY$ requires all remaining poles of $sY$ in the open left half-plane.

For a repeated pole, include **each power**. For instance $(s+4)/(s+2)^2=1/(s+2)+2/(s+2)^2$ gives $(1+2t)e^{-2t}$. For conjugates, complete the square. The numerator of $s/[(s+1)^2+4]$ becomes $(s+1)-1$, giving $e^{-t}(\cos 2t-\frac12\sin 2t)$. Divide out any polynomial part first when the rational function is improper.

? In the expansion of $8/[s(s+2)(s+4)]$, what is the residue at $-2$? | -2 | Cancel $s+2$ and substitute $-2$. The other coefficients are 1 and 1, which cancel this residue at the initial instant.

## Z transform and the sample clock | Ch. 3 · PDF 61

Define the one-sided transform $Y(z)=\sum_{k=0}^\infty y_k z^{-k}$. The factor $z^{-1}$ is one unit of memory with zero prehistory. A forward shift gives $z(Y-y_0)$. Summing the geometric series for $a^k$ yields $1/(1-az^{-1})=z/(z-a)$ for $|z|>|a|$. A causal response is absolutely summable if its region of convergence includes the unit circle. The unit step itself has its pole on that boundary.

Sample the first actuator every $T$ seconds while the input is held. Over one interval its homogeneous term decays by $a=e^{-2T}$ and it approaches $2u_k$. Thus $y_{k+1}=a y_k+2(1-a)u_k$. A command applied immediately after sampling first appears at the **next** sample. Choosing $T=\ln(2)/2$ makes $a=0.5$. From rest a unit step yields $0,1,1.5,1.75,\ldots$.

? Starting instead at 3, what is sample 2 for that step? | 2.25 | Sample 1 is 2.5. Another interval halves the remaining error to 0.25. Combine the zero-state sequence with the free response $3(0.5)^k$.

## From a difference equation to running code | Ch. 3 · PDF 69–73

Transform both sides, collect output terms, then divide by the input transform at zero initial state. For the half-decay case $zY=0.5Y+U$. Write $G(z)=z^{-1}/(1-0.5z^{-1})$. Its DC gain is $G(1)=2$. For the step $U=z/(z-1)$, expand $Y/z=1/[(z-1)(z-0.5)]$ into simple fractions. Multiplying back by $z$ gives $Y=2z/(z-1)-2z/(z-0.5)$, recovering $2-2(0.5)^k$.

~~~
y = 0.0
record = []
for u in [1, 1, 1, 1, 0, 0]:
    record.append(y)
    y = 0.5*y + u
print(record)
~~~

@ recurrence

? Why is the last printed sample 0.9375 even though the command has already gone to zero? |  | The fourth step produces 1.875 at sample 4. The zero command for interval 4 halves it by sample 5. Recording after the assignment would advance every label one sample.
