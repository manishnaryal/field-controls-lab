"use client";
import { useSyncExternalStore } from "react";
import type { Summary } from "@/lib/course";
export type Study = {
  done: string[];
  studied?: string[];
  solved?: string[];
  last?: string;
  revision?: boolean;
  scores: Record<string, number>;
  deck: Record<string, { due: number; level: number }>;
  answers: Record<string, number>;
  path?: string[];
};
const initial: Study = { done: [], scores: {}, deck: {}, answers: {} };
const key = "field-controls-study-v1";
let state = initial,
  loaded = false;
const listeners = new Set<() => void>();
function read() {
  if (!loaded && typeof window !== "undefined") {
    loaded = true;
    try {
      state = { ...initial, ...JSON.parse(localStorage.getItem(key) ?? "{}") };
    } catch {
      state = initial;
    }
  }
  return state;
}
function refresh() {
  loaded = false;
  read();
  listeners.forEach((fn) => fn());
}
function subscribe(fn: () => void) {
  listeners.add(fn);
  if (listeners.size === 1) window.addEventListener("storage", refresh);
  return () => {
    listeners.delete(fn);
    if (!listeners.size) window.removeEventListener("storage", refresh);
  };
}
export function useStudy() {
  return useSyncExternalStore(subscribe, read, () => initial);
}
export function save(change: Partial<Study>) {
  state = { ...read(), ...change };
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {}
  listeners.forEach((fn) => fn());
}
export function review(id: string, success: boolean) {
  const { deck } = read();
  const level = success ? Math.min(5, (deck[id]?.level || 0) + 1) : 0;
  save({
    deck: {
      ...deck,
      [id]: { level, due: Date.now() + [0, 1, 3, 7, 14, 30][level] * 86400000 },
    },
  });
}
export function percent(ls: Summary[], done: string[]) {
  return Math.round(
    (100 * ls.filter((l) => done.includes(l.id)).length) / (ls.length || 1),
  );
}
export function Ring({ value }: { value: number }) {
  return (
    <div className="ring-meter" aria-label={value + "% complete"}>
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="18" />
        <circle
          cx="20"
          cy="20"
          r="18"
          pathLength="100"
          strokeDasharray={value + " 100"}
        />
      </svg>
      {value}%
    </div>
  );
}
