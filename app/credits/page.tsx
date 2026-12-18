import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { groups, licenseLink, sources } from "@/lib/sources";
import styles from "./credits.module.css";

export const metadata = { title: "Sources and credits | Field Controls Lab" };

export default function Credits() {
  return (
    <div className="shell study narrow" id="top">
      <Link className="text-link" href="/library">
        ← Reading guide
      </Link>
      <h1>Sources and credits</h1>
      <p className="lede">
        Match the code beside a lesson or exercise to the authors and edition
        below. Follow a title to the author, publisher or university. Some
        publications require access through a library.
      </p>
      <nav aria-label="Credit sections" className="book-links">
        {groups.map(({ prefix, name }) => (
          <a className="tag" key={prefix} href={"#" + prefix}>
            {name}
          </a>
        ))}
        <a className="tag" href="#course">
          Course and software
        </a>
      </nav>
      {groups.map(({ prefix, name }) => (
        <section className={styles.group} key={prefix} id={prefix}>
          <h2>{name}</h2>
          <div className={styles.list}>
            {Object.entries(sources)
              .filter(([code]) => code.startsWith(prefix))
              .map(([code, s]) => {
                const license = s.license && licenseLink(s.license);
                return (
                  <article className={styles.entry} key={code} id={code}>
                    <span className="tag">{code}</span>
                    <div>
                      <h3>
                        <a href={s.url}>
                          {s.title}
                          {code === "PI8" && " (large PDF)"}{" "}
                          <ArrowUpRight size={17} aria-hidden="true" />
                        </a>
                      </h3>
                      <p className="font-semibold">{s.authors}</p>
                      <p>{s.edition}</p>
                      {s.note && code !== "PI8" && <p>{s.note}</p>}
                      {s.further && (
                        <p>
                          <strong>{s.further.topic} · </strong>
                          <a className="underline" href={s.further.url}>
                            {s.further.work}
                          </a>
                        </p>
                      )}
                      <div className={styles.actions}>
                        {license && (
                          <a className="text-link" href={license.href}>
                            Text license · {license.label}
                          </a>
                        )}
                        <Link className="text-link" href={"/library#" + code}>
                          See {code} in the reading guide →
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
          </div>
          <a href="#top" className="text-link mt-3">
            Back to top ↑
          </a>
        </section>
      ))}
      <section className={styles.group} id="course">
        <h2>Course and software</h2>
        <p>
          We used AI to help plan, write and program Field Controls Lab. The
          questions, worked solutions, simulations and downloads were created
          for this course. Chapter and page numbers identify related reading in
          the listed editions.
        </p>
        <p>
          The home page plots a simulated step response. The course preview
          shows the root locus lab with synthetic data. The interface uses
          Inter, Lucide icons, KaTeX for equations and Recharts for plots.
        </p>
        <p>
          The{" "}
          <a
            className="text-link"
            href="https://github.com/manishnaryal/field-controls-lab/blob/main/LICENSE"
          >
            course terms
          </a>{" "}
          apply to original work. Each cited publication and software component
          retains its own terms. A citation alone gives no permission to copy a
          book, figure, problem set or notebook.
        </p>
        <div className={styles.actions}>
          <a className="text-link" href="/third-party-notices.txt">
            Software and font notices →
          </a>
          <a
            className="text-link"
            href="https://github.com/manishnaryal/field-controls-lab/blob/main/THIRD_PARTY.md"
          >
            Artwork and dependencies →
          </a>
        </div>
      </section>
    </div>
  );
}
