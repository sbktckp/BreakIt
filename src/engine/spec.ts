// Turns a small input-format description into a testable problem:
//   int n 1 100000
//   array a n -1000000000 1000000000
// Lengths and bounds may name an int declared earlier.
import { int } from "./random";
import { dropItems, shrinkValues, smaller } from "./shrink";
import type { Problem, Strategy } from "./types";

type Bound = number | string;
export type Field =
  | { kind: "int"; name: string; lo: Bound; hi: Bound }
  | { kind: "array"; name: string; length: Bound; lo: Bound; hi: Bound };
export type Values = Record<string, number | number[]>;

const MAX_FIELDS = 12;
const MAX_LENGTH = 200_000;

export function parseFormat(text: string): Field[] {
  const fields: Field[] = [];
  const ints = new Set<string>();
  const names = new Set<string>();
  const lines = text.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
  if (!lines.length) throw new Error("Describe the input format, for example: int n 1 100");
  if (lines.length > MAX_FIELDS) throw new Error(`At most ${MAX_FIELDS} input lines are supported.`);

  for (const line of lines) {
    const [kind, name, ...rest] = line.split(/\s+/);
    const fail = (why: string) => new Error(`“${line}”: ${why}`);
    const bound = (token: string): Bound => {
      if (/^-?\d+$/.test(token)) {
        const value = Number(token);
        if (!Number.isSafeInteger(value)) throw fail("number is too large");
        return value;
      }
      if (ints.has(token)) return token;
      throw fail(`“${token}” is not a number or an earlier int`);
    };
    if (!/^[A-Za-z_]\w*$/.test(name ?? "")) throw fail("give the value a name");
    if (names.has(name)) throw fail("name is used twice");
    names.add(name);
    if (kind === "int" && rest.length === 2) {
      fields.push({ kind, name, lo: bound(rest[0]), hi: bound(rest[1]) });
      ints.add(name);
    } else if (kind === "array" && rest.length === 3) {
      fields.push({ kind, name, length: bound(rest[0]), lo: bound(rest[1]), hi: bound(rest[2]) });
    } else {
      throw fail("use “int name lo hi” or “array name length lo hi”");
    }
  }
  return fields;
}

const resolve = (bound: Bound, values: Values) => (typeof bound === "number" ? bound : (values[bound] as number));

type Shape = "small" | "min" | "low" | "high" | "equal" | "sorted" | "reversed" | "max" | "two" | "zero" | "ends" | "alternate" | "medium" | "wide";

function generate(fields: Field[], shape: Shape, random: () => number): Values {
  const sizes = new Set(fields.flatMap((f) => (f.kind === "array" && typeof f.length === "string" ? [f.length] : [])));
  const values: Values = {};
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  const end = (lo: number, hi: number) => (random() < 0.5 ? lo : hi);
  const pick = (lo: number, hi: number) => {
    if (shape === "zero") return clamp(int(random, -1, 1), lo, hi);
    if (shape === "ends") return end(lo, hi);
    if (shape === "medium" || shape === "wide") return int(random, lo, hi);
    if (shape === "low") return lo;
    if (shape === "high") return int(random, Math.max(lo, hi - 3), hi);
    if (shape === "max") return int(random, lo, hi);
    const from = Math.min(Math.max(lo, -10), hi);
    return int(random, from, Math.min(hi, Math.max(10, from + 5)));
  };
  for (const field of fields) {
    const lo = resolve(field.lo, values);
    const hi = resolve(field.hi, values);
    if (field.kind === "int") {
      if (sizes.has(field.name)) {
        const least = Math.max(lo, 0);
        values[field.name] =
          shape === "max"
            ? Math.min(hi, MAX_LENGTH)
            : shape === "min"
              ? least
              : shape === "medium"
                ? Math.max(least, Math.min(hi, int(random, 100, 1000)))
                : int(random, least, Math.max(least, Math.min(hi, 8)));
      } else {
        values[field.name] = shape === "max" ? hi : pick(lo, hi);
      }
      continue;
    }
    const length = Math.max(0, Math.min(resolve(field.length, values), MAX_LENGTH));
    let items = Array.from({ length }, () => pick(lo, hi));
    if (shape === "equal") items = items.map(() => items[0]);
    if (shape === "two") {
      const pair = [pick(lo, hi), pick(lo, hi)];
      items = items.map(() => pair[int(random, 0, 1)]);
    }
    if (shape === "alternate") items = items.map((_, i) => (i % 2 ? clamp(int(random, 1, 10), lo, hi) : clamp(-int(random, 1, 10), lo, hi)));
    if (shape === "sorted") items.sort((a, b) => a - b);
    if (shape === "reversed") items.sort((a, b) => b - a);
    values[field.name] = items;
  }
  return values;
}

export function problemFromFormat(format: string, reference: string): Problem<Values> {
  const fields = parseFormat(format);
  const group = (name: string, why: string, shape: Shape, stress = false): Strategy<Values> => ({
    name,
    why,
    stress,
    gen: (random) => generate(fields, shape, random),
  });

  const validate = (values: Values) => {
    let total = 0;
    return fields.every((field) => {
      const lo = resolve(field.lo, values);
      const hi = resolve(field.hi, values);
      const inRange = (v: number) => Number.isInteger(v) && v >= lo && v <= hi;
      const value = values[field.name];
      if (field.kind === "int") return inRange(value as number);
      const items = value as number[];
      total += items.length;
      return total <= 2 * MAX_LENGTH && items.length === resolve(field.length, values) && items.every(inRange);
    });
  };

  function* shrink(values: Values): Generator<Values> {
    for (const field of fields) {
      const floor = typeof field.lo === "number" ? field.lo : resolve(field.lo, values);
      if (field.kind === "int") {
        for (const next of smaller(values[field.name] as number, floor)) {
          // Arrays sized by this int are cut to match.
          const copy: Values = { ...values, [field.name]: next };
          for (const other of fields) {
            if (other.kind === "array" && other.length === field.name) {
              copy[other.name] = (values[other.name] as number[]).slice(0, next);
            }
          }
          yield copy;
        }
        continue;
      }
      const items = values[field.name] as number[];
      const size = field.length;
      if (typeof size === "string") {
        // Removing elements also lowers the size they are counted by.
        for (let i = 0; i < Math.min(items.length, 50); i++) {
          const copy: Values = { ...values, [size]: items.length - 1 };
          for (const other of fields) {
            if (other.kind === "array" && other.length === size) {
              copy[other.name] = (values[other.name] as number[]).filter((_, j) => j !== i);
            }
          }
          yield copy;
        }
        for (const part of dropItems(items, 0)) {
          if (part.length < items.length - 1) yield { ...values, [field.name]: part, [size]: part.length };
        }
      }
      for (const head of shrinkValues(items.slice(0, 40), floor)) {
        yield { ...values, [field.name]: head.concat(items.slice(40)) };
      }
    }
  }

  return {
    id: "custom",
    title: "Your problem",
    statement: "",
    constraints: format,
    reference,
    mutants: [],
    strategies: [
      group("Random small", "General logic errors", "small"),
      group("Minimum size", "Boundary conditions", "min"),
      group("Lowest values", "Assumptions about sign and zero", "low"),
      group("Highest values", "Integer overflow", "high"),
      group("All equal", "Ties and duplicates", "equal"),
      group("Sorted", "Assumptions about order", "sorted"),
      group("Reverse sorted", "Assumptions about order", "reversed"),
      group("Two values", "Duplicates and tie handling", "two"),
      group("Around zero", "Off-by-one on sign and zero", "zero"),
      group("Mixed extremes", "Overflow when large values combine", "ends"),
      group("Alternating signs", "Greedy choices that reset too early", "alternate"),
      group("Medium random", "Bugs that need longer inputs", "medium"),
      group("Max size", "Too-slow approaches", "max", true),
    ],
    serialize: (values) =>
      fields.map((f) => (f.kind === "array" ? (values[f.name] as number[]).join(" ") : String(values[f.name]))).join("\n") + "\n",
    validate,
    shrink,
    fuzz: (random) => {
      const shapes: Shape[] = ["small", "wide", "wide", "wide", "min", "high", "low", "two", "zero", "ends", "alternate"];
      return generate(fields, shapes[int(random, 0, shapes.length - 1)], random);
    },
  };
}
