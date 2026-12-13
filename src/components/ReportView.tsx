import { YOURS } from "@/engine/types";
import type { Report } from "@/engine/types";
import { anchor, Counterexamples } from "./Counterexamples";
import { DownloadTests } from "./DownloadTests";
import { Insights } from "./Insights";
import { KillMatrix } from "./KillMatrix";
import { Overview } from "./Overview";
import { Strength } from "./Strength";

export function ReportView({ report, title }: { report: Report; title: string }) {
  const mine = report.rows.find((r) => r.name === YOURS);
  const modelled = report.rows.filter((r) => r.name !== YOURS && !r.compileError);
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
              : `${report.testCount} targeted tests${report.searched ? ` and ${report.searched.toLocaleString("en")} random inputs` : ""} matched the intended solution. This is evidence, not a proof of correctness.`}
          </p>
          {mine.counterexample && <a href={`#${anchor(report, YOURS)}`}>See the failing input</a>}
        </section>
      )}
      {report.referenceFailures.length > 0 && (
        <section className="card verdict-card failed">
          <h2>The intended solution failed on some inputs</h2>
          {report.referenceFailures.some((f) => f.unstable) && (
            <p>It gave different answers to the same input. Look for uninitialised variables or randomness.</p>
          )}
          {report.referenceFailures.map((f, i) => (
            <pre key={i}>{`${f.strategy}: ${f.status}\n${f.input}`}</pre>
          ))}
        </section>
      )}
      <nav className="report-nav" aria-label="Report sections">
        <a href="#overview">Overview</a>
        <a href="#charts">Charts</a>
        <a href="#matrix">Kill matrix</a>
        {report.rows.some((r) => r.counterexample) && <a href="#failures">Failures</a>}
        <a href="#export">Export</a>
      </nav>
      <div id="overview">
        <Overview report={report} />
        {modelled.length > 0 && <Strength report={report} />}
      </div>
      <div id="charts">
        <Insights report={report} />
      </div>
      <div id="matrix">
        <KillMatrix report={report} />
      </div>
      <div id="failures">
        <Counterexamples report={report} />
      </div>
      <div id="export">
        <DownloadTests report={report} title={title} />
      </div>
    </>
  );
}
