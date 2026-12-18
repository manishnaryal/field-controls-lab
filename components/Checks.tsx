"use client";
import { useState } from "react";
import Link from "next/link";
import { type Lesson, route } from "@/lib/course";
import { fmt, models, equation } from "@/lib/models";
import { useStudy, save, review } from "./progress";
import { Typeset } from "./Equation";
function problem(l: Lesson, kind: "check" | "practice" | "worked") {
  const m = models[l.model];
  const a =
    kind === "check" ? (m.count ? 3 : Math.min(m.max[0], 2 * m.av)) : m.av;
  const b =
    kind === "practice"
      ? m.count
        ? 1
        : Math.min(m.max[1], 1.5 * m.bv)
      : kind === "check" && m.count
        ? 3
        : m.bv;
  const condition: Record<string, string> = {
    "f-0-11": "Assume the quadratic is s² + bs + c = 0. ",
    "f-0-12": "Assume no added disturbance. ",
    "f-0-13":
      "The first motor contributes its full command, and the other adds half of its command. ",
    "f-0-15":
      "Add squared tracking error to the weighted square of the command. ",
    "f-a-7": "Assume one low-pass stage with unit gain and no extra delay. ",
    "f-b-8": "Assume the low block has height −1 and the two blocks balance. ",
    "f-b-4": "The damping supplied here includes the controller. ",
    "f-d-3": "Assume the sensor reports the state directly, with gain 1. ",
    "at-a-1": "Use an input gain of 1. ",
    "at-c-6": "Use a direct gain of 1. ",
    "pi-c-4": "Use a one-second tracking time. ",
    "pi-c-5": "The process gain is 2 and the dead time is 1 second. ",
    "pi-c-7": "Use 5 as the full-load gain. ",
    "pi-e-2": "The point lies on the local x-axis. ",
    "pi-e-6": "Use gravity of 9.81 m/s². ",
    "pi-f-1":
      "Use a discharge coefficient of 0.62 and oil density of 850 kg/m³. ",
    "f-d-5": "Start with variance 1 and add the process variance. ",
  };
  return {
    q:
      (condition[l.model] || "") +
      "Given " +
      m.a +
      " = " +
      fmt(a) +
      " and " +
      m.b +
      " = " +
      fmt(b) +
      ", find the " +
      m.y.replace(/^[A-Z](?=[a-z])/, (first) => first.toLowerCase()) +
      ".",
    value: m.calc(a, b),
    solution: equation(m, a, b),
    label: m.y,
  };
}
export function Checks({ data, id }: { data: Lesson[]; id: string }) {
  const { answers, scores } = useStudy(),
    [input, setInput] = useState("");
  const chapter = data.length > 1;
  const items = chapter ? data : [data[0], data[0]];
  const key = (i: number) => "apply:" + id + ":" + i;
  const count = items.filter((_, i) => answers[key(i)] !== undefined).length;
  const score = items.filter((_, i) => answers[key(i)] === 1).length;
  function submit(i: number, value: number) {
    if (answers[key(i)] !== undefined) return;
    const update =
      count + 1 === items.length
        ? {
            ...scores,
            [id]: Math.round(
              (100 * (score + Number(value === 1))) / items.length,
            ),
          }
        : scores;
    save({ answers: { ...answers, [key(i)]: value }, scores: update });
    if (value !== 1) review(items[i].id + "-0", false);
  }
  return (
    <div className="quiz">
      <p>
        {chapter
          ? "One new situation per lesson. Choose the best answer, then use the explanation to check your reasoning."
          : "Answer from memory first. You can revisit the worked example if you get stuck."}
      </p>
      {items.map((l, i) => {
        const card = chapter ? l.challenge : l.cards[0],
          result = answers[key(i)],
          numeric = !chapter && i === 1;
        const calc = problem(l, "check");
        const options = [
          card.answer,
          card.distractor,
          ...(card.alt ? [card.alt] : []),
        ];
        const shift = (card.q.length + i + id.length) % options.length;
        options.push(...options.splice(0, shift));
        return (
          <div key={i}>
            <b>
              {i + 1}. {numeric ? calc.q : card.q}
            </b>
            {numeric ? (
              <>
                {result === undefined && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!input.trim() || !Number.isFinite(Number(input)))
                        return;
                      submit(
                        i,
                        Math.abs(Number(input) - calc.value) <=
                          Math.max(1e-7, Math.abs(calc.value) * 0.01)
                          ? 1
                          : 0,
                      );
                    }}
                  >
                    <label>
                      Enter a number within 1% of the answer
                      <input
                        type="number"
                        step="any"
                        required
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                      />
                    </label>
                    <button type="submit">Check number</button>
                  </form>
                )}
              </>
            ) : (
              options.map((o, n) => (
                <button
                  key={o}
                  disabled={result !== undefined}
                  className={
                    result === undefined
                      ? ""
                      : o === card.answer
                        ? "correct"
                        : result === -n - 1
                          ? "wrong"
                          : ""
                  }
                  onClick={() => submit(i, o === card.answer ? 1 : -n - 1)}
                >
                  {o}
                </button>
              ))
            )}
            {result !== undefined && (
              <div role="status" className="why">
                <strong>
                  {result === 1 ? "Correct. " : "Added to your review deck. "}
                </strong>
                {numeric ? (
                  <>
                    {input && "Your answer was " + input + ". "}
                    <Typeset tex={calc.solution} display />
                    {calc.label + " = " + fmt(calc.value)}. {l.note}
                  </>
                ) : (
                  <>
                    {result !== 1 && <b>{card.answer}</b>}
                    {card.why}
                  </>
                )}
                {result !== 1 && (
                  <div>
                    <Link
                      className="text-link"
                      href={route(l) + (numeric ? "#example" : "#math")}
                    >
                      Revisit {l.title} →
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
      <div className="between">
        <b>
          {score} correct · {count} of {items.length} answered
          {count === items.length
            ? " · " + Math.round((100 * score) / items.length) + "%"
            : ""}
        </b>
        {count > 0 && (
          <button
            className="text-link"
            onClick={() => {
              const next = { ...answers },
                previous = { ...scores };
              items.forEach((_, i) => delete next[key(i)]);
              delete previous[id];
              setInput("");
              save({ answers: next, scores: previous });
            }}
          >
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
export function Calculation({
  l,
  exercise = false,
}: {
  l: Lesson;
  exercise?: boolean;
}) {
  const task = problem(l, exercise ? "practice" : "worked");
  return (
    <>
      <p>{task.q}</p>
      <details open={!exercise}>
        <summary>{exercise ? "Show solution" : "Work through it"}</summary>
        {exercise && <Typeset tex={l.tex} display wrap />}
        <p>Substitute the numbers in the units shown.</p>
        <Typeset tex={task.solution} display />
        <p>
          {task.label} = <strong>{fmt(task.value)}</strong>. {l.note}
        </p>
      </details>
    </>
  );
}
