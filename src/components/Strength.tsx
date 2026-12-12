import type { Report } from "@/engine/types";

function Score({ label, caught, total }: { label: string; caught: number; total: number }) {
  const percent = total ? Math.round((100 * caught) / total) : 0;
  return (
    <div>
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
  return (
    <section className="card">
      <h2>Test suite strength</h2>
      <div className="grid">
        <Score label="Sample test only" caught={score.sampleOnly} total={score.total} />
        <Score label={`With ${testCount} generated tests`} caught={score.all} total={score.total} />
      </div>
      <p className="muted">
        {survivors.length ? `Still uncaught: ${survivors.join(", ")}` : "Every modelled wrong solution was caught."}
      </p>
    </section>
  );
}
