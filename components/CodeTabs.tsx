"use client";

import { useState } from "react";
import { Code2 } from "lucide-react";

const snippets = {
  python: `dt = 0.01
omega = 0.0
integral = 0.0
previous_error = 0.0

for k in range(int(5 / dt)):
    measured = low_pass_filter(omega + sensor_noise())
    error = target - measured
    integral = clamp(integral + error * dt, -60, 60)
    derivative = (error - previous_error) / dt

    raw_command = kp * error + ki * integral + kd * derivative
    command = clamp(raw_command, -sat_limit, sat_limit)
    actuator = actuator_lag(delay_buffer.push(command))
    load = load_step if k * dt > 1.0 else 0.0
    omega += ((K * actuator - b * omega - load) / J) * dt
    previous_error = error`,
  octave: `dt = 0.01;
omega = 0;
integral = 0;
previousError = 0;

for k = 1:round(5 / dt)
    measured = lowPassFilter(omega + sensorNoise());
    error = target - measured;
    integral = min(max(integral + error * dt, -60), 60);
    derivative = (error - previousError) / dt;

    rawCommand = kp * error + ki * integral + kd * derivative;
    command = min(max(rawCommand, -satLimit), satLimit);
    actuator = actuatorLag(delayBufferPush(command));
    load = double(k * dt > 1.0) * loadStep;
    omega = omega + ((K * actuator - b * omega - load) / J) * dt;
    previousError = error;
end`
};

export function CodeTabs() {
  const [activeTab, setActiveTab] = useState<"python" | "octave">("python");

  return (
    <section className="min-w-0 rounded-lg border border-slate-200 bg-white shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
        <div className="flex items-center gap-2">
          <Code2 className="h-5 w-5 text-signal" aria-hidden="true" />
          <h3 className="font-semibold text-ink">PID loop pseudocode</h3>
        </div>
        <div className="flex rounded-md border border-slate-200 bg-slate-50 p-1">
          {(["python", "octave"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              aria-pressed={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-sm px-3 py-1.5 text-sm font-semibold capitalize ${activeTab === tab ? "bg-white text-ink shadow-xs" : "text-steel"}`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>
      <p className="px-4 pt-3 text-sm text-steel">
        This outline assumes a plant model, sensor and delay buffer. The helpers
        represent simulation steps and are not included in this snippet.
      </p>
      <pre tabIndex={0} className="m-4 overflow-x-auto rounded-md bg-ink text-sm leading-6 text-slate-100">
        <code className="block min-w-max p-4">{snippets[activeTab]}</code>
      </pre>
    </section>
  );
}
