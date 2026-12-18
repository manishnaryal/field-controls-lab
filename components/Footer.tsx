import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-[1800px] gap-6 px-4 py-8 text-sm text-steel sm:px-6 md:grid-cols-[1fr_auto] lg:px-8">
        <div>
          <p className="font-semibold text-ink">Field Controls Lab</p>
          <p className="mt-2 max-w-xl">
            Interactive lessons and engineering labs for control systems,
            robotics and industrial applications.
          </p>
          <p className="mt-2">
            Original materials · All rights reserved.{" "}
            <Link className="underline" href="/credits">
              Sources and credits
            </Link>
            {" · "}
            <a className="underline" href="/third-party-notices.txt">
              Third-party notices
            </a>
          </p>
        </div>
        <div className="flex flex-wrap gap-4">
          <Link href="/library" className="hover:text-ink">
            Reading guide
          </Link>
          <Link href="/labs" className="hover:text-ink">
            Labs
          </Link>
          <Link href="/blog" className="hover:text-ink">
            Blog
          </Link>
          <Link href="/pricing" className="hover:text-ink">
            Pricing
          </Link>
          <Link href="/about" className="hover:text-ink">
            About
          </Link>
        </div>
      </div>
    </footer>
  );
}
