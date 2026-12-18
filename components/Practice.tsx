"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Timer } from "lucide-react";
import { definitions } from "@/lib/course";
import { review, useStudy } from "./progress";
import { Plot } from "./Plot";
type Item = {
  q: string;
  answer: string;
  id: string;
  title: string;
  module: string;
  href: string;
  core: boolean;
};
const sorts = [
  "Question bank",
  "Flashcards",
  "Mock interview",
  "Diagnose the plot",
];
function shuffle(items: Item[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
export function Practice({
  items,
  code,
  mode,
}: {
  items: Item[];
  code?: string;
  mode?: string;
}) {
  const [selected, select] = useState(
    definitions.some((m) => m.id === code) ? code! : "all",
  );
  const [tab, change] = useState(mode === "cards" ? 1 : 0);
  const [q, search] = useState(""),
    [core, filter] = useState(false);
  const pool = items
    .filter(
      (c) => (selected === "all" || c.module === selected) && (!core || c.core),
    )
    .sort((a, b) => Number(b.core) - Number(a.core));
  const found = pool.filter((c) =>
    (c.q + c.answer + c.title).toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <div className="shell study narrow">
      <h1>Practice</h1>
      <p className="lede">
        Rehearse a technical interview, review missed concepts or diagnose a
        machine from its response. These practice questions were written for
        Field Controls Lab.
      </p>
      <Link className="text-link mb-6" href="/practice/chapters">
        Practice by chapter with worked solutions →
      </Link>
      <div className="tabs">
        {sorts.map((s, i) => (
          <button aria-pressed={i === tab} key={s} onClick={() => change(i)}>
            {s}
          </button>
        ))}
      </div>
      {tab !== 3 && (
        <div className="between mb-4">
          <select
            style={{ maxWidth: "100%", width: "auto" }}
            aria-label="Filter by module"
            value={selected}
            onChange={(e) => select(e.target.value)}
          >
            <option value="all">All modules</option>
            {definitions.map((m) => (
              <option key={m.id} value={m.id}>
                {m.id} · {m.title}
              </option>
            ))}
          </select>
          <label className="text-sm">
            <input
              type="checkbox"
              checked={core}
              onChange={(e) => filter(e.target.checked)}
            />{" "}
            Core interview set (
            {
              items.filter(
                (c) => c.core && (selected === "all" || c.module === selected),
              ).length
            }
            )
          </label>
        </div>
      )}
      <div key={selected + tab + core} className="surface">
        {tab === 0 ? (
          <>
            <div className="between">
              <h3>{found.length} questions</h3>
              <a className="text-link" href="/question-bank.csv" download>
                Download full bank ↓
              </a>
            </div>
            <input
              type="search"
              value={q}
              placeholder="Search the question bank"
              aria-label="Search the question bank"
              onChange={(e) => search(e.target.value)}
            />
            {found.map((c) => (
              <details key={c.id}>
                <summary>
                  <span className="tag mr-2">{c.module}</span>
                  {c.q}
                </summary>
                <p className="whitespace-pre-line">{c.answer}</p>
                <div className="between">
                  <Link className="text-link" href={c.href}>
                    Study {c.title} →
                  </Link>
                  <Link className="text-link" href={c.href + "#interview"}>
                    Related reading →
                  </Link>
                  <Queue item={c} />
                </div>
              </details>
            ))}
          </>
        ) : tab === 1 ? (
          <Deck items={pool} />
        ) : tab === 2 ? (
          <Mock items={pool} />
        ) : (
          <Diagnose />
        )}
      </div>
    </div>
  );
}
function Queue({ item }: { item: Item }) {
  const { deck } = useStudy();
  return (
    <button
      className="text-link"
      disabled={!!deck[item.id]}
      onClick={() => review(item.id, false)}
    >
      {deck[item.id] ? "In review deck" : "+ Add to review"}
    </button>
  );
}
function Deck({ items }: { items: Item[] }) {
  const { deck } = useStudy();
  const [current, setCurrent] = useState<Item>(),
    [show, set] = useState(false),
    [seen, mark] = useState<string[]>([]),
    [now, time] = useState<number>();
  useEffect(() => {
    const token = window.setTimeout(() => time(Date.now()), 0);
    return () => clearTimeout(token);
  }, []);
  const due = items
    .filter((c) => deck[c.id]?.due <= (now ?? 0))
    .sort((a, b) => deck[a.id].due - deck[b.id].due);
  const fresh = items.filter((c) => !deck[c.id]);
  const queue = [...due, ...fresh].filter((c) => !seen.includes(c.id));
  const card = current ?? queue[0];
  if (!now) return <p>Preparing the deck…</p>;
  if (!card)
    return (
      <>
        <h3>Review complete</h3>
        <p>
          Recall schedules the next review in 1, 3, 7, 14 or 30 days. Cards
          marked for another try are ready now.
        </p>
        <button
          className="btn"
          onClick={() => {
            mark([]);
            time(Date.now());
          }}
        >
          Check due cards
        </button>
      </>
    );
  function grade(pass: boolean) {
    review(card.id, pass);
    mark([...seen, card.id]);
    time(Date.now());
    set(false);
    setCurrent(undefined);
  }
  return (
    <>
      <div className="between">
        <b>
          {due.length} due · {fresh.length} new
        </b>
        <span className="tag">
          {card.module} · {card.title}
        </span>
      </div>
      <div className="flash">
        <h2>{card.q}</h2>
        {show && <p className="whitespace-pre-line">{card.answer}</p>}
      </div>
      {show ? (
        <div className="between">
          <button className="btn outline-btn" onClick={() => grade(false)}>
            Again this session
          </button>
          <button className="btn" onClick={() => grade(true)}>
            Got it · {[1, 3, 7, 14, 30][Math.min(4, deck[card.id]?.level ?? 0)]}
            d
          </button>
        </div>
      ) : (
        <button
          className="btn"
          onClick={() => {
            setCurrent(card);
            set(true);
          }}
        >
          Reveal answer
        </button>
      )}
      {due.some((c) => seen.includes(c.id)) && (
        <button
          className="text-link mt-4 ml-3"
          onClick={() => {
            setCurrent(undefined);
            set(false);
            mark([]);
          }}
        >
          Retry missed cards
        </button>
      )}
    </>
  );
}
function Mock({ items }: { items: Item[] }) {
  const [set, start] = useState<Item[]>([]),
    [i, move] = useState(0),
    [remaining, tick] = useState(90),
    [notes, write] = useState(""),
    [reveal, finish] = useState(false),
    [hits, score] = useState(0);
  const card = set[i],
    ended = reveal || remaining === 0;
  useEffect(() => {
    if (!card || ended) return;
    const deadline = Date.now() + 90000;
    const timer = window.setInterval(
      () => tick(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))),
      200,
    );
    return () => clearInterval(timer);
  }, [card, ended, i]);
  function next(ok: boolean) {
    if (ok) score(hits + 1);
    review(card.id, ok);
    move(i + 1);
    tick(90);
    finish(false);
    write("");
  }
  if (!card)
    return (
      <>
        <h2>
          {set.length
            ? "Self-assessment · " + hits + " of " + set.length + " confident"
            : "Timed mock interview"}
        </h2>
        <p>
          Answer {Math.min(items.length, 5)} randomly selected prompts aloud or
          take notes. You have 90 seconds per question. Compare your answer and
          choose what to review.
        </p>
        <button
          className="btn"
          onClick={() => {
            start(shuffle(items).slice(0, 5));
            move(0);
            score(0);
          }}
        >
          {set.length ? "Try a new round" : "Start interview"}{" "}
          <ArrowRight size={16} />
        </button>
      </>
    );
  return (
    <>
      <div className="between mb-5">
        <span className="tag">
          Question {i + 1} of {set.length}
        </span>
        <b className="flex items-center gap-2">
          <Timer size={18} />
          {remaining}s
        </b>
      </div>
      <h2>{card.q}</h2>
      <textarea
        aria-label="Your answer"
        value={notes}
        onChange={(e) => write(e.target.value)}
        disabled={ended}
        rows={5}
        placeholder="Optional notes for this question"
      />
      {ended ? (
        <>
          <p>
            <b>Compare your answer</b>
          </p>
          <p className="whitespace-pre-line">{card.answer}</p>
          <div className="between">
            <button className="btn outline-btn" onClick={() => next(false)}>
              Needs review
            </button>
            <button className="btn" onClick={() => next(true)}>
              Confident →
            </button>
          </div>
        </>
      ) : (
        <button className="btn" onClick={() => finish(true)}>
          Finish answer
        </button>
      )}
    </>
  );
}
const plots = [
  [
    "Underdamped response",
    "The output crosses the target repeatedly with decreasing amplitude.",
  ],
  [
    "Transport delay",
    "The command changes at the start but the output stays flat before it responds.",
  ],
  [
    "Steady-state offset",
    "The final response settles below the requested value.",
  ],
  [
    "Persistent oscillation",
    "The amplitude stops decaying. Check for nonlinear cycling or marginal stability.",
  ],
];
function Diagnose() {
  const [i, set] = useState(0),
    [answer, choose] = useState(-1),
    [score, add] = useState(0);
  if (i === plots.length)
    return (
      <>
        <h2>
          Plot score · {score} of {plots.length}
        </h2>
        <button
          className="btn"
          onClick={() => {
            add(0);
            set(0);
          }}
        >
          Repeat quiz
        </button>
      </>
    );
  const correct = [1, 3, 0, 2][i];
  const points = Array.from({ length: 241 }, (_, j) => {
    const t = j / 40;
    return [
      1 - Math.exp(-t) * Math.cos(6 * t),
      1 - Math.exp(-2 * Math.max(0, t - 1.5)),
      0.7 * (1 - Math.exp(-2 * t)),
      1 - Math.exp(-4 * t) + 0.25 * Math.sin(8 * t),
    ][correct];
  });
  return (
    <div className="quiz">
      <h3>Plot {i + 1} of 4 · What stands out?</h3>
      <Plot
        lines={[points, [1, 1]]}
        names={["Measured response", "Unit command at 0 s"]}
        end={6}
      />
      {plots.map(([label], j) => (
        <button
          key={label}
          disabled={answer !== -1}
          className={
            answer === -1
              ? ""
              : j === correct
                ? "correct"
                : answer === j
                  ? "wrong"
                  : ""
          }
          onClick={() => {
            choose(j);
            if (j === correct) add(score + 1);
          }}
        >
          {label}
        </button>
      ))}
      {answer !== -1 && (
        <>
          <p>
            {answer === correct ? "Correct. " : "Look again. "}
            {plots[correct][1]}
          </p>
          <button
            className="text-link"
            onClick={() => {
              set(i + 1);
              choose(-1);
            }}
          >
            {i === 3 ? "See score" : "Next plot"} →
          </button>
        </>
      )}
    </div>
  );
}
