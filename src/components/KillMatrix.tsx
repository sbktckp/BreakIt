import type { Report } from "@/engine/types";

export function KillMatrix({ report }: { report: Report }) {
  return (
    <section className="card">
      <h2>Kill matrix</h2>
      <p className="muted">A red or yellow cell means that test group caught the solution.</p>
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
            </tr>
          </thead>
          <tbody>
            {report.rows.map((row) => (
              <tr key={row.name}>
                <th scope="row">{row.name}</th>
                {report.columns.map((column) => {
                  const verdict = row.cells[column];
                  return (
                    <td key={column} className={`verdict ${verdict}`}>
                      {verdict === "AC" ? "passes" : `✕ ${verdict}`}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
