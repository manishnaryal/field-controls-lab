import { CheckCircle2, CircleAlert } from "lucide-react";

type MetricCardProps = {
  label: string;
  value: string;
  helper: string;
  good?: boolean;
};

export function MetricCard({ label, value, helper, good }: MetricCardProps) {
  const Icon = good ? CheckCircle2 : CircleAlert;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-steel">{label}</p>
        <Icon className={good ? "h-4 w-4 text-emerald-600" : "h-4 w-4 text-copper"} aria-hidden="true" />
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-ink">{value}</p>
      <p className="mt-1 text-xs leading-5 text-steel">{helper}</p>
    </div>
  );
}
