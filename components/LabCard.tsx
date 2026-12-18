import Link from "next/link";
import { ArrowRight, Gauge, LineChart, Wrench } from "lucide-react";

type LabCardProps = {
  title: string;
  description: string;
  href: string;
  status: string;
  tags: string[];
  level?: string;
};

export function LabCard({ title, description, href, status, tags, level }: LabCardProps) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-6 shadow-card">
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-md bg-signal/10 text-signal">
          <Wrench className="h-5 w-5" aria-hidden="true" />
        </div>
        <span className="rounded-full border border-copper/30 bg-copper/10 px-3 py-1 text-xs font-semibold text-copper">
          {status}
        </span>
      </div>
      {level && <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-signal">{level}</p>}
      <h2 className="mt-5 text-xl font-semibold tracking-tight text-ink">{title}</h2>
      <p className="mt-3 text-sm leading-6 text-steel">{description}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span key={tag} className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
            {tag}
          </span>
        ))}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3 text-xs text-steel">
        <span className="flex items-center gap-2"><Gauge className="h-4 w-4" /> Field metrics</span>
        <span className="flex items-center gap-2"><LineChart className="h-4 w-4" /> Live plots</span>
      </div>
      <Link href={href} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-signal hover:text-ink">
        Run the lab <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </article>
  );
}
