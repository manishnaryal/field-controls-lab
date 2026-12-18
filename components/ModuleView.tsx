"use client";
import { Fragment, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  Circle,
  CheckCircle2,
  BookOpen,
  Printer,
} from "lucide-react";
import {
  definitions,
  tracks,
  route,
  library,
  num,
  type CourseModule,
  type Lesson,
} from "@/lib/course";
import { Checks, Calculation } from "./Checks";
import { useStudy, Ring, percent } from "./progress";
const refresherGroups: Record<number, string> = {
  1: "Maths for measurements and graphs",
  6: "Physics of moving machines",
  11: "Models, data and decisions",
};

export function ModuleView({
  moduleInfo: m,
  studies,
  quiz,
  data,
}: {
  moduleInfo: CourseModule;
  quiz?: boolean;
  studies: React.ReactNode;
  data: Lesson[];
}) {
  const [step, setStep] = useState(quiz ? 2 : 0);
  const { done, scores, path } = useStudy();
  const track = path?.includes(m.id) ? path : definitions.map((d) => d.id);
  const following = track[track.indexOf(m.id) + 1];
  const next = data.find((l) => !done.includes(l.id));
  return (
    <div className={"shell study tone" + m.track}>
      <div className="crumb">
        <Link href="/">Course map</Link>
        <ChevronRight />
        {tracks[m.track]}
        <ChevronRight />
        {m.id}
      </div>
      <div className="two-col">
        <article>
          <div className="between">
            <h1>{m.title}</h1>
            <Ring value={percent(data, done)} />
          </div>
          <p className="lede">{m.goal}</p>
          <div className="actions">
            {next && (
              <Link href={route(next)} className="btn">
                {next.order === 1 ? "Start module" : "Continue module"}{" "}
                <ArrowRight size={17} />
              </Link>
            )}
            <Link className="btn outline-btn" href={"/cheat-sheets/" + m.id}>
              <Printer size={16} />
              Cheat sheet
            </Link>
          </div>
          {m.id === "F-0" && (
            <Link className="text-link mt-4" href="/course/F-A">
              Go straight to Classical control <ArrowRight size={16} />
            </Link>
          )}
          <div className="tabs" id="module-quiz">
            {["Lessons", "Problem set", "Module quiz"].map((v, i) => (
              <button
                key={v}
                aria-pressed={step === i}
                onClick={() => setStep(i)}
              >
                {v}
              </button>
            ))}
          </div>
          <div className="surface">
            {step === 0 ? (
              data.map((l) => (
                <Fragment key={l.id}>
                  {m.id === "F-0" && refresherGroups[l.order] && (
                    <h3 className="refresher-group">
                      {refresherGroups[l.order]}
                    </h3>
                  )}
                  <Link className="row" href={route(l)}>
                    {done.includes(l.id) ? (
                      <CheckCircle2 color="#059375" size={18} />
                    ) : (
                      <Circle size={17} color="#a4b2c7" />
                    )}
                    <span className="muted">
                      {m.id === "PI-E"
                        ? num(l)
                        : String(l.order).padStart(2, "0")}
                    </span>
                    {l.title}
                    <small>{l.minutes} min</small>
                    <ChevronRight />
                  </Link>
                </Fragment>
              ))
            ) : step === 1 ? (
              data.map((l) => (
                <section key={l.id}>
                  <h3>
                    {l.order}. {l.title}
                  </h3>
                  <Calculation l={l} exercise />
                </section>
              ))
            ) : (
              <>
                <p>
                  Missed concepts go straight into your review deck.{" "}
                  {scores[m.id] !== undefined &&
                    "Last score " + scores[m.id] + "%"}
                </p>
                <Checks data={data} id={m.id} />
                <Link
                  href={following ? "/course/" + following : "/"}
                  className="text-link mt-6"
                >
                  {following
                    ? "Next module · " +
                      definitions.find((d) => d.id === following)?.title
                    : "Back to course map"}{" "}
                  →
                </Link>
              </>
            )}
          </div>
          {studies}
        </article>
        <aside>
          <div className="surface">
            <h3>Suggested prerequisites</h3>
            {m.prereq.length ? (
              m.prereq.map((i) => (
                <Link href={"/course/" + i} className="row" key={i}>
                  <span className="tag">{i}</span>
                  {definitions.find((x) => x.id === i)?.title}
                </Link>
              ))
            ) : (
              <p>Start here. No earlier modules required.</p>
            )}
            <h3 className="mt-6">Reading list</h3>
            {m.books.map((b) => (
              <Link key={b} href={"/library#" + b} className="row">
                <BookOpen size={16} />
                {b} · {library[b]}
              </Link>
            ))}
            <Link href={"/practice?module=" + m.id} className="text-link mt-6">
              Practice interview questions <ArrowRight size={16} />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
