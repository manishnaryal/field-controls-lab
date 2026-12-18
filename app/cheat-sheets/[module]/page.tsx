import { Typeset } from "@/components/Equation";
import Link from "next/link";
import { notFound } from "next/navigation";
import { lessons } from "@/lib/load-course";
import { definitions, route } from "@/lib/course";
import { PrintButton } from "@/components/PrintButton";
export default async function Sheet({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module: id } = await params,
    m = definitions.find((x) => x.id === id);
  if (!m) notFound();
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
          {lessons()
            .filter((l) => l.module === id)
            .map((l) => (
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
    </div>
  );
}
