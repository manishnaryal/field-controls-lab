import Link from "next/link";
import { books, bookName } from "@/lib/curriculum";
import { labLinks } from "@/lib/book-content";
import { ArrowUpRight } from "lucide-react";
export const metadata = { title: "Textbook labs | Field Controls Lab" };
export default function TextbookLabs() {
  const links = labLinks();
  return (
    <div className="shell study">
      <Link className="text-link" href="/library">
        ← Textbook curriculum
      </Link>
      <h1>Textbook labs</h1>
      <p className="lede">
        Run {links.length} interactive experiments. Each opens alongside its
        model, worked example and practice problem.
      </p>
      <nav className="book-links" aria-label="Choose a textbook">
        {books.map((b) => (
          <a
            key={b.code}
            className={"tag tone" + Number(b.code.startsWith("AT"))}
            href={"#" + b.code}
          >
            {b.code}
          </a>
        ))}
      </nav>
      {books.map((b) => (
        <section
          id={b.code}
          key={b.code}
          className={"book-part tone" + Number(b.code.startsWith("AT"))}
        >
          <h2>
            {b.code} · {bookName(b.code)}
          </h2>
          <div className="tiles">
            {links
              .filter((l) => l.book === b.code)
              .map((l) => (
                <Link
                  href={l.href}
                  key={l.id}
                  prefetch={false}
                  className="surface lab-link"
                >
                  <span className="eyeline">
                    {l.ref} <ArrowUpRight width={17} />
                  </span>
                  <h3>{l.name}</h3>
                  <p>{l.task}</p>
                </Link>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
