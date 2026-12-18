import { readFileSync } from "node:fs";
import { join } from "node:path";
import { experiments } from "./studies";
import { cache } from "react";
import { units, type Unit } from "./curriculum";
export function parseUnit(source: string) {
  const [intro, ...parts] = source.replaceAll("\r", "").trim().split(/^## /m);
  const sections = parts.map((part, i) => {
    const [head, ...lines] = part.trim().split("\n");
    const [title, ref] = head.trim().split(" | ");
    const blocks = lines
      .join("\n")
      .trim()
      .split(/\n\s*\n+/)
      .map((s) => s.trim());
    return { title, ref, blocks, anchor: "part-" + (i + 1) };
  });
  return { intro: intro.trim(), sections };
}
export const studyText = cache((unit: Unit) => {
  const file = join(process.cwd(), "curriculum", unit.book, unit.id + ".md");
  return parseUnit(readFileSync(file, "utf8"));
});
export const contents = cache(() =>
  units.map((u) => ({
    ...u,
    headings: studyText(u)
      .sections.map((s) => s.title)
      .join(" · "),
  })),
);
export const labLinks = cache(() => {
  const seen = new Set<string>();
  return units.flatMap((u) =>
    studyText(u).sections.flatMap((s) =>
      s.blocks
        .filter((b) => b.startsWith("@ "))
        .flatMap((b) => {
          const id = b.slice(2);
          if (seen.has(id)) return [];
          seen.add(id);
          const lab = experiments[id];
          return [
            {
              id,
              name: lab.title,
              label: u.book + " · Lab · " + u.title,
              href: u.href + "#lab-" + id,
              task: lab.task,
              book: u.book,
              ref: u.ref,
            },
          ];
        }),
    ),
  );
});
export function studyHits() {
  return units
    .flatMap((u) => {
      const guide = studyText(u);
      return [
        {
          name: u.title,
          label: u.book + " · " + u.ref,
          href: u.href,
          keywords: u.topics,
        },
        ...guide.sections.map((s) => ({
          name: s.title,
          label: u.book + " · " + s.ref + " · " + u.title,
          href: u.href + "#" + s.anchor,
        })),
      ];
    })
    .concat(labLinks());
}
