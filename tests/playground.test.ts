import { describe, expect, it } from "vitest";
import { coinChange, intervals, maxSubarray } from "@/engine/problems";
import { rng } from "@/engine/random";
import type { Problem } from "@/engine/types";
import { puzzles } from "@/lib/playground";

const problems = [maxSubarray, coinChange, intervals] as unknown as Problem<unknown>[];

// The playground reads a plainer layout than the programs do: no counts.
function toText(id: string, serialized: string) {
  const lines = serialized.trim().split("\n");
  if (id === "max-subarray") return lines[1];
  if (id === "coin-change") return `${lines[1]}\n${lines[0].split(" ")[1]}`;
  return lines.slice(1).join("\n");
}

describe.each(puzzles)("playground: $title", (puzzle) => {
  const problem = problems.find((p) => p.id === puzzle.id)!;

  it("agrees with the brute-force oracle", () => {
    const random = rng(7);
    for (let round = 0; round < 40; round++) {
      for (const strategy of problem.strategies.filter((s) => !s.stress)) {
        const data = strategy.gen(random);
        if (!problem.validate(data)) continue;
        // The coin oracle and interval oracle are exhaustive, so keep inputs small.
        if (problem.serialize(data).length > 200) continue;
        const result = puzzle.attack(puzzle.bugs[0].name, toText(puzzle.id, problem.serialize(data)));
        expect(result).toMatchObject({ expected: problem.oracle!(data) });
      }
    }
  });

  it.each(puzzle.bugs)("breaks: $name", (bug) => {
    const found = puzzle.find(bug.name, 1)!;
    expect(found).not.toBeNull();
    const result = puzzle.attack(bug.name, found.input);
    expect("error" in result).toBe(false);
    if (!("error" in result)) expect(result.got).not.toBe(result.expected);
    expect(found.shrunkTo).toBeLessThanOrEqual(found.shrunkFrom);
  });

  it("rejects malformed input", () => {
    expect(puzzle.attack(puzzle.bugs[0].name, "not numbers")).toHaveProperty("error");
    expect(puzzle.attack(puzzle.bugs[0].name, "")).toHaveProperty("error");
  });
});
