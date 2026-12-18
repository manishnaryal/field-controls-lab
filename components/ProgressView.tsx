"use client";
import Link from "next/link";
import { useState } from "react";
import {
  clearStudy,
  percent,
  Ring,
  useStudy,
  useStorageWarning,
} from "./progress";
import { route, type CourseModule } from "@/lib/course";
export function ProgressView({ modules }: { modules: CourseModule[] }) {
  const warning = useStorageWarning();
  const [cleared, setCleared] = useState(false);
  const s = useStudy(),
    all = modules.flatMap((m) => m.lessons),
    weak = all.filter(
      (l) =>
        s.scores[l.id] < 100 ||
        Object.entries(s.deck).some(
          ([key, v]) => key.startsWith(l.id + "-") && v.level === 0,
        ),
    );
  return (
    <div className="shell study">
      <Link className="text-link" href="/">
        ← Course map
      </Link>
      <h1>My progress</h1>
      <p className="lede">
        {s.done.length} of {all.length} activities complete.{" "}
        {warning || "Scores and review dates are saved in this browser."}
      </p>
      <Link className="text-link mb-6" href="/library">
        Textbook curriculum · {s.studied?.length || 0} readings complete ·{" "}
        {s.solved?.length || 0} problems solved →
      </Link>
      <div className="two-col">
        <div className="surface">
          {modules.map((m) => (
            <Link
              className={"row tone" + m.track}
              key={m.id}
              href={"/course/" + m.id}
            >
              <Ring value={percent(m.lessons, s.done)} />
              {m.title}
              <small>
                {s.scores[m.id] === undefined
                  ? ""
                  : s.scores[m.id] + "% quiz · "}
                {m.lessons.filter((l) => s.done.includes(l.id)).length}/
                {m.lessons.length}
              </small>
            </Link>
          ))}
        </div>
        <aside>
          <div className="surface">
            <h3>Topics to review</h3>
            {weak.length ? (
              weak.map((l) => (
                <Link key={l.id} className="row" href={route(l)}>
                  {l.title}
                  <small>
                    {s.scores[l.id] === undefined
                      ? "Review"
                      : s.scores[l.id] + "%"}
                  </small>
                </Link>
              ))
            ) : (
              <p>Missed questions will appear here.</p>
            )}
            <Link className="text-link mt-4" href="/practice?mode=cards">
              Review flashcards →
            </Link>
          </div>
          <section className="surface mt-5">
            <h3>Data on this device</h3>
            <p>
              Anyone using this browser profile can see your progress. Clearing
              it removes scores, answers, study history, settings and review
              dates for this site.
            </p>
            <button
              className="text-link"
              type="button"
              onClick={() => {
                if (
                  window.confirm(
                    "Permanently clear this course’s progress in this browser? This cannot be undone.",
                  )
                )
                  setCleared(clearStudy());
              }}
            >
              Clear course progress
            </button>
            {cleared && !warning && (
              <p role="status">Course progress cleared.</p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
