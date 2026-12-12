import type { Report } from "@/engine/types";
import { Counterexamples } from "./Counterexamples";
import { DownloadTests } from "./DownloadTests";
import { KillMatrix } from "./KillMatrix";
import { Strength } from "./Strength";

const YOURS = "Your solution";

export function ReportView({ report }: { report: Report }) {
  const mine = report.rows.find((r) => r.name === YOURS);
  const modelled = report.rows.filter((r) => r.name !== YOURS && !r.compileError);
  return (
    <>
      {report.rows
        .filter((r) => r.compileError)
        .map((r) => (
          <section className="card" key={r.name}>
            <h2>{r.name}: compile error</h2>
            <pre>{r.compileError}</pre>
          </section>
        ))}
      {mine && !mine.compileError && (
        <section className={`card verdict-card ${mine.killedBy.length ? "failed" : "passed"}`}>
          <h2>{mine.killedBy.length ? "Your solution fails" : "Your solution passed every test"}</h2>
          <p>
            {mine.killedBy.length
              ? `Broken by: ${mine.killedBy.join(", ")}. See the counterexample below.`
              : `${report.testCount} tests matched the intended solution. This is evidence, not a proof of correctness.`}
          </p>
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
      {modelled.length > 0 && <Strength report={report} />}
      <KillMatrix report={report} />
      <Counterexamples report={report} />
      <DownloadTests report={report} />
    </>
  );
}
