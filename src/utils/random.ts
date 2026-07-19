/** Inclusive integer in [min, max]. */
export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Pick a random element from a non-empty array. */
export function pickRandom<T>(items: readonly T[]): T {
  if (items.length === 0) {
    throw new Error("pickRandom called with empty array");
  }
  return items[randomInt(0, items.length - 1)]!;
}

/** True with the given probability in [0, 1]. */
export function chance(probability: number): boolean {
  return Math.random() < probability;
}
