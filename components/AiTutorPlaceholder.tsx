import { Bot, Lock } from "lucide-react";

export function AiTutorPlaceholder() {
  return (
    <section className="rounded-lg border border-dashed border-slate-300 bg-white p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-slate-100 text-steel">
          <Bot className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-ink">AI tutor placeholder</h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-steel">
              <Lock className="h-3 w-3" /> API not connected
            </span>
          </div>
          <p className="mt-2 text-sm leading-6 text-steel">
            Future tutor prompts will inspect the plots, call out saturation or delay patterns, and ask for validation evidence before recommending gain changes.
          </p>
          <div className="mt-4 rounded-md bg-panel p-3 text-sm text-steel">
            Try asking later: “Why does my actuator trace lag the command after the disturbance step?”
          </div>
        </div>
      </div>
    </section>
  );
}
