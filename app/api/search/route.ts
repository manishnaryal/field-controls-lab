import { studyHits } from "@/lib/book-content";
import { lessons } from "@/lib/load-course";
import { route, num } from "@/lib/course";
export function GET() {
  return Response.json([
    ...lessons().flatMap((l) => [
      {
        name: l.formula,
        tex: l.tex,
        label: num(l) + " · Formula · " + l.title,
        href: route(l) + "#math",
      },
      ...l.cards.map((c) => ({
        name: c.q,
        label: num(l) + " · Interview · " + l.title,
        href: route(l) + "#interview",
      })),
    ]),
    ...studyHits(),
  ]);
}
