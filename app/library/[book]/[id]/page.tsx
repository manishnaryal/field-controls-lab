import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ArrowRight } from "lucide-react";
import { rich, Exercise, Block } from "@/components/BookMath";
import { studyText, contents } from "@/lib/book-content";
import { unitById, bookName } from "@/lib/curriculum";
import { lessons } from "@/lib/load-course";
import { library, route, num } from "@/lib/course";
import { LocalBook, CompleteReading } from "@/components/ReadingTools";

type Props = { params: Promise<{ book: string; id: string }> };
export async function generateMetadata({ params }: Props) {
  const u = unitById((await params).id);
  return {
    title: u
      ? u.title + " · " + u.book + " | Field Controls Lab"
      : "Field Controls Lab",
  };
}
export default async function Reader({ params }: Props) {
  const { book, id } = await params,
    u = unitById(id);
  if (!u || u.book !== book) notFound();
  const doc = studyText(u);
  const related = lessons().filter((l) =>
    l.bridges?.split(" ").some((v) => v.startsWith(id + ".")),
  );
  const list = contents(),
    next = list[list.findIndex((v) => v.id === id) + 1];
  const sections = doc.sections
    .flatMap((s) => {
      const refs = s.ref.split("PDF ")[1];
      return refs
        ? refs.split(", ").map((page) => ({
            label: s.ref.split(" · ")[0],
            page: parseInt(page, 10),
          }))
        : [];
    })
    .filter(
      (s, i, list) =>
        s.page && list.findIndex((item) => item.page === s.page) === i,
    );
  return (
    <div
      className={"shell study book-study tone" + Number(book.startsWith("AT"))}
    >
      <div className="crumb">
        <Link href="/">Course</Link>
        <ChevronRight />
        <Link href="/library">Books</Link>
        <ChevronRight />
        <Link href={"/library#" + book}>{bookName(book)}</Link>
      </div>
      <div className="two-col">
        <article>
          <span className="tag">
            {book} · {u.ref}
          </span>
          <h1>{u.title}</h1>
          <p className="lede">{rich(doc.intro)}</p>
          <div className="chapter-actions">
            <Link
              className="text-link"
              href={"/practice/chapters?book=" + book + "#" + id}
            >
              {doc.sections.length} practice problems →
            </Link>
            {doc.sections
              .flatMap((s) => s.blocks.filter((b) => b.startsWith("@ ")))
              .map((lab, index, labs) => (
                <a
                  className="text-link"
                  key={lab}
                  href={"#lab-" + lab.slice(2)}
                >
                  Jump to lab{labs.length > 1 ? " " + (index + 1) : ""} ↓
                </a>
              ))}
          </div>
          <details className="small-toc">
            <summary>Jump to a topic</summary>
            {doc.sections.map((s) => (
              <a className="row" key={s.anchor} href={"#" + s.anchor}>
                {s.title}
              </a>
            ))}
          </details>
          {doc.sections.map((s, index) => (
            <section className="book-part" id={s.anchor} key={s.anchor}>
              <div className="eyeline">{s.ref}</div>
              <h2>{s.title}</h2>
              <div className="related-course">
                {related
                  .filter((l) =>
                    l.bridges.split(" ").includes(id + "." + (index + 1)),
                  )
                  .map((l) => (
                    <Link key={l.id} href={route(l)} className="text-link">
                      Course · {num(l)} · {l.title} →
                    </Link>
                  ))}
              </div>
              {s.blocks.map((block, i) =>
                block.startsWith("? ") ? (
                  <Exercise
                    key={id + s.anchor}
                    text={block}
                    exerciseId={id + "-" + s.anchor}
                  />
                ) : (
                  <Block key={i} text={block} />
                ),
              )}{" "}
            </section>
          ))}
          <div className="actions between">
            <CompleteReading key={id} id={id} />
            <Link className="text-link" href={next?.href || "/library"}>
              {next ? next.book + " · " + next.title : "Back to curriculum"}{" "}
              <ArrowRight size={15} />
            </Link>
          </div>
        </article>
        <aside>
          <div className="surface sticky-card">
            <h3>In this reading</h3>
            {doc.sections.map((s, i) => (
              <a className="row" key={s.anchor} href={"#" + s.anchor}>
                <span className="muted">{i + 1}</span>
                {s.title}
              </a>
            ))}
            <h3 className="mt-6">Read alongside</h3>
            <p>{library[book]}</p>
            <Link className="text-link" href={"/credits#" + book}>
              Source and edition →
            </Link>
            {u.page > 0 ? (
              <LocalBook
                key={book}
                book={book}
                page={u.page}
                sections={sections}
              />
            ) : (
              <p>
                Use the numbered notebooks in your F5 folder. Each reference
                identifies the matching file.
              </p>
            )}
            <Link className="text-link mt-4" href={"/library#" + book}>
              All {book} readings →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
