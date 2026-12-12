/** Shorter versions of a list: drop large chunks first, then single items. */
export function* dropItems<T>(items: T[], minLength: number): Generator<T[]> {
  for (let size = Math.floor(items.length / 2); size >= 1; size = Math.floor(size / 2)) {
    for (let i = 0; i + size <= items.length; i += size) {
      if (items.length - size >= minLength) yield items.slice(0, i).concat(items.slice(i + size));
    }
  }
}

/** Values closer to zero than `value`, never below `min`. */
export function* smaller(value: number, min: number): Generator<number> {
  const target = Math.max(min, 0);
  const seen = new Set([value]);
  for (const next of [target, target + 1, Math.trunc(value / 2), value - Math.sign(value)]) {
    if (!seen.has(next) && next >= min && Math.abs(next) < Math.abs(value)) {
      seen.add(next);
      yield next;
    }
  }
}

export function* shrinkValues(values: number[], min: number): Generator<number[]> {
  for (let i = 0; i < values.length; i++) {
    for (const next of smaller(values[i], min)) {
      const copy = values.slice();
      copy[i] = next;
      yield copy;
    }
  }
}
