export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-sm font-semibold uppercase tracking-wide text-signal">About</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink">A controls learning platform for engineers who have to make machines behave.</h1>
      <div className="mt-8 space-y-5 text-lg leading-8 text-steel">
        <p>
          Field Controls Lab is for mechanical engineers moving into controls, embedded engineers, robotics learners, vehicle-control engineers, field-test engineers, and anyone preparing for practical controls work.
        </p>
        <p>
          The focus is not another generic PID tutorial. The focus is the real operating envelope: actuator delay, saturation, noisy sensors, filtering lag, command-vs-feedback mismatch, load disturbance, and validation evidence.
        </p>
        <p>
          The product will grow into a library of labs and project packs that connect simulation, logs, code, plots, and report-ready conclusions.
        </p>
      </div>
    </div>
  );
}
