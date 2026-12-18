import { lessons } from "@/lib/load-course";
import { route } from "@/lib/course";
import { bankAnswer, bankQuestions, isTemplateCard } from "@/lib/question-bank";
import { Practice } from "@/components/Practice";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ module?: string; mode?: string }>;
}) {
  const query = await searchParams;
  const all = lessons();
  const items = [
    ...all.flatMap((l) =>
      l.cards
        .map((c, i) => ({
          id: l.id + "-" + i,
          title: l.title,
          module: l.module,
          href: route(l),
          q: c.q,
          answer: (c.answer + " " + c.why).trim(),
          core: !c.distractor,
        }))
        .filter((c) => !isTemplateCard(c.q)),
    ),
    ...bankQuestions.flatMap((b) => {
      const l = all.find((x) => x.module === b.module && x.id === b.lesson);
      return l
        ? [
            {
              id: b.id,
              title: l.title,
              module: b.module,
              href: route(l),
              q: b.q,
              answer: bankAnswer(b),
              core: true,
            },
          ]
        : [];
    }),
  ];
  return (
    <Practice
      key={query.module + "-" + query.mode}
      items={items}
      code={query.module}
      mode={query.mode}
    />
  );
}
