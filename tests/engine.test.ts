import { describe, expect, it } from "vitest";
import { analyse, SAMPLE_GROUP } from "@/engine/analyse";
import { problems } from "@/engine/problems";
import { rng } from "@/engine/random";
import { compile, normalise, run } from "@/engine/runner";
import type { Problem } from "@/engine/types";

describe.each(problems as unknown as Problem<unknown>[])("$id", (problem) => {
  it("generates inputs that obey the constraints", () => {
    const random = rng(7);
    for (const strategy of problem.strategies) {
      expect(problem.validate(strategy.gen(random)), strategy.name).toBe(true);
    }
  });

  it("has a reference solution that agrees with brute force", async () => {
    const reference = await compile(problem.reference);
    if (!reference.ok) throw new Error(reference.error);
    const random = rng(99);
    for (let i = 0; i < 40; i++) {
      const data = problem.strategies[0].gen(random);
      const result = await run(reference.exe, problem.serialize(data), 4000);
      expect(normalise(result.out), problem.serialize(data)).toBe(problem.oracle!(data));
    }
  });

  it("catches every modelled wrong solution", async () => {
    const report = await analyse(problem);
    expect(report.survivors).toEqual([]);
    expect(report.referenceFailures).toEqual([]);
    for (const row of report.rows) {
      expect(row.compileError).toBeUndefined();
      // The sample is tiny, so a timeout on it would be a false verdict.
      expect(row.cells[SAMPLE_GROUP], row.name).not.toBe("TLE");
    }
  });
});
