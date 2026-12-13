import { SAMPLE_GROUP, type Report } from "@/engine/types";

function Score({ label, caught, total, weak }: { label: string; caught: number; total: number; weak?: boolean }) {
  const percent = total ? Math.round((100 * caught) / total) : 0;
  return (
    <div className={weak ? "score-block weak" : "score-block"}>
      <div className="muted">{label}</div>
      <div className="score">{percent}%</div>
      <div className="bar" role="img" aria-label={`${percent}% of wrong solutions caught`}>
        <span style={{ width: `${percent}%` }} />
      </div>
      <div className="muted">
        {caught} of {total} wrong solutions caught
      </div>
    </div>
  );
}

export function Strength({ report }: { report: Report }) {
  const { score, testCount, survivors } = report;
  const extra = score.all - score.sampleOnly;
  const hasSample = report.columns.includes(SAMPLE_GROUP);
  return (
    <section className="card">
      <div className="card-head">
        <h2>Test suite strength</h2>
        {hasSample && extra > 0 && <span className="gain">+{extra} more caught than the sample</span>}
      </div>
      <div className="grid">
        {/* Custom problems have no sample test, so there is nothing to compare with. */}
        {hasSample && <Score label="Sample test only" caught={score.sampleOnly} total={score.total} weak />}
        <Score label={`With ${testCount} generated tests`} caught={score.all} total={score.total} />
      </div>
      <ul className="caught-list">
        {report.rows
          .filter((row) => !row.compileError)
          .map((row) => {
            const how = !row.killedBy.length ? "missed" : row.killedBy.includes(SAMPLE_GROUP) ? "sample" : "generated";
            return (
              <li key={row.name} className={how}>
                <b>{row.name}</b>
                <span>{how === "missed" ? "not caught" : how === "sample" ? "sample catches it" : "needs generated tests"}</span>
              </li>
            );
          })}
      </ul>
      <p className="muted">
        {survivors.length ? `Still uncaught: ${survivors.join(", ")}` : "Every modelled wrong solution was caught."}
      </p>
    </section>
  );
}
