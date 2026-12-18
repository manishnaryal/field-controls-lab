"use client";
import { useSyncExternalStore } from "react";
import type { Summary } from "@/lib/course";
import {
  emptyStudy,
  storageKey,
  studyStore,
  type Study,
} from "../lib/study-store";

const store = studyStore(() => window.localStorage);
const listeners = new Set<() => void>();
function notify() {
  listeners.forEach((fn) => fn());
}
function refresh(event: StorageEvent) {
  if (event.key !== storageKey && event.key !== null) return;
  store.reload();
  notify();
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
  return useSyncExternalStore(subscribe, store.load, () => emptyStudy);
}
export function useStorageWarning() {
  return useSyncExternalStore(subscribe, store.warning, () => "");
}
export function clearStudy() {
  const cleared = store.clear();
  notify();
  return cleared;
}
export function save(change: Partial<Study>) {
  store.save(change);
  notify();
}
export function review(id: string, success: boolean) {
  const { deck } = store.load();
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
    <div className="ring-meter" role="img" aria-label={value + "% complete"}>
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
