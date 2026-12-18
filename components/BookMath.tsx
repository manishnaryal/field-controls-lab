import Link from "next/link";
import { lessons } from "@/lib/load-course";
import { route } from "@/lib/course";
import { StudyLab } from "./StudyLab";
import { Widget } from "./Widget";
import katex from "katex";
import { CheckWork } from "./ReadingTools";
export function Typeset({
  tex,
  display = false,
}: {
  tex: string;
  display?: boolean;
}) {
  return (
    <span
      className={display ? "display-math" : "inline-math"}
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
export function rich(s: string) {
  return s
    .split(/(\$[^$]+\$|\*\*[^*]+\*\*)/g)
    .map((part, i) =>
      part.startsWith("$") ? (
        <Typeset key={i} tex={part.slice(1, -1)} />
      ) : part.startsWith("**") ? (
        <strong key={i}>{part.slice(2, -2)}</strong>
      ) : (
        part
      ),
    );
}

export function Exercise({
  text,
  exerciseId,
}: {
  text: string;
  exerciseId: string;
}) {
  const [question, answer, solution] = text.slice(2).split(" | ");
  if (!solution) throw Error("Invalid exercise " + text);
  return (
    <CheckWork
      exerciseId={exerciseId}
      question={rich(question)}
      answer={answer}
    >
      {rich(solution)}
    </CheckWork>
  );
}
export function Block({ text }: { text: string }) {
  if (text.startsWith("$$")) return <Typeset display tex={text.slice(2, -2)} />;
  if (text.startsWith("### ")) return <h3>{rich(text.slice(4))}</h3>;
  if (text.startsWith("> "))
    return <div className="book-note">{rich(text.slice(2))}</div>;
  if (text.startsWith("~~~"))
    return (
      <pre className="example-code">
        <code>{text.slice(3, -3).trim()}</code>
      </pre>
    );

  if (text === "! flywheel")
    return (
      <div className="book-note">
        <a href="/practice/flywheel_mpc.m" download className="text-link">
          Download flywheel_mpc.m ↓
        </a>
        <p>
          MATLAB and Optimization Toolbox required. Use a Mux to combine speed
          and zero-based tick, then call flywheel_mpc(u) in an Interpreted
          MATLAB Function block. The example implements the browser lab’s
          full-state controller. The file has not been run in MATLAB.
        </p>
      </div>
    );
  if (text.startsWith("@ ")) return <StudyLab name={text.slice(2)} />;
  if (text.startsWith("+ ")) {
    const l = lessons().find((l) => l.id === text.slice(2));
    if (!l) throw Error("Unknown lab " + text);
    return (
      <div className="practice-embed">
        <Link className="text-link" href={route(l)}>
          Related lesson · {l.title} ↗
        </Link>
        <Widget l={l} />
      </div>
    );
  }
  if (text.startsWith("- "))
    return (
      <ul>
        {text
          .slice(2)
          .split("\n- ")
          .map((v, i) => (
            <li key={i}>{rich(v)}</li>
          ))}
      </ul>
    );
  return <p>{rich(text)}</p>;
}
