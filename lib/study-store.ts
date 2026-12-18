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
export const storageKey = "field-controls-study-v1";
export const emptyStudy: Study = {
  done: [],
  scores: {},
  deck: {},
  answers: {},
};
type StoragePort = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function valid(value: unknown): value is Study {
  if (!record(value)) return false;
  const { done, solved, studied, path, scores, answers, deck, last, revision } =
    value;
  return (
    [done, solved, studied, path].every(
      (list) =>
        list === undefined ||
        (Array.isArray(list) && list.every((id) => typeof id === "string")),
    ) &&
    [scores, answers].every(
      (map) => record(map) && Object.values(map).every(Number.isFinite),
    ) &&
    record(deck) &&
    Object.values(deck).every(
      (card) =>
        record(card) &&
        Number.isFinite(card.level) &&
        Number.isFinite(card.due),
    ) &&
    (last === undefined || typeof last === "string") &&
    (revision === undefined || typeof revision === "boolean")
  );
}

// Keep an unreadable record intact until the learner explicitly clears it.
export function studyStore(storage: () => StoragePort) {
  let snapshot = emptyStudy;
  let initialized = false;
  let warning = "";
  function load() {
    if (!initialized) {
      initialized = true;
      try {
        const raw = storage().getItem(storageKey);
        const parsed: unknown = raw === null ? {} : JSON.parse(raw);
        const value = record(parsed) ? { ...emptyStudy, ...parsed } : null;
        if (!valid(value)) throw Error("Invalid progress");
        snapshot = value;
        warning = "";
      } catch {
        warning =
          "Saved progress could not be read. Changes stay in this tab only. Check browser storage before clearing any data.";
      }
    }
    return snapshot;
  }
  return {
    load,
    warning: () => {
      load();
      return warning;
    },
    reload() {
      if (warning) return;
      initialized = false;
      load();
    },
    save(change: Partial<Study>) {
      snapshot = { ...load(), ...change };
      if (warning) return;
      try {
        storage().setItem(storageKey, JSON.stringify(snapshot));
      } catch {
        warning =
          "Progress could not be saved. Changes stay in this tab only. Check your browser’s site storage settings.";
      }
    },
    clear() {
      try {
        storage().removeItem(storageKey);
      } catch {
        warning =
          "Could not clear saved progress. Check browser storage and try again.";
        return false;
      }
      snapshot = emptyStudy;
      initialized = true;
      warning = "";
      return true;
    },
  };
}
