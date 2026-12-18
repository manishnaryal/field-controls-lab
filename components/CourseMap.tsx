"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  BookOpen,
  Layers3,
  Network,
  Wrench,
  ArrowRight,
  Clock3,
  LayoutGrid,
  List,
  Route,
  Boxes,
  GraduationCap,
  X,
  Compass,
  Check,
  ChevronRight,
} from "lucide-react";
import {
  tracks,
  route,
  duration,
  pathOrder,
  type CourseModule,
} from "@/lib/course";
import { useStudy, save, Ring, percent } from "./progress";
const icons = [Layers3, Network, Wrench];
export function CourseMap({ modules }: { modules: CourseModule[] }) {
  const [list, setList] = useState(false),
    ref = useRef<HTMLDialogElement>(null);
  const [target, setTarget] = useState("PI-E");
  const { done, last, path } = useStudy(),
    all = modules.flatMap((m) => m.lessons);
  const ordered = [
    ...(path ?? []).flatMap((id) => all.filter((l) => l.module === id)),
    ...all,
  ];
  const next =
    all.find((l) => l.id === last && !done.includes(l.id)) ||
    ordered.find((l) => !done.includes(l.id)) ||
    all[0];
  const cap = all.some((l) => l.id === "capstone");
  const completed = all.every((l) => done.includes(l.id));
  return (
    <div className="shell home">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span /> Interactive course
          </div>
          <h1>Control Systems</h1>
          <div className="stats">
            <span>
              <Layers3 />
              {tracks.length} tracks
            </span>
            <span>
              <Boxes />
              {modules.length} modules
            </span>
            <span>
              <BookOpen />
              {all.length - Number(cap)} lessons
            </span>
            {cap && (
              <span>
                <GraduationCap />1 capstone
              </span>
            )}
          </div>
          <div className="actions">
            <Link href={completed ? "/practice" : route(next)} className="btn">
              {completed
                ? "Review course"
                : (last && last !== all[0]?.id) || done.length
                  ? "Continue learning"
                  : "Start learning"}{" "}
              <ArrowRight size={18} />
            </Link>
            <button
              className="btn ghost"
              onClick={() => {
                setTarget(path?.at(-1) || "PI-E");
                ref.current?.showModal();
              }}
            >
              <Route size={17} />
              Interview prep path
            </button>
          </div>
        </div>
      </section>
      <div className="map-head">
        <h2>Course map</h2>
        <Link className="study-link" href="/library">
          <BookOpen size={17} />
          <span>Textbook curriculum</span>
          <span>Books</span>
          <ArrowRight size={15} />
        </Link>
        <div className="view-toggle">
          {[LayoutGrid, List].map((I, i) => (
            <button
              key={i}
              aria-pressed={list === !!i}
              aria-label={i ? "List view" : "Grid view"}
              onClick={() => setList(!!i)}
            >
              <I size={18} />
            </button>
          ))}
        </div>
      </div>
      {path && (
        <div className="path-line">
          <Route size={18} />
          Interview path{" "}
          {path.map((id) => (
            <Link key={id} href={"/course/" + id}>
              {id}
            </Link>
          ))}
          <button onClick={() => save({ path: undefined })}>Clear path</button>
        </div>
      )}
      <div className={list ? "map as-list" : "map"}>
        {tracks.map((t, i) => {
          const Icon = icons[i],
            mods = modules.filter((m) => m.track === i);
          return (
            <section key={t} className={"track tone" + i}>
              <div className="track-head">
                <span>
                  <Icon size={20} />
                </span>
                <h3>{t}</h3>
                <small>{mods.length} modules</small>
              </div>
              {mods.map((m) => (
                <Link
                  className="module-item"
                  key={m.id}
                  href={"/course/" + m.id}
                >
                  <span className="tag">{m.id}</span>
                  <h4>{m.title}</h4>
                  <div className="meta">
                    <BookOpen />
                    {m.id === "PI-E"
                      ? m.lessons.length - 1 + " lessons + capstone"
                      : m.lessons.length + " lessons"}
                    <i />
                    <Clock3 />
                    {duration(m.lessons.reduce((v, l) => v + l.minutes, 0))}
                  </div>
                  <Ring value={percent(m.lessons, done)} />
                  <ArrowRight size={17} className="arrow" />
                </Link>
              ))}
            </section>
          );
        })}
      </div>
      <dialog className="modal" ref={ref} aria-label="Interview prep path">
        <div className="pad">
          <button
            className="float-right"
            aria-label="Close"
            onClick={() => ref.current?.close()}
          >
            <X />
          </button>
          <Compass className="blue" size={28} />
          <h2>Interview prep path</h2>
          <p>
            Build a foundation in feedback and PID, then focus on the machines
            in your interview. You can still open any lesson.
          </p>
          <label>
            Final module
            <select value={target} onChange={(e) => setTarget(e.target.value)}>
              {modules
                .filter((m) => ["PI-A", "PI-E", "PI-F"].includes(m.id))
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
            </select>
          </label>
          {[...pathOrder, target].map((id) => {
            const m = modules.find((m) => m.id === id)!;
            return (
              <Link key={id} href={"/course/" + id} className="row">
                <span className="tag">{id}</span>
                {m.title}
                {percent(m.lessons, done) === 100 ? (
                  <Check />
                ) : (
                  <ChevronRight />
                )}
              </Link>
            );
          })}
          <button
            className="btn mt-5"
            onClick={() => {
              save({ path: [...pathOrder, target], last: undefined });
              ref.current?.close();
            }}
          >
            Use this path
            <Check size={16} />
          </button>
        </div>
      </dialog>
    </div>
  );
}
