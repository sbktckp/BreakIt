import { analyse } from "./analyse";
import { problems } from "./problems";
import { problemFromFormat } from "./spec";
import type { Mutant, Problem, Report } from "./types";

export interface Job {
  problemId: string;
  /** The solution being tested. */
  code?: string;
  /** Custom problems only. */
  reference?: string;
  format?: string;
  /** Extra wrong solutions to try, for example AI suggestions. */
  suggested?: Mutant[];
}

export const YOURS = "Your solution";

export async function runJob(job: Job): Promise<Report> {
  const mine = job.code ? [{ name: YOURS, misconception: "Submitted by you", code: job.code }] : [];
  const extra = job.suggested ?? [];
  if (job.problemId === "custom") {
    const problem = problemFromFormat(job.format ?? "", job.reference ?? "");
    return analyse(problem, [...mine, ...extra]);
  }
  const problem = (problems as unknown as Problem<unknown>[]).find((p) => p.id === job.problemId);
  if (!problem) throw new Error("Unknown problem.");
  return analyse(problem, [...mine, ...problem.mutants, ...extra]);
}
