import { interviews } from "./interviews";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { cache } from "react";
import { definitions, type Lesson, type CourseModule } from "./course";
const root = join(process.cwd(), "content");
const load = () =>
  definitions.flatMap(({ id: module }) => {
    const dir = join(root, module);
    return readdirSync(dir)
      .filter((f) => f.endsWith(".mdx"))
      .map((file) => {
        const [, meta, body] =
          readFileSync(join(dir, file), "utf8")
            .replaceAll("\r", "")
            .match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
        if (!meta || !body) throw Error("Invalid lesson " + file);
        const l: Lesson = {
          ...parse(meta),
          id: file.slice(0, -4),
          module,
          body,
        };
        const prompt = interviews[l.model];
        if (prompt)
          l.cards.push({
            q: prompt[0],
            answer: prompt[1],
            distractor: "",
            why: "",
          });
        return l;
      })
      .sort((a, b) => a.order - b.order);
  });
let production: Lesson[] | undefined;
export const lessons = cache(() =>
  process.env.NODE_ENV === "production" ? (production ??= load()) : load(),
);
export function catalog(): CourseModule[] {
  const all = lessons();
  return definitions.map((m) => ({
    ...m,
    lessons: all
      .filter((l) => l.module === m.id)
      .map(({ id, order, title, minutes, module }) => ({
        id,
        order,
        title,
        minutes,
        module,
      })),
  }));
}
