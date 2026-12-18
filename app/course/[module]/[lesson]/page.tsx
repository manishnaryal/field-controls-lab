import { notFound } from "next/navigation";
import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import { catalog, lessons } from "@/lib/load-course";
import { LessonView } from "@/components/LessonView";
export default async function Page({
  params,
}: {
  params: Promise<{ module: string; lesson: string }>;
}) {
  const { module: id, lesson } = await params;
  const l = lessons().find((x) => x.module === id && x.id === lesson);
  if (!l) notFound();
  const { default: MathNotes } = await evaluate(l.body, runtime);
  return (
    <LessonView key={l.id} l={l} modules={catalog()}>
      <MathNotes />
    </LessonView>
  );
}
