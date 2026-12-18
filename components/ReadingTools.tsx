"use client";
import { useSyncExternalStore, useRef, useState, type ReactNode } from "react";
import { Check, FileText, RotateCcw } from "lucide-react";
import { save, useStudy } from "./progress";
export function CompleteReading({ id }: { id: string }) {
  const { studied = [] } = useStudy(),
    done = studied.includes(id);
  return (
    <button
      className={"btn " + (done ? "outline-btn" : "")}
      onClick={() =>
        save({
          studied: done ? studied.filter((v) => v !== id) : [...studied, id],
        })
      }
    >
      <Check size={16} />
      {done ? "Reading complete · undo" : "Mark reading complete"}
    </button>
  );
}
export function CheckWork({
  exerciseId,
  answer,
  question,
  children,
}: {
  exerciseId: string;
  answer: string;
  question: ReactNode;
  children: ReactNode;
}) {
  const [value, set] = useState(""),
    [tested, check] = useState(false);
  const { solved = [] } = useStudy(),
    done = solved.includes(exerciseId);
  function mark() {
    if (!done) save({ solved: [...solved, exerciseId] });
  }
  const [solution, tolerance] = answer.split("~").map(Number);
  const ok =
    value.trim() !== "" &&
    Math.abs(Number(value) - solution) <= (tolerance || 1e-6) + 1e-10;
  return (
    <div className="work-it">
      <strong>{done ? "✓ Completed" : "Practice"}</strong>
      <p>{question}</p>
      {answer && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            check(true);
            if (ok) mark();
          }}
        >
          <input
            type="number"
            step="any"
            required
            placeholder="Your result"
            aria-label="Your numerical answer"
            value={value}
            onChange={(e) => {
              set(e.target.value);
              check(false);
            }}
          />
          <button className="btn" type="submit">
            Check
          </button>
          {tested && (
            <span role="status" style={{ color: ok ? "#007760" : "#a14324" }}>
              {ok
                ? "Correct"
                : "Check the sign, units and rounding. Try again or open the solution."}
            </span>
          )}
        </form>
      )}
      <details>
        <summary>Worked solution</summary>
        <div>{children}</div>
        {!answer && !done && (
          <button className="text-link mt-3" onClick={mark}>
            Mark reviewed
          </button>
        )}
      </details>
    </div>
  );
}
// Blob URLs are scoped to this tab. Reuse a selected book across client-side chapter changes.
const localCopies = new Map<string, string>();
const copyListeners = new Set<() => void>();
function watchCopies(notify: () => void) {
  copyListeners.add(notify);
  return () => {
    copyListeners.delete(notify);
  };
}
export function LocalBook({
  book,
  page,
  sections,
}: {
  book: string;
  page: number;
  sections: { label: string; page: number }[];
}) {
  const file = useRef<HTMLInputElement>(null);
  const url = useSyncExternalStore(
    watchCopies,
    () => localCopies.get(book),
    () => undefined,
  );
  function setUrl(next?: string) {
    if (url) URL.revokeObjectURL(url);
    if (next) localCopies.set(book, next);
    else localCopies.delete(book);
    copyListeners.forEach((listener) => listener());
    if (file.current) file.current.value = "";
  }
  return (
    <div className="local-book">
      <input
        hidden
        type="file"
        accept=".pdf,application/pdf"
        ref={file}
        onChange={(e) => {
          const pdf = e.target.files?.[0];
          if (pdf && pdf.name.toLowerCase().endsWith(".pdf"))
            setUrl(URL.createObjectURL(pdf));
        }}
      />
      {url ? (
        <>
          <a
            href={url + "#page=" + page}
            className="text-link"
            target="_blank"
            rel="noreferrer"
          >
            Open {book} at PDF page {page} ↗
          </a>
          {sections
            .filter((s) => s.page !== page)
            .map((s) => (
              <a
                className="row"
                href={url + "#page=" + s.page}
                key={s.page}
                target="_blank"
                rel="noreferrer"
              >
                {s.label} · PDF {s.page} ↗
              </a>
            ))}
          <button
            className="text-link mt-3"
            onClick={() => file.current?.click()}
          >
            <RotateCcw size={14} />
            Change copy
          </button>
          <button className="text-link mt-3 ml-3" onClick={() => setUrl()}>
            Forget
          </button>
        </>
      ) : (
        <>
          <button className="text-link" onClick={() => file.current?.click()}>
            <FileText size={16} />
            Choose your {book} PDF
          </button>
          <p>
            Open the chapter in another tab. Your file stays in this browser.
            Page numbers count from the cover.
          </p>
        </>
      )}
    </div>
  );
}
