// Generates tests, runs them differentially against the reference solution,
// minimises failures and scores the strength of the test set.
import { rng } from "./random";
import { compile, normalise, run, type RunResult } from "./runner";
import { SAMPLE_GROUP, SEARCH_GROUP, type Counterexample, type Problem, type Report, type Row, type Verdict } from "./types";

const TIME_LIMIT = 2000;
const TESTS_PER_GROUP = 4;
const SHRINK_BUDGET = 300;
const SHRINK_MS = 15_000;
const SEARCH_TESTS = 800;
const SEARCH_MS = 25_000;
const PREVIEW = 600;
const KEEP = 4000;
export { SAMPLE_GROUP };

const clip = (text: string) =>
  text.length > PREVIEW ? `${text.slice(0, PREVIEW)} … (${text.length} characters)` : text;

export function buildTests<D>(problem: Problem<D>, seed: number) {
  const random = rng(seed);
  const tests: { group: string; why: string; data: D }[] = [];
  if (problem.sample !== undefined) {
    tests.push({ group: SAMPLE_GROUP, why: "What a setter usually starts with", data: problem.sample });
  }
  for (const strategy of problem.strategies) {
    const count = strategy.stress ? 1 : TESTS_PER_GROUP;
    for (let i = 0; i < count; i++) {
      tests.push({ group: strategy.name, why: strategy.why, data: strategy.gen(random) });
    }
  }
  return tests.filter((test) => problem.validate(test.data));
}

function verdictOf(result: RunResult, expected: string): Verdict {
  if (result.status !== "OK") return result.status;
  return normalise(result.out) === expected ? "AC" : "WA";
}

/** Greedy delta debugging: keep any smaller input that still fails the same way. */
async function minimise<D>(problem: Problem<D>, data: D, refExe: string, exe: string, verdict: Verdict) {
  let current = data;
  let runs = 0;
  let improved = true;
  // A slow failing solution must not use up the whole run.
  const deadline = Date.now() + SHRINK_MS;
  const spent = () => runs >= SHRINK_BUDGET || Date.now() > deadline;
  while (improved && !spent()) {
    improved = false;
    for (const candidate of problem.shrink(current)) {
      if (spent()) break;
      if (!problem.validate(candidate)) continue;
      runs++;
      const input = problem.serialize(candidate);
      const [ref, result] = await Promise.all([
        run(refExe, input, TIME_LIMIT * 2),
        run(exe, input, TIME_LIMIT),
      ]);
      if (ref.status !== "OK" || verdictOf(result, normalise(ref.out)) !== verdict) continue;
      current = candidate;
      improved = true;
      break;
    }
  }
  return { data: current, runs };
}

export async function analyse<D>(
  problem: Problem<D>,
  candidates = problem.mutants,
  seed = 1,
): Promise<Report> {
  const reference = await compile(problem.reference);
  if (!reference.ok) throw new Error(`The intended solution did not compile:\n${reference.error}`);

  const builds = [];
  for (const candidate of candidates) {
    builds.push({ ...candidate, build: await compile(candidate.code) });
  }

  /** The intended answer, trusted only if two runs agree. */
  async function solve(input: string) {
    const first = await run(reference!.ok ? reference!.exe : "", input, TIME_LIMIT * 2);
    if (first.status !== "OK") return { status: first.status as Verdict };
    const again = await run(reference!.ok ? reference!.exe : "", input, TIME_LIMIT * 2);
    const expected = normalise(first.out);
    if (again.status !== "OK" || normalise(again.out) !== expected) return { status: "WA" as Verdict, unstable: true };
    return { status: "AC" as Verdict, expected };
  }

  const tests: (ReturnType<typeof buildTests<D>>[number] & { input: string; expected: string })[] = [];
  const referenceFailures: Report["referenceFailures"] = [];
  for (const test of buildTests(problem, seed)) {
    const input = problem.serialize(test.data);
    const answer = await solve(input);
    if (answer.expected !== undefined) tests.push({ ...test, input, expected: answer.expected });
    else referenceFailures.push({ strategy: test.group, status: answer.status, input: clip(input), unstable: answer.unstable });
  }
  if (!tests.length) throw new Error("The intended solution failed on every generated test.");

  const columns = [...new Set(tests.map((test) => test.group))];

  type Case = (typeof tests)[number];
  const random = rng(seed + 1);
  const fixed = problem.strategies.filter((s) => !s.stress);
  const fuzz = problem.fuzz ?? ((r: () => number) => fixed[Math.floor(r() * fixed.length)].gen(r));
  const pool: Promise<Case | undefined>[] = [];
  const searchCase = (i: number) => {
    while (pool.length <= i) {
      const data = fuzz(random);
      pool.push(
        (async () => {
          if (!problem.validate(data)) return undefined;
          const input = problem.serialize(data);
          const { expected } = await solve(input);
          if (expected === undefined) return undefined;
          return { group: SEARCH_GROUP, why: "Cases the targeted groups did not think of", data, input, expected };
        })(),
      );
    }
    return pool[i];
  };
  const searchEnds = () => Date.now() + SEARCH_MS;
  let searched = 0;
  let hunted = false;

  // Solutions are independent, so they are judged in parallel.
  const rows = await Promise.all(
    builds.map(async ({ name, misconception, build }): Promise<Row> => {
      const row: Row = { name, misconception, cells: {}, killedBy: [] };
      if (!build.ok) return { ...row, compileError: build.error };

      let first: (Case & { verdict: Verdict; got: string }) | undefined;
      let slowest = 0;
      const judge = async (column: string, test: Case) => {
        const result = await run(build.exe, test.input, TIME_LIMIT);
        slowest = Math.max(slowest, result.ms);
        const verdict = verdictOf(result, test.expected);
        if (verdict === "AC") return false;
        row.cells[column] = verdict;
        row.killedBy.push(column);
        // Prefer a wrong answer or crash as the counterexample: it can be shrunk.
        if (!first || (first.verdict === "TLE" && verdict !== "TLE")) {
          first = { ...test, verdict, got: normalise(result.out) };
        }
        return true;
      };
      for (const column of columns) {
        row.cells[column] = "AC";
        for (const test of tests.filter((t) => t.group === column)) {
          if (await judge(column, test)) break;
        }
      }
      if (!first) {
        // Nothing targeted broke it, so hunt with random inputs.
        hunted = true;
        row.cells[SEARCH_GROUP] = "AC";
        const ends = searchEnds();
        for (let i = 0; i < SEARCH_TESTS && Date.now() < ends; i++) {
          const test = await searchCase(i);
          searched = Math.max(searched, i + 1);
          if (test && (await judge(SEARCH_GROUP, test))) break;
        }
      }
      row.slowestMs = slowest;
      if (!first) return row;

      const found: Pick<Counterexample, "strategy" | "why" | "verdict"> = {
        strategy: first.group,
        why: first.why,
        verdict: first.verdict,
      };
      if (first.verdict === "TLE") {
        row.counterexample = {
          ...found,
          input: clip(first.input),
          expected: first.expected,
          got: `no answer within ${TIME_LIMIT} ms`,
        };
        return row;
      }
      // Run it once more: a verdict that changes between runs points to undefined behaviour.
      const repeat = await run(build.exe, first.input, TIME_LIMIT);
      if (repeat.status === "OK" && normalise(repeat.out) !== first.got) row.unstable = true;
      const min = await minimise(problem, first.data, reference.exe, build.exe, first.verdict);
      const input = problem.serialize(min.data);
      const [ref, result] = await Promise.all([
        run(reference.exe, input, TIME_LIMIT * 2),
        run(build.exe, input, TIME_LIMIT),
      ]);
      row.counterexample = {
        ...found,
        input: clip(input),
        expected: normalise(ref.out),
        got: normalise(result.out) || first.verdict,
        originalSize: first.input.length,
        size: input.length,
        runs: min.runs,
      };
      return row;
    }),
  );

  const scored = rows.filter((row) => !row.compileError);
  return {
    columns: hunted ? [...columns, SEARCH_GROUP] : columns,
    rows,
    referenceFailures,
    groups: columns.map((name) => {
      const group = tests.filter((test) => test.group === name);
      return { name, why: group[0].why, tests: group.length };
    }),
    searched,
    timeLimitMs: TIME_LIMIT,
    testCount: tests.length,
    tests: tests
      .filter((test) => test.input.length <= KEEP && test.expected.length <= KEEP)
      .map(({ group, input, expected }) => ({ group, input, expected })),
    score: {
      total: scored.length,
      sampleOnly: scored.filter((row) => row.killedBy.includes(SAMPLE_GROUP)).length,
      all: scored.filter((row) => row.killedBy.length > 0).length,
    },
    survivors: scored.filter((row) => !row.killedBy.length).map((row) => row.name),
  };
}
