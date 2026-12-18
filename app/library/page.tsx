import Link from "next/link";
import { library, definitions, route } from "@/lib/course";
import { lessons } from "@/lib/load-course";
export default function Library() {
  const all = lessons();
  return (
    <div className="shell study">
      <Link className="text-link" href="/">
        ← Course map
      </Link>
      <h1>Reading guide</h1>
      <p className="lede">
        Match the code on your book or notebook to the lesson. Chapter
        references follow the editions in your Controls Mastery Path.
      </p>
      <div className="tiles">
        {Object.entries(library).map(([code, title]) => (
          <section className="surface" key={code} id={code}>
            <span className="tag">{code}</span>
            <h3>{title}</h3>
            {all
              .filter((l) => l.reading.split(/\s+/).includes(code))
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
