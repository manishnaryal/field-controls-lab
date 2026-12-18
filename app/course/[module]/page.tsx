import { ReadingLinks } from "@/components/ReadingLinks";
import { notFound } from "next/navigation";
import { catalog, lessons } from "@/lib/load-course";
import { ModuleView } from "@/components/ModuleView";
export default async function Overview({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const id = (await params).module;
  const m = catalog().find((x) => x.id === id);
  if (!m) notFound();
  return (
    <ModuleView
      moduleInfo={m}
      studies={<ReadingLinks code={id} />}
      data={lessons().filter((l) => l.module === id)}
    />
  );
}
