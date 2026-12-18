A three-lag feedback loop is unstable at small signal gain but the actuator saturates. Will motion diverge, settle or persist? Estimate a possible oscillation using its fundamental component, then integrate the full nonlinear dynamics.

## Project a nonlinear waveform onto its fundamental | §5.1 · PDF 172

Drive a memoryless odd nonlinearity $f$ with $x=A\sin\theta$. Odd symmetry eliminates even harmonics and an offset. A static single-valued map of a sine is symmetric around its peak, so the cosine fundamental vanishes. Orthogonality gives the real describing function

$$N(A)=\frac{4}{\pi A}\int_0^{\pi/2}f(A\sin\theta)\sin\theta\,d\theta.$$

For a linear gain $k$ the integral of $\sin^2$ over the quarter-period is $\pi/4$, recovering $k$. For a relay with outputs $\pm M$ the integrand is $M\sin\theta$ and $N=4M/(\pi A)$. A relay with hysteresis switches at different phases on the rising and falling edges. It generally requires a complex describing function. Check the assumed waveform and bias before using the real formula.

? What is the effective fundamental gain for a relay of magnitude 2 driven at amplitude 4? | 0.63662~0.001 | Substitute into $4M/(\pi A)$ to get $2/\pi$. The output fundamental amplitude is the gain times the input amplitude.

## Saturation and deadband | §§5.2–5.3 · PDF 183

For a unit-slope saturation $S_b(x)=\operatorname{clip}(x,-b,b)$ the output follows the input until $\theta_0=\arcsin(b/A)$ and stays at $b$ for the rest of the first quadrant when $A>b$. Split the integral there. The first segment contributes $A(\theta_0/2-\sin(2\theta_0)/4)$ and the second contributes $b\cos\theta_0$. Simplification gives

$$N_b(A)=\frac{2}{\pi}\left[\arcsin(b/A)+(b/A)\sqrt{1-(b/A)^2}\right]\qquad(A>b).$$

Below the threshold $N_b=1$ for positive $b$. At high amplitude the curve approaches $4b/(\pi A)$. A dead zone of half-width $d$ followed by unlimited unit slope is $x-S_d(x)$, with effective gain $1-N_d(A)$. To cap its output magnitude at one, use $S_{d+1}(x)-S_d(x)$. Its effective gain is zero at small amplitude, grows as the input escapes the dead zone, then falls with saturation.

? For a unit saturation and input amplitude 2, what is the describing function? | 0.609~0.001 | The ratio is 0.5. Substitute $\arcsin(0.5)=\pi/6$ and $\sqrt{1-0.25}=\sqrt3/2$. A pure dead zone of half-width one would have complementary gain about 0.391.

## Solve the harmonic balance equations | §5.4 · PDF 193

Use negative feedback with $G(s)=K/(s+1)^3$. A sinusoidal solution approximately satisfies $1+G(j\omega)N(A)=0$. Since $N$ is positive real, the three lags must supply $-\pi$ phase. Hence $3\arctan\omega=\pi$ and $\omega=\sqrt3$ rad/s. At this frequency the denominator magnitude is $(1+3)^{3/2}=8$. The amplitude equation becomes $K N(A)=8$.

For $K=12$ with no dead zone, solve $N_1(A)=2/3$. The amplitude is approximately 1.81. Check small amplitudes independently. The unsaturated characteristic polynomial is $s^3+3s^2+3s+1+K$. The cubic Routh condition is $9>1+K$, so the origin loses stability at $K=8$. The falling effective gain at large amplitudes suggests amplitude stabilization. A crossing alone is only a candidate.

? What is the predicted period in seconds? | 3.628~0.005 | Divide $2\pi$ by $\sqrt3$. The period depends on the phase equation here, while the candidate amplitude depends on gain.

## Check the prediction by nonlinear simulation | §5.4 · simulation · PDF 193

@ harmonic

The simulator integrates three coupled lags with $\dot x_1=-x_1-Kf(x_3)$, $\dot x_2=x_1-x_2$, $\dot x_3=x_2-x_3$. It starts from $(0,0,y_0)$ and uses fourth-order Runge–Kutta with a 0.01 s step. It discards the first 100 seconds and estimates frequency from rising zero crossings over the final 20 seconds. At the defaults, the peak is about 1.822 and the observed frequency about 1.724 rad/s.

Set gain 16, deadband 0.25 and initial output 0.1. The motion decays while the describing function predicts crossings near 0.62 and 2.40. With initial output 2 the motion persists near amplitude 2.41. A crossing on the rising side can separate different basins. The scalar amplitude estimate does not directly give a threshold on a single initial state coordinate. Try several starts and compare successive peaks before labeling a slow transient a cycle.

? Why does the observed peak differ from the predicted sinusoidal amplitude even with a small integration step? |  | The nonlinearity generates higher harmonics. The lags attenuate them but leave a distorted waveform. A peak measurement and a first-harmonic coefficient then differ. Compare Fourier coefficients as well as checking step-size convergence.
