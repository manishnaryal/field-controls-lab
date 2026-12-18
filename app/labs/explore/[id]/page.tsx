import { lessons } from "@/lib/load-course";
import { num, route } from "@/lib/course";
import { notFound } from "next/navigation";
import { Widget } from "@/components/Widget";
import Link from "next/link";
export default async function Lab({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params,
    l = lessons().find((x) => x.id === id);
  if (!l) notFound();
  return (
    <div className="shell study narrow">
      <Link href="/labs" className="text-link">
        ← Labs
      </Link>
      <h1>{l.title}</h1>
      <p className="lede">{l.problem}</p>
      <Widget l={l} />
      <Link href={route(l)} className="text-link mt-6">
        Study the lesson · {num(l)} →
      </Link>
    </div>
  );
}
