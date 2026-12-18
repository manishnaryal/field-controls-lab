import { ReadingLinks } from "@/components/ReadingLinks";
import { notFound } from "next/navigation";
import { catalog, lessons } from "@/lib/load-course";
import { ModuleView } from "@/components/ModuleView";
export default async function Overview({
  params,
  searchParams,
}: {
  searchParams: Promise<{ quiz?: string }>;
  params: Promise<{ module: string }>;
}) {
  const id = (await params).module;
  const quiz = (await searchParams).quiz === "1";
  const m = catalog().find((x) => x.id === id);
  if (!m) notFound();
  return (
    <ModuleView
      key={id + quiz}
      quiz={quiz}
      moduleInfo={m}
      studies={<ReadingLinks code={id} />}
      data={lessons().filter((l) => l.module === id)}
    />
  );
}
