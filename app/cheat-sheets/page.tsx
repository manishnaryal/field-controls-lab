import Link from "next/link";
import { catalog } from "@/lib/load-course";
import { ArrowRight } from "lucide-react";
export default function Index() {
  return (
    <div className="shell study">
      <h1>Cheat sheets</h1>
      <p className="lede">
        One printable reference for each module. Select a topic on a sheet to
        revisit its derivation.
      </p>
      <div className="tiles">
        {catalog().map((m) => (
          <Link
            key={m.id}
            className={"surface row tone" + m.track}
            href={"/cheat-sheets/" + m.id}
          >
            <span className="tag">{m.id}</span>
            {m.title}
            <ArrowRight />
          </Link>
        ))}
      </div>
    </div>
  );
}
