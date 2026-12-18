import { catalog } from "@/lib/load-course";
import { LabIndex } from "@/components/LabIndex";
import Link from "next/link";
import { LabCard } from "@/components/LabCard";
import { getLabsForLevel, labLevels } from "@/lib/labs";

export default function LabsPage() {
  return (
    <>
      <LabIndex modules={catalog()} />
      <div className="shell pb-14">
        <h2 className="text-2xl font-semibold tracking-tight">
          Machine lab roadmap
        </h2>
        <div className="mt-8 grid gap-3 md:grid-cols-5">
          {labLevels.map((level) => (
            <Link
              key={level.slug}
              href={`/labs/levels/${level.slug}`}
              className="rounded-lg border border-slate-200 bg-white p-4 text-sm font-semibold text-ink hover:border-signal hover:text-signal"
            >
              {level.title}
            </Link>
          ))}
        </div>

        <div className="mt-10 space-y-10">
          {labLevels.map((level) => {
            const labs = getLabsForLevel(level).filter(
              (lab) => lab.slug !== "real-world-pid",
            );
            return (
              <section key={level.slug} id={level.slug}>
                <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-wide text-signal">
                      {level.title}
                    </p>
                    <h2 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
                      {level.subtitle}
                    </h2>
                    <p className="mt-2 max-w-4xl text-sm leading-6 text-steel">
                      {level.scope}
                    </p>
                  </div>
                  <Link
                    href={`/labs/levels/${level.slug}`}
                    className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-ink hover:bg-slate-50"
                  >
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
    </>
  );
}
