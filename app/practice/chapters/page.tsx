import Link from "next/link";
import { books, bookName } from "@/lib/curriculum";
import { studyText } from "@/lib/book-content";
import { Block, Exercise } from "@/components/BookMath";
export const metadata = { title: "Practice by chapter | Field Controls Lab" };
export default async function Problems({
  searchParams,
}: {
  searchParams: Promise<{ book?: string }>;
}) {
  const { book } = await searchParams;
  const current = books.find((b) => b.code === book) ?? books[0];
  return (
    <div id="top" className="shell study narrow">
      <Link className="text-link" href="/library">
        ← Textbook curriculum
      </Link>
      <h1>Practice by chapter</h1>
      <p className="lede">
        Field Controls Lab created these exercises and worked solutions.
        The chapter references point to related reading. This browser saves
        correct answers and self-reviewed explanations.
      </p>
      <nav className="book-links" aria-label="Choose a textbook">
        {books.map((b) => (
          <Link
            className={"tag tone" + Number(b.code.startsWith("AT"))}
            key={b.code}
            aria-current={current === b ? "page" : undefined}
            prefetch={false}
            href={"/practice/chapters?book=" + b.code}
          >
            {b.code}
          </Link>
        ))}
      </nav>
      <h2>{bookName(current.code)}</h2>
      <Link className="text-link" href={"/credits#" + current.code}>
        Authors and edition →
      </Link>
      <div className="problem-list">
        {current.units.map((u) => (
          <a key={u.id} className="row" href={"#" + u.id}>
            {u.title} <small>{u.ref} ↓</small>
          </a>
        ))}
      </div>
      {current.units.map((u) => (
        <section className="book-part" key={u.id} id={u.id}>
          <div className="eyeline">
            {u.book} · {u.ref}
          </div>
          <h2>{u.title}</h2>
          {studyText(u).sections.map((s, i) => (
            <div key={s.anchor}>
              <h3>
                {i + 1}. {s.title}
              </h3>
              <details className="practice-context">
                <summary>Review the setup and example</summary>
                {s.blocks
                  .filter((b) => !b.startsWith("? "))
                  .map((b, i) =>
                    b.startsWith("@ ") || b.startsWith("+ ") ? (
                      <Link
                        key={i}
                        prefetch={false}
                        className="text-link"
                        href={
                          u.href +
                          (b.startsWith("@ ")
                            ? "#lab-" + b.slice(2)
                            : "#" + s.anchor)
                        }
                      >
                        Open interactive lab ↗
                      </Link>
                    ) : (
                      <Block text={b} key={i} />
                    ),
                  )}
                <div>
                  <Link
                    className="text-link mt-3"
                    prefetch={false}
                    href={u.href + "#" + s.anchor}
                  >
                    Full reading →
                  </Link>
                </div>
              </details>
              <Exercise
                exerciseId={u.id + "-" + s.anchor}
                text={s.blocks.find((b) => b.startsWith("? "))!}
              />
            </div>
          ))}
        </section>
      ))}
      <a className="text-link" href="#top">
        Choose another book ↑
      </a>
    </div>
  );
}
