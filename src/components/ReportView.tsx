import { YOURS } from "@/engine/types";
import type { Report } from "@/engine/types";
import { anchor, Counterexamples } from "./Counterexamples";
import { DownloadTests } from "./DownloadTests";
import { KillMatrix } from "./KillMatrix";
import { Strength } from "./Strength";

export function ReportView({ report, title }: { report: Report; title: string }) {
  const mine = report.rows.find((r) => r.name === YOURS);
  const modelled = report.rows.filter((r) => r.name !== YOURS && !r.compileError);
  const stats = [
    ["Tests run", report.testCount],
    ["Solutions compared", report.rows.length],
    ["Broken", report.rows.filter((r) => r.killedBy.length).length],
    ["Counterexamples", report.rows.filter((r) => r.counterexample).length],
  ];
  return (
    <>
      {report.rows
        .filter((r) => r.compileError)
        .map((r) => (
          <section className="card verdict-card failed" key={r.name}>
            <h2>{r.name}: compile error</h2>
            <pre>{r.compileError}</pre>
          </section>
        ))}
      {mine && !mine.compileError && (
        <section className={`card verdict-card ${mine.killedBy.length ? "failed" : "passed"}`}>
          <h2>{mine.killedBy.length ? "Your solution fails" : "Your solution passed every test"}</h2>
          <p>
            {mine.killedBy.length
              ? `Broken by: ${mine.killedBy.join(", ")}.`
              : `${report.testCount} tests matched the intended solution. This is evidence, not a proof of correctness.`}
          </p>
          {mine.counterexample && <a href={`#${anchor(report, YOURS)}`}>See the failing input</a>}
        </section>
      )}
      {report.referenceFailures.length > 0 && (
        <section className="card verdict-card failed">
          <h2>The intended solution failed on some inputs</h2>
          {report.referenceFailures.map((f, i) => (
            <pre key={i}>{`${f.strategy}: ${f.status}\n${f.input}`}</pre>
          ))}
        </section>
      )}
      <dl className="summary">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {modelled.length > 0 && <Strength report={report} />}
      <KillMatrix report={report} />
      <Counterexamples report={report} />
      <DownloadTests report={report} title={title} />
    </>
  );
}
