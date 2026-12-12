// Browser versions of the demo problems, so visitors can attack a wrong solution
// without signing in. Each solver mirrors the C++ of the same name in the engine,
// and the generators, validators and shrink moves are the engine's own.
import { coinChange, intervals, maxSubarray, type ArrayData, type CoinData, type IntervalData } from "@/engine/problems";
import { rng } from "@/engine/random";
import type { Problem } from "@/engine/types";

const ROUNDS = 60;
const SHRINK_BUDGET = 3000;
const MAX_ITEMS = 100;

export interface Bug {
  name: string;
  misconception: string;
  /** The line of C++ that carries the mistake. */
  snippet: string;
}

export interface Found {
  input: string;
  tries: number;
  strategy: string;
  why: string;
  shrunkFrom: number;
  shrunkTo: number;
}

export interface Puzzle {
  id: string;
  title: string;
  statement: string;
  hint: string;
  start: string;
  bugs: Bug[];
  /** Runs the correct and the wrong solution, or explains why the input is invalid. */
  attack: (bug: string, text: string) => { expected: string; got: string } | { error: string };
  find: (bug: string, seed: number) => Found | null;
}

interface Definition<D> {
  problem: Problem<D>;
  hint: string;
  start: string;
  parse: (lines: number[][]) => D | null;
  format: (data: D) => string;
  size: (data: D) => number;
  correct: (data: D) => string;
  bugs: Record<string, { snippet: string; solve: (data: D) => string }>;
}

function numbers(text: string): number[][] | null {
  const lines = text
    .split("\n")
    .map((line) => line.split(/[\s,]+/).filter(Boolean))
    .filter((line) => line.length);
  if (!lines.every((line) => line.every((token) => /^-?\d+$/.test(token)))) return null;
  return lines.map((line) => line.map(Number));
}

function puzzle<D>(definition: Definition<D>): Puzzle {
  const { problem, parse, format, size, correct, bugs } = definition;
  return {
    id: problem.id,
    title: problem.title,
    statement: problem.statement,
    hint: definition.hint,
    start: definition.start,
    bugs: Object.entries(bugs).map(([name, bug]) => ({
      name,
      snippet: bug.snippet,
      misconception: problem.mutants.find((m) => m.name === name)!.misconception,
    })),
    attack(bug, text) {
      const lines = numbers(text);
      const data = lines && parse(lines);
      if (!data) return { error: `That input does not match the format. ${definition.hint}` };
      if (size(data) > MAX_ITEMS || !problem.validate(data)) {
        return { error: `Outside the limits: ${problem.constraints} (at most ${MAX_ITEMS} items here).` };
      }
      return { expected: correct(data), got: bugs[bug].solve(data) };
    },
    find(bug, seed) {
      const random = rng(seed);
      const fails = (data: D) => bugs[bug].solve(data) !== correct(data);
      let tries = 0;
      for (let round = 0; round < ROUNDS; round++) {
        for (const strategy of problem.strategies) {
          if (strategy.stress) continue;
          let data = strategy.gen(random);
          if (!problem.validate(data)) continue;
          tries++;
          if (!fails(data)) continue;

          const shrunkFrom = size(data);
          let budget = SHRINK_BUDGET;
          let improved = true;
          while (improved && budget > 0) {
            improved = false;
            for (const candidate of problem.shrink(data)) {
              if (budget-- <= 0) break;
              if (!problem.validate(candidate) || !fails(candidate)) continue;
              data = candidate;
              improved = true;
              break;
            }
          }
          return { input: format(data), tries, strategy: strategy.name, why: strategy.why, shrunkFrom, shrunkTo: size(data) };
        }
      }
      return null;
    },
  };
}

function kadane(a: number[], floor: number) {
  let best = floor;
  let current = 0;
  for (const x of a) {
    current = Math.max(floor === 0 ? 0 : x, current + x);
    best = Math.max(best, current);
  }
  return String(best);
}

const array = puzzle<ArrayData>({
  problem: maxSubarray,
  hint: "One line of integers.",
  start: "5 -2 3",
  parse: (lines) => (lines.length ? { a: lines.flat() } : null),
  format: (d) => d.a.join(" "),
  size: (d) => d.a.length,
  correct: (d) => kadane(d.a, -Infinity),
  bugs: {
    "Starts best at 0": { snippet: "long long best = 0, cur = 0;", solve: (d) => kadane(d.a, 0) },
    "32-bit overflow": {
      snippet: "int best = INT_MIN, cur = 0;",
      solve: (d) => {
        let best = -2147483648;
        let current = 0;
        for (const x of d.a) {
          current = Math.max(x, (current + x) | 0);
          best = Math.max(best, current);
        }
        return String(best);
      },
    },
    "Total or max element": {
      snippet: "cout << max(sum, largest);",
      solve: (d) => String(Math.max(d.a.reduce((s, x) => s + x, 0), Math.max(...d.a))),
    },
  },
});

function fewestCoins({ coins, amount }: CoinData) {
  const best = new Array<number>(amount + 1).fill(1000000);
  best[0] = 0;
  for (let i = 1; i <= amount; i++) {
    for (const c of coins) if (c <= i) best[i] = Math.min(best[i], best[i - c] + 1);
  }
  return best[amount];
}

const coins = puzzle<CoinData>({
  problem: coinChange,
  hint: "First line: the coin values. Second line: the amount.",
  start: "1 2 5\n11",
  parse: (lines) =>
    lines.length === 2 && lines[1].length === 1 ? { coins: lines[0], amount: lines[1][0] } : null,
  format: (d) => `${d.coins.join(" ")}\n${d.amount}`,
  size: (d) => d.coins.length,
  correct: (d) => {
    const best = fewestCoins(d);
    return String(best >= 1000000 ? -1 : best);
  },
  bugs: {
    "Greedy by largest coin": {
      snippet: "for (int v : coinsLargestFirst) { k += A / v; A %= v; }",
      solve: ({ coins, amount }) => {
        let left = amount;
        let used = 0;
        for (const c of [...coins].sort((a, b) => b - a)) {
          used += Math.floor(left / c);
          left %= c;
        }
        return String(left ? -1 : used);
      },
    },
    "Never prints -1": { snippet: "cout << d[A];  // d starts at 1000000", solve: (d) => String(fewestCoins(d)) },
  },
});

function pick(iv: [number, number][], order: (a: [number, number], b: [number, number]) => number, strict = false) {
  let count = 0;
  let end = -Infinity;
  for (const [l, r] of [...iv].sort(order)) {
    if (strict ? l > end : l >= end) {
      count++;
      end = r;
    }
  }
  return String(count);
}

const activity = puzzle<IntervalData>({
  problem: intervals,
  hint: "One interval per line: start end.",
  start: "1 3\n2 4\n3 5",
  parse: (lines) =>
    lines.length && lines.every((line) => line.length === 2) ? { iv: lines as [number, number][] } : null,
  format: (d) => d.iv.map((p) => p.join(" ")).join("\n"),
  size: (d) => d.iv.length,
  correct: (d) => pick(d.iv, (a, b) => a[1] - b[1]),
  bugs: {
    "Sorts by start": { snippet: "sort by a.first < b.first", solve: (d) => pick(d.iv, (a, b) => a[0] - b[0]) },
    "Picks shortest first": {
      snippet: "sort by a.second - a.first < b.second - b.first",
      solve: (d) => pick(d.iv, (a, b) => a[1] - a[0] - (b[1] - b[0])),
    },
    "Strict overlap check": {
      snippet: "ok = p.first > last.second;",
      solve: (d) => pick(d.iv, (a, b) => a[1] - b[1], true),
    },
  },
});

export const puzzles: Puzzle[] = [array, coins, activity];
