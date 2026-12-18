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
  readingCodes,
  type CourseModule,
  type Lesson,
} from "@/lib/course";
import { isTemplateCard } from "@/lib/question-bank";
import { Checks, Calculation } from "./Checks";
import { useStudy, save } from "./progress";
import { Widget } from "./Widget";
import { LessonNavigation } from "./LessonNavigation";
import { Typeset } from "./Equation";
import type { lessonReading } from "@/lib/lesson-reading";

export function LessonView({
  l,
  modules,
  parts,
  readings,
  relatedIds,
  questions,
}: {
  l: Lesson;
  modules: CourseModule[];
  parts: { title: string; text: ReactNode }[];
  readings: ReturnType<typeof lessonReading>;
  relatedIds: string[];
  questions: { id: string; question: string; answer: string }[];
}) {
  const { done, revision } = useStudy();
  const m = modules.find((x) => x.id === l.module)!,
    complete = done.includes(l.id);
  const next = m.lessons[m.lessons.findIndex((x) => x.id === l.id) + 1];
  const quiz = "/course/" + m.id + "?quiz=1#module-quiz";
  useEffect(() => {
    save({ last: l.id });
  }, [l.id]);
  // Fields above a linked question can reflow as the lesson and math fonts
  // load. Realign the question once, leaving normal section navigation alone.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!questions.some((item) => item.id === id)) return;
    let cancelled = false;
    const frame = requestAnimationFrame(async () => {
      await document.fonts.ready;
      if (cancelled || window.location.hash.slice(1) !== id) return;
      const question = document.getElementById(id);
      question?.scrollIntoView({ block: "start" });
      question?.querySelector("summary")?.focus({ preventScroll: true });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [questions]);
  const foundations = l.module.startsWith("F-");
  const refresher = l.module === "F-0";
  const related = modules
    .flatMap((m) => m.lessons)
    .filter((lesson) => relatedIds.includes(lesson.id));
  const [open, principle] = parts;
  const [idea, example, reflection] = parts.slice(foundations ? 2 : 1);
  const lab = {
    id: "lab",
    name: "Try it yourself",
    short: "Interactive lab",
    body: <Widget key={l.id} l={l} />,
  };
  const blocks = [
    {
      id: "problem",
      name: open.title,
      short: "Start here",
      body: (
        <>
          {open.text}
          {!foundations && (
            <div className="reading-line">
              <BookOpen size={17} />
              <Link href={readings[0].href}>
                {readings[0].book} · {readings[0].title} →
              </Link>
            </div>
          )}
        </>
      ),
    },
    ...(foundations
      ? [
          {
            id: "principle",
            name: principle.title,
            short: "How it works",
            body: principle.text,
          },
        ]
      : [lab]),
    {
      id: "math",
      name: idea.title,
      short: foundations ? "Math, step by step" : "The idea",
      body: (
        <>
          {idea.text}
          <Typeset tex={l.tex} display wrap />
        </>
      ),
    },
    {
      id: "example",
      name: example.title,
      short: "Worked example",
      body: <>{example.text}</>,
    },
    ...(foundations
      ? [
          lab,
          {
            id: "reflect",
            name: reflection.title,
            short: "Try a new case",
            body: reflection.text,
          },
        ]
      : []),
    {
      id: "field",
      name: foundations
        ? "Check the numbers in practice"
        : "From the numbers to the machine",
      short: "Field notes",
      body: (
        <>
          <Calculation l={l} />
          <p>{l.field}</p>
          {refresher ? (
            <details className="applications">
              <summary>Where you’ll use this in the course</summary>
              {related.map((topic) => (
                <Link
                  key={topic.id}
                  className="row"
                  href={route(topic)}
                  prefetch={false}
                >
                  <span className="tag">{num(topic)}</span>
                  {topic.title}
                  <ChevronRight size={16} />
                </Link>
              ))}
            </details>
          ) : (
            <div className="actions">
              <Link className="text-link" href={scenario(l.module)}>
                <FlaskConical size={17} />
                Open Master Lab
              </Link>
              {l.id === "r8" && (
                <Link className="text-link" href="/course/PI-C/anti-windup">
                  PI-C · Anti-windup
                </Link>
              )}
            </div>
          )}
        </>
      ),
    },
    {
      id: "interview",
      name: "Read further in Books",
      short: "Books & practice",
      body: (
        <>
          {readings.map((r) => (
            <Link key={r.href} href={r.href} className="reading deep-book">
              <BookOpen size={19} />
              <span>
                <strong>{r.title}</strong>
                <small>
                  {r.book} · {r.ref}
                </small>
              </span>
              <ArrowRight size={17} />
            </Link>
          ))}
          <p className="mt-5 font-semibold">Related reading · {l.reading}</p>
          <ul className="mb-4 space-y-2">
            {readingCodes(l.reading).map((code) => (
              <li key={code}>
                <Link href={"/credits#" + code} className="text-link">
                  {code} · {library[code]} ↗
                </Link>
              </li>
            ))}
          </ul>
          <details>
            <summary>Interview practice</summary>
            {l.cards
              .filter((c) => !isTemplateCard(c.q))
              .map((c) => (
                <details key={c.q}>
                  <summary>{c.q}</summary>
                  <p>
                    {c.answer} {c.why}
                  </p>
                </details>
              ))}
            <Link className="text-link mt-4" href={"/practice?module=" + m.id}>
              Review the {m.title.toLowerCase()} question bank →
            </Link>
          </details>
          {questions.map(({ id, question, answer }) => (
            <details key={id} id={id}>
              <summary>{question}</summary>
              <p className="whitespace-pre-line">{answer}</p>
            </details>
          ))}
        </>
      ),
    },
    {
      id: "check",
      name: "Check your understanding",
      short: "Knowledge check",
      body: <Checks id={l.id} data={[l]} />,
    },
  ].filter(
    (b) =>
      !revision ||
      !["problem", "principle", "lab", "reflect", "field"].includes(b.id),
  );
  return (
    <div className={"shell study course-reader tone" + m.track}>
      <div className="crumb">
        <Link href="/">Course map</Link>
        <ChevronRight />
        <Link href={"/course/" + m.id}>{m.title}</Link>
        <ChevronRight />
        {num(l)}
      </div>
      <div className="lesson-layout">
        <LessonNavigation
          sections={blocks}
          course={m}
          lessonId={l.id}
          review={refresher ? [] : related}
          quiz={quiz}
        />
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
          <p className="lede">{l.problem}</p>
          <div className="quick-links">
            {foundations && (
              <a href="#example" className="text-link">
                Worked example ↓
              </a>
            )}
            {revision ? (
              <button
                className="text-link"
                onClick={() => save({ revision: false })}
              >
                Show full lesson and lab
              </button>
            ) : (
              <a className="text-link" href="#lab">
                <FlaskConical size={16} />
                Jump to lab
              </a>
            )}
            <a href="#interview" className="text-link">
              <BookOpen size={16} />
              Books
            </a>
            <a href="#check" className="text-link">
              Check yourself ↓
            </a>
          </div>
          {blocks.map((b) => (
            <section
              key={b.id}
              className={"lesson-section learn-" + b.id}
              id={b.id}
              tabIndex={-1}
            >
              <h2>{b.name}</h2>
              {b.body}
            </section>
          ))}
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
            <Link className="text-link" href={next ? route(next) : quiz}>
              {next ? "Next · " + next.title : "Take the module quiz"}{" "}
              <ArrowRight size={17} />
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
