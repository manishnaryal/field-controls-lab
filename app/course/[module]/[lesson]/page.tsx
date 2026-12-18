import { notFound } from "next/navigation";
import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { catalog, lessons } from "@/lib/load-course";
import { lessonReading, lessonParts } from "@/lib/lesson-reading";
import { bankAnswer, bankFor } from "@/lib/question-bank";
import { LessonView } from "@/components/LessonView";
export default async function Page({
  params,
}: {
  params: Promise<{ module: string; lesson: string }>;
}) {
  const { module: id, lesson } = await params;
  const all = lessons();
  const l = all.find((x) => x.module === id && x.id === lesson);
  if (!l) notFound();
  const parts = await Promise.all(
    lessonParts(l.body).map(async ({ title, source }) => {
      const { default: Body } = await evaluate(source, {
        ...runtime,
        remarkPlugins: [remarkMath],
        rehypePlugins: [rehypeKatex],
      });
      return { title, text: <Body /> };
    }),
  );
  return (
    <LessonView
      key={l.id}
      l={l}
      modules={catalog()}
      relatedIds={
        l.applications ??
        all
          .filter((topic) => topic.applications?.includes(l.id))
          .map((topic) => topic.id)
      }
      questions={bankFor(l.module, l.id).map((item) => ({
        id: item.id,
        question: item.q,
        answer: bankAnswer(item),
      }))}
      parts={parts}
      readings={lessonReading(l)}
    />
  );
}
