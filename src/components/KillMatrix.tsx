import type { Report } from "@/engine/types";
import { anchor } from "./Counterexamples";

export function KillMatrix({ report }: { report: Report }) {
  const compiled = report.rows.filter((row) => !row.compileError);
  return (
    <section className="card matrix">
      <div className="card-head">
        <h2>Kill matrix</h2>
        <ul className="key">
          <li className="AC">Passes</li>
          <li className="WA">Wrong or crashed</li>
          <li className="TLE">Too slow</li>
        </ul>
      </div>
      <p className="muted">Each filled cell is a test group that caught a solution. Select one to see the failing input.</p>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Solution</th>
              {report.columns.map((column) => (
                <th scope="col" key={column}>
                  {column}
                </th>
              ))}
              <th scope="col">Caught by</th>
            </tr>
          </thead>
          <tbody>
            {report.rows.map((row) => (
              <tr key={row.name}>
                <th scope="row">{row.name}</th>
                {report.columns.map((column) => {
                  const verdict = row.cells[column];
                  if (!verdict) {
                    return (
                      <td key={column} className="verdict">
                        –
                      </td>
                    );
                  }
                  const label = verdict === "AC" ? "✓" : `✕ ${verdict}`;
                  return (
                    <td key={column} className={`verdict ${verdict}`} title={`${row.name} · ${column}`}>
                      {verdict === "AC" ? (
                        <span aria-label="passes">{label}</span>
                      ) : row.counterexample ? (
                        <a href={`#${anchor(report, row.name)}`}>{label}</a>
                      ) : (
                        label
                      )}
                    </td>
                  );
                })}
                <td className={`tally ${row.killedBy.length || row.compileError ? "" : "survived"}`}>
                  {row.compileError ? "–" : row.killedBy.length ? `${row.killedBy.length} of ${Object.keys(row.cells).length}` : "None"}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Group catches</th>
              {report.columns.map((column) => (
                <td key={column} className="tally">
                  {compiled.filter((row) => row.killedBy.includes(column)).length} of {compiled.length}
                </td>
              ))}
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
