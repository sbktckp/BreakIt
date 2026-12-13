import { SEARCH_GROUP, type Report } from "@/engine/types";

interface Bar {
  label: string;
  share: number;
  value: string;
  tone?: "muted" | "over";
  tip: string;
}

/** Horizontal bars: one measure per chart, each bar labelled with its value. */
function Bars({ bars }: { bars: Bar[] }) {
  return (
    <ul className="bars">
      {bars.map((bar, i) => (
        <li key={`${bar.label}-${i}`} title={bar.tip} tabIndex={0}>
          <span className="bars-label">{bar.label}</span>
          <span className="bars-track">
            <i className={bar.tone} style={{ width: `${Math.max(bar.share * 100, bar.share ? 1.5 : 0)}%` }} />
          </span>
          <span className="bars-value">{bar.value}</span>
        </li>
      ))}
    </ul>
  );
}

export function Insights({ report }: { report: Report }) {
  const compiled = report.rows.filter((row) => !row.compileError);
  if (!compiled.length) return null;

  const why = new Map(report.groups?.map((group) => [group.name, group.why]));
  const groups = report.columns
    .map((name) => ({ name, caught: compiled.filter((row) => row.killedBy.includes(name)).length }))
    .sort((a, b) => b.caught - a.caught);
  const useful = groups.filter((group) => group.caught);
  const idle = groups.length - useful.length;

  const limit = report.timeLimitMs;
  const timed = limit ? compiled.filter((row) => row.slowestMs !== undefined) : [];

  const shrunk = report.rows.flatMap((row) => {
    const example = row.counterexample;
    return example?.originalSize && example.size !== undefined ? [{ name: row.name, from: example.originalSize, to: example.size }] : [];
  });
  const largest = Math.max(1, ...shrunk.map((item) => item.from));

  return (
    <div className="charts">
      {useful.length > 0 && (
        <section className="card">
          <h2>Which tests do the work</h2>
          <p className="muted">Solutions caught by each group.</p>
          <Bars
            bars={useful.map(({ name, caught }) => ({
              label: name,
              share: caught / compiled.length,
              value: `${caught} of ${compiled.length}`,
              tip: name === SEARCH_GROUP ? "Random search on the solutions the groups missed" : (why.get(name) ?? name),
            }))}
          />
          {idle > 0 && (
            <p className="muted">
              {idle} {idle === 1 ? "group" : "groups"} caught nothing in this run.
            </p>
          )}
        </section>
      )}
      {limit && timed.length > 0 && (
        <section className="card">
          <h2>Speed</h2>
          <p className="muted">Slowest single test per solution. The limit is {limit.toLocaleString("en")} ms.</p>
          <Bars
            bars={timed.map((row) => {
              const over = Object.values(row.cells).includes("TLE");
              const ms = row.slowestMs!;
              return {
                label: row.name,
                share: over ? 1 : Math.min(ms / limit, 1),
                value: over ? "Too slow" : `${ms.toLocaleString("en")} ms`,
                tone: over ? "over" : undefined,
                tip: `${row.name}: ${over ? `over ${limit} ms` : `${ms} ms`}`,
              };
            })}
          />
        </section>
      )}
      {shrunk.length > 0 && (
        <section className="card">
          <h2>How far inputs shrank</h2>
          <p className="muted">Characters in the failing input, when found and after minimising.</p>
          <ul className="shrinkage">
            {shrunk.map((item) => (
              <li key={item.name} title={`${item.name}: ${item.from} to ${item.to} characters`} tabIndex={0}>
                <span className="bars-label">{item.name}</span>
                <span className="bars-track">
                  <i className="muted-bar" style={{ width: `${(item.from / largest) * 100}%` }} />
                  <i style={{ width: `${Math.max((item.to / largest) * 100, 1.5)}%` }} />
                </span>
                <span className="bars-value">
                  {item.from} → {item.to}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
