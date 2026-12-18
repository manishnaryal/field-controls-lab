"use client";
import { type Lesson, type Card } from "@/lib/course";
import { fmt, models, equation } from "@/lib/models";
import { useStudy, save, review } from "./progress";
type Question = Card & { key: string };
function assessment(l: Lesson): Question[] {
  const m = models[l.model],
    a = m.count ? 3 : m.av * 2,
    b = m.bv;
  const answer = m.calc(a, b);
  const math = {
    q:
      "Find the " +
      m.y +
      " for " +
      m.a +
      " = " +
      fmt(a) +
      " and " +
      m.b +
      " = " +
      fmt(b) +
      ".",
    answer: fmt(answer),
    distractor: fmt(m.count ? answer + 1 : answer === 0 ? 1 : answer * 1.6),
    why: equation(m, a, b),
  };
  return [l.cards[0], math, l.cards[1]].map((q, i) => ({
    ...q,
    key: l.id + "-" + (i === 2 ? 1 : 0),
  }));
}
export function Checks({ data, id }: { data: Lesson[]; id: string }) {
  const { answers, scores } = useStudy();
  const items =
    data.length === 1 ? assessment(data[0]) : data.map((l) => assessment(l)[0]);
  const count = items.filter(
    (_, i) => answers[id + ":" + i] !== undefined,
  ).length;
  const score = items.filter((_, i) => answers[id + ":" + i] === 1).length;
  function choose(i: number, correct: boolean) {
    const next = { ...answers, [id + ":" + i]: Number(correct) };
    const update =
      count + 1 === items.length
        ? {
            ...scores,
            [id]: Math.round((100 * (score + Number(correct))) / items.length),
          }
        : scores;
    save({ answers: next, scores: update });
    if (!correct) review(items[i].key, false);
  }
  return (
    <div className="quiz">
      {items.map((item, i) => {
        const result = answers[id + ":" + i],
          options = [item.answer, item.distractor];
        if ((item.q.charCodeAt(2) + i + id.length) % 2) options.reverse();
        return (
          <div key={i}>
            <b>
              {i + 1}. {item.q}
            </b>
            {options.map((o) => (
              <button
                key={o}
                disabled={result !== undefined}
                className={
                  result === undefined
                    ? ""
                    : o === item.answer
                      ? "correct"
                      : !result
                        ? "wrong"
                        : ""
                }
                onClick={() => choose(i, o === item.answer)}
              >
                {o}
              </button>
            ))}
            {result !== undefined && (
              <p role="status">
                <strong>
                  {result ? "Correct. " : "Added to your review deck. "}
                </strong>
                {item.why}
              </p>
            )}
          </div>
        );
      })}
      <div className="between">
        <b>
          {score} correct · {count} of {items.length} answered
        </b>
        {count > 0 && (
          <button
            className="text-link"
            onClick={() => {
              const copy = { ...answers };
              items.forEach((_, i) => delete copy[id + ":" + i]);
              save({ answers: copy });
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
  const m = models[l.model],
    a = m.av,
    b = exercise ? (m.count ? 1 : Math.min(m.max[1], m.bv * 1.5)) : m.bv;
  return (
    <>
      <p>
        Find the {m.y} when {m.a} = {fmt(a)} and {m.b} = {fmt(b)}.
      </p>
      <details open={!exercise}>
        <summary>{exercise ? "Show solution" : "Solution"}</summary>
        <ol>
          <li>
            Use the relationship <strong>{l.formula}</strong>.
          </li>
          <li>
            Substitute the inputs in the units shown.
            <div className="formula">{equation(m, a, b)}</div>
          </li>
          <li>
            {m.y} = <strong>{fmt(m.calc(a, b))}</strong>. {l.note}
          </li>
        </ol>
      </details>
    </>
  );
}
