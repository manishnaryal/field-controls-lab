import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { posix } from "node:path";
import assert from "node:assert/strict";

const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8" }).split("\0").filter(Boolean);
const files = new Set(git("ls-files", "-z"));
const ignored = git(
  "ls-files",
  "-ci",
  "--exclude-per-directory=.gitignore",
  "-z",
);
assert.equal(ignored.length, 0, "Git contains files covered by ignore rules");
const probes = [
  ".env",
  "app/.env.production",
  ".npmrc",
  "local/secrets.json",
  "config/credentials.json",
  "private.pem",
  "keys/id_ed25519",
  "keys/service.key",
  "node_modules/test",
  "tmp/studyenv/test",
  "public/profiles/example.json",
  "backup/progress.json",
  "app/store.sqlite",
  "exports/old.zip",
  "logs/server.log",
  "coverage/summary.json",
  ".next/server/file",
  "notes/scan.pdf",
  "public/unreviewed.png",
  "unreviewed.csv",
  ".write_test",
];
for (const probe of probes) {
  const check = spawnSync(
    "git",
    [
      "-c",
      "core.excludesFile=",
      "check-ignore",
      "--no-index",
      "-v",
      "--",
      probe,
    ],
    { encoding: "utf8" },
  );
  assert.ok(
    check.status === 0 && check.stdout.startsWith(".gitignore:"),
    "Missing repository exclusion for " + probe,
  );
}
const allowed = new Set([
  "public/question-bank.csv",
  "public/step-response.svg",
  "public/practice/control-workbook.ipynb",
  "public/practice/flywheel_mpc.m",
  "docs/course-preview.jpg",
]);
for (const file of files) {
  if (
    file.startsWith("public/") ||
    /\.(?:csv|png|svg|ipynb|webp|jpe?g|zip|pdf|map|key|pem|db|log)$/i.test(file)
  )
    assert.ok(allowed.has(file), "Unreviewed artifact " + file);
  if (!file.endsWith(".md")) continue;
  const md = readFileSync(file, "utf8");
  for (const [, href] of md.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^(?:https?:|#)/.test(href)) continue;
    const target = posix.normalize(
      posix.join(posix.dirname(file), decodeURIComponent(href.split("#")[0])),
    );
    assert.ok(
      files.has(target) || [...files].some((f) => f.startsWith(target + "/")),
      file + " broken link " + target,
    );
  }
}
const workbook = JSON.parse(
  readFileSync("public/practice/control-workbook.ipynb", "utf8"),
);
assert.ok(
  workbook.cells.every(
    (c) => !c.outputs?.length && c.execution_count == null && !c.attachments,
  ),
  "Remove notebook outputs, execution counts and attachments",
);
console.log(
  files.size +
    " tracked files checked. " +
    probes.length +
    " exclusion checks passed.",
);
