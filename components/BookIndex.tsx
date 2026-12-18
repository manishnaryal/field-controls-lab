"use client";
import { useState } from "react";
import { Search, ChevronRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { books, bookName, type Unit } from "@/lib/curriculum";
import { useStudy } from "./progress";
export function BookIndex({
  entries,
}: {
  entries: (Unit & { headings: string })[];
}) {
  const [filter, set] = useState(""),
    [track, choose] = useState("");
  const { studied = [] } = useStudy();
  const keywords = filter.trim().toLowerCase().split(/\s+/);
  const visible = entries.filter(
    (u) =>
      u.book.startsWith(track) &&
      keywords.every((term) =>
        (
          u.title +
          " " +
          u.headings +
          " " +
          u.ref +
          " " +
          u.book +
          " " +
          u.topics +
          " " +
          books.find((b) => b.code === u.book)?.title
        )
          .toLowerCase()
          .includes(term),
      ),
  );
  return (
    <div className="bookshelf">
      <div className="book-filter">
        <div className="view-toggle">
          {[
            ["", "All books"],
            ["F", "Foundations"],
            ["AT", "Advanced theory"],
          ].map(([t, label]) => (
            <button
              key={t}
              onClick={() => choose(t)}
              aria-pressed={track === t}
            >
              {label}
            </button>
          ))}
        </div>
        <label>
          <Search size={17} />
          <input
            type="search"
            value={filter}
            onChange={(e) => set(e.target.value)}
            placeholder="Find a topic, book or chapter"
            aria-label="Find a topic, book or chapter"
          />
        </label>
      </div>
      <div className="book-links">
        {books
          .filter((b) => visible.some((u) => u.book === b.code))
          .map((b) => (
            <a
              className={"tag tone" + Number(b.code.startsWith("AT"))}
              title={b.title}
              href={"#" + b.code}
              key={b.code}
            >
              {b.code}
            </a>
          ))}
      </div>
      {visible.length === 0 && (
        <p>No matches. Try another topic or switch tracks.</p>
      )}
      {books.map((b) => {
        const units = visible.filter((u) => u.book === b.code);
        if (!units.length) return null;
        return (
          <section
            key={b.code}
            id={b.code}
            className={"shelf surface tone" + Number(b.code.startsWith("AT"))}
          >
            <div className="book-title">
              <span className="tag">{b.code}</span>
              <h2>{bookName(b.code)}</h2>
              <p>{b.title.split(" · ")[0]}</p>
              <Link className="text-link" href={"/credits#" + b.code}>
                Source and edition →
              </Link>
              <small>
                {b.units.filter((u) => studied.includes(u.id)).length} of{" "}
                {b.units.length} readings complete
              </small>
            </div>
            <div>
              {units.map((u) => {
                const detail = (
                  <>
                    <span className="eyeline">
                      {u.ref}
                      {u.page ? "  ·  PDF " + u.page : ""}
                    </span>
                    <b>{u.title}</b>
                    <span>{u.topics}</span>
                  </>
                );
                return (
                  <Link
                    className="book-unit"
                    prefetch={false}
                    key={u.id}
                    href={u.href}
                  >
                    {detail}
                    {studied.includes(u.id) ? (
                      <CheckCircle2 size={20} color="#00866d" />
                    ) : (
                      <ChevronRight size={18} />
                    )}
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
