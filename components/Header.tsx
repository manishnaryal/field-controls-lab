"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  Search,
  X,
  ChartNoAxesColumn,
  BookOpen,
  Layers,
  FlaskConical,
  Files,
  LibraryBig,
  ArrowUpRight,
} from "lucide-react";
import { route, num, type CourseModule } from "@/lib/course";
import dynamic from "next/dynamic";
import { useStudy, percent } from "./progress";
const SearchFormula = dynamic(() =>
  import("./Equation").then((m) => m.Typeset),
);
const links = [
  ["/", "Course", BookOpen],
  ["/library", "Books", LibraryBig],
  ["/practice", "Practice", Layers],
  ["/labs", "Labs", FlaskConical],
  ["/cheat-sheets", "Cheat sheets", Files],
] as const;
type Hit = {
  tex?: string;
  name: string;
  label: string;
  keywords?: string;
  href: string;
};
export function Header({ modules }: { modules: CourseModule[] }) {
  const pathname = usePathname(),
    ref = useRef<HTMLDialogElement>(null),
    [query, setQuery] = useState(""),
    [limited, setLimited] = useState(false),
    [bank, setBank] = useState<Hit[]>([]);
  const study = useStudy();
  function open() {
    setQuery("");
    ref.current?.showModal();
    if (!bank.length)
      fetch("/api/search")
        .then((r) => {
          if (!r.ok) throw Error("Search unavailable");
          return r.json();
        })
        .then((rows) => {
          if (!Array.isArray(rows)) throw Error("Invalid search index");
          setBank(rows);
          setLimited(false);
        })
        .catch(() => setLimited(true));
  }
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });
  const base: Hit[] = modules.flatMap((m) => [
    { name: m.title, label: m.id, href: "/course/" + m.id },
    ...m.lessons.map((l) => ({ name: l.title, label: num(l), href: route(l) })),
  ]);
  const match = (h: Hit) =>
    query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .every((q) =>
        (h.name + " " + h.label + " " + (h.keywords || ""))
          .toLowerCase()
          .includes(q),
      );
  const results = query.trim()
    ? [...base, ...bank].filter(match)
    : base.filter((x) => x.href.split("/").length === 3);
  return (
    <header className="top">
      <div className="shell bar">
        <Link href="/" className="brand">
          <span>
            <Activity strokeWidth={2.6} size={23} />
          </span>
          Field Controls Lab
        </Link>
        <nav aria-label="Primary">
          {links.map(([href, label, I]) => (
            <Link
              key={href}
              href={href}
              aria-current={
                (
                  href === "/"
                    ? pathname === "/" || pathname.startsWith("/course")
                    : pathname.startsWith(href)
                )
                  ? "page"
                  : undefined
              }
            >
              <I size={17} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="head-tools">
          <button onClick={open} className="finder" aria-label="Search course">
            <Search size={17} />
            <span>Search</span>
            <kbd>Ctrl K</kbd>
          </button>
          <Link
            className="my-progress"
            href="/progress"
            aria-label="My progress"
          >
            <ChartNoAxesColumn size={18} strokeWidth={2.6} />
            <span>
              {percent(
                modules.flatMap((m) => m.lessons),
                study.done,
              )}
              %
            </span>
          </Link>
        </div>
      </div>
      <dialog
        ref={ref}
        className="modal"
        onClick={(e) => {
          if (e.target === ref.current) ref.current.close();
        }}
        aria-label="Search course"
      >
        <div>
          <div className="search-input">
            <Search size={20} />
            <input
              autoFocus
              value={query}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === "ArrowDown") {
                  e.preventDefault();
                  const first = ref.current?.querySelector("a");
                  if (e.key === "Enter") first?.click();
                  else first?.focus();
                }
              }}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search lessons, books, formulas and questions"
              aria-label="Search lessons, books, formulas and questions"
            />
            <button aria-label="Close" onClick={() => ref.current?.close()}>
              <X size={20} />
            </button>
          </div>
          <div className="hits">
            {limited && (
              <p role="status">
                Showing modules and lessons only. Reopen search to retry the
                full index.
              </p>
            )}
            <small>
              {query ? results.length + " results" : "Browse modules"}
            </small>
            {results.map((h, i) => (
              <Link
                href={h.href}
                prefetch={false}
                key={i}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                    e.preventDefault();
                    const el =
                      e.key === "ArrowDown"
                        ? e.currentTarget.nextElementSibling
                        : e.currentTarget.previousElementSibling;
                    if (el instanceof HTMLAnchorElement) el.focus();
                    else if (e.key === "ArrowUp")
                      ref.current?.querySelector("input")?.focus();
                  }
                }}
                onClick={() => ref.current?.close()}
              >
                <span>{h.label}</span>
                {h.tex ? <SearchFormula tex={h.tex} /> : h.name}
                <ArrowUpRight size={16} />
              </Link>
            ))}
            {!results.length && <p>Try a module code, “payload” or “PID”.</p>}
          </div>
        </div>
      </dialog>
    </header>
  );
}
