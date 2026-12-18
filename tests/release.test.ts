import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cn } from "../components/utils";
import { emptyStudy, storageKey, studyStore } from "../lib/study-store";

test("Lab styles keep opacity, variants and text size when colors change", () => {
  assert.equal(
    cn("text-sm text-steel bg-white", "text-ink bg-signal/10", {
      "hover:bg-signal/5": true,
      "bg-panel": false,
    }),
    "text-sm text-ink bg-signal/10 hover:bg-signal/5",
  );
});

test("The card and active tab shadows replace each other in either order", () => {
  assert.equal(cn("shadow-card", "shadow-xs"), "shadow-xs");
  assert.equal(cn("shadow-xs", "shadow-card"), "shadow-card");
});

test("The published Lucide notice matches the installed icon library", () => {
  const notice = (file: string) =>
    readFileSync(file, "utf8").replaceAll("\r\n", "\n").trim();
  assert.equal(
    notice("docs/licenses/lucide.txt"),
    notice("node_modules/lucide-react/LICENSE"),
  );
});

function sandbox() {
  const data = new Map([["unrelated", "keep"]]);
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
  };
  return { data, storage, store: studyStore(() => storage) };
}

test("Progress starts empty, persists zeros and only clears its own key", () => {
  const { data, storage, store } = sandbox();
  assert.deepEqual(store.load(), emptyStudy);
  store.save({ done: ["example"], scores: { example: 0 }, revision: false });
  const anotherTab = studyStore(() => storage);
  assert.deepEqual(anotherTab.load(), store.load());
  assert.equal(store.clear(), true);
  anotherTab.reload();
  assert.deepEqual(anotherTab.load(), emptyStudy);
  assert.deepEqual(Array.from(data), [["unrelated", "keep"]]);
});

test("Existing progress survives updates and missing optional fields", () => {
  const { data, store } = sandbox();
  data.set(
    storageKey,
    JSON.stringify({
      done: ["a"],
      answers: { q: 0 },
      deck: { q: { level: 0, due: 0 } },
    }),
  );
  store.save({ last: "b" });
  assert.equal(store.warning(), "");
  assert.deepEqual(JSON.parse(data.get(storageKey)!), {
    done: ["a"],
    answers: { q: 0 },
    deck: { q: { level: 0, due: 0 } },
    last: "b",
    scores: {},
  });
});

test("Invalid records are preserved on automatic lesson visits", () => {
  for (const raw of [
    "",
    "null",
    "[]",
    "{",
    '{"done":1}',
    '{"path":[false]}',
    '{"deck":{"a":null}}',
    '{"scores":{"a":"x"}}',
  ]) {
    const { data, store } = sandbox();
    data.set(storageKey, raw);
    store.save({ last: "example" });
    assert.ok(store.warning());
    assert.equal(data.get(storageKey), raw);
    assert.deepEqual(store.load().done, []);
    assert.ok(store.clear());
    assert.equal(store.warning(), "");
  }
});

test("Blocked storage and quota failures preserve current tab state and warn", () => {
  const { storage } = sandbox();
  const fail = (): never => {
    throw Error("unavailable");
  };
  for (const store of [
    studyStore(fail),
    studyStore(() => ({ ...storage, setItem: fail, removeItem: fail })),
  ]) {
    store.save({ done: ["offline"] });
    store.reload();
    assert.ok(store.warning());
    assert.equal(store.clear(), false);
    assert.deepEqual(store.load().done, ["offline"]);
  }
});
