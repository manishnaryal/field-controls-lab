"use client";
import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronRight,
  FlaskConical,
  Clock3,
  BookOpen,
} from "lucide-react";
import {
  route,
  num,
  scenario,
  library,
  type CourseModule,
  type Lesson,
} from "@/lib/course";
import { Checks, Calculation } from "./Checks";
import { useStudy, save } from "./progress";
import { Widget } from "./Widget";
import { MiniDiagram } from "./Plot";
const names = [
  "The problem",
  "Learning objectives",
  "Intuition",
  "Interactive lab",
  "The math",
  "Worked example",
  "Professor’s notes",
  "Field reality",
  "Check yourself",
  "Interview & reading",
];
const anchors = [
  "problem",
  "goals",
  "intuition",
  "lab",
  "math",
  "example",
  "notes",
  "field",
  "check",
  "interview",
];
export function LessonView({
  l,
  modules,
  children,
}: {
  l: Lesson;
  modules: CourseModule[];
  children: ReactNode;
}) {
  const { done, revision, path } = useStudy();
  const m = modules.find((x) => x.id === l.module)!,
    complete = done.includes(l.id);
  const nextModule = path?.includes(m.id)
    ? modules.find((x) => x.id === path[path.indexOf(m.id) + 1])
    : modules[modules.indexOf(m) + 1];
  const next =
    m.lessons[m.lessons.findIndex((x) => x.id === l.id) + 1] ??
    nextModule?.lessons[0];
  useEffect(() => {
    save({ last: l.id });
  }, [l.id]);
  const book = l.reading.split(" ")[0];
  const blocks = [
    <p key="p" className="lede">
      {l.problem}
    </p>,
    <ul key="g">
      {l.objectives.map((o) => (
        <li key={o}>{o}</li>
      ))}
    </ul>,
    <div key="i">
      <p>{l.intuition}</p>
      <MiniDiagram l={l} />
    </div>,
    <Widget l={l} key={l.id} />,
    <div key="m">
      <div className="formula">{l.formula}</div>
      {revision ? (
        <details>
          <summary>Show derivation</summary>
          {children}
        </details>
      ) : (
        children
      )}
    </div>,
    <Calculation key="e" l={l} />,
    <p key="n">{l.note}</p>,
    <div key="f">
      <p>{l.field}</p>
      <Link className="text-link" href={scenario(l.module)}>
        <FlaskConical size={17} />
        Open Master Lab
      </Link>
      {l.id === "r8" && (
        <Link className="text-link ml-5" href="/course/PI-C/anti-windup">
          PI-C · Anti-windup
        </Link>
      )}
    </div>,
    <Checks key="q" id={l.id} data={[l]} />,
    <div key="r">
      {l.cards.map((c) => (
        <details key={c.q}>
          <summary>{c.q}</summary>
          <p>
            {c.answer} {c.why}
          </p>
        </details>
      ))}
      <Link className="reading" href={"/library#" + book}>
        <BookOpen size={19} />
        <span>
          {l.reading}
          <br />
          {library[book]}
        </span>
      </Link>
    </div>,
  ];
  return (
    <div className={"shell study tone" + m.track}>
      <div className="crumb">
        <Link href="/">Course map</Link>
        <ChevronRight />
        <Link href={"/course/" + m.id}>{m.title}</Link>
        <ChevronRight />
        {num(l)}
      </div>
      <div className="two-col">
        <article>
          <div className="between">
            <span className="meta">
              <span className="tag">{num(l)}</span>
              <Clock3 />
              {revision ? 3 : l.minutes} min
            </span>
            <button
              role="switch"
              aria-checked={!!revision}
              className="revision"
              onClick={() => save({ revision: !revision })}
            >
              Revision mode
              <span />
            </button>
          </div>
          <h1>{l.title}</h1>
          {blocks.map((body, i) =>
            revision && ![0, 4, 6, 9].includes(i) ? null : (
              <section
                className={"lesson-section section" + i}
                key={i}
                id={anchors[i]}
              >
                <h2>{names[i]}</h2>
                {body}
              </section>
            ),
          )}
          <div className="actions between">
            <button
              className={"btn " + (complete ? "outline-btn" : "")}
              onClick={() =>
                save({
                  done: complete
                    ? done.filter((x) => x !== l.id)
                    : [...done, l.id],
                })
              }
            >
              <Check size={18} />
              {complete ? "Completed · undo" : "Mark complete"}
            </button>
            <Link
              className="text-link"
              href={next ? route(next) : "/course/" + m.id}
            >
              {next ? "Next · " + next.title : "Module overview"}{" "}
              <ArrowRight size={17} />
            </Link>
          </div>
        </article>
        <aside>
          <div className="surface sticky-card">
            <h3>In this lesson</h3>
            {names.map((name, i) =>
              revision && ![0, 4, 6, 9].includes(i) ? null : (
                <a className="row" href={"#" + anchors[i]} key={i}>
                  <span className="muted">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {name}
                </a>
              ),
            )}
            <Link href={"/course/" + m.id} className="text-link mt-5">
              All module lessons <ArrowRight size={16} />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
