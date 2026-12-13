export type Verdict = "AC" | "WA" | "TLE" | "RE" | "OLE";

export interface Strategy<D> {
  name: string;
  /** The kind of mistake this group of tests is aimed at. */
  why: string;
  gen: (random: () => number) => D;
  /** Stress groups generate one large input instead of several small ones. */
  stress?: boolean;
}

export interface Mutant {
  name: string;
  misconception: string;
  code: string;
}

export interface Problem<D> {
  id: string;
  title: string;
  statement: string;
  constraints: string;
  reference: string;
  mutants: Mutant[];
  sample?: D;
  strategies: Strategy<D>[];
  /** Random inputs for the deep search. Defaults to mixing the non-stress strategies. */
  fuzz?: (random: () => number) => D;
  serialize: (data: D) => string;
  validate: (data: D) => boolean;
  /** Candidate smaller versions of a failing input, most aggressive first. */
  shrink: (data: D) => Iterable<D>;
  /** Brute-force answer for small inputs, used to test the reference. */
  oracle?: (data: D) => string;
}

export interface Counterexample {
  strategy: string;
  why: string;
  verdict: Verdict;
  input: string;
  expected: string;
  got: string;
  originalSize?: number;
  size?: number;
  runs?: number;
}

export interface Row {
  name: string;
  misconception: string;
  cells: Record<string, Verdict>;
  killedBy: string[];
  compileError?: string;
  /** Longest single run on any test, in milliseconds. */
  slowestMs?: number;
  /** The solution printed different outputs for the same input. */
  unstable?: boolean;
  counterexample?: Counterexample;
}

export interface Report {
  columns: string[];
  rows: Row[];
  referenceFailures: { strategy: string; status: Verdict; input: string; unstable?: boolean }[];
  /** Test groups in column order. Absent in reports saved before this was recorded. */
  groups?: { name: string; why: string; tests: number }[];
  /** Random inputs tried against solutions that survived the fixed groups. */
  searched?: number;
  timeLimitMs?: number;
  testCount: number;
  /** Tests small enough to keep with the report, for download. */
  tests?: { group: string; input: string; expected: string }[];
  score: { total: number; sampleOnly: number; all: number };
  survivors: string[];
}

/** Row name for the submitted solution. Lives here so browser code can use it. */
export const YOURS = "Your solution";

/** Column holding the setter's own sample test. */
export const SAMPLE_GROUP = "Sample only";

/** Column for failures found by random search after the fixed groups. */
export const SEARCH_GROUP = "Deep search";
