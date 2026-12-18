A controller that works continuously can oscillate when implemented on a clock. Separate three decisions. What does the sensor sample, what does the actuator hold, and what does the digital algorithm compute?

## Read a pulse transfer function | §§4.1–4.2, 4.6 · PDF 72

For $x_{k+1}=ax_k+bu_k$ and $y_k=x_k$, the one-sided Z transform gives $zX-zx_0=aX+bU$. With zero initial state, $G=b/(z-a)$. A unit pulse produces $0,b,ab,a^2b,\ldots$. The sum of absolute values is finite exactly when $|a|<1$ for $b\ne0$. Convolving any bounded input with that sequence then gives a bounded output. For rational causal systems, apply this test to all uncancelled poles. Check state eigenvalues separately because cancelled unstable modes can remain inside a realization.

A complex pair $re^{\pm j\theta}$ oscillates with envelope $r^k$. With $T=0.02$ s, $r=0.9$ and $\theta=\pi/5$, one cycle takes ten samples or 0.2 s. The amplitude first falls below 2% after $\lceil\ln(0.02)/\ln(0.9)\rceil=38$ samples. The corresponding continuous decay rate is $\ln r/T$. Pole angles are only defined modulo $2\pi$.

? How many seconds does that 38-sample decay take? | 0.76 | Multiply by 0.02 s. Holding the same discrete pole while changing the period changes the physical settling time.

## Why aliasing is irreversible | §§5.1–5.5 · PDF 136

Sampling a sinusoid at $f_s$ produces phase increments $2\pi f/f_s$. Adding a whole multiple of $f_s$ to the source frequency adds whole rotations and leaves every sample unchanged. In the spectrum the source is repeated every $f_s$ Hz. A band limited strictly below $f_s/2$ keeps the copies apart. At exactly half the clock, a sine starting at zero can disappear altogether.

For a cosine at 83 Hz sampled at 100 Hz, subtract one sample rate to get −17 Hz. Cosine symmetry gives a 17 Hz trace. A sine would change sign. A digital notch at 17 Hz would remove any real disturbance at that frequency too. An analog filter before conversion reduces the high tone before the ambiguity occurs.

@ alias

A held DAC command has normalized frequency response $e^{-j\omega T/2}\sin(\omega T/2)/(\omega T/2)$. It attenuates and delays. An intersample peak on a flexible axis can exceed a limit even when every encoder sample is inside it. Simulate the plant on a finer time grid while holding each command fixed to look for that ripple.

? What positive frequency in Hz can a 149 Hz vibration imitate at 120 Hz sampling? | 29 | The nearest multiple of 120 Hz is 120. The difference lies below the 60 Hz Nyquist frequency.

## Hold the plant, discretize the algorithm | §4.3, §§6.1–6.3 · PDF 89, 163

For $\dot x=Ax+Bu$ with a constant input over an interval, integrate the state transition to obtain

$$A_d=e^{AT},\qquad B_d=\int_0^T e^{A\tau}B\,d\tau,\qquad \exp\left(T\begin{bmatrix}A&B\\0&0\end{bmatrix}\right)=\begin{bmatrix}A_d&B_d\\0&I\end{bmatrix}.$$

The augmented exponential also works for singular $A$. For $G=10/(s+10)$ and $T=0.05$, the result is $0.39347/(z-0.60653)$. Its first output from rest is zero when the command arrives. This **zero-order hold** equivalent predicts the physical samples for the specified hold.

For a controller designed in continuous time, trapezoidal integration gives the **Tustin** substitution $s=(2/T)(z-1)/(z+1)$. Applied to that same lag it gives $0.2(z+1)/(z-0.6)$, including direct feedthrough. The imaginary axis maps to the unit circle with frequency warping $\Omega=(2/T)\tan(\theta/2)$. To preserve a particular analog crossover $\Omega_c$, replace $2/T$ by $\Omega_c/\tan(\Omega_c T/2)$. A matched pole-zero method maps each finite $p$ and zero using $e^{pT}$ and fixes gain at a chosen frequency. Extra zeros, often placed at $-1$ for high-frequency rolloff, require an explicit convention. Neither substitution generally reconstructs every physical hold zero.

? What is the DC gain of the Tustin lag above? | 1 | Substitute $z=1$. The numerator and denominator are both 0.4. Matching DC alone misses the different first output.

## Emulate a PI or place the pole directly | §§7.2–7.5 · PDF 183

Emulate $C=2+4/s$ with $T=0.05$ s. Tustin replaces the integral by $0.1(1+z^{-1})/(1-z^{-1})$ after multiplying by 4. Rearranging gives a causal controller. Preserve the old error and account for clipping separately.

~~~
e = reference - measurement
u = old_u + 2.1*e - 1.9*old_e
old_e, old_u = e, u
~~~

For direct design use the held plant $b/(z-a)$. Proportional feedback yields $z=a-bK$. The root locus starts at $a$, crosses zero and finally exits the unit circle at $-1$. Targeting $p=0.2$ gives $K=(0.60653-0.2)/0.39347\simeq1.033$. This sets the transient. To get unit nominal steady tracking, command $u=Nr-Ky$ with $N=(1-p)/b$. Integrate error if constant unknown loads must also be rejected.

Alternatively choose a desired closed-loop transfer $M$ and solve $C=M/[G(1-M)]$ for unity feedback. Reject solutions requiring future measurements or cancelling unstable dynamics. Check gain and phase on $z=e^{j\theta}$ up to $\theta=\pi$, and repeat after adding actual computation delay.

? For $a=0.6$ and $b=0.4$, at what positive gain is the undelayed loop pole exactly −1? | 4 | Solve $0.6-0.4K=-1$. Equality allows a nondecaying alternating mode, so choose a strict margin.
