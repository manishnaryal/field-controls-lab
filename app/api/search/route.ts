import { studyHits } from "@/lib/book-content";
import { lessons } from "@/lib/load-course";
import { route, num } from "@/lib/course";
import { bankFor, isTemplateCard } from "@/lib/question-bank";
export function GET() {
  return Response.json([
    ...lessons().flatMap((l) => [
      {
        name: l.formula,
        tex: l.tex,
        label: num(l) + " · Formula · " + l.title,
        href: route(l) + "#math",
      },
      ...[
        ...l.cards.filter((c) => !isTemplateCard(c.q)),
        ...bankFor(l.module, l.id),
      ].map((c) => ({
        name: c.q,
        label: num(l) + " · Interview · " + l.title,
        href: route(l) + "#" + ("id" in c ? c.id : "interview"),
      })),
    ]),
    ...studyHits(),
  ]);
}
