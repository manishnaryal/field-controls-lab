import Link from "next/link";
import { ActivitySquare } from "lucide-react";

const links = [
  { href: "/labs", label: "Labs" },
  { href: "/blog", label: "Blog" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" }
];

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/92 backdrop-blur">
      <div className="mx-auto flex max-w-[1800px] items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight text-ink">
          <ActivitySquare className="h-6 w-6 text-signal" aria-hidden="true" />
          <span>Field Controls Lab</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-steel md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="transition hover:text-ink">
              {link.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/labs/real-world-pid"
          className="rounded-md bg-ink px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Open Lab
        </Link>
      </div>
    </header>
  );
}
