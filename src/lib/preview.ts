// Live feedback for the input-format box: the parser's own message, or one
// input it would really generate.
import { rng } from "@/engine/random";
import { problemFromFormat } from "@/engine/spec";

export function previewFormat(format: string, seed: number): { sample: string } | { error: string } {
  try {
    const problem = problemFromFormat(format, "");
    const data = problem.strategies[0].gen(rng(seed));
    if (!problem.validate(data)) return { error: "These limits leave no valid input. Check that each low is not above its high." };
    return { sample: problem.serialize(data) };
  } catch (error) {
    return { error: (error as Error).message };
  }
}
