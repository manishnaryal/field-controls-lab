const posts = [
  "Command-vs-feedback: the fastest way to find actuator delay in a field log",
  "Why filtering a noisy sensor can make a good controller look late",
  "What a controls validation report should show before a machine ships"
];

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-sm font-semibold uppercase tracking-wide text-signal">Blog</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink">Field notes for practical controls work.</h1>
      <div className="mt-10 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
        {posts.map((post) => (
          <article key={post} className="p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-steel">Draft article</p>
            <h2 className="mt-2 text-xl font-semibold text-ink">{post}</h2>
            <p className="mt-3 text-sm leading-6 text-steel">
              Coming soon: short, engineering-focused writeups tied to lab data, plots, and validation decisions.
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
