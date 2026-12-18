An atomic force microscope must follow a surface without crushing it. A disk drive must follow a track while the disk spins underneath. Both use a tiny displacement signal, yet the thing reported by the sensor means something different in each loop.

## Specify a loop before writing equations | Ch. 1 · PDF 17

Draw the boundary around the **plant**. Put units on each arrow. Let $u$ be the applied actuator command, $d$ an external load, $y$ the quantity to regulate, $r$ its desired value and $z=Hy+n$ the measurement. The sensor dynamics $H$ and noise $n$ matter. Subtracting nanometres from volts produces a meaningless error until one signal has been calibrated. A **state** is the information about the past needed to predict future behavior given future inputs. A displacement alone usually fails that test because the moving part can arrive with different velocities.

Turn “good control” into a test. For a track seek, specify a deadline to enter a position band and a residence time inside it. For following, report RMS error and the largest narrow spectral line during a revolution. Also record peak current. A low RMS can hide one write-threatening excursion. A controller that always demands more current than the driver delivers cannot meet the model's prediction.

? A sensor produces 2 mV/nm plus a 10 mV zero offset. What displacement in nm corresponds to 34 mV? | 12 | Remove the offset, then divide by the slope. An uncorrected zero shifts the physical setpoint by 5 nm even with perfect voltage tracking.

## Decide what evolves between clock ticks | Ch. 2 · PDF 25

Conservation of momentum gives $m\ddot q+c\dot q+kq=bu+d$. Choose $x=[q,\dot q]^T$ and write the two derivatives. The first is velocity. In the second, divide **all** forces by mass. This exposes both the sign of the damping term and the different roles of sensor and actuator.

$$\dot x=\begin{bmatrix}0&1\\-k/m&-c/m\end{bmatrix}x+\begin{bmatrix}0\\ b/m\end{bmatrix}u+\begin{bmatrix}0\\1/m\end{bmatrix}d,\qquad y=[1\ \ 0]x.$$

For a held force on a free mass set $k=c=d=0$ and integrate acceleration twice over $T$. Then $v_{k+1}=v_k+Tbu_k/m$ and $q_{k+1}=q_k+Tv_k+T^2bu_k/(2m)$. Forward Euler drops the final term in position. At $2\,\mathrm{m/s^2}$ over 10 ms, the difference is 100 micrometres in one step. A continuous model describes the intersample path. A discrete one must declare what happens to the command between timestamps.

? Starting at rest, what is the displacement in micrometres under the same acceleration for 5 ms? | 25 | The acceleration contribution scales with the square of the period. Halving the interval quarters the 100 micrometres.

## Atomic force microscopy and local stiffness | Ch. 2 · PDF 27

In a simplified contact-mode scan, a vertical stage changes the separation between tip and specimen. The cantilever bends, an optical detector measures deflection, and feedback moves the stage to maintain approximately constant force. The stage position is then a proxy for topography. A feature of wavelength $\lambda$ scanned at speed $v$ excites the loop at $v/\lambda$. Doubling the scan speed can turn a well-tracked feature into a blurred ridge. Compare forward and reverse scans for lag.

A cantilever of stiffness 0.2 N/m bent by 5 nm carries 1 nN of elastic force. Contact stiffness is another quantity. For an illustrative contact law $F=a[\delta]_+^{3/2}$, with indentation $\delta$ and $[x]_+=\max(0,x)$, the incremental stiffness at a positive bias is $1.5a\sqrt{\delta_0}$. Subtract the bias before applying superposition to small changes. At four times the indentation the local gain doubles. Across lift-off the tangent model may even predict a tensile contact force.

@ contact

? At 20 micrometres per second, what frequency in Hz corresponds to a 0.5 micrometre surface period? | 40 | Divide speed by spatial period. Check closed-loop tracking at 40 Hz as well as the harmonics of a sharp feature.

## Hard disk drive and model checks | Ch. 2 · PDF 30–43

For a rotary voice coil, torque is approximately $K_t i$. A rigid arm with inertia $J$, viscous drag $b$ and length $\ell$ gives $J\ddot\theta+b\dot\theta=K_t i+\tau_d$ and local head displacement $y\simeq\ell\theta$. At frequencies above the drag corner the transfer from current to position resembles a double integrator. A flexible suspension adds resonances. Compare measured gain and phase near crossover before relying on the rigid model.

The servo reads position **relative to the written track** at discrete sectors. Disk eccentricity moves that reference once per revolution. A 7200 rpm disk gives 120 Hz, and 100 equally spaced sectors per turn give 12 kHz measurement rate. A repeatable runout table indexed by sector can anticipate this error. A shock at a random sector still needs feedback. Identify repeatable motion by averaging many revolutions aligned to the same index.

A constant-coefficient model is linear if sums and scalings of inputs produce the corresponding sums and scalings of zero-state outputs. Double a small current test in simulation. If the peak motion falls short of double at large amplitude, inspect clipping or friction. If the normalized response changes with arm location, schedule several local models. Hold out a seek of another length to check whether the added complexity improves prediction.

? Why can a perfectly centered head still move relative to the chassis? |  | A zero sector error means head and track coincide. A moving track requires nonzero absolute head motion. An independent displacement sensor would report that motion.
