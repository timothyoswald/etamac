import type { IntegerRange, Settings } from "../game/Settings";
import { pickRandom, randomInt } from "../utils/random";
import { applyReverse } from "./reverse";
import type { Problem, Value } from "./types";

const MAX_ATTEMPTS = 80;

function int(value: number) {
  return { kind: "integer" as const, value };
}

/** Store whole numbers as integers; otherwise as tenths (scale 1). */
function partValue(partTenths: number): Value {
  if (partTenths % 10 === 0) {
    return int(partTenths / 10);
  }
  return { kind: "decimal", value: partTenths, scale: 1 };
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const next = x % y;
    x = y;
    y = next;
  }
  return x === 0 ? 1 : x;
}

/**
 * Percent problems:
 *   left   = part (x) — integer or tenths
 *   right  = whole (y) — integer
 *   result = percent (p) — always a whole number
 * such that x = y * p / 100 exactly (at most one decimal place).
 *
 * Display: "x is p% of y"
 *
 * For x to have at most one decimal place: (y * p) must be divisible by 10.
 */
function generateBackwards(
  percentRange: IntegerRange,
  wholeRange: IntegerRange,
): { partTenths: number; whole: number; percent: number } | null {
  const percent = randomInt(
    Math.max(1, percentRange.min),
    Math.max(1, percentRange.max),
  );

  // y must be a multiple of (10 / gcd(p, 10)) so (y*p)/100 has ≤ 1 decimal place.
  const step = 10 / gcd(percent, 10);
  const minWhole = Math.max(1, wholeRange.min);
  const maxWhole = Math.max(minWhole, wholeRange.max);

  const firstMultiple = Math.ceil(minWhole / step) * step;
  if (firstMultiple > maxWhole) {
    return null;
  }

  const multiples: number[] = [];
  for (let whole = firstMultiple; whole <= maxWhole; whole += step) {
    multiples.push(whole);
  }
  if (multiples.length === 0) {
    return null;
  }

  const whole = pickRandom(multiples);
  // x = y*p/100 = (y*p/10) / 10  → partTenths = y*p/10
  if ((whole * percent) % 10 !== 0) {
    return null;
  }
  const partTenths = (whole * percent) / 10;
  if (!Number.isInteger(partTenths) || partTenths <= 0) {
    return null;
  }
  return { partTenths, whole, percent };
}

/**
 * Percent generator: "x is ?% of y" (and reverse forms via applyReverse).
 * x may be a tenth (e.g. 13.2); percent is always a whole number.
 */
export function generate(settings: Settings): Problem {
  const percentRange = settings.percentRange;
  const wholeRange = settings.percentWholeRange;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const triple = generateBackwards(percentRange, wholeRange);
    if (!triple) {
      continue;
    }

    return applyReverse(
      {
        left: partValue(triple.partTenths),
        operator: "*",
        right: int(triple.whole),
        result: int(triple.percent),
        hidden: "result",
        difficulty: 2,
        category: "percent",
      },
      settings,
    );
  }

  // 13.2 is 33% of 40
  return applyReverse(
    {
      left: partValue(132),
      operator: "*",
      right: int(40),
      result: int(33),
      hidden: "result",
      difficulty: 1,
      category: "percent",
    },
    settings,
  );
}
