import { Typeset } from "@/components/Equation";
import Link from "next/link";
import { notFound } from "next/navigation";
import { lessons } from "@/lib/load-course";
import { definitions, readingCodes, route } from "@/lib/course";
import { citation } from "@/lib/sources";
import { PrintButton } from "@/components/PrintButton";
export default async function Sheet({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module: id } = await params,
    m = definitions.find((x) => x.id === id);
  if (!m) notFound();
  const items = lessons().filter((l) => l.module === id);
  const readings = new Set(items.flatMap((l) => readingCodes(l.reading)));
  return (
    <div className="shell study sheet">
      <div className="between no-print">
        <Link href="/cheat-sheets" className="text-link">
          ← Cheat sheets
        </Link>
        <PrintButton />
      </div>
      <h1>
        {id} · {m.title}
      </h1>
      <p>{m.goal}</p>
      <table>
        <thead>
          <tr>
            <th>Concept</th>
            <th>Relationship</th>
            <th>Watch for</th>
          </tr>
        </thead>
        <tbody>
          {items.map((l) => (
            <tr key={l.id}>
              <td>
                <Link className="text-link" href={route(l) + "#math"}>
                  {l.title}
                </Link>
                <small>{l.reading}</small>
              </td>
              <td>
                <Typeset tex={l.tex} scrollable />
              </td>
              <td>{l.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>Related reading</h2>
      {Array.from(readings, (code) => (
        <p key={code} className="break-inside-avoid">
          <Link className="text-link" href={"/credits#" + code}>
            {code}
          </Link>
          {" · "}
          {citation(code)}
        </p>
      ))}
    </div>
  );
}
