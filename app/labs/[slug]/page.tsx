import Link from "next/link";
import type { ComponentType } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, FileText, LineChart, Lock, RadioTower, Wrench } from "lucide-react";
import { getLabBySlug, labLevels, labRoadmap } from "@/lib/labs";

type LabDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return labRoadmap
    .filter((lab) => lab.slug !== "real-world-pid")
    .map((lab) => ({ slug: lab.slug }));
}

export async function generateMetadata({ params }: LabDetailPageProps) {
  const { slug } = await params;
  const lab = getLabBySlug(slug);

  if (!lab) return {};

  return {
    title: `${lab.title} | Field Controls Lab`,
    description: lab.summary
  };
}

export default async function LabDetailPage({ params }: LabDetailPageProps) {
  const { slug } = await params;
  const lab = getLabBySlug(slug);

  if (!lab || lab.slug === "real-world-pid") notFound();
  const parentLevel = labLevels.find((level) => level.labSlugs.includes(lab.slug));

  return (
    <div className="mx-auto max-w-[1800px] px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/labs" className="inline-flex items-center gap-2 text-sm font-semibold text-steel hover:text-ink">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to labs
      </Link>

      <section className="mt-6 rounded-lg border border-slate-200 bg-white p-6 shadow-card">
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-signal/10 px-3 py-1 text-xs font-semibold text-signal">{lab.level}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-steel">
                <Lock className="h-3 w-3" aria-hidden="true" />
                {lab.status}
              </span>
            </div>
            {parentLevel && (
              <Link href={`/labs/levels/${parentLevel.slug}`} className="mt-4 inline-flex text-sm font-semibold text-signal hover:text-ink">
                View level scope
              </Link>
            )}
            <h1 className="mt-4 max-w-5xl text-4xl font-semibold tracking-tight text-ink">{lab.title}</h1>
            <p className="mt-4 max-w-4xl text-lg leading-8 text-steel">{lab.summary}</p>
            <div className="mt-6 rounded-lg border border-copper/30 bg-copper/10 p-4">
              <p className="text-sm font-semibold text-ink">Engineering challenge</p>
              <p className="mt-2 text-sm leading-6 text-steel">{lab.challenge}</p>
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-ink p-5 text-white">
            <p className="text-xs font-semibold uppercase tracking-wide text-copper">Future interactive module</p>
            <div className="mt-5 space-y-4">
              <StatusRow icon={LineChart} label="Plots" value="target, actual, command, feedback" />
              <StatusRow icon={RadioTower} label="Signals" value={lab.fieldSignals.slice(0, 3).join(", ")} />
              <StatusRow icon={Wrench} label="Controllers" value={lab.controllers.slice(0, 3).join(", ")} />
              <StatusRow icon={FileText} label="Output" value="validation report checklist" />
            </div>
            <Link href="/labs/real-world-pid" className="mt-6 inline-flex w-full items-center justify-center rounded-md bg-signal px-4 py-3 text-sm font-semibold text-white hover:bg-red-700">
              Try current interactive lab
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-5 lg:grid-cols-3">
        <DetailPanel title="Learning Outcome" items={[lab.outcome]} />
        <DetailPanel title="Target Users" items={lab.targetUsers} />
        <DetailPanel title="Controller Set" items={lab.controllers} />
      </section>

      <section className="mt-6 grid gap-5 lg:grid-cols-3">
        <DetailPanel title="Core Concepts" items={lab.concepts} />
        <DetailPanel title="Real Machine Effects" items={lab.machineEffects} />
        <DetailPanel title="Field Signals" items={lab.fieldSignals} />
      </section>

      <section className="mt-6 rounded-lg border border-slate-200 bg-white p-6 shadow-card">
        <p className="text-sm font-semibold uppercase tracking-wide text-signal">Build Plan</p>
        <div className="mt-5 grid gap-4 md:grid-cols-4">
          {["Plant model", "Controller comparison", "Scenario presets", "Validation report"].map((step, index) => (
            <div key={step} className="rounded-lg border border-slate-200 bg-panel p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-steel">Step {index + 1}</p>
              <p className="mt-2 font-semibold text-ink">{step}</p>
              <p className="mt-2 text-sm leading-6 text-steel">
                {index === 0 && "Define dynamics and field effects for the machine behavior."}
                {index === 1 && "Let users compare practical control strategies on one plant."}
                {index === 2 && "Inject the failure modes engineers see in real logs."}
                {index === 3 && "Score the tune with metrics and report-ready evidence."}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function DetailPanel({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-card">
      <h2 className="font-semibold text-ink">{title}</h2>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <p key={item} className="flex gap-2 text-sm leading-6 text-steel">
            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-emerald-600" aria-hidden="true" />
            {item}
          </p>
        ))}
      </div>
    </section>
  );
}

function StatusRow({
  icon: Icon,
  label,
  value
}: {
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 h-5 w-5 flex-none text-copper" aria-hidden={true} />
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
        <p className="mt-1 text-sm leading-5 text-slate-100">{value}</p>
      </div>
    </div>
  );
}
