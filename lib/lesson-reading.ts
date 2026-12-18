import { studyText } from "./book-content";
import { unitById } from "./curriculum";
import type { Lesson } from "./course";

export function lessonReading(l: Lesson) {
  return l.bridges.split(" ").map((ref) => {
    const [slug, index] = ref.split("."),
      unit = unitById(slug);
    if (!unit) throw Error("Unknown reading " + ref + " in " + l.id);
    const section = studyText(unit).sections[Number(index) - 1];
    if (!section) throw Error("Unknown section " + ref + " in " + l.id);
    return {
      title: section.title,
      book: unit.book,
      ref: section.ref,
      href: unit.href + "#" + section.anchor,
    };
  });
}
export function lessonParts(body: string) {
  return body
    .trim()
    .split(/^## /m)
    .slice(1)
    .map((part) => {
      const [title, ...lines] = part.split("\n");
      return { title, source: lines.join("\n").trim() };
    });
}
