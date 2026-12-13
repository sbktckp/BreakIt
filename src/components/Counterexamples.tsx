import type { Report } from "@/engine/types";
import { firstDifference } from "@/lib/summary";
import { CopyButton } from "./CopyButton";

export const anchor = (report: Report, name: string) => `case-${report.rows.findIndex((r) => r.name === name)}`;

/** Marks the first token where the two outputs part ways. */
function marked(text: string, at: number) {
  if (at < 0) return text;
  let token = -1;
  return text.split(/(\s+)/).map((part, i) => {
    if (!part.trim()) return part;
    token++;
    return token === at ? <mark key={i}>{part}</mark> : part;
  });
}

export function Counterexamples({ report }: { report: Report }) {
  return (
    <>
      {report.rows.map((row) => {
        const example = row.counterexample;
        if (!example) return null;
        const shrunk = example.size !== undefined && example.size < (example.originalSize ?? 0);
        const at = example.verdict === "WA" ? firstDifference(example.expected, example.got) : -1;
        return (
          <section className="card case" id={anchor(report, row.name)} key={row.name}>
            <h2>
              {row.name} <span className={`badge ${example.verdict}`}>{example.verdict}</span>
            </h2>
            <p>{row.misconception}</p>
            {row.unstable && (
              <p className="error-dark">Its output changed between runs, which usually means undefined behaviour.</p>
            )}
            <p className="muted">
              Found by “{example.strategy}”, which targets: {example.why}.
              {shrunk && ` Shrunk from ${example.originalSize} to ${example.size} characters.`}
            </p>
            <div className="grid">
              {(["input", "expected", "got"] as const).map((key) => (
                <div key={key}>
                  <div className="muted">
                    <span className="label">{key}</span>
                    {key === "input" && !example.input.includes("…") && <CopyButton text={example.input} />}
                  </div>
                  <pre>{marked(example[key], key === "input" ? -1 : at)}</pre>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
