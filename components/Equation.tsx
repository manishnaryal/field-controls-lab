import katex from "katex";
export function Typeset({
  tex,
  display = false,
  wrap = false,
  scrollable = display,
}: {
  tex: string;
  display?: boolean;
  wrap?: boolean;
  scrollable?: boolean;
}) {
  // Wrap a row of related equations at a teaching break, never inside a fraction.
  if (wrap && display && /,\\q{1,2}uad\s/.test(tex)) {
    return (
      <span className="math-row">
        {tex.split(/,\\q{1,2}uad\s+/).map((part, index) => (
          <Typeset key={index} display tex={part} />
        ))}
      </span>
    );
  }
  return (
    <span
      className={display ? "display-math" : "inline-math"}
      tabIndex={scrollable ? 0 : undefined}
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(tex, {
          displayMode: display,
          throwOnError: true,
          trust: false,
          strict: "error",
        }),
      }}
    />
  );
}
