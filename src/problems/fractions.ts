import { FRACTION_DENOMINATORS, type Settings } from "../game/Settings";
import { Fraction } from "../utils/Fraction";
import { pickRandom, randomInt } from "../utils/random";
import { applyReverse } from "./reverse";
import type { FractionValue, Operator, Problem } from "./types";

const MAX_ATTEMPTS = 50;

/** Fixed numerator bounds for all fraction operands (and results). */
const NUMERATOR_MIN = 1;
const NUMERATOR_MAX = 50;

function toValue(fraction: Fraction): FractionValue {
  const simplified = fraction.simplify();
  return {
    kind: "fraction",
    numerator: simplified.numerator,
    denominator: simplified.denominator,
  };
}

/**
 * Random operand fraction that never simplifies to a whole number
 * (e.g. rejects 20/20 → 1), so operands always display as fractions.
 */
function randomFraction(): Fraction {
  for (;;) {
    const denominator = pickRandom(FRACTION_DENOMINATORS);
    const numerator = randomInt(NUMERATOR_MIN, NUMERATOR_MAX);
    const fraction = new Fraction(numerator, denominator).simplify();
    if (fraction.denominator > 1) {
      return fraction;
    }
  }
}

function hasValidNumerator(fraction: Fraction): boolean {
  const simplified = fraction.simplify();
  return (
    simplified.numerator >= NUMERATOR_MIN &&
    simplified.numerator <= NUMERATOR_MAX &&
    simplified.denominator > 0
  );
}

function generateAddition(): {
  left: Fraction;
  right: Fraction;
  result: Fraction;
} {
  const left = randomFraction();
  const right = randomFraction();
  return { left, right, result: left.add(right) };
}

function generateSubtraction(): {
  left: Fraction;
  right: Fraction;
  result: Fraction;
} | null {
  const left = randomFraction();
  const right = randomFraction();
  if (left.isLessThan(right)) {
    return null;
  }
  return { left, right, result: left.subtract(right) };
}

function generateMultiplication(): {
  left: Fraction;
  right: Fraction;
  result: Fraction;
} {
  const left = randomFraction();
  const right = randomFraction();
  return { left, right, result: left.multiply(right) };
}

/**
 * Division backwards: left = result × right, so the quotient is exact.
 */
function generateDivision(): {
  left: Fraction;
  right: Fraction;
  result: Fraction;
} {
  const result = randomFraction();
  const right = randomFraction();
  const left = result.multiply(right);
  return { left, right, result };
}

function generateTriple(
  operator: Operator,
): { left: Fraction; right: Fraction; result: Fraction } | null {
  switch (operator) {
    case "+":
      return generateAddition();
    case "-":
      return generateSubtraction();
    case "*":
      return generateMultiplication();
    case "/":
      return generateDivision();
  }
}

/**
 * Fraction arithmetic generator.
 * Denominators are 2–20; numerators stay in 1–50 (including results).
 */
export function generate(settings: Settings): Problem {
  const operations =
    settings.operations.length > 0
      ? settings.operations
      : (["+", "-", "*", "/"] as Operator[]);

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const operator = pickRandom(operations);
    const triple = generateTriple(operator);
    if (!triple) {
      continue;
    }

    if (
      !hasValidNumerator(triple.left) ||
      !hasValidNumerator(triple.right) ||
      !hasValidNumerator(triple.result)
    ) {
      continue;
    }

    // Operands must display as true fractions, never whole numbers.
    // (Division derives left = result × right, which can collapse to a whole.)
    if (
      triple.left.simplify().denominator === 1 ||
      triple.right.simplify().denominator === 1
    ) {
      continue;
    }

    if (operator === "/" && triple.right.numerator === 0) {
      continue;
    }

    return applyReverse(
      {
        left: toValue(triple.left),
        operator,
        right: toValue(triple.right),
        result: toValue(triple.result),
        hidden: "result",
        difficulty: 3,
        category: "fraction",
      },
      settings,
    );
  }

  return applyReverse(
    {
      left: toValue(new Fraction(1, 2)),
      operator: "+",
      right: toValue(new Fraction(1, 3)),
      result: toValue(new Fraction(5, 6)),
      hidden: "result",
      difficulty: 1,
      category: "fraction",
    },
    settings,
  );
}
