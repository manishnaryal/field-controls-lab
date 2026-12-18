// The case studies use synthetic measurements and link to the related lesson.
// Classic entries cover standard controls interview topics.

export type BankSet = "Case study" | "Classic";

export type BankQuestion = {
  id: string;
  set: BankSet;
  module: string;
  lesson: string;
  q: string;
  answer: string;
  followUps: [string, string][];
};

export const bankQuestions: BankQuestion[] = [
  {
    id: "case-phase-budget",
    set: "Case study",
    module: "F-A",
    lesson: "nyquist-and-stability-margins",
    q: "A camera gimbal crosses unity gain at 25 rad/s with 52° phase margin. A video filter adds 12 ms of pure delay. How much margin remains?",
    answer:
      "A pure delay leaves the loop magnitude unchanged. Its phase at crossover is −25 × 0.012 = −0.30 rad, about −17.2°. The new phase margin at that crossing is about 34.8°. I would check the complete loop for other crossings before accepting it.",
    followUps: [
      [
        "What delay budget keeps at least 40° at that crossing?",
        "Spend at most 12° or 0.209 rad. Dividing by 25 rad/s gives about 8.38 ms.",
      ],
      [
        "What if the filter also attenuates the signal?",
        "Recompute the crossing frequency from the new magnitude curve and read the new phase there.",
      ],
    ],
  },
  {
    id: "case-oven-belt",
    set: "Case study",
    module: "F-B",
    lesson: "feedforward",
    q: "An oven needs an additional 180 W per metre per minute of conveyor speed. The belt accelerates from 2 to 3.5 m/min. What heater adjustment would you make?",
    answer:
      "Add 180 × 1.5 = 270 W to the previous operating command. Use the belt speed as the measured disturbance and the temperature loop to trim errors in that estimate. Check the heater limit before asking for the extra power.",
    followUps: [
      [
        "The heater had only 200 W of spare capacity. What will the controller see?",
        "A 70 W shortfall remains. Report the limit to the integrator so that it does not accumulate an unattainable demand.",
      ],
      [
        "When should the adjustment start?",
        "Time the change so its effect reaches the heated zone when the extra product arrives. Measure the two transport times.",
      ],
    ],
  },
  {
    id: "case-lamp-clamp",
    set: "Case study",
    module: "PI-C",
    lesson: "anti-windup",
    q: "A lighting controller requests 134% duty from a driver limited to 100%. The tracking gain is 2 per second. What does back-calculation add over 50 ms?",
    answer:
      "Use the difference between the applied and requested duty. The tracking correction is 2 × 0.05 × (100 − 134) = −3.4 percentage points. This is the correction to an integral state stored in output units, before adding the ordinary error term.",
    followUps: [
      [
        "What happens if the request is −12% and the driver is off?",
        "The tracking correction is +1.2 percentage points. Both signs pull the request toward what the driver can supply.",
      ],
      [
        "Why use the measured duty?",
        "A driver can derate its available duty when warm. A fixed software clamp would miss that change.",
      ],
    ],
  },
  {
    id: "case-strobe",
    set: "Case study",
    module: "F-C",
    lesson: "choosing-sample-time",
    q: "A test fan vibrates at 73 Hz. A logger sampling at 100 Hz shows a peak at 27 Hz. What experiment would separate the two possibilities?",
    answer:
      "The logger folds a 73 Hz tone to |73 − 100| = 27 Hz. Repeat the run at 250 samples/s with a suitable analogue input filter. Now 73 Hz is below the 125 Hz Nyquist limit. A genuine 27 Hz component remains at 27 Hz in both records.",
    followUps: [
      [
        "Can a digital filter on the first file recover the original frequency?",
        "No. Those two tones can produce identical samples with appropriate phases. The lost information must come from another measurement.",
      ],
      [
        "How long a record gives 0.5 Hz Fourier bin spacing?",
        "Use two seconds of data, or 500 points at the higher rate. Resolution of nearby peaks also depends on the window.",
      ],
    ],
  },
  {
    id: "case-uncertain-drive",
    set: "Case study",
    module: "AT-C",
    lesson: "uncertainty-models",
    q: "A winding motor model has relative uncertainty bounded by 0.45 at one frequency. The complementary sensitivity magnitude there is 1.8. Does this point satisfy the small-gain test?",
    answer:
      "For this scalar multiplicative uncertainty, the product is 0.45 × 1.8 = 0.81. This frequency meets the strict bound of one. A robustness certificate also needs a stable nominal interconnection and the bound across the full frequency range.",
    followUps: [
      [
        "Suppose the uncertainty bound rises to 0.6 there. What follows?",
        "The product becomes 1.08. This test no longer certifies robust stability, although that by itself does not identify an unstable physical motor.",
      ],
      [
        "What measurement would help most?",
        "Measure the complex frequency response on additional motor and load combinations near the peak of the product.",
      ],
    ],
  },
  {
    id: "case-fan-table",
    set: "Case study",
    module: "PI-C",
    lesson: "gain-scheduling",
    q: "A cooling fan uses proportional gains of 4 at 20 °C and 2.5 at 50 °C. What gain should the table return at 32 °C if interpolation is linear?",
    answer:
      "The temperature is 12/30 of the way across the interval, giving 4 + 0.4 × (2.5 − 4) = 3.4. Apply the same units throughout the schedule. I would test a temperature sweep in both directions with a fixed speed reference.",
    followUps: [
      [
        "The error is 3 and the gain changes instantly from 4 to 3.4. What happens to the proportional term?",
        "It drops from 12 to 10.2 output units. For bumpless transfer an integral contribution in output units can compensate by adding 1.8 if limits permit.",
      ],
      [
        "Does stable tuning at both ends guarantee a stable schedule?",
        "No. Check intermediate conditions and the fastest expected changes of the scheduling variable.",
      ],
    ],
  },
  {
    id: "case-nested-heater",
    set: "Case study",
    module: "F-B",
    lesson: "cascade-control",
    q: "A thermal chamber uses an inner air-temperature loop with a 2 s time constant. The outer loop controls a specimen. How much inner-loop phase lag is present at 0.1 rad/s?",
    answer:
      "For a first-order inner response the lag is arctan(2 × 0.1), about 11.3°. Include that lag in the outer-loop model. A specimen sensor adds its own dynamics, so I would measure the combined response with the air loop closed.",
    followUps: [
      [
        "How does the lag change at 0.5 rad/s?",
        "It reaches 45°. Increasing the specimen bandwidth can consume much of the phase budget.",
      ],
      [
        "Which limit should the outer integrator know about?",
        "Track the attainable air-temperature reference when the inner loop reaches its heating or cooling limit.",
      ],
    ],
  },
  {
    id: "case-scale-pi",
    set: "Case study",
    module: "F-B",
    lesson: "pid-fundamentals",
    q: "A dosing scale reads 98 g against a 100 g target. A PI controller has a gain of 3% per gram and an integral time of 4 s. What changes after half a second at constant error?",
    answer:
      "The proportional term is 3 × 2 = 6 percentage points. The integral gain is 3/4 = 0.75 percentage points per gram per second, so the integral term increases by 0.75 percentage points. With zero initial integral and bias the combined output is 6.75%.",
    followUps: [
      [
        "The scale reaches exactly 100 g. Does the output become zero?",
        "The proportional part vanishes. The accumulated integral contribution persists until an error, reset or tracking action changes it.",
      ],
      [
        "What if the scale starts reporting kilograms?",
        "Increase gains expressed per unit of mass by 1,000. Keep the integral time in seconds.",
      ],
    ],
  },
  {
    id: "case-thermal-holdout",
    set: "Case study",
    module: "AT-D",
    lesson: "model-validation",
    q: "A kiln model is trained on every odd sample and tested on the even samples of one slow heating ramp. Why might a small test error be misleading?",
    answer:
      "Adjacent temperatures contain nearly the same information. The fitted model sees both neighbours of many test points, making interpolation unusually easy. I would set aside complete heating and cooling cycles at different initial temperatures and report free-run errors for each cycle.",
    followUps: [
      [
        "What should happen to an offset fitted from the training run?",
        "Freeze it before testing. Estimating it from the whole validation record leaks information about the future.",
      ],
      [
        "How would you check predictions during cooling?",
        "Plot the signed error against temperature and elapsed time for cooling alone. A systematic trend can reveal missing heat losses.",
      ],
    ],
  },
  {
    id: "case-hidden-bias",
    set: "Case study",
    module: "AT-D",
    lesson: "model-validation",
    q: "Four predicted carriage positions have signed errors of +2, +2, −2 and −2 mm. Is zero average error sufficient to accept the model?",
    answer:
      "The mean cancels, but both RMS error and mean absolute error are 2 mm. If the first pair comes from forward travel and the second from reverse travel, the model has a repeatable direction-dependent error. Compare each direction with the position tolerance.",
    followUps: [
      [
        "How would you distinguish backlash from a sensor offset?",
        "Approach the same mark from opposite directions and compare the physical position at equal encoder readings. A constant sensor offset alone would affect both approaches alike.",
      ],
      [
        "Can the model meet a ±1 mm worst-case requirement here?",
        "No. Every sample exceeds the tolerance by 1 mm.",
      ],
    ],
  },
  {
    id: "case-lamp-square",
    set: "Case study",
    module: "AT-B",
    lesson: "local-linearization",
    q: "An optical bench has a detector model y = 0.5u². At u = 4, what does a tangent model predict for a rise to 4.2?",
    answer:
      "The operating output is 8 and the slope is u, giving a local slope of 4. The tangent predicts 8 + 4 × 0.2 = 8.8. The nonlinear value is 8.82, so the neglected quadratic term contributes 0.02 detector units.",
    followUps: [
      [
        "If the input increment doubles, what happens to the error?",
        "It quadruples to 0.08 because the neglected term is half the square of the increment.",
      ],
      [
        "What makes u = 0 a poor operating point for this approximation?",
        "The first derivative vanishes even though finite input changes still produce a response.",
      ],
    ],
  },
  {
    id: "case-drifting-clock",
    set: "Case study",
    module: "AT-D",
    lesson: "model-validation",
    q: "A telescope model matches the start of a 20-minute run. By the end, its peaks lag the measurements by 0.6 s. Could this be a timebase error?",
    answer:
      "A relative clock error of 0.6/1,200 = 0.0005, or 500 parts per million, could explain the drift. Plot the lag of successive peaks against elapsed time. A straight line through zero suggests rate mismatch, whereas a fixed transport delay gives a constant offset.",
    followUps: [
      [
        "What would be a useful independent reference?",
        "Record a shared pulse train on both clocks, then fit the slope and offset of the resulting timestamp pairs.",
      ],
      [
        "Should you change the plant time constant first?",
        "Check the clocks first. A distorted timebase biases any time constant estimated from that record.",
      ],
    ],
  },
  {
    id: "case-two-heaters",
    set: "Case study",
    module: "AT-D",
    lesson: "experiment-design-and-excitation",
    q: "Two heater commands always move together in a chamber test. Can a single temperature record identify their separate steady gains?",
    answer:
      "With u₂ = u₁, the two gain terms reduce to (g₁ + g₂)u₁. Many pairs of gains yield the same output. Use a second experiment with different command ratios, and inspect the conditioning of the input matrix before fitting.",
    followUps: [
      [
        "Would collecting twice as many identical ramps fix this?",
        "It could reduce noise in the combined gain but cannot create an independent direction in the input data.",
      ],
      [
        "How could you hold total heat roughly constant in one run?",
        "Increase one command and reduce the other by the same amount around a positive bias. Pair this difference test with a common-mode test.",
      ],
    ],
  },
  {
    id: "case-lead-screw",
    set: "Case study",
    module: "PI-B",
    lesson: "commissioning-a-motion-loop",
    q: "A virtual slide uses a 5 mm lead screw and 4,000 decoded counts per turn. The simulated encoder advances by 1,600 counts. What travel should the display show?",
    answer:
      "The travel is 5 × 1,600/4,000 = 2 mm with a direct drive. A factor-of-four mismatch would make me check whether the configuration expects raw encoder cycles or decoded quadrature counts. Verify travel and sign separately in the model.",
    followUps: [
      [
        "Add a gear stage requiring two motor turns per screw revolution. What changes?",
        "For a motor-mounted encoder the same 1,600 counts now represent 1 mm.",
      ],
      [
        "What is the direct-drive distance per count?",
        "5/4,000 mm is 1.25 micrometres. Mechanical accuracy can be much worse than this increment.",
      ],
    ],
  },
  {
    id: "case-slew-limit",
    set: "Case study",
    module: "PI-B",
    lesson: "commissioning-a-motion-loop",
    q: "A simulated stage must cover 0.18 m from rest to rest. Its acceleration limit is 2 m/s² and its speed ceiling is 1 m/s. Will a minimum-time triangular move reach the ceiling?",
    answer:
      "For equal acceleration and braking distances, peak speed is the square root of acceleration times total distance. That is √0.36 = 0.6 m/s, below the ceiling. Each ramp takes 0.3 s, so the ideal move lasts 0.6 s with no cruise interval.",
    followUps: [
      [
        "At what distance does a cruise interval first become possible?",
        "The two ramps to and from 1 m/s consume 1²/2 = 0.5 m in total. Longer moves can include a cruise.",
      ],
      [
        "What practical effect would lengthen this move?",
        "A finite jerk limit prevents instantaneous acceleration changes and can increase the required time.",
      ],
    ],
  },
  {
    id: "case-residual-shift",
    set: "Case study",
    module: "AT-D",
    lesson: "model-validation",
    q: "A battery model has a good one-step fit but drifts during a 200-step prediction. Which two plots would you take to a design review?",
    answer:
      "First plot free-run prediction error versus horizon from several initial charges. Then plot one-step residuals against earlier input pulses. Repeated correction with measured voltage can hide a small state drift that compounds when measurements stop.",
    followUps: [
      [
        "How much drift could an uncorrected bias of 0.2 mV per step produce over 200 steps?",
        "In a pure accumulating state it would contribute 40 mV. A stable leaky state would accumulate less.",
      ],
      [
        "Which observations can both models use when the free run starts?",
        "Initialize both models from the same measured history, use identical future commands and withhold future voltage observations.",
      ],
    ],
  },
  {
    id: "case-frozen-tach",
    set: "Case study",
    module: "PI-D",
    lesson: "sensor-plausibility",
    q: "An encoder reports exactly 720 rpm for 50 samples while a second instrument tracks a speed ramp. Is the repeated value alone proof that the encoder froze?",
    answer:
      "A constant value can come from quantization, sample-and-hold behavior or a true steady speed. Compare the expected change with one encoder increment and the sensor update period. Use the independent ramp and packet sequence to test whether the value is stale.",
    followUps: [
      [
        "At 100 samples/s, how much time separates the first and last of the 50 samples?",
        "There are 49 intervals, so the span is 0.49 s.",
      ],
      [
        "A new sequence number arrives with the same reading. What does that establish?",
        "The sender produced a new message. It may still be repeating an old physical measurement.",
      ],
    ],
  },
  {
    id: "case-thermistor-rate",
    set: "Case study",
    module: "PI-D",
    lesson: "sensor-plausibility",
    q: "A simulated thermal block can warm by at most 3 °C/s. Two readings 0.2 s apart differ by 1.2 °C. Each reading can be off by 0.15 °C. Does this pair fit the model?",
    answer:
      "The physical rise is at most 0.6 °C. Opposite sensor errors can add another 0.3 °C, giving an observed bound of 0.9 °C. The observed difference exceeds it by 0.3 °C. Review the time interval and model assumptions before attributing a fault.",
    followUps: [
      [
        "Would a 0.35 s interval change the conclusion?",
        "Yes. The observed bound rises to 1.35 °C, which includes the measured change.",
      ],
      [
        "What does a common calibration offset do to this test?",
        "A constant offset cancels when readings are subtracted. This test cannot establish absolute calibration.",
      ],
    ],
  },
  {
    id: "case-range-fusion",
    set: "Case study",
    module: "F-D",
    lesson: "sensor-fusion",
    q: "Two independent unbiased range readings are 10 m and 14 m. Their standard deviations are 1 m and 2 m. What estimate minimizes variance among linear unbiased combinations?",
    answer:
      "The inverse variances are 1 and 0.25. Normalize to weights 0.8 and 0.2, then combine the readings to get 10.8 m. Independence gives a combined variance of 1/(1 + 0.25) = 0.8 m². Both observations must describe the same underlying range.",
    followUps: [
      [
        "How would a shared reference error affect the estimate?",
        "It introduces covariance between the readings. Ignoring that covariance can make the confidence interval too narrow.",
      ],
      [
        "Why would a plain average be worse here?",
        "Its variance would be (1 + 4)/4 = 1.25 m². It assigns too much weight to the noisier instrument.",
      ],
    ],
  },
  {
    id: "case-tick-jitter",
    set: "Case study",
    module: "F-C",
    lesson: "delay-and-jitter",
    q: "A rate calculation assumes a 10 ms timer. The position changes 0.24 mm over an actual 12 ms interval. How large is the error in reported speed?",
    answer:
      "Using the nominal timer gives 24 mm/s, while the elapsed interval gives 20 mm/s. The estimate is 4 mm/s high, or 20% relative to the elapsed-time estimate. Form differences using the measurement timestamps and validate the interval before division.",
    followUps: [
      [
        "What if two samples have identical timestamps?",
        "Flag the interval as invalid and withhold the derivative for that pair. Replacing a zero interval with a tiny value can create an enormous spike.",
      ],
      [
        "Can correct timestamps eliminate actuation delay?",
        "They correct the rate calculation. A delayed output update still changes when the plant receives the command.",
      ],
    ],
  },
  {
    id: "case-mode-hysteresis",
    set: "Case study",
    module: "PI-D",
    lesson: "degraded-modes-and-state-machines",
    q: "A simulated tracker enters fallback below a quality score of 40. It returns only after three consecutive scores above 55. Starting in normal mode, trace 38, 57, 54, 56, 58, 59.",
    answer:
      "The first value enters fallback. The 57 starts a recovery count, and the 54 resets it. The last three values are all above 55, so normal operation resumes on the final sample. Record both the state and the count to explain the transition.",
    followUps: [
      [
        "What should an exact score of 55 do during recovery?",
        "The rule says above 55. A value of 55 breaks the qualifying sequence.",
      ],
      [
        "What if the score packet is missing?",
        "Define an explicit missing-data transition. In this example a missing observation cannot supply positive evidence of recovery.",
      ],
    ],
  },
  {
    id: "case-innovation-gate",
    set: "Case study",
    module: "PI-D",
    lesson: "residual-based-detection",
    q: "A position observer predicts 32 mm and receives 38 mm. The predicted innovation variance is 9 mm². What is the normalized squared innovation?",
    answer:
      "The innovation is 6 mm, and its square divided by 9 mm² is 4. This dimensionless statistic is the square of a two-standard-deviation discrepancy. Compare it with a threshold chosen for the assumed distribution and false-alarm budget.",
    followUps: [
      [
        "If the variance rises to 36 mm², how does the score change?",
        "It falls to 1. The same discrepancy is less surprising under a less precise prediction.",
      ],
      [
        "Can the score alone reveal the direction of the bias?",
        "No. Squaring removes the sign. Retain the signed innovation history to investigate persistent bias.",
      ],
    ],
  },
  {
    id: "case-press-force",
    set: "Case study",
    module: "PI-F",
    lesson: "pressure-and-load",
    q: "A simulated press has a 12 cm² piston and an 8 cm² annulus. Cap pressure is 50 bar and return pressure is 10 bar. Find the net extension force before friction.",
    answer:
      "One bar on one square centimetre gives 10 N. The cap contributes 50 × 12 × 10 = 6,000 N and the return side opposes it with 10 × 8 × 10 = 800 N. Net extension force is 5,200 N. Subtract any opposing load separately.",
    followUps: [
      [
        "What is lost if the return side rises to 15 bar?",
        "The extra 5 bar on 8 cm² costs 400 N, leaving 4,800 N.",
      ],
      [
        "Why is pressure difference times piston area wrong here?",
        "The rod reduces the area available to return pressure. Apply each chamber pressure to its own effective area.",
      ],
    ],
  },
  {
    id: "case-bath-step",
    set: "Case study",
    module: "AT-D",
    lesson: "step-response-identification",
    q: "A heater step from 20 W to 30 W raises a bath from 22 °C to 27 °C. The change starts after 4 s and reaches 25.16 °C at 34 s. Fit a first-order model with delay.",
    answer:
      "The steady gain is 5 °C/10 W = 0.5 °C/W. The 3.16 °C rise represents about 63.2% of the total. Subtracting the four-second delay gives a time constant near 30 s. Check whether the remaining transient follows that exponential.",
    followUps: [
      [
        "What temperature does the model predict at 64 s?",
        "Two time constants have elapsed after the delay. The temperature is 22 + 5(1 − exp(−2)), about 26.32 °C.",
      ],
      [
        "What would invalidate the fit?",
        "A repeatable overshoot or a different gain on cooling would challenge this simple single-pole description.",
      ],
    ],
  },
  {
    id: "case-cylinder-volume",
    set: "Case study",
    module: "PI-F",
    lesson: "cylinder-model",
    q: "A piston moves at 0.08 m/s with a cap area of 25 cm². The inlet delivers 15 L/min. Where does the flow balance leave room for compression or leakage?",
    answer:
      "The swept volume rate is 0.0025 × 0.08 = 0.0002 m³/s, equal to 12 L/min. The remaining 3 L/min must be accounted for by compression, leakage or measurement error. One steady reading cannot separate all three.",
    followUps: [
      [
        "The chamber volume is 2 L and effective bulk modulus is 1 GPa. If all the surplus compresses the fluid, how fast is pressure rising?",
        "The surplus is 0.05 L/s. Multiplying its ratio to 2 L by 1 GPa gives 25 MPa/s at that instant.",
      ],
      [
        "If pressure is steady, can the entire surplus still be stored by compression?",
        "No. With fixed properties and no pressure rise the compression contribution vanishes in this model.",
      ],
    ],
  },
  {
    id: "case-pump-share",
    set: "Case study",
    module: "PI-F",
    lesson: "shared-pump-flow",
    q: "A digital twin requests 18, 12 and 10 L/min for three cylinders. The pump delivers 30 L/min. What commands preserve the ratios?",
    answer:
      "The requests total 40 L/min. Multiply each by 30/40 to obtain 13.5, 9 and 7.5 L/min. The new commands conserve the available flow. This ideal allocator assumes the valves have enough pressure drop to deliver those commands.",
    followUps: [
      [
        "Give the first cylinder its full request instead. How should the other two share the rest proportionally?",
        "Divide 12 L/min in the ratio 12:10. That gives about 6.55 and 5.45 L/min.",
      ],
      [
        "Which signal should flag a shortage?",
        "Compare the total feasible supply with requested flow and report each branch’s delivered allocation to its local controller.",
      ],
    ],
  },
  {
    id: "case-rolling-radius",
    set: "Case study",
    module: "PI-A",
    lesson: "tire-slip-and-forces",
    q: "A wheel model predicts 15 m/s at its rim while the vehicle travels at 12 m/s. Using vehicle speed as the denominator, what is the drive slip?",
    answer:
      "The speed difference is 3 m/s. Dividing by 12 m/s gives positive slip of 0.25 or 25%. State the convention because dividing by the greater of the two speeds would instead give 20% for the very same motion.",
    followUps: [
      [
        "What happens at standstill under the stated convention?",
        "The denominator vanishes. Use a defined low-speed region and avoid treating an undefined ratio as a measurement.",
      ],
      [
        "How can a radius error mimic slip?",
        "Overestimating rolling radius inflates calculated rim speed even if the wheel rolls freely. Check the radius against an independent distance measurement.",
      ],
    ],
  },
  {
    id: "case-arc-target",
    set: "Case study",
    module: "PI-A",
    lesson: "path-tracking",
    q: "A path tracker sees a target 4 m ahead and 1 m left in the vehicle frame. What circular curvature takes a forward tangent at the origin through this point?",
    answer:
      "For a circle centred on the lateral axis, the curvature is 2y/(x² + y²). Here it is 2/17 ≈ 0.118 m⁻¹ to the left, corresponding to an 8.5 m radius. Use the squared straight-line distance to the target in the denominator.",
    followUps: [
      [
        "What steering angle does a 2.5 m kinematic bicycle model request?",
        "The road-wheel angle is arctan(2.5/8.5), about 16.4° to the left.",
      ],
      [
        "What if the target is reflected to the right?",
        "The lateral coordinate changes sign, so the magnitude stays fixed and the curvature reverses.",
      ],
    ],
  },
  {
    id: "case-encoder-band",
    set: "Case study",
    module: "PI-F",
    lesson: "hydraulic-position-control",
    q: "A virtual hydraulic slide measures position in 0.2 mm increments. The requested target is 7.1 mm and the nearest codes are 7.0 and 7.2 mm. Why might the valve alternate directions?",
    answer:
      "The digitized error jumps between +0.1 and −0.1 mm. There is no code at the target, so repeated integration can move the piston back and forth between codes. Check measured position, integral state and valve demand against an unquantized simulation.",
    followUps: [
      [
        "What tradeoff comes with a ±0.11 mm error band?",
        "Both neighbouring readings satisfy the band, reducing reversals. The true position can still differ from the displayed value by up to half a code for ideal rounding.",
      ],
      [
        "Could increasing the sampling rate create a missing position code?",
        "No. The position quantizer still has the same spacing. More frequent updates alone do not add resolution.",
      ],
    ],
  },
  {
    id: "case-marker-preview",
    set: "Case study",
    module: "PI-A",
    lesson: "preview-and-feedforward",
    q: "A virtual inspection cart detects a painted curve 9 m ahead at 6 m/s. Steering takes 0.35 s to respond. When should the steering command start if speed stays constant?",
    answer:
      "The cart reaches the curve in 9/6 = 1.5 s. Send the command 0.35 s earlier, or 1.15 s after detection. Use path distance to the curve. A straight-line range can underestimate time when the approach itself is curved.",
    followUps: [
      [
        "How does the timing change at 10 m/s?",
        "Arrival takes 0.9 s. The command starts 0.55 s after detection.",
      ],
      [
        "What if the speed changes during the approach?",
        "Update remaining path distance from motion measurements and recompute arrival from the planned speed profile.",
      ],
    ],
  },
  {
    id: "case-flex-peak",
    set: "Case study",
    module: "PI-B",
    lesson: "resonance-and-notch-filters",
    q: "An optical mount oscillates for 12 cycles in 0.4 s after a simulated impulse. Where would you start a notch investigation?",
    answer:
      "Twelve cycles in 0.4 s gives 30 Hz or about 188.5 rad/s. Check a frequency sweep near that peak and compare the response at several mount angles. The free oscillation frequency is a starting estimate because damping shifts the forced-response peak.",
    followUps: [
      [
        "What happens if 30 is entered into a filter expecting rad/s?",
        "The notch lands near 4.77 Hz and largely misses the observed mode.",
      ],
      [
        "What would make a narrow fixed notch unreliable?",
        "A moving resonant peak can leave the attenuation band. Compare suppression and phase margin across the measured range before choosing the width.",
      ],
    ],
  },
  // Classic textbook interview questions
  {
    id: "cl-margins",
    set: "Classic",
    module: "F-A",
    lesson: "nyquist-and-stability-margins",
    q: "What do gain margin and phase margin tell you, and what values do you target?",
    answer:
      "Gain margin is how much loop gain can rise before instability, read at the phase-crossover frequency. Phase margin is how much extra lag the loop tolerates at gain crossover. Typical targets are 45° to 60° of phase margin and at least 6 dB of gain margin. Phase margin divided by crossover frequency (in rad and rad/s) gives the delay margin.",
    followUps: [
      [
        "How does phase margin relate to overshoot?",
        "For a loop that behaves like second order, damping ratio ≈ PM/100 below about 65°, so 45° gives roughly ζ = 0.45 and about 20% overshoot.",
      ],
      [
        "Why are margins not enough on their own?",
        "They are single points. The curve can still pass close to −1 between them; check peak sensitivity Ms, ideally below 2.",
      ],
    ],
  },
  {
    id: "cl-nyquist",
    set: "Classic",
    module: "F-A",
    lesson: "nyquist-and-stability-margins",
    q: "State the Nyquist stability criterion.",
    answer:
      "Map the right-half-plane contour through the loop transfer function L(s). The number of unstable closed-loop poles Z equals the number of clockwise encirclements of −1, N, plus the number of unstable open-loop poles P: Z = N + P. For an open-loop stable plant, the closed loop is stable when the plot does not encircle −1.",
    followUps: [
      [
        "Why use Nyquist instead of computing closed-loop poles?",
        "It works directly on measured frequency-response data and with pure delays, and it shows how close you are to instability, not just whether you are stable.",
      ],
    ],
  },
  {
    id: "cl-root-locus",
    set: "Classic",
    module: "F-A",
    lesson: "root-locus",
    q: "What does adding a zero or a pole do to a root locus?",
    answer:
      "A zero attracts branches and reduces the number of asymptotes, pulling the locus left and allowing more gain before instability, which is why derivative or lead action helps. An added pole pushes branches right and adds asymptotes, reducing the stable gain range. Asymptote angles are (2k+1)·180°/(n−m) from the centroid (Σpoles − Σzeros)/(n−m).",
    followUps: [
      [
        "At what gain does 1/(s(s+2)(s+4)) go unstable?",
        "The characteristic equation is s³ + 6s² + 8s + K = 0. Routh gives instability at K = 48, crossing at ±j2.83 rad/s.",
      ],
    ],
  },
  {
    id: "cl-second-order",
    set: "Classic",
    module: "F-A",
    lesson: "first-and-second-order-responses",
    q: "Relate damping ratio and natural frequency to overshoot, settling time and rise time.",
    answer:
      "For a standard second-order system, overshoot depends only on ζ: Mp = exp(−ζπ/√(1−ζ²)). Settling time to 2% is about 4/(ζωn), peak time π/(ωn√(1−ζ²)) and rise time about 1.8/ωn. Anchors: ζ = 0.7 gives about 5%, 0.6 about 10%, 0.4 about 25% and 0.2 about 50% overshoot.",
    followUps: [
      [
        "Spec is under 10% overshoot and 2 s settling. What ζ and ωn?",
        "ζ ≥ 0.59 and ζωn ≥ 2, so ωn ≥ 3.4 rad/s.",
      ],
    ],
  },
  {
    id: "cl-type",
    set: "Classic",
    module: "F-B",
    lesson: "steady-state-error-and-system-type",
    q: "How do system type and the final value theorem determine steady-state error?",
    answer:
      "System type is the number of integrators in the loop. A type-0 loop has a finite step error of 1/(1+Kp); type 1 tracks a step with zero error and a ramp with error 1/Kv; type 2 tracks a ramp with zero error. The final value theorem, y(∞) = lim s→0 sY(s), gives these directly but is only valid for a stable closed loop.",
    followUps: [
      [
        "Why not just add more integrators?",
        "Each integrator adds 90° of lag, eroding phase margin and worsening windup and overshoot.",
      ],
    ],
  },
  {
    id: "cl-zn",
    set: "Classic",
    module: "PI-C",
    lesson: "pid-tuning-rules",
    q: "How do Ziegler–Nichols tuning rules work, and why are they considered aggressive?",
    answer:
      "The ultimate-gain method raises proportional gain until sustained oscillation, records Ku and period Tu, then sets PID gains from them (for example Kp = 0.6Ku, Ti = Tu/2, Td = Tu/8). They target quarter-amplitude decay, which means low damping and roughly 25% or more overshoot, and pushing a machine to oscillation is often unsafe. Modern rules such as SIMC or lambda tuning trade some speed for robustness.",
    followUps: [
      [
        "What would you do on a real machine instead?",
        "Run a bump test for gain, dead time and time constant, apply a robust rule such as SIMC, then refine using measured margins and disturbance tests.",
      ],
    ],
  },
  {
    id: "cl-dkick",
    set: "Classic",
    module: "PI-C",
    lesson: "derivative-kick-and-filtering",
    q: "What is derivative kick and how do you avoid it?",
    answer:
      "A setpoint step makes the error change instantly, so derivative action on error produces a large spike in the command. Apply the derivative to the measurement instead of the error, filter it with a first-order filter (time constant Td/N with N around 5 to 20), and use setpoint weighting for proportional action if needed.",
    followUps: [
      [
        "What does the derivative filter cost?",
        "Phase lead drops off above the filter corner, and a heavy filter adds lag. Choosing N is choosing how much noise you accept for damping.",
      ],
    ],
  },
  {
    id: "cl-ctrb-obsv",
    set: "Classic",
    module: "F-D",
    lesson: "controllability-and-observability",
    q: "What are controllability and observability, and how do you test them?",
    answer:
      "A system is controllable if the input can move the state anywhere in finite time, and observable if the state can be reconstructed from the outputs. For a linear model, check that [B AB … Aⁿ⁻¹B] and [C; CA; …; CAⁿ⁻¹] have full rank. Near-loss of rank matters in practice: a mode that is barely observable makes an estimator slow or noise-sensitive.",
    followUps: [
      [
        "What happens if you place observer poles for an unobservable mode?",
        "You cannot. That mode's estimate error evolves with its own dynamics, so it must be stable on its own (detectable).",
      ],
    ],
  },
  {
    id: "cl-kalman-qr",
    set: "Classic",
    module: "F-D",
    lesson: "tuning-q-and-r",
    q: "How do Q and R affect a Kalman filter?",
    answer:
      "Q is process-noise covariance (how much you distrust the model) and R is measurement-noise covariance (how much you distrust the sensor). Raising Q or lowering R increases the Kalman gain, so the filter follows measurements faster but passes more noise. Raising R or lowering Q smooths the estimate but makes it lag real changes. Tune by checking that innovations are zero-mean, white and consistent with their predicted covariance.",
    followUps: [
      [
        "The estimate is smooth but misses every transient. What do you check?",
        "Timestamps and units first, then whether Q is too small or R too large, then the motion model itself.",
      ],
    ],
  },
  {
    id: "cl-lqr-pole",
    set: "Classic",
    module: "AT-A",
    lesson: "linear-quadratic-regulation",
    q: "Why use LQR instead of pole placement?",
    answer:
      "Pole placement puts closed-loop poles where you choose but says nothing about actuator effort, and for multi-input systems the gain is not unique. LQR minimizes a weighted sum of state error and control effort, giving a unique gain with guaranteed robustness for full state feedback (at least 60° phase margin, gain can rise without limit or fall by half in each loop). You tune weights that correspond to engineering trade-offs instead of pole locations.",
    followUps: [
      [
        "Do LQR's margins survive an observer?",
        "No. With an estimator in the loop (LQG), the guaranteed margins can vanish, so check robustness of the combined design.",
      ],
    ],
  },
  {
    id: "cl-mpc",
    set: "Classic",
    module: "AT-A",
    lesson: "mpc-formulation",
    q: "When would you choose MPC over LQR or PID?",
    answer:
      "When constraints on inputs, rates or states dominate performance, when preview of future references or disturbances is available, or when multiple coupled inputs and outputs must be coordinated. MPC solves a constrained optimization every sample and applies only the first move. The costs are computation, the need for a good model and state estimate, and harder certification.",
    followUps: [
      [
        "How do you get offset-free tracking with MPC?",
        "Augment the model with a disturbance state estimated by the observer, and compute steady-state targets that cancel it.",
      ],
    ],
  },
  {
    id: "cl-discretize",
    set: "Classic",
    module: "F-C",
    lesson: "zoh-and-tustin-discretization",
    q: "Compare zero-order-hold and Tustin discretization, and explain aliasing.",
    answer:
      "ZOH discretization is exact for a plant driven by a held input, so it is the right model of the plant seen by a digital controller. Tustin (bilinear) maps the whole left half plane inside the unit circle and preserves stability, so it is common for converting a continuous controller, with frequency warping you can pre-correct at one frequency. Aliasing folds content above half the sample rate onto lower frequencies, so filter before sampling.",
    followUps: [
      [
        "How much delay does sampling add?",
        "A zero-order hold adds roughly half a sample period of effective delay, plus computation time.",
      ],
    ],
  },
  {
    id: "cl-cascade",
    set: "Classic",
    module: "F-B",
    lesson: "cascade-control",
    q: "Why must the inner loop of a cascade be faster than the outer loop?",
    answer:
      "The outer loop treats the closed inner loop as part of its plant. If the inner loop is at least 3 to 5 times faster, it looks like a near-unity gain to the outer loop and rejects its own disturbances before they propagate. A slow inner loop adds lag that erodes the outer loop's phase margin. Tune inside out: current, then velocity, then position.",
    followUps: [
      [
        "What breaks cascade control in practice?",
        "Inner-loop saturation. When the inner loop is limited, the outer loop's integrator winds up unless the limit is passed back to it.",
      ],
    ],
  },
  {
    id: "cl-smith",
    set: "Classic",
    module: "PI-C",
    lesson: "smith-predictor",
    q: "What is a Smith predictor and when does it help?",
    answer:
      "For a plant with long dead time, a Smith predictor runs an internal model without the delay so the controller can act on a predicted output, then corrects with the difference between the measured output and the delayed model output. It lets you tune as if the delay were absent, but it is sensitive to errors in the delay and model gain, and it does not speed up rejection of disturbances entering at the plant input.",
    followUps: [
      [
        "What if the delay estimate is wrong by 20%?",
        "The prediction mismatch reappears as an unmodeled delay in the loop and can destabilize an aggressively tuned controller, so detune or add robustness.",
      ],
    ],
  },
  {
    id: "cl-rhp-zero",
    set: "Classic",
    module: "F-B",
    lesson: "the-bode-integral",
    q: "Why do right-half-plane zeros and time delay limit achievable bandwidth?",
    answer:
      "Both add phase lag without reducing gain, and feedback cannot remove them. A right-half-plane zero at z limits useful crossover to roughly z/2, and a delay θ limits it to roughly 1/θ. Pushing bandwidth beyond that causes large undershoot or instability. The Bode sensitivity integral adds that pushing sensitivity down in one band raises it in another.",
    followUps: [
      [
        "How do you recognize a right-half-plane zero on a step response?",
        "The response starts in the wrong direction before settling to the correct final value.",
      ],
    ],
  },
];

/** Full spoken answer plus follow-ups as one text block for cards and exports. */
export const bankAnswer = (b: BankQuestion) =>
  [b.answer, ...b.followUps.map(([q, a]) => `Follow-up: ${q} ${a}`)].join(
    "\n\n",
  );

/** Auto-generated lesson cards ("<title> — what would you look for in a test?") stay in lesson checks only. */
export const isTemplateCard = (q: string) =>
  q.endsWith(" — what would you look for in a test?");

export const bankFor = (module: string, lesson: string) =>
  bankQuestions.filter((b) => b.module === module && b.lesson === lesson);
