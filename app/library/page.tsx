import Link from "next/link";
import { library, definitions, route, readingCodes } from "@/lib/course";
import { lessons } from "@/lib/load-course";
import { contents, labLinks, studyText } from "@/lib/book-content";
import { BookIndex } from "@/components/BookIndex";
export default function Library() {
  const all = lessons();
  return (
    <div className="shell study">
      <Link className="text-link" href="/">
        ← Course map
      </Link>
      <h1>Textbook curriculum</h1>
      <p className="lede">
        Follow the six Foundations resources and six Advanced Theory books in
        reading order. Find a topic, work through an example and check your
        solution alongside the chapter.
      </p>
      <div className="chapter-actions">
        <Link className="text-link" href="/credits">
          Authors and editions →
        </Link>
        <Link className="btn" href="/practice/chapters">
          {contents().reduce(
            (total, u) => total + studyText(u).sections.length,
            0,
          )}{" "}
          practice problems →
        </Link>
        <Link className="btn outline-btn" href="/labs/textbooks">
          {labLinks().length} interactive labs →
        </Link>
        <a
          className="text-link"
          download
          href="/practice/control-workbook.ipynb"
        >
          Download Python workbook ↓
        </a>
      </div>
      <BookIndex entries={contents()} />
      <h2 id="industry">Practice & industry reading guide</h2>
      <div className="tiles">
        {Object.entries(library)
          .filter(([code]) => code.startsWith("PI"))
          .map(([code, title]) => (
            <section className="surface" key={code} id={code}>
              <span className="tag">{code}</span>
              <h3>{title}</h3>
              <Link className="text-link" href={"/credits#" + code}>
                Source and edition →
              </Link>
              {all
                .filter((l) => readingCodes(l.reading).includes(code))
                .map((l) => (
                  <Link key={l.id} href={route(l)} className="row">
                    {l.title} <small>{l.reading}</small>
                  </Link>
                ))}
              {definitions
                .filter((m) => m.books.includes(code))
                .map((m) => (
                  <Link
                    className="text-link mt-4"
                    key={m.id}
                    href={"/course/" + m.id}
                  >
                    Read alongside {m.title} →
                  </Link>
                ))}
            </section>
          ))}
      </div>
    </div>
  );
}
