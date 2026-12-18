# Textbook curriculum coverage

[Sources and credits](sources.md) lists the authors, editions and links for each reading code. The practice problems and solutions were written for Field Controls Lab.

This guide follows the assigned chapter ranges and topic list for F1–F6 and AT1–AT6. The original industry lessons remain in the course map. Start the local website to follow these links.

[40 readings](http://127.0.0.1:3000/library) · [172 practice problems](http://127.0.0.1:3000/practice/chapters) · [38 interactive labs](http://127.0.0.1:3000/labs/textbooks)

Each section ends with a practice question and a worked solution. PDF page references count from the cover of the supplied edition. F5 follows the notebook numbers. The two MPC readings share the same benchmark. The lab directory lists it once.

The original [practice workbook](../public/practice/control-workbook.ipynb) uses NumPy and Matplotlib. The [F5 execution notes](notebook-verification.md) document the separate runs of the supplied notebooks. The [flywheel controller](../public/practice/flywheel_mpc.m) was [checked in GNU Octave](accuracy.md). The browser lab and standalone Octave script use the same plant and limits.

## F1 · Åström & Murray · Feedback Systems, 2nd ed.

### [Ch. 1–4 · Feedback and machine models](http://127.0.0.1:3000/library/F1/feedback)

Feedback and feedforward · disturbance rejection · reference tracking · robustness · state-space modeling · cruise control · bicycle dynamics

- [Trace a signal around the loop](http://127.0.0.1:3000/library/F1/feedback#part-1) · §§1.1–1.6 · PDF 13
- [Disturbance rejection, tracking and robustness](http://127.0.0.1:3000/library/F1/feedback#part-2) · §§2.3–2.5 · PDF 54
- [Build the state-space model before tuning](http://127.0.0.1:3000/library/F1/feedback#part-3) · §§3.1–3.4 · PDF 73
- [Cruise control on a grade](http://127.0.0.1:3000/library/F1/feedback#part-4) · §4.1 · PDF 121
  - [Lab · Cruise control on a grade](http://127.0.0.1:3000/library/F1/feedback#lab-cruise)
- [Bicycle balance and steering authority](http://127.0.0.1:3000/library/F1/feedback#part-5) · §4.2 · PDF 125
  - [Lab · Steering a leaning bicycle](http://127.0.0.1:3000/library/F1/feedback#lab-bicycle)

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=F1#feedback)

### [Ch. 5–6 · How motion evolves](http://127.0.0.1:3000/library/F1/response)

Equilibria · local and Lyapunov stability · linearization · matrix exponential · linear input–output response

- [Equilibria, stability and basins](http://127.0.0.1:3000/library/F1/response#part-1) · §§5.2–5.3 · PDF 156
- [Energy and Lyapunov’s direct method](http://127.0.0.1:3000/library/F1/response#part-2) · §5.4 · PDF 170
- [Linearize at an operating point](http://127.0.0.1:3000/library/F1/response#part-3) · §6.4 · PDF 218
- [Matrix exponential and forced response](http://127.0.0.1:3000/library/F1/response#part-4) · §§6.2–6.3 · PDF 196

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=F1#response)

### [Ch. 7–8 · Design with measured and estimated states](http://127.0.0.1:3000/library/F1/states)

Reachability · state feedback · pole placement · integral action · LQR · observability · estimation · observer-based control · Kalman filtering

- [Reachability and the choice of actuator](http://127.0.0.1:3000/library/F1/states#part-1) · §7.1 · PDF 229
- [State feedback, pole placement and reference gain](http://127.0.0.1:3000/library/F1/states#part-2) · §§7.2–7.3 · PDF 237
- [Integral augmentation and LQR](http://127.0.0.1:3000/library/F1/states#part-3) · §§7.4–7.5 · PDF 252
- [Observability and a velocity observer](http://127.0.0.1:3000/library/F1/states#part-4) · §§8.1–8.3 · PDF 265
  - [Lab · Control from position alone](http://127.0.0.1:3000/library/F1/states#lab-observer)
- [From a fixed observer to Kalman feedback](http://127.0.0.1:3000/library/F1/states#part-5) · §§8.4–8.5 · PDF 281

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=F1#states)

### [Ch. 9–10 · From transfer functions to margins](http://127.0.0.1:3000/library/F1/frequency)

Transfer functions · poles and zeros · Bode and Nyquist diagrams · stability margins

- [Transfer functions, poles and zeros](http://127.0.0.1:3000/library/F1/frequency#part-1) · §§9.1–9.5 · PDF 299
- [Construct a Bode plot](http://127.0.0.1:3000/library/F1/frequency#part-2) · §9.6 · PDF 327
- [Nyquist stability with an unstable plant](http://127.0.0.1:3000/library/F1/frequency#part-3) · §§10.1–10.2 · PDF 343
  - [Lab · Count turns around the critical point](http://127.0.0.1:3000/library/F1/frequency#lab-nyquist)
- [Gain, phase and delay margins](http://127.0.0.1:3000/library/F1/frequency#part-4) · §§10.3–10.4 · PDF 356
  - [Lab · Shape a loop with delay](http://127.0.0.1:3000/library/F1/frequency#lab-loop)

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=F1#frequency)

### [Ch. 11–14 · Tuning and performance limits](http://127.0.0.1:3000/library/F1/limits)

PID tuning · anti-windup · sensitivity · loop shaping · feedforward · robust performance · fundamental limits

- [Tune PI and implement derivative action](http://127.0.0.1:3000/library/F1/limits#part-1) · §§11.1–11.3 · PDF 375
- [Anti-windup at the output limit](http://127.0.0.1:3000/library/F1/limits#part-2) · §§11.4–11.5 · PDF 389
  - [Lab · Release from saturation](http://127.0.0.1:3000/library/F1/limits#lab-windup)
- [Sensitivity targets and loop shaping](http://127.0.0.1:3000/library/F1/limits#part-3) · §§12.1–12.3 · PDF 401
- [Feedforward design and root locus](http://127.0.0.1:3000/library/F1/limits#part-4) · §§12.4–12.5 · PDF 418
- [Robust performance and fundamental limits](http://127.0.0.1:3000/library/F1/limits#part-5) · §§13.1–13.4, 14.2–14.4 · PDF 435, 469

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=F1#limits)


## F2 · Chen & Tomizuka · Introduction to Modern Controls (three-chapter preview)

### [Ch. 1–2 · Precision motion and model selection](http://127.0.0.1:3000/library/F2/models)

Control objectives and terminology · continuous and discrete time · linear and nonlinear behavior · atomic force microscopy · disk drives

- [Specify a loop before writing equations](http://127.0.0.1:3000/library/F2/models#part-1) · Ch. 1 · PDF 17
- [Decide what evolves between clock ticks](http://127.0.0.1:3000/library/F2/models#part-2) · Ch. 2 · PDF 25
- [Atomic force microscopy and local stiffness](http://127.0.0.1:3000/library/F2/models#part-3) · Ch. 2 · PDF 27
  - [Lab · The cost of a tangent approximation](http://127.0.0.1:3000/library/F2/models#lab-contact)
- [Hard disk drive and model checks](http://127.0.0.1:3000/library/F2/models#part-4) · Ch. 2 · PDF 30–43

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=F2#models)

### [Ch. 3 · From equations to transfer functions](http://127.0.0.1:3000/library/F2/transforms)

Laplace and Z transforms · partial fractions · differential equations · difference equations · transfer functions

- [Laplace transform of a differential equation](http://127.0.0.1:3000/library/F2/transforms#part-1) · Ch. 3 · PDF 45
- [Partial fractions and inversion](http://127.0.0.1:3000/library/F2/transforms#part-2) · Ch. 3 · PDF 55–60
- [Z transform and the sample clock](http://127.0.0.1:3000/library/F2/transforms#part-3) · Ch. 3 · PDF 61
- [From a difference equation to running code](http://127.0.0.1:3000/library/F2/transforms#part-4) · Ch. 3 · PDF 69–73
  - [Lab · Check an inverse transform](http://127.0.0.1:3000/library/F2/transforms#lab-recurrence)

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=F2#transforms)


## F3 · Franklin, Powell & Workman · Digital Control of Dynamic Systems, 3rd ed.

### [Ch. 4–7 · Design in the z plane](http://127.0.0.1:3000/library/F3/sampling)

Discrete stability · Z-transform · aliasing · zero-order hold · ZOH and Tustin · pole–zero mapping · digital controller design

- [Read a pulse transfer function](http://127.0.0.1:3000/library/F3/sampling#part-1) · §§4.1–4.2, 4.6 · PDF 72
- [Why aliasing is irreversible](http://127.0.0.1:3000/library/F3/sampling#part-2) · §§5.1–5.5 · PDF 136
  - [Lab · Two frequencies, one sequence](http://127.0.0.1:3000/library/F3/sampling#lab-alias)
- [Hold the plant, discretize the algorithm](http://127.0.0.1:3000/library/F3/sampling#part-3) · §4.3, §§6.1–6.3 · PDF 89, 163
- [Emulate a PI or place the pole directly](http://127.0.0.1:3000/library/F3/sampling#part-4) · §§7.2–7.5 · PDF 183

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=F3#sampling)

### [Ch. 8–9 · Sampled state feedback](http://127.0.0.1:3000/library/F3/digital-feedback)

Discrete pole placement · current and prediction estimators · reference tracking · integral control · disturbance estimation · delay · discrete LQR

- [Pole placement for a sampled axis](http://127.0.0.1:3000/library/F3/digital-feedback#part-1) · §§8.1–8.2 · PDF 238
- [Prediction versus current correction](http://127.0.0.1:3000/library/F3/digital-feedback#part-2) · §§8.2–8.4 · PDF 244
  - [Lab · When does a measurement reach the controller?](http://127.0.0.1:3000/library/F3/digital-feedback#lab-predict)
- [Track a reference and reject a load](http://127.0.0.1:3000/library/F3/digital-feedback#part-3) · §§8.4–8.5 · PDF 260
- [Account for sensor and actuator delay](http://127.0.0.1:3000/library/F3/digital-feedback#part-4) · §8.6 · PDF 281
- [Discrete LQR and optimal estimation](http://127.0.0.1:3000/library/F3/digital-feedback#part-5) · §§9.2–9.5 · PDF 302

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=F3#digital-feedback)

### [Ch. 10–11 · Finite precision and loop timing](http://127.0.0.1:3000/library/F3/precision)

Quantization · roundoff · limit cycles · sample-rate selection · measurement noise · anti-aliasing · margins

- [Quantization, roundoff and coefficients](http://127.0.0.1:3000/library/F3/precision#part-1) · §§10.1–10.2 · PDF 349
- [Zero-input limit cycles](http://127.0.0.1:3000/library/F3/precision#part-2) · §10.3 · PDF 360
  - [Lab · A two-sample limit cycle](http://127.0.0.1:3000/library/F3/precision#lab-fixed)
- [Sampling rate and exact discrete margin](http://127.0.0.1:3000/library/F3/precision#part-3) · §§11.1–11.4 · PDF 368
  - [Lab · A fixed controller at different clock rates](http://127.0.0.1:3000/library/F3/precision#lab-timing)
- [Anti-alias filters, sensor noise and timing](http://127.0.0.1:3000/library/F3/precision#part-4) · §§11.5–11.6 · PDF 380

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=F3#precision)


## F4 · Veness · Controls Engineering in the FIRST Robotics Competition

### [Ch. 1–3 · Practical controller implementation](http://127.0.0.1:3000/library/F4/implementation)

PID · feedforward · limits · timing and implementation

- [Measure the right quantity](http://127.0.0.1:3000/library/F4/implementation#part-1) · §§1.1–1.5 · PDF 27
- [Estimate feedforward from data](http://127.0.0.1:3000/library/F4/implementation#part-2) · §1.4, §2.7 · PDF 29, 40
- [Implement a timed PID](http://127.0.0.1:3000/library/F4/implementation#part-3) · §§2.1–2.6 · PDF 33
- [Distinguish tuning from mechanics](http://127.0.0.1:3000/library/F4/implementation#part-4) · Ch. 3 · PDF 42

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=F4#implementation)

### [Ch. 6–7 · An implemented motor controller](http://127.0.0.1:3000/library/F4/motor)

Continuous and discrete state space · reference tracking · state estimation · feedforward

- [Reduce the electrical and mechanical equations](http://127.0.0.1:3000/library/F4/motor#part-1) · §§6.2–6.4, 6.10 · PDF 83, 97
- [Implement continuous reference tracking](http://127.0.0.1:3000/library/F4/motor#part-2) · §§6.5–6.7 · PDF 87
- [Port the controller to discrete time](http://127.0.0.1:3000/library/F4/motor#part-3) · §§7.1–7.6, 7.8 · PDF 113, 130
  - [Lab · Port a speed controller to a clock](http://127.0.0.1:3000/library/F4/motor#lab-flywheel)
- [Estimate the state before applying feedback](http://127.0.0.1:3000/library/F4/motor#part-4) · §§6.12, 7.4–7.5, 9.2 · PDF 109, 123, 169

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=F4#motor)

### [Ch. 9, App. B · Estimated-state motor control](http://127.0.0.1:3000/library/F4/regulator)

Kalman and LQR implementation · DC motor · estimator and controller integration

- [Quantify uncertainty and fuse readings](http://127.0.0.1:3000/library/F4/regulator#part-1) · §§9.1–9.5 · PDF 168
- [Correct, actuate and predict](http://127.0.0.1:3000/library/F4/regulator#part-2) · §9.6 · PDF 188
- [Compute the regulator offline](http://127.0.0.1:3000/library/F4/regulator#part-3) · §7.7, App. B.1–B.4 · PDF 125, 306
- [Commission the combined loop](http://127.0.0.1:3000/library/F4/regulator#part-4) · §9.6, App. B.2, B.5 · PDF 188, 310, 317
  - [Lab · LQR, a noisy tachometer and a voltage limit](http://127.0.0.1:3000/library/F4/regulator#lab-regulator)

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=F4#regulator)


## F5 · Labbe · Kalman and Bayesian Filters in Python

### [Notebooks 01–05 · From motion to probability](http://127.0.0.1:3000/library/F5/belief)

g–h filter · discrete Bayes · Gaussian uncertainty · scalar Kalman update · multivariate covariance

- [Predict and correct with g and h](http://127.0.0.1:3000/library/F5/belief#part-1) · Notebook 01 · 01-g-h-filter.ipynb
  - [Lab · Position corrections and velocity memory](http://127.0.0.1:3000/library/F5/belief#lab-gh)
- [Discrete Bayes on a corridor](http://127.0.0.1:3000/library/F5/belief#part-2) · Notebook 02 · 02-Discrete-Bayes.ipynb
- [Gaussian uncertainty](http://127.0.0.1:3000/library/F5/belief#part-3) · Notebook 03 · 03-Gaussians.ipynb
- [Scalar Kalman recursion](http://127.0.0.1:3000/library/F5/belief#part-4) · Notebook 04 · 04-One-Dimensional-Kalman-Filters.ipynb
- [Covariance and tilted ellipses](http://127.0.0.1:3000/library/F5/belief#part-5) · Notebook 05 · 05-Multivariate-Gaussians.ipynb

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=F5#belief)

### [Notebooks 06–08 · Build and tune a tracker](http://127.0.0.1:3000/library/F5/tracking)

Multivariate Kalman filter · state and measurement models · process and measurement covariance · innovations

- [Choose the state and measurement](http://127.0.0.1:3000/library/F5/tracking#part-1) · Notebook 06 · 06-Multivariate-Kalman-Filters.ipynb
- [Build one complete Kalman step](http://127.0.0.1:3000/library/F5/tracking#part-2) · Notebook 07 · 07-Kalman-Filter-Math.ipynb
- [Tune by inspecting innovations](http://127.0.0.1:3000/library/F5/tracking#part-3) · Notebook 08 · 08-Designing-Kalman-Filters.ipynb
  - [Lab · Tune a two-state position tracker](http://127.0.0.1:3000/library/F5/tracking#lab-innovations)
- [Debug a multichannel implementation](http://127.0.0.1:3000/library/F5/tracking#part-4) · Notebook 08 · 08-Designing-Kalman-Filters.ipynb

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=F5#tracking)

### [Notebooks 09–14, App. D · Nonlinear tracking and adaptation](http://127.0.0.1:3000/library/F5/nonlinear)

Nonlinear filtering · EKF vs UKF · particles · smoothing · adaptive filtering · H∞ filter

- [When a mean loses information](http://127.0.0.1:3000/library/F5/nonlinear#part-1) · Notebook 09 · 09-Nonlinear-Filtering.ipynb
- [Unscented transform and UKF](http://127.0.0.1:3000/library/F5/nonlinear#part-2) · Notebook 10 · 10-Unscented-Kalman-Filter.ipynb
- [Extended Kalman filter on the same record](http://127.0.0.1:3000/library/F5/nonlinear#part-3) · Notebook 11 · 11-Extended-Kalman-Filters.ipynb
  - [Lab · Three filters on one sensor record](http://127.0.0.1:3000/library/F5/nonlinear#lab-comparison)
- [Bootstrap particle filtering](http://127.0.0.1:3000/library/F5/nonlinear#part-4) · Notebook 12 · 12-Particle-Filters.ipynb
- [Future information and adaptive tracking](http://127.0.0.1:3000/library/F5/nonlinear#part-5) · Notebooks 13–14 · 13-Smoothing.ipynb and 14-Adaptive-Filtering.ipynb
- [Review the H-infinity filter](http://127.0.0.1:3000/library/F5/nonlinear#part-6) · Appendix D · Appendix-D-HInfinity-Filters.ipynb

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=F5#nonlinear)


## F6 · Särkkä · Bayesian Filtering and Smoothing, 1st ed.

### [Ch. 1–4 · Bayesian filtering equations](http://127.0.0.1:3000/library/F6/bayes)

Bayesian inference · batch and recursive estimation · probabilistic state space · prediction and update · Kalman derivation

- [Define the inference problem](http://127.0.0.1:3000/library/F6/bayes#part-1) · Ch. 1 · PDF 21
- [Prior, likelihood, posterior and loss](http://127.0.0.1:3000/library/F6/bayes#part-2) · Ch. 2 · PDF 37
- [Batch versus recursive estimation](http://127.0.0.1:3000/library/F6/bayes#part-3) · §§3.1–3.5 · PDF 47
  - [Lab · When does recursion equal a batch fit?](http://127.0.0.1:3000/library/F6/bayes#lab-inference)
- [Derive Bayesian prediction and update](http://127.0.0.1:3000/library/F6/bayes#part-4) · §§3.6, 4.1–4.2 · PDF 59, 71
- [Derive the Kalman equations by conditioning](http://127.0.0.1:3000/library/F6/bayes#part-5) · §4.3 · PDF 76

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=F6#bayes)

### [Ch. 5–7 · Approximating nonlinear distributions](http://127.0.0.1:3000/library/F6/approximation)

EKF · statistical linearization · unscented transform and UKF · Gaussian moment matching · importance sampling · resampling

- [Local and statistical linearization](http://127.0.0.1:3000/library/F6/approximation#part-1) · §§5.1–5.4 · PDF 84
- [Unscented transform and Gaussian update](http://127.0.0.1:3000/library/F6/approximation#part-2) · §§5.5–5.6 · PDF 101
  - [Lab · What does a tangent miss?](http://127.0.0.1:3000/library/F6/approximation#lab-moments)
- [Moment matching and integration rules](http://127.0.0.1:3000/library/F6/approximation#part-3) · Ch. 6 · PDF 116
- [Importance sampling and resampling](http://127.0.0.1:3000/library/F6/approximation#part-4) · §§7.1–7.4 · PDF 136
- [Keep the tractable part analytic](http://127.0.0.1:3000/library/F6/approximation#part-5) · §7.5 · PDF 149

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=F6#approximation)

### [Ch. 8–12 · Reconstruct a trajectory offline](http://127.0.0.1:3000/library/F6/smoothing)

Rauch–Tung–Striebel (RTS) §8.2 · nonlinear, Gaussian and particle smoothing · parameter estimation

- [The backward information path](http://127.0.0.1:3000/library/F6/smoothing#part-1) · §8.1 · PDF 154
- [Rauch–Tung–Striebel smoother](http://127.0.0.1:3000/library/F6/smoothing#part-2) · §8.2 · PDF 155
- [Offline exercise with a saved forward pass](http://127.0.0.1:3000/library/F6/smoothing#part-3) · §8.2 · implementation · PDF 155
  - [Lab · Replay a record backwards](http://127.0.0.1:3000/library/F6/smoothing#lab-rts)
- [Nonlinear, Gaussian and particle alternatives](http://127.0.0.1:3000/library/F6/smoothing#part-4) · Ch. 9–11 · PDF 164, 174, 185
- [Parameter estimation from a log](http://127.0.0.1:3000/library/F6/smoothing#part-5) · Ch. 12 · PDF 194

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=F6#smoothing)


## AT1 · Küçükdemiral · Model Predictive Control

### [Ch. 1–6 · Optimal control as a quadratic program](http://127.0.0.1:3000/library/AT1/qp)

MPC formulation · constrained optimization · QP · state space · controllability · observability · LQR · state estimation

- [From a regulator to a receding horizon](http://127.0.0.1:3000/library/AT1/qp#part-1) · Ch. 1 · PDF 22
- [Formulate a convex program and verify its solution](http://127.0.0.1:3000/library/AT1/qp#part-2) · Ch. 2–3 · PDF 50, 89
- [Prepare the prediction model](http://127.0.0.1:3000/library/AT1/qp#part-3) · Ch. 4 · PDF 116
- [Recover LQR from the QP](http://127.0.0.1:3000/library/AT1/qp#part-4) · Ch. 5 · PDF 154
- [Supply an initial state](http://127.0.0.1:3000/library/AT1/qp#part-5) · Ch. 6 · PDF 174

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=AT1#qp)

### [Ch. 7–9 · Implement constrained tracking](http://127.0.0.1:3000/library/AT1/linear-mpc)

Prediction and control horizons · state and actuator constraints · receding horizon · output feedback · offset-free control · sampled implementation

- [Prediction horizon and free moves](http://127.0.0.1:3000/library/AT1/linear-mpc#part-1) · Ch. 7 · PDF 194
- [Enforce limits and apply only the first move](http://127.0.0.1:3000/library/AT1/linear-mpc#part-2) · Ch. 7 · PDF 195–220
  - [Lab · Preview versus voltage-limited LQR](http://127.0.0.1:3000/library/AT1/linear-mpc#lab-mpc)
- [Output feedback and offset-free tracking](http://127.0.0.1:3000/library/AT1/linear-mpc#part-3) · Ch. 8 · PDF 230
- [Implement the sampled flywheel loop](http://127.0.0.1:3000/library/AT1/linear-mpc#part-4) · Ch. 9 · PDF 270–287

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=AT1#linear-mpc)

### [Ch. 10–12 · Robust, nonlinear and learning MPC](http://127.0.0.1:3000/library/AT1/extensions)

Robust and tube MPC · nonlinear models · learned corrections · baseline comparison · solve time per step

- [Robust and tube MPC](http://127.0.0.1:3000/library/AT1/extensions#part-1) · Ch. 10 · PDF 290
  - [Lab · How much constraint room does a tube cost?](http://127.0.0.1:3000/library/AT1/extensions#lab-tube)
- [Nonlinear prediction and iterative refinement](http://127.0.0.1:3000/library/AT1/extensions#part-2) · Ch. 11 · PDF 312
- [Learning a correction or a trajectory](http://127.0.0.1:3000/library/AT1/extensions#part-3) · Ch. 12 · PDF 332
- [Compare performance and benchmark solve time](http://127.0.0.1:3000/library/AT1/extensions#part-4) · Ch. 10–12 · application · PDF 303, 328, 381
  - [Lab · Preview versus voltage-limited LQR](http://127.0.0.1:3000/library/AT1/extensions#lab-mpc)

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=AT1#extensions)


## AT2 · Rawlings, Mayne & Diehl · Model Predictive Control, 2nd ed.

### [Ch. 2 · What keeps the next solve feasible?](http://127.0.0.1:3000/library/AT2/feasibility)

Finite-horizon regulation · terminal costs and sets · recursive feasibility · stability · removing terminal constraints

- [Finite-horizon regulation and the missing tail](http://127.0.0.1:3000/library/AT2/feasibility#part-1) · §§2.1–2.3 · PDF 139
- [Construct a terminal set and cost](http://127.0.0.1:3000/library/AT2/feasibility#part-2) · §2.4 · PDF 162
- [Shift the plan to prove recursive feasibility](http://127.0.0.1:3000/library/AT2/feasibility#part-3) · §§2.4–2.5 · PDF 162, 181
- [Remove the terminal condition and try to brake](http://127.0.0.1:3000/library/AT2/feasibility#part-4) · §§2.6, 2.9 · PDF 194, 210
  - [Lab · Find the first infeasible step](http://127.0.0.1:3000/library/AT2/feasibility#lab-terminal)

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=AT2#feasibility)

### [Ch. 3–5 · Uncertainty and state reconstruction](http://127.0.0.1:3000/library/AT2/mhe)

Nominal robustness · min–max and tube MPC · stochastic MPC · moving-horizon estimation · output feedback · estimation error

- [Nominal robustness, min–max and tube control](http://127.0.0.1:3000/library/AT2/mhe#part-1) · §§3.2–3.6 · PDF 254
- [Stochastic constraints and risk allocation](http://127.0.0.1:3000/library/AT2/mhe#part-2) · §3.7 · PDF 296
- [From full information to moving-horizon estimation](http://127.0.0.1:3000/library/AT2/mhe#part-3) · §§4.2–4.3 · PDF 319
  - [Lab · A windowed load estimate](http://127.0.0.1:3000/library/AT2/mhe#lab-mhe)
- [Couple MHE to output-feedback MPC](http://127.0.0.1:3000/library/AT2/mhe#part-4) · §4.5, Ch. 5 · PDF 362, 383

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=AT2#mhe)

### [Ch. 6–8 · From discretization to online algorithms](http://127.0.0.1:3000/library/AT2/solvers)

Distributed and explicit MPC · simulation · derivatives · direct formulations · nonlinear optimization · online algorithms

- [Distributed and explicit MPC](http://127.0.0.1:3000/library/AT2/solvers#part-1) · Ch. 6–7 · PDF 413, 495
- [Integrate and check sensitivities](http://127.0.0.1:3000/library/AT2/solvers#part-2) · §§8.2–8.4 · PDF 545
- [Direct transcriptions and nonlinear optimization](http://127.0.0.1:3000/library/AT2/solvers#part-3) · §§8.5–8.8 · PDF 580
- [Run within a deadline](http://127.0.0.1:3000/library/AT2/solvers#part-4) · §8.9 · PDF 617

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=AT2#solvers)


## AT3 · Slotine & Li · Applied Nonlinear Control

### [Ch. 1–4 · Nonlinear motion and stability](http://127.0.0.1:3000/library/AT3/stability)

Equilibria · phase portraits · limit cycles · local and global stability · direct Lyapunov method · time-varying systems

- [Equilibria and phase portraits](http://127.0.0.1:3000/library/AT3/stability#part-1) · Ch. 1–2 · PDF 15, 31
- [Separate a limit cycle from a family of orbits](http://127.0.0.1:3000/library/AT3/stability#part-2) · §§2.5–2.6 · PDF 46
- [Direct Lyapunov reasoning and the basin](http://127.0.0.1:3000/library/AT3/stability#part-3) · Ch. 3 · PDF 54
- [Time-varying stability and convergence](http://127.0.0.1:3000/library/AT3/stability#part-4) · §§4.1–4.5 · PDF 115

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=AT3#stability)

### [Ch. 5 · Predict and test a limit cycle](http://127.0.0.1:3000/library/AT3/harmonics)

Describing functions · saturation · deadband · harmonic balance · simulation

- [Project a nonlinear waveform onto its fundamental](http://127.0.0.1:3000/library/AT3/harmonics#part-1) · §5.1 · PDF 172
- [Saturation and deadband](http://127.0.0.1:3000/library/AT3/harmonics#part-2) · §§5.2–5.3 · PDF 183
- [Solve the harmonic balance equations](http://127.0.0.1:3000/library/AT3/harmonics#part-3) · §5.4 · PDF 193
- [Check the prediction by nonlinear simulation](http://127.0.0.1:3000/library/AT3/harmonics#part-4) · §5.4 · simulation · PDF 193
  - [Lab · Does the oscillation survive the dead zone?](http://127.0.0.1:3000/library/AT3/harmonics#lab-harmonic)

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=AT3#harmonics)

### [Ch. 6–7 · Feedback linearization and sliding control](http://127.0.0.1:3000/library/AT3/sliding)

Input–state and input–output linearization · sliding surfaces · switching laws · continuous approximations · chattering

- [Input–state feedback linearization](http://127.0.0.1:3000/library/AT3/sliding#part-1) · §§6.1–6.3 · PDF 222
- [Input–output linearization and hidden dynamics](http://127.0.0.1:3000/library/AT3/sliding#part-2) · §§6.4–6.5 · PDF 260
- [Reach a sliding surface](http://127.0.0.1:3000/library/AT3/sliding#part-3) · §7.1 · PDF 291
- [Chattering, boundary layers and sampling](http://127.0.0.1:3000/library/AT3/sliding#part-4) · §§7.2–7.4 · PDF 304
  - [Lab · Chattering and the price of smoothing](http://127.0.0.1:3000/library/AT3/sliding#lab-sliding)

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=AT3#sliding)

### [Ch. 8–9 · Adaptation and robot tracking](http://127.0.0.1:3000/library/AT3/adaptive)

Uncertain parameters · adaptive control and robustness · multi-input physical systems · robot trajectory tracking

- [Cancel the parameter-error cross term](http://127.0.0.1:3000/library/AT3/adaptive#part-1) · §§8.1–8.3 · PDF 326
- [Tracking, excitation and robust adaptation](http://127.0.0.1:3000/library/AT3/adaptive#part-2) · §§8.4–8.8 · PDF 353
- [A payload experiment](http://127.0.0.1:3000/library/AT3/adaptive#part-3) · §§9.1–9.2 · PDF 407
  - [Lab · Tracking and inertia identification](http://127.0.0.1:3000/library/AT3/adaptive#lab-adaptive)
- [Extend the proof to a robot manipulator](http://127.0.0.1:3000/library/AT3/adaptive#part-4) · §§9.2–9.3 · PDF 417

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=AT3#adaptive)


## AT4 · Skogestad & Postlethwaite · Multivariable Feedback Control, 2nd ed.

### [Ch. 1–4 · Choose directions and pair loops](http://127.0.0.1:3000/library/AT4/directions)

SISO review · MIMO transfer functions · singular values and directions · scaling · interaction · relative gain array

- [Move from one loop to a matrix](http://127.0.0.1:3000/library/AT4/directions#part-1) · Ch. 1–2, §3.2 · PDF 17, 31, 84
- [Singular values and input directions](http://127.0.0.1:3000/library/AT4/directions#part-2) · §3.3 · PDF 87
  - [Lab · The weak direction of a two-input plant](http://127.0.0.1:3000/library/AT4/directions#lab-directions)
- [Relative gain and loop pairing](http://127.0.0.1:3000/library/AT4/directions#part-3) · §§3.4–3.5 · PDF 98
- [Poles, zeros and internal stability](http://127.0.0.1:3000/library/AT4/directions#part-4) · Ch. 4 · PDF 135

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=AT4#directions)

### [Ch. 5–6 · Performance limits in multiple channels](http://127.0.0.1:3000/library/AT4/bandwidth)

Delay · right-half-plane zeros · coupling · achievable sensitivity and bandwidth

- [Sensitivity and the price of bandwidth](http://127.0.0.1:3000/library/AT4/bandwidth#part-1) · §§5.1–5.5 · PDF 179
- [Delays and right-half-plane zeros](http://127.0.0.1:3000/library/AT4/bandwidth#part-2) · §§5.6–5.9 · PDF 198
  - [Lab · Spend a phase budget](http://127.0.0.1:3000/library/AT4/bandwidth#lab-delay)
- [Interpolation limits and inverse response](http://127.0.0.1:3000/library/AT4/bandwidth#part-3) · §§5.7–5.12 · PDF 199
- [Coupling, direction and actuator limits](http://127.0.0.1:3000/library/AT4/bandwidth#part-4) · Ch. 6 · PDF 237

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=AT4#bandwidth)

### [Ch. 7–8 · Structured uncertainty](http://127.0.0.1:3000/library/AT4/robustness)

Nominal and robust stability and performance · multiplicative uncertainty · structured singular value μ

- [Fit a frequency-dependent uncertainty model](http://127.0.0.1:3000/library/AT4/robustness#part-1) · §§7.1–7.4 · PDF 275
- [Four different claims](http://127.0.0.1:3000/library/AT4/robustness#part-2) · §§7.5–7.6, 8.4–8.6 · PDF 290, 315
- [The structured singular value](http://127.0.0.1:3000/library/AT4/robustness#part-3) · §§8.7–8.9 · PDF 321
  - [Lab · How the uncertainty pattern changes a bound](http://127.0.0.1:3000/library/AT4/robustness#lab-structure)
- [Robust performance and synthesis bounds](http://127.0.0.1:3000/library/AT4/robustness#part-4) · §§8.10–8.13 · PDF 332

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=AT4#robustness)

### [Ch. 9–11 · MIMO design and model reduction](http://127.0.0.1:3000/library/AT4/architecture)

H∞ loop shaping · decentralized control · sensors and manipulated inputs · pairing · model reduction

- [Pick controlled variables and actuator pairings](http://127.0.0.1:3000/library/AT4/architecture#part-1) · §§10.1–10.5 · PDF 399
- [Decentralized control or a modal controller](http://127.0.0.1:3000/library/AT4/architecture#part-2) · §§9.1–9.2, 10.6 · PDF 357, 445
- [Mixed sensitivity and H-infinity loop shaping](http://127.0.0.1:3000/library/AT4/architecture#part-3) · §§9.3–9.4 · PDF 368
  - [Lab · A mixed-sensitivity design in modal coordinates](http://127.0.0.1:3000/library/AT4/architecture#lab-weighted)
- [Reduce order without losing important dynamics](http://127.0.0.1:3000/library/AT4/architecture#part-4) · Ch. 11 · PDF 471

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=AT4#architecture)


## AT5 · Brunton & Kutz · Data-Driven Science and Engineering, 2nd ed.

### [Ch. 4 · Choose a predictive model](http://127.0.0.1:3000/library/AT5/regression)

Regression · regularization · model selection · held-out generalization

- [Linear regression and geometry](http://127.0.0.1:3000/library/AT5/regression#part-1) · Ch. 4 · PDF 186
- [Nonlinear features, rank and regularization](http://127.0.0.1:3000/library/AT5/regression#part-2) · Ch. 4 · PDF 194–212
- [Choose complexity on independent data](http://127.0.0.1:3000/library/AT5/regression#part-3) · Ch. 4 · PDF 216
  - [Lab · What degree survives a new sample?](http://127.0.0.1:3000/library/AT5/regression#lab-polynomial)
- [Information criteria and control relevance](http://127.0.0.1:3000/library/AT5/regression#part-4) · Ch. 4 · PDF 221

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=AT5#regression)

### [§7.2–7.3 · Modes and sparse equations](http://127.0.0.1:3000/library/AT5/discovery)

Dynamic mode decomposition (DMD) · sparse identification of nonlinear dynamics (SINDy)

- [Dynamic mode decomposition](http://127.0.0.1:3000/library/AT5/discovery#part-1) · §7.2 · PDF 339
- [Convert eigenvalues into physical dynamics](http://127.0.0.1:3000/library/AT5/discovery#part-2) · §7.2 · frequency and decay · PDF 339
  - [Lab · Recover a rotating mode from snapshots](http://127.0.0.1:3000/library/AT5/discovery#lab-modes)
- [Build a sparse equation library](http://127.0.0.1:3000/library/AT5/discovery#part-3) · §7.3 · PDF 357
- [Threshold, refit and validate](http://127.0.0.1:3000/library/AT5/discovery#part-4) · §7.3 · sparse regression · PDF 357

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=AT5#discovery)

### [§9.1, 9.3, 10.2 · Identify one plant two ways](http://127.0.0.1:3000/library/AT5/realization)

Model reduction · ERA · OKID · nonlinear identification for control · same-plant SINDy comparison · optional reinforcement learning (Ch. 11)

- [Reduce for control](http://127.0.0.1:3000/library/AT5/realization#part-1) · §9.1 · PDF 461
- [Eigensystem realization algorithm](http://127.0.0.1:3000/library/AT5/realization#part-2) · §9.3 · PDF 479
- [OKID from ordinary input-output data](http://127.0.0.1:3000/library/AT5/realization#part-3) · §9.3 · PDF 482
- [Compare with SINDy for control](http://127.0.0.1:3000/library/AT5/realization#part-4) · §10.2 · PDF 498
  - [Lab · One plant, two identification methods](http://127.0.0.1:3000/library/AT5/realization#lab-realization)
- [Optional extension into reinforcement learning](http://127.0.0.1:3000/library/AT5/realization#part-5) · Ch. 11 · PDF 530

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=AT5#realization)


## AT6 · Söderström & Stoica · System Identification

### [Ch. 3–5 · Design an informative experiment](http://127.0.0.1:3000/library/AT6/excitation)

Transients · frequency response · correlation · spectra · least squares · order · PRBS and persistent excitation

- [Transient and frequency methods](http://127.0.0.1:3000/library/AT6/excitation#part-1) · §§3.2–3.3 · PDF 60
- [Correlation and spectral estimates](http://127.0.0.1:3000/library/AT6/excitation#part-2) · §§3.4–3.5 · PDF 70
- [Least squares and model dimension](http://127.0.0.1:3000/library/AT6/excitation#part-3) · Ch. 4 · PDF 88
- [PRBS design and persistent excitation](http://127.0.0.1:3000/library/AT6/excitation#part-4) · Ch. 5 · PDF 124–145
  - [Lab · Where does the experiment put its energy?](http://127.0.0.1:3000/library/AT6/excitation#lab-prbs)

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=AT6#excitation)

### [Ch. 6–7 · Which errors should be minimized?](http://127.0.0.1:3000/library/AT6/structures)

Identifiability · ARX and output-error models · prediction error · noise model

- [Separate plant and noise dynamics](http://127.0.0.1:3000/library/AT6/structures#part-1) · §§6.1–6.2 · PDF 174
- [Identifiability and uniqueness](http://127.0.0.1:3000/library/AT6/structures#part-2) · §§6.3–6.4 · PDF 189
- [Prediction-error methods](http://127.0.0.1:3000/library/AT6/structures#part-3) · §§7.1–7.4 · PDF 213
- [Fit ARX and output error on the same plant](http://127.0.0.1:3000/library/AT6/structures#part-4) · §§7.5–7.6 · PDF 230
  - [Lab · One-step prediction or free simulation?](http://127.0.0.1:3000/library/AT6/structures#lab-arxoe)

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=AT6#structures)

### [Ch. 8–10 · Learning under feedback](http://127.0.0.1:3000/library/AT6/recursive)

Instrumental variables · recursive least squares · online identification · direct and indirect closed-loop methods

- [Instrumental variables](http://127.0.0.1:3000/library/AT6/recursive#part-1) · Ch. 8 · PDF 288
- [Recursive least squares](http://127.0.0.1:3000/library/AT6/recursive#part-2) · §§9.1–9.3 · PDF 348
- [Online identification during a gain change](http://127.0.0.1:3000/library/AT6/recursive#part-3) · §§9.4–9.7 · PDF 355
  - [Lab · A changing gain under feedback](http://127.0.0.1:3000/library/AT6/recursive#lab-online)
- [Direct and indirect closed-loop identification](http://127.0.0.1:3000/library/AT6/recursive#part-4) · Ch. 10 · PDF 409

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=AT6#recursive)

### [Ch. 11–12 · Validate before retuning](http://127.0.0.1:3000/library/AT6/validation)

Residual tests · structure and order selection · delays · drift · initial conditions · experimental design · independent data

- [Test residuals against past information](http://127.0.0.1:3000/library/AT6/validation#part-1) · §§11.1–11.2 · PDF 450
- [Choose structure, order and delay](http://127.0.0.1:3000/library/AT6/validation#part-2) · §§11.3–11.5, §12.5 · PDF 461, 515
  - [Lab · Run a residual audit before retuning](http://127.0.0.1:3000/library/AT6/validation#lab-validation)
- [Handle drift, offsets and initial conditions](http://127.0.0.1:3000/library/AT6/validation#part-3) · §§12.2–12.6 · PDF 496
- [Decide whether a model supports retuning](http://127.0.0.1:3000/library/AT6/validation#part-4) · §§12.7–12.10 · PDF 521

[Practice this reading](http://127.0.0.1:3000/practice/chapters?book=AT6#validation)
