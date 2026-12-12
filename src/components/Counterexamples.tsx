import type { Report } from "@/engine/types";
import { CopyButton } from "./CopyButton";

export function Counterexamples({ report }: { report: Report }) {
  return (
    <>
      {report.rows.map((row) => {
        const example = row.counterexample;
        if (!example) return null;
        const shrunk = example.size !== undefined && example.size < (example.originalSize ?? 0);
        return (
          <section className="card" key={row.name}>
            <h2>
              {row.name} <span className={`badge ${example.verdict}`}>{example.verdict}</span>
            </h2>
            <p>{row.misconception}</p>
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
                  <pre>{example[key]}</pre>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
