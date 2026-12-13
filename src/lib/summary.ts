import { YOURS } from "@/engine/types";
import type { Report, Row } from "@/engine/types";

export type Outcome = "failed" | "passed" | "compile" | "gaps" | "caught";

/** One-line verdict for a report, used in the history list. */
export function outcome(rows: Row[]): Outcome {
  const mine = rows.find((row) => row.name === YOURS);
  if (mine) return mine.compileError ? "compile" : mine.killedBy.length ? "failed" : "passed";
  return rows.some((row) => !row.compileError && !row.killedBy.length) ? "gaps" : "caught";
}

export const OUTCOME_LABEL: Record<Outcome, string> = {
  failed: "Broken",
  passed: "Survived",
  compile: "Compile error",
  gaps: "Gaps in tests",
  caught: "All caught",
};

const fence = (text: string) => {
  const longest = Math.max(2, ...(text.match(/`+/g) ?? []).map((run) => run.length));
  const marks = "`".repeat(longest + 1);
  return `${marks}\n${text.replace(/\n$/, "")}\n${marks}`;
};
const cell = (text: string) => text.replace(/\|/g, "\\|").replace(/\n/g, " ");

/** The report as Markdown, for a problem's review notes. */
export function toMarkdown(title: string, report: Report): string {
  const lines = [
    `# BreakIt report: ${title}`,
    "",
    `${report.testCount} tests. ${report.score.all} of ${report.score.total} wrong solutions caught.`,
    "",
    `| Solution | ${report.columns.map(cell).join(" | ")} |`,
    `|---|${report.columns.map(() => ":-:|").join("")}`,
    ...report.rows.map(
      (row) => `| ${cell(row.name)} | ${report.columns.map((column) => row.cells[column] ?? "–").join(" | ")} |`,
    ),
  ];
  for (const row of report.rows) {
    if (row.compileError) lines.push("", `## ${row.name}: compile error`, "", fence(row.compileError));
    const example = row.counterexample;
    if (!example) continue;
    lines.push("", `## ${row.name} (${example.verdict})`, "", `${row.misconception}. Found by “${example.strategy}”.`);
    for (const key of ["input", "expected", "got"] as const) {
      lines.push("", `**${key}**`, "", fence(example[key]));
    }
  }
  return `${lines.join("\n")}\n`;
}

/** Index of the first whitespace-separated token where two outputs differ, or -1. */
export function firstDifference(expected: string, got: string): number {
  const a = expected.trim().split(/\s+/);
  const b = got.trim().split(/\s+/);
  for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) return i;
  return -1;
}
