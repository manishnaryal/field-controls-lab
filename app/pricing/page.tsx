import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-sm font-semibold uppercase tracking-wide text-signal">Pricing</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink">Start with the free lab. Build toward project packs.</h1>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-2xl font-semibold text-ink">Free MVP Labs</h2>
          <p className="mt-2 text-steel">Interactive simulations, metrics, code references, and field explanations.</p>
          <p className="mt-6 text-4xl font-semibold text-ink">$0</p>
          <Link href="/labs/real-world-pid" className="mt-6 inline-flex rounded-md bg-ink px-4 py-3 text-sm font-semibold text-white">
            Open free lab
          </Link>
        </section>
        <section className="rounded-lg border-2 border-signal bg-white p-6 shadow-card">
          <p className="text-sm font-semibold uppercase tracking-wide text-signal">Preview</p>
          <h2 className="mt-2 text-2xl font-semibold text-ink">Real-World PID Project Pack</h2>
          <p className="mt-2 text-steel">Future paid pack with guided validation reports, datasets, tuning worksheets, and implementation templates.</p>
          <p className="mt-6 text-4xl font-semibold text-ink">TBD</p>
          <ul className="mt-6 space-y-3 text-sm text-steel">
            {["Command-vs-feedback review", "Saturation and anti-windup cases", "Python and MATLAB project files", "Validation report template"].map((item) => (
              <li key={item} className="flex gap-2"><CheckCircle2 className="h-5 w-5 text-emerald-600" /> {item}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
