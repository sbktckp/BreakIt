import { describe, expect, it } from "vitest";
import { examples } from "@/components/workspace/examples";
import type { Report, Row } from "@/engine/types";
import { previewFormat } from "@/lib/preview";
import { parseRunRequest } from "@/lib/request";
import { firstDifference, outcome, toMarkdown } from "@/lib/summary";

const row = (name: string, killedBy: string[] = [], compileError?: string): Row => ({
  name,
  misconception: "m",
  cells: {},
  killedBy,
  compileError,
});

describe("outcome", () => {
  it("is about your solution when there is one", () => {
    expect(outcome([row("Your solution", ["x"]), row("Other")])).toBe("failed");
    expect(outcome([row("Your solution"), row("Other", ["x"])])).toBe("passed");
    expect(outcome([row("Your solution", [], "boom")])).toBe("compile");
  });
  it("otherwise says whether anything survived", () => {
    expect(outcome([row("A", ["x"]), row("B")])).toBe("gaps");
    expect(outcome([row("A", ["x"])])).toBe("caught");
  });
});

describe("toMarkdown", () => {
  it("escapes table pipes and keeps backticks inside their fence", () => {
    const report: Report = {
      columns: ["G"],
      rows: [{ ...row("a|b"), cells: { G: "WA" }, compileError: "```oops" }],
      referenceFailures: [],
      testCount: 1,
      score: { total: 1, sampleOnly: 0, all: 1 },
      survivors: [],
    };
    const text = toMarkdown("T", report);
    expect(text).toContain("| a\\|b | WA |");
    expect(text).toContain("````\n```oops\n````");
  });
});

describe("firstDifference", () => {
  it("ignores whitespace and finds the first differing token", () => {
    expect(firstDifference("1 2\n3\n", "1  2 4")).toBe(2);
    expect(firstDifference("1 2", "1 2\n")).toBe(-1);
    expect(firstDifference("1", "1 2")).toBe(1);
  });
});

describe("previewFormat", () => {
  it("returns a sample input for every built-in example", () => {
    for (const example of examples) expect(previewFormat(example.format, 1)).toHaveProperty("sample");
  });
  it("reports parser errors and impossible limits", () => {
    expect(previewFormat("int n", 1)).toHaveProperty("error");
    expect(previewFormat("int n 5 1", 1)).toHaveProperty("error");
  });
});

describe("run title", () => {
  const body = { problemId: "custom", reference: "r", code: "c", format: "int n 1 5" };
  it("is trimmed, optional and length limited", () => {
    expect(parseRunRequest({ ...body, title: "  Div2 C " }).title).toBe("Div2 C");
    expect(parseRunRequest(body).title).toBeUndefined();
    expect(() => parseRunRequest({ ...body, title: "x".repeat(81) })).toThrow();
  });
});
