import Link from "next/link";
import { ArrowRight, FileCheck2, Gauge, RadioTower, SlidersHorizontal } from "lucide-react";
import { LabCard } from "@/components/LabCard";
import { labRoadmap } from "@/lib/labs";

const fieldSignals = [
  { icon: RadioTower, title: "Command is not motion", text: "Labs separate requested torque, actuator feedback, filtered measurement, and actual machine state." },
  { icon: Gauge, title: "Limits matter", text: "Saturation, delay, load steps, and inertia are first-class conditions instead of footnotes." },
  { icon: FileCheck2, title: "Validation mindset", text: "Every lab ends with metrics and practical evidence a controls engineer would put in a report." }
];

export default function HomePage() {
  return (
    <div>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-20">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-signal">Field-tested practical controls</p>
            <h1 className="mt-4 max-w-4xl text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
              Interactive labs that teach controls engineers how real machines behave outside the textbook.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-steel">
              Field Controls Lab focuses on the failures that show up in logs: actuator delay, saturation, noisy feedback, filtering lag, load disturbance, and command-vs-feedback mismatch.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/labs/real-world-pid" className="inline-flex items-center gap-2 rounded-md bg-signal px-4 py-3 text-sm font-semibold text-white hover:bg-red-700">
                Start the MVP lab <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/pricing" className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-ink hover:bg-slate-50">
                View project packs
              </Link>
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-panel p-5 shadow-card">
            <div className="rounded-md bg-ink p-4 text-slate-100">
              <div className="flex items-center justify-between border-b border-white/10 pb-3 text-sm">
                <span>validation_run_014.csv</span>
                <span className="text-copper">load step detected</span>
              </div>
              <div className="mt-5 space-y-3">
                {["target", "actual speed", "actuator feedback", "raw command"].map((label, index) => (
                  <div key={label}>
                    <div className="mb-1 flex justify-between text-xs text-slate-300">
                      <span>{label}</span>
                      <span>{index === 2 ? "lagging" : "tracking"}</span>
                    </div>
                    <div className="h-2 rounded bg-white/10">
                      <div
                        className="h-2 rounded bg-signal"
                        style={{ width: `${index === 2 ? 58 : 78 - index * 7}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 grid grid-cols-3 gap-3 text-center text-xs">
                <div className="rounded bg-white/10 p-3"><b className="block text-base text-white">8.4%</b>overshoot</div>
                <div className="rounded bg-white/10 p-3"><b className="block text-base text-white">1.9s</b>settle</div>
                <div className="rounded bg-white/10 p-3"><b className="block text-base text-white">12%</b>saturated</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          {fieldSignals.map((item) => (
            <div key={item.title} className="rounded-lg border border-slate-200 bg-white p-5">
              <item.icon className="h-6 w-6 text-signal" aria-hidden="true" />
              <h2 className="mt-4 font-semibold text-ink">{item.title}</h2>
              <p className="mt-2 text-sm leading-6 text-steel">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1800px] px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-signal">Learning roadmap</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">Ten labs built around real machine failure modes</h2>
          </div>
          <SlidersHorizontal className="h-6 w-6 text-steel" aria-hidden="true" />
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {labRoadmap.slice(0, 6).map((lab) => (
            <LabCard
              key={lab.slug}
              title={lab.title}
              description={lab.summary}
              href={`/labs/${lab.slug}`}
              status={lab.status}
              level={lab.level}
              tags={lab.concepts.slice(0, 4)}
            />
          ))}
        </div>
        <Link href="/labs" className="mt-6 inline-flex items-center gap-2 rounded-md bg-ink px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800">
          View all 10 labs <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
