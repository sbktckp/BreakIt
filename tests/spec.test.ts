import { describe, expect, it } from "vitest";
import { runJob, YOURS } from "@/engine/job";
import { rng } from "@/engine/random";
import { parseFormat, problemFromFormat } from "@/engine/spec";

const program = (start: string, step: string) =>
  `#include <bits/stdc++.h>\nusing namespace std;\nint main(){int n;cin>>n;long long best=${start},cur=0,x;for(int i=0;i<n;i++){cin>>x;cur=${step};best=max(best,cur);}cout<<best<<endl;}`;

describe("input format", () => {
  it("rejects malformed descriptions", () => {
    for (const bad of ["", "int 1 2", "array a n 0 1", "float x 0 1", "int n 1 2\nint n 1 2"]) {
      expect(() => parseFormat(bad), bad).toThrow();
    }
  });

  it("generates inputs that obey the format", () => {
    const problem = problemFromFormat("int n 1 50\nint k 1 n\narray a n 0 k", "");
    const random = rng(3);
    for (const strategy of problem.strategies) {
      expect(problem.validate(strategy.gen(random)), strategy.name).toBe(true);
    }
  });

  it("breaks a wrong solution to a custom problem", async () => {
    const report = await runJob({
      problemId: "custom",
      format: "int n 1 100000\narray a n -1000000000 1000000000",
      reference: program("LLONG_MIN", "max(x,cur+x)"),
      code: program("0", "max(0LL,cur+x)"),
    });
    const row = report.rows.find((r) => r.name === YOURS)!;
    expect(row.killedBy.length).toBeGreaterThan(0);
    expect(row.counterexample?.input).toBe("1\n-1\n");
  });
});
