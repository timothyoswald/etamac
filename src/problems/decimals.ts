import type { IntegerRange, OperandRanges, Settings } from "../game/Settings";
import { Decimal } from "../utils/Decimal";
import { pickRandom, randomInt } from "../utils/random";
import { applyReverse } from "./reverse";
import type { DecimalValue, Operator, Problem } from "./types";

const MAX_ATTEMPTS = 50;

/** Tenths only for now — ignore higher decimalPlaces settings. */
const SCALE = 1;

function toValue(decimal: Decimal): DecimalValue {
  const normalized =
    decimal.scale > SCALE
      ? decimal.withMaxScale(SCALE)
      : decimal.withScale(SCALE);
  if (!normalized) {
    throw new Error(`Decimal ${decimal.toString()} exceeds tenths precision`);
  }
  return {
    kind: "decimal",
    value: normalized.value,
    scale: normalized.scale,
  };
}

/** Random decimal in [range.min, range.max] at tenths precision. */
function randomTenths(range: IntegerRange): Decimal {
  const minTenths = Math.max(0, range.min) * Decimal.pow10(SCALE);
  const maxTenths = Math.max(minTenths, range.max * Decimal.pow10(SCALE));
  const lo = Math.max(1, minTenths);
  return new Decimal(randomInt(lo, Math.max(lo, maxTenths)), SCALE);
}

function asNumber(decimal: Decimal): number {
  return decimal.value / Decimal.pow10(decimal.scale);
}

function inNumericRange(decimal: Decimal, range: IntegerRange): boolean {
  const n = asNumber(decimal);
  return n >= range.min && n <= range.max;
}

function generateAddition(ranges: OperandRanges): {
  left: Decimal;
  right: Decimal;
  result: Decimal;
} {
  const left = randomTenths(ranges.left);
  const right = randomTenths(ranges.right);
  return { left, right, result: left.add(right).withScale(SCALE) };
}

function generateSubtraction(ranges: OperandRanges): {
  left: Decimal;
  right: Decimal;
  result: Decimal;
} | null {
  const left = randomTenths(ranges.left);
  const right = randomTenths(ranges.right);
  if (asNumber(left) < asNumber(right)) {
    return null;
  }
  return {
    left,
    right,
    result: left.subtract(right).withScale(SCALE),
  };
}

function generateMultiplication(ranges: OperandRanges): {
  left: Decimal;
  right: Decimal;
  result: Decimal;
} | null {
  const left = randomTenths(ranges.left);
  const right = randomTenths(ranges.right);
  const product = left.multiply(right).withMaxScale(SCALE);
  if (!product) {
    return null;
  }
  return { left, right, result: product.withScale(SCALE) };
}

function generateDivision(ranges: OperandRanges): {
  left: Decimal;
  right: Decimal;
  result: Decimal;
} | null {
  const right = randomTenths(ranges.right);
  // Pick a quotient that keeps the dividend in the left range at tenths scale.
  for (let tryCount = 0; tryCount < 20; tryCount++) {
    const result = randomTenths({
      min: 1,
      max: Math.max(1, ranges.left.max),
    });
    const left = result.multiply(right).withMaxScale(SCALE);
    if (!left) {
      continue;
    }
    const normalized = left.withScale(SCALE);
    if (inNumericRange(normalized, ranges.left)) {
      return { left: normalized, right, result };
    }
  }
  return null;
}

function generateTriple(
  operator: Operator,
  ranges: OperandRanges,
): { left: Decimal; right: Decimal; result: Decimal } | null {
  switch (operator) {
    case "+":
      return generateAddition(ranges);
    case "-":
      return generateSubtraction(ranges);
    case "*":
      return generateMultiplication(ranges);
    case "/":
      return generateDivision(ranges);
  }
}

/**
 * Decimal arithmetic generator (tenths only).
 */
export function generate(settings: Settings): Problem {
  const operations =
    settings.operations.length > 0
      ? settings.operations
      : (["+", "-", "*", "/"] as Operator[]);

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const operator = pickRandom(operations);
    const ranges = settings.ranges[operator];
    const triple = generateTriple(operator, ranges);
    if (!triple) {
      continue;
    }

    let ok = false;
    switch (operator) {
      case "+":
        ok = triple.left.add(triple.right).equals(triple.result);
        break;
      case "-":
        ok = triple.left.subtract(triple.right).equals(triple.result);
        break;
      case "*":
        ok = triple.left.multiply(triple.right).equals(triple.result);
        break;
      case "/": {
        const quotient = triple.left.divide(triple.right, SCALE);
        ok = quotient !== null && quotient.equals(triple.result);
        break;
      }
    }
    if (!ok) {
      continue;
    }

    return applyReverse(
      {
        left: toValue(triple.left),
        operator,
        right: toValue(triple.right),
        result: toValue(triple.result),
        hidden: "result",
        difficulty: 2,
        category: "decimal",
      },
      settings,
    );
  }

  return applyReverse(
    {
      left: toValue(new Decimal(15, 1)),
      operator: "+",
      right: toValue(new Decimal(25, 1)),
      result: toValue(new Decimal(40, 1)),
      hidden: "result",
      difficulty: 1,
      category: "decimal",
    },
    settings,
  );
}
