// Original oral prompts keyed to the corresponding lesson model.
export const interviews: Record<string, [string, string]> = {
  "f-a-1": [
    "How would you separate shaft inertia from viscous drag using two experiments?",
    "Measure initial acceleration under known net torque near rest. Use several steady speed and torque pairs to estimate the viscous slope and inspect the intercept for friction. Check the combined model on a different ramp.",
  ],
  "f-a-5": [
    "A stable drive initially moves the wrong way. Which feature would you investigate?",
    "Check for a right-half-plane zero and competing paths with different time scales. Verify polarity and the timestamp alignment first. A stable denominator alone cannot rule out inverse response.",
  ],
  "f-a-8": [
    "How would you defend a delay budget for a networked servo?",
    "Measure phase margin and crossover, convert the margin to radians and divide by crossover in rad/s. Reserve phase for uncertainty and compare the remaining time with sensor, network, task and actuator delays, including tail latency.",
  ],
  "f-b-2": [
    "Why might an excellent disturbance response coexist with noisy motion?",
    "At frequencies where loop gain is large, sensitivity is small and complementary sensitivity is close to one. Measurement noise can then drive the true output. Inspect the noise spectrum before increasing bandwidth.",
  ],
  "f-b-7": [
    "How would you tune a cascaded position drive?",
    "Characterize current response first, then close velocity around it, then position. Verify that each outer crossover leaves phase margin with the measured inner dynamics, delays and saturation included.",
  ],
  "f-c-1": [
    "How can two different vibration frequencies generate the same log?",
    "Frequencies separated by an integer multiple of the sample rate can produce identical samples. Repeat the measurement at another rate with analog anti-alias filtering and compare the peaks.",
  ],
  "f-c-7": [
    "What do you log to tell scheduling jitter from plant delay?",
    "Timestamp sensor capture, control calculation, command publication and actuator feedback on synchronized clocks. Compare interval distributions under nominal and peak processor load.",
  ],
  "f-d-4": [
    "A Kalman filter looks smooth but misses every transient. What would you check?",
    "Check timestamps, units and the motion model. Examine innovations for bias and correlation. Underestimated process variance or inflated sensor variance can make the filter cling to its prediction.",
  ],
  "f-d-7": [
    "A rover crosses loose gravel. Its wheels spin faster but the GPS fixes barely move. How should its position filter respond?",
    "Propagate pose and covariance with odometry, increase motion uncertainty when slip is suspected and correct with time-aligned GPS fixes. Check innovations before accepting a large correction after an outage.",
  ],
  "at-a-2": [
    "What happens if you multiply both LQR weights by ten?",
    "For an unconstrained problem with the whole objective scaled uniformly, all candidate costs scale together. The minimizing control law stays the same.",
  ],
  "at-a-5": [
    "What is the difference between an inactive constraint and an infeasible problem?",
    "An inactive inequality has slack at the optimum. Infeasibility means no admissible decision satisfies all the constraints. Inspect the initial state, horizon and constraints before relaxing any specification.",
  ],
  "at-b-3": [
    "How would you use energy to analyze a damped pendulum?",
    "Use kinetic plus potential energy relative to the downward equilibrium. Friction dissipates energy. Inspect the invariant set where velocity vanishes and state the region of attraction before claiming convergence.",
  ],
  "at-b-6": [
    "Why introduce a boundary layer in sliding mode?",
    "A continuous approximation near the switching surface reduces high-frequency switching. The tradeoff is a finite tracking band that depends on disturbance magnitude and boundary width.",
  ],
  "at-c-2": [
    "Why might pairing by the largest static gain fail?",
    "Closing another loop changes the apparent gain. Compare relative gains, signs and conditioning, then repeat the analysis across the intended bandwidth.",
  ],
  "at-c-3": [
    "How would you interpret a small minimum singular value?",
    "In normalized coordinates there is an output direction that is hard to excite. Exact inversion can amplify noise and demand excessive command in that direction.",
  ],
  "at-d-4": [
    "Why check free simulation after a good one-step fit?",
    "One-step predictions repeatedly use measured history. A biased or unstable model may look adequate until it must feed its own predictions back over many steps.",
  ],
  "at-d-6": [
    "How would you split a field log for validation?",
    "Keep entire runs or time blocks separate so neighboring samples do not leak between fitting and testing. Include unseen loads and operating points and report residual structure as well as average error.",
  ],
  "pi-a-3": [
    "When would you replace a kinematic bicycle model?",
    "Look for systematic tracking error as speed or lateral acceleration increases. When tire slip and yaw inertia matter, compare a dynamic bicycle model on the same maneuvers.",
  ],
  "pi-a-7": [
    "Why add curvature feedforward to a lane follower?",
    "Curvature predicts the nominal steer angle before cross-track error appears. Feedback corrects residual motion from slip, disturbances and imperfect geometry.",
  ],
  "pi-b-2": [
    "How do you tell a flexible mode from poor loop damping?",
    "Compare measured frequency responses and how the peak moves with payload and loop gain. A structural mode often moves with physical inertia or stiffness. Test any proposed notch over the full range.",
  ],
  "pi-b-6": [
    "What evidence would you bring to a servo design review?",
    "Show the configuration, reference and measured motion, raw and applied commands, timing, margins and error statistics across the intended envelope. Include the limiting case and explain unresolved uncertainty.",
  ],
  "pi-c-2": [
    "Why differentiate measurement instead of error?",
    "A reference step has a large discrete slope even before the machine moves. Derivative on measurement removes that direct kick, while filtering still matters for sensor noise.",
  ],
  "pi-c-4": [
    "How do you recognize windup in a log?",
    "Look for a sustained gap between requested and limited command while the integral keeps growing. If it persists after error reverses, test conditional integration or back-calculation.",
  ],
  "pi-c-6": [
    "What should happen to the integrator during manual operation?",
    "Track the applied output after subtracting proportional, derivative, feedforward and bias terms. Verify both candidate outputs agree at transfer.",
  ],
  "pi-d-2": [
    "How would you distinguish a biased sensor from a real disturbance?",
    "Check an independent measurement and the plant response to the applied command. Compare residual patterns across sensors, and document cases where the available measurements cannot isolate the cause.",
  ],
  "pi-d-4": [
    "Why separate entry and exit criteria for a degraded mode?",
    "Separate thresholds and persistence can reduce repeated transitions under noisy evidence. Check the added detection and recovery times against the stated requirements and test intermittent events.",
  ],
  "pi-e-4": [
    "As the elbow straightens, a small tool motion demands extreme joint speeds. How does the Jacobian explain this, and what would you change?",
    "It maps joint rates to instantaneous tool velocities. Rank loss removes feasible velocity directions. Replan the posture, limit task speed or use damped least squares with explicit tracking error.",
  ],
  "pi-e-5": [
    "Several elbow positions give the same tool pose. How would you choose a reachable joint configuration that clears a nearby fixture?",
    "Start from the current posture, solve the primary task with a pseudoinverse or constrained optimization and use remaining freedom for joint limits or clearance. Verify forward error and rate limits.",
  ],
  "pi-e-7": [
    "When is a quintic preferable to a cubic trajectory?",
    "A quintic can match position, velocity and acceleration at both ends. That helps join motion to a dwell without an acceleration jump. Still compare peak velocity and jerk against constraints.",
  ],
  "pi-e-9": [
    "How does pure pursuit look-ahead trade tracking against smoothness?",
    "Longer look-ahead usually softens curvature corrections but can cut corners. Shorter preview can increase steering activity and sensitivity to noise. Compare error and peak yaw rate over speed.",
  ],
  "pi-f-3": [
    "How would you tell valve deadband from hysteresis?",
    "Plot measured flow against slowly increasing and decreasing commands at comparable pressure. A dead zone has little response near neutral. Different branches at the same command indicate memory.",
  ],
};
