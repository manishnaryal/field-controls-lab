import { contents } from "@/lib/book-content";
import Link from "next/link";
export function ReadingLinks({ code }: { code: string }) {
  const list = contents().filter((u) => u.modules.includes(code));
  if (!list.length) return null;
  return (
    <div className="surface related-study">
      <h3>Textbook studies</h3>
      {list.map((u) => (
        <Link className="row" prefetch={false} key={u.id} href={u.href}>
          <span className="tag">{u.book}</span>
          {u.title}
        </Link>
      ))}
    </div>
  );
}
