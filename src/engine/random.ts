/** Seeded generator (mulberry32), so the same seed always gives the same tests. */
export function rng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const int = (random: () => number, min: number, max: number) =>
  min + Math.floor(random() * (max - min + 1));

export const list = (random: () => number, length: number, min: number, max: number) =>
  Array.from({ length }, () => int(random, min, max));

export const isInt = (value: number, min: number, max: number) =>
  Number.isInteger(value) && value >= min && value <= max;
