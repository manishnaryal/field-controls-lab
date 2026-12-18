Use a single DC motor driving a flywheel. First derive the voltage law in continuous time. Then implement a clocked controller that reaches the same reference samples and preserves the intended decay rate.

## Reduce the electrical and mechanical equations | §§6.2–6.4, 6.10 · PDF 83, 97

At the output shaft, fold gear ratios and reflected inertia into effective parameters. The electrical equation is $L\dot i=V-Ri-k_e\omega$ and the mechanical equation is $J\dot\omega=k_ti-b\omega-\tau_L$. If the electrical transient is much faster than the motion of interest, substitute $i=(V-k_e\omega)/R$. For this example take $J=0.01$, $R=1$, $k_t=k_e=0.2$ and $b=0.01$ in coherent SI units. Ignore static friction to isolate linear dynamics.

$$\dot\omega=-\frac{b+k_t k_e/R}{J}\omega+\frac{k_t}{JR}V-\frac{\tau_L}{J}=-5\omega+20V-100\tau_L.$$

The time constant is 0.2 s, the steady gain is 4 rad/s per volt and a torque of 0.2 N m opposes the effect of one volt. At high bandwidth, reinstate the current state and check voltage and current separately. For a geared elevator, integrate velocity once more for height, convert torque to force through drum radius and compensate gravity at rest.

? At 24 rad/s with a 0.2 N m opposing load, how many steady volts are needed? | 7 | Set acceleration to zero. Then $20V=120+20$. The identical unloaded reference needs 6 V.

## Implement continuous reference tracking | §§6.5–6.7 · PDF 87

Let $e=r-\omega$. Choose $V=(\dot r+5r)/20+Ke$. Subtracting the motor equation from the reference derivative gives $\dot e=-(5+20K)e$ without load or clipping. A desired decay rate of 20 per second implies $K=0.75$. The term containing $\dot r$ supplies acceleration, while the term containing $r$ supports steady motion. A discontinuous speed reference would require an impulse in this ideal inversion. Use a ramp from 0 to 24 rad/s in 0.6 s instead.

~~~
def continuous_rhs(t, speed):
    r = min(24.0, 40*t)
    dr = 40.0 if t < 0.6 else 0.0
    volts = (dr + 5*r)/20 + 0.75*(r-speed)
    return -5*speed + 20*max(-12, min(12, volts))
~~~

Evaluate the function at the intermediate states of an integrator, splitting the integration at the ramp corner. Verify the unclipped response with the independent solution $\omega(t)=r(t)-e(0)e^{-20t}$. In the lab the initial speed is −4 rad/s, so the initial positive error is four. The simulator integrates this continuous controller at substeps of 0.25 ms.

? At 0.3 s, with perfect tracking, what voltage does the continuous law apply? | 5 | At this instant the speed target is 12 rad/s and its derivative is 40 rad/s². The acceleration and speed terms contribute 2 V and 3 V.

## Port the controller to discrete time | §§7.1–7.6, 7.8 · PDF 113, 130

The exact held model is $\omega_{k+1}=a\omega_k+b_dV_k$ where $a=e^{-5T}$ and $b_d=4(1-a)$. For known adjacent references, solve $r_{k+1}=ar_k+b_d V_{ff,k}$. To place the error pole at $p=e^{-20T}$, solve $a-b_dK_d=p$. At 20 ms the sampled gain is about 0.616, smaller than the continuous gain of 0.75.

~~~
from math import exp
def command(speed, r, r_next, dt):
    a = exp(-5*dt)
    b = 4*(1-a)
    gain = (a-exp(-20*dt))/b
    ff = (r_next-a*r)/b
    return max(-12, min(12, ff + gain*(r-speed)))
~~~

@ flywheel

At 100 ms, reusing $K=0.75$ yields $0.6065-1.5739(0.75)\simeq-0.574$. The sign alternation is visible even though the loop is stable. The remapped gain targets $e^{-2}=0.1353$. A 4 V ceiling limits unloaded steady speed to 16 rad/s. Under that condition both designs incur sustained error, so separate the feasibility experiment from the pole experiment.

? At 20 ms, what feedforward voltage starts the ramp from $r_0=0$ to $r_1=0.8$ rad/s? | 2.102~0.01 | Divide 0.8 by $4(1-e^{-0.1})$. The answer exceeds the instantaneous continuous acceleration term slightly because the held voltage also has to oppose rising drag.

## Estimate the state before applying feedback | §§6.12, 7.4–7.5, 9.2 · PDF 109, 123, 169

A tachometer gives a noisy speed measurement. Use the prior plus a fraction of its discrepancy with the reading, $\hat\omega^+=\hat\omega^-+L(y-\hat\omega^-)$. Call the command function with that corrected speed. Store the next prior $a\hat\omega^++b_d V_{\rm applied}$. With gain zero the model ignores measurements. Gain one passes the full sensor noise to feedback. The next reading computes the gain from uncertainty.

For an encoder measuring only angle, augment with $\dot\theta=\omega$. The discrete transition from speed to next angle is $(1-a)/5$. Stacking $C=[1,0]$ and $CA$ therefore gives rank two at a positive interval. Successive angles can reveal speed. A tachometer alone cannot reveal the initial absolute angle. Choose sensors in light of the state to be reconstructed.

? A 15 V request clips to 12 V at 20 ms. If the observer predicts with the request, how many rad/s too high is its next speed prediction? | 1.142~0.005 | Multiply the missing 3 V by $b_d\simeq0.38065$. The resulting innovation can be mistaken for an external load.
