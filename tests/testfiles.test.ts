import { describe, expect, it } from "vitest";
import type { Report } from "@/engine/types";
import { crc32, testFiles, zip } from "@/lib/testfiles";

const report = {
  tests: [{ group: "Random small", input: "1\n5\n", expected: "5" }],
  rows: [
    {
      name: "Starts best at 0",
      counterexample: { verdict: "WA", input: "1\n-1\n", expected: "-1" },
    },
    { name: "Slow", counterexample: { verdict: "TLE", input: "9\n", expected: "1" } },
  ],
} as unknown as Report;

describe("test download", () => {
  it("numbers the tests and adds shrunk counterexamples", () => {
    expect(testFiles(report).map((f) => f.name)).toEqual(["01.in", "01.out", "02.in", "02.out", "index.txt"]);
    expect(testFiles(report)[3].content).toBe("-1\n");
  });

  it("computes the standard checksum", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
  });

  it("writes a zip with one entry per file", () => {
    const bytes = zip(testFiles(report));
    const view = new DataView(bytes.buffer);
    expect(view.getUint32(0, true)).toBe(0x04034b50);
    expect(view.getUint32(bytes.length - 22, true)).toBe(0x06054b50);
    expect(view.getUint16(bytes.length - 12, true)).toBe(5);
  });

  it("offers nothing when there is nothing to save", () => {
    expect(testFiles({ rows: [] } as unknown as Report)).toEqual([]);
  });
});
