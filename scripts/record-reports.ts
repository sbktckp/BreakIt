// Runs the real engine on the demo problems and saves the results for the UI.
// Needs g++. Usage: npm run record
import { writeFileSync } from "node:fs";
import { analyse } from "../src/engine/analyse";
import { problems } from "../src/engine/problems";
import type { Problem } from "../src/engine/types";

async function main() {
  const records = [];
  for (const problem of problems as unknown as Problem<unknown>[]) {
    console.log(`Recording ${problem.id}…`);
    const { id, title, statement, constraints } = problem;
    records.push({ id, title, statement, constraints, report: await analyse(problem) });
  }
  writeFileSync("src/data/reports.json", `${JSON.stringify(records, null, 2)}\n`);
}

main();
