import { lessons } from "../lib/load-course";
import { route } from "../lib/course";
import { readingCredit } from "../lib/sources";
import {
  bankAnswer,
  bankQuestions,
  isTemplateCard,
} from "../lib/question-bank";
import { writeFileSync } from "node:fs";
const all = lessons();
const rows = [
  [
    "Module",
    "Lesson",
    "Set",
    "Question",
    "Answer",
    "Explanation",
    "Reading",
    "Lesson path",
  ],
  ...all.flatMap((l) =>
    l.cards
      .filter((c) => !isTemplateCard(c.q))
      .map((c) => [
        l.module,
        l.title,
        c.distractor ? "Lesson" : "Core",
        c.q,
        c.answer,
        c.why,
        readingCredit(l.reading),
        route(l),
      ]),
  ),
  ...bankQuestions.map((b) => {
    const l = all.find((x) => x.module === b.module && x.id === b.lesson)!;
    return [
      b.module,
      l.title,
      b.set,
      b.q,
      bankAnswer(b),
      "",
      readingCredit(l.reading),
      route(l),
    ];
  }),
];
const escapeCell = (entry: string) =>
  '"' +
  (/^\s*[=+@-]/.test(entry) ? "'" : "") +
  entry.replaceAll('"', '""') +
  '"';
writeFileSync(
  "public/question-bank.csv",
  "\uFEFF" + rows.map((row) => row.map(escapeCell).join(",")).join("\n") + "\n",
);
console.log("Exported " + (rows.length - 1) + " questions.");
