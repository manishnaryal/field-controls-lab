import { lessons } from "@/lib/load-course";
import { route } from "@/lib/course";
import { Practice } from "@/components/Practice";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ module?: string; mode?: string }>;
}) {
  const query = await searchParams;
  const items = lessons().flatMap((l) =>
    l.cards.map((c, i) => ({
      id: l.id + "-" + i,
      title: l.title,
      module: l.module,
      href: route(l),
      q: c.q,
      answer: c.answer + " " + c.why,
      core: !c.distractor,
    })),
  );
  return (
    <Practice
      key={query.module + "-" + query.mode}
      items={items}
      code={query.module}
      mode={query.mode}
    />
  );
}
