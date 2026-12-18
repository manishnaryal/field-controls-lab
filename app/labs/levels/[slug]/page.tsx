import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, GraduationCap, Target } from "lucide-react";
import { LabCard } from "@/components/LabCard";
import { getLabsForLevel, getLevelBySlug, labLevels } from "@/lib/labs";

type LevelPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return labLevels.map((level) => ({ slug: level.slug }));
}

export async function generateMetadata({ params }: LevelPageProps) {
  const { slug } = await params;
  const level = getLevelBySlug(slug);

  if (!level) return {};

  return {
    title: `${level.title} | Field Controls Lab`,
    description: level.scope
  };
}

export default async function LevelPage({ params }: LevelPageProps) {
  const { slug } = await params;
  const level = getLevelBySlug(slug);

  if (!level) notFound();

  const labs = getLabsForLevel(level);
  const focusedLabs = labs.filter((lab) => lab.slug !== "real-world-pid");
  const includesMaster = labs.some((lab) => lab.slug === "real-world-pid");

  return (
    <div className="mx-auto max-w-[1800px] px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/labs" className="inline-flex items-center gap-2 text-sm font-semibold text-steel hover:text-ink">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to labs
      </Link>

      <section className="mt-6 rounded-lg border border-slate-200 bg-white p-6 shadow-card">
        <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-signal">Learning level</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink">{level.title}</h1>
            <p className="mt-3 text-xl font-semibold text-steel">{level.subtitle}</p>
            <p className="mt-5 max-w-5xl text-lg leading-8 text-steel">{level.scope}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-ink p-5 text-white">
            <div className="flex items-center gap-3">
              <GraduationCap className="h-6 w-6 text-copper" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Scope</p>
                <p className="font-semibold">{focusedLabs.length} focused lab{focusedLabs.length === 1 ? "" : "s"}</p>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              {level.outcomes.map((outcome) => (
                <p key={outcome} className="flex gap-2 text-sm leading-6 text-slate-100">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-emerald-400" aria-hidden="true" />
                  {outcome}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {includesMaster && (
        <section className="mt-6 rounded-lg border-2 border-signal bg-white p-5 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-signal">Master Lab Companion</p>
              <h2 className="mt-1 text-xl font-semibold text-ink">Use the Master Lab as the sandbox for this level.</h2>
              <p className="mt-2 text-sm leading-6 text-steel">
                The Master Lab lets users vary plants, controllers, field effects, and validation scenarios while the individual labs provide focused lessons.
              </p>
            </div>
            <Link href="/labs/real-world-pid" className="rounded-md bg-signal px-4 py-3 text-sm font-semibold text-white hover:bg-red-700">
              Open Master Lab
            </Link>
          </div>
        </section>
      )}

      <section className="mt-8">
        <div className="mb-4 flex items-center gap-2">
          <Target className="h-5 w-5 text-signal" aria-hidden="true" />
          <h2 className="text-2xl font-semibold tracking-tight text-ink">Individual labs in this level</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {focusedLabs.map((lab) => (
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
    </div>
  );
}
