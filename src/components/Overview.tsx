import type { Report } from "@/engine/types";

/** A ring for the share of compared solutions that were broken, with the run's headline numbers. */
export function Overview({ report }: { report: Report }) {
  const { score, testCount, searched = 0 } = report;
  const percent = score.total ? Math.round((100 * score.all) / score.total) : 0;
  const circle = 2 * Math.PI * 52;
  const stats: [string, number, string][] = [
    ["Targeted tests", testCount, report.groups ? `in ${report.groups.length} groups` : "across all groups"],
    ["Random search", searched, searched ? "extra inputs tried on survivors" : "not needed"],
    ["Counterexamples", report.rows.filter((row) => row.counterexample).length, "failing inputs to inspect"],
    ["Survivors", report.survivors.length, report.survivors.length ? "still unbroken" : "nothing slipped through"],
  ];
  return (
    <section className="card overview">
      <figure className="ring">
        <svg viewBox="0 0 120 120" role="img" aria-label={`${score.all} of ${score.total} solutions broken`}>
          <circle cx="60" cy="60" r="52" className="ring-track" />
          {percent > 0 && (
            <circle
              cx="60"
              cy="60"
              r="52"
              className="ring-value"
              strokeDasharray={`${(circle * percent) / 100} ${circle}`}
              transform="rotate(-90 60 60)"
            />
          )}
          <text x="60" y="64" className="ring-number">
            {score.all}/{score.total}
          </text>
          <text x="60" y="82" className="ring-label">
            broken
          </text>
        </svg>
      </figure>
      <dl className="summary">
        {stats.map(([label, value, note]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value.toLocaleString("en")}</dd>
            <span>{note}</span>
          </div>
        ))}
      </dl>
    </section>
  );
}
