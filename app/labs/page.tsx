import Link from "next/link";
import { LabCard } from "@/components/LabCard";
import { getLabsForLevel, labLevels, labRoadmap } from "@/lib/labs";

const masterLab = labRoadmap.find((lab) => lab.slug === "real-world-pid");

export default function LabsPage() {
  return (
    <div className="mx-auto max-w-[1800px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-signal">Labs</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink">
            A practical controls learning path built around real machine behavior.
          </h1>
          <p className="mt-4 text-lg leading-8 text-steel">
            Ten labs move from basic feedback to field autonomy. Each module is framed around plots, actuator feedback, disturbances, validation checks, and the decisions a controls engineer makes in the field.
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-wide text-steel">Roadmap</p>
          <p className="mt-1 text-3xl font-semibold text-ink">{labRoadmap.length}</p>
          <p className="text-sm text-steel">labs planned</p>
        </div>
      </div>

      {masterLab && (
        <section className="mt-8 rounded-lg border-2 border-signal bg-white p-6 shadow-card">
          <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-signal">Master Lab</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">{masterLab.title}</h2>
              <p className="mt-3 max-w-4xl text-sm leading-6 text-steel">
                The master lab is the main sandbox: choose plants, controllers, field scenarios, machine effects, and validation checks in one interactive workspace.
              </p>
            </div>
            <Link href="/labs/real-world-pid" className="inline-flex rounded-md bg-signal px-4 py-3 text-sm font-semibold text-white hover:bg-red-700">
              Open Master Lab
            </Link>
          </div>
        </section>
      )}

      <div className="mt-8 grid gap-3 md:grid-cols-5">
        {labLevels.map((level) => (
          <Link key={level.slug} href={`/labs/levels/${level.slug}`} className="rounded-lg border border-slate-200 bg-white p-4 text-sm font-semibold text-ink hover:border-signal hover:text-signal">
            {level.title}
          </Link>
        ))}
      </div>

      <div className="mt-10 space-y-10">
        {labLevels.map((level) => {
          const labs = getLabsForLevel(level).filter((lab) => lab.slug !== "real-world-pid");
          return (
            <section key={level.slug} id={level.slug}>
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-signal">{level.title}</p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight text-ink">{level.subtitle}</h2>
                  <p className="mt-2 max-w-4xl text-sm leading-6 text-steel">{level.scope}</p>
                </div>
                <Link href={`/labs/levels/${level.slug}`} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-ink hover:bg-slate-50">
                  Level overview
                </Link>
              </div>
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {labs.map((lab) => (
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
            </section>
          );
        })}
      </div>
    </div>
  );
}
