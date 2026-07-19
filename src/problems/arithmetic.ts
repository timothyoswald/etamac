import type { IntegerRange, OperandRanges, Settings } from "../game/Settings";
import { pickRandom, randomInt } from "../utils/random";
import { applyReverse } from "./reverse";
import type { Operator, Problem } from "./types";

interface IntegerTriple {
  left: number;
  right: number;
  result: number;
}

const MAX_ATTEMPTS = 50;

function int(value: number) {
  return { kind: "integer" as const, value };
}

function inRange(value: number, range: IntegerRange): boolean {
  return value >= range.min && value <= range.max;
}

function positiveRange(range: IntegerRange): IntegerRange {
  return { min: Math.max(1, range.min), max: Math.max(1, range.max) };
}

function generateAddition(ranges: OperandRanges): IntegerTriple {
  const left = randomInt(ranges.left.min, ranges.left.max);
  const right = randomInt(ranges.right.min, ranges.right.max);
  return { left, right, result: left + right };
}

/**
 * Pick both operands in range with a non-negative difference.
 */
function generateSubtraction(ranges: OperandRanges): IntegerTriple | null {
  const left = randomInt(ranges.left.min, ranges.left.max);
  const rightMin = Math.max(ranges.right.min, 0);
  const rightMax = Math.min(ranges.right.max, left);
  if (rightMin > rightMax) {
    return null;
  }
  const right = randomInt(rightMin, rightMax);
  return { left, right, result: left - right };
}

function generateMultiplication(ranges: OperandRanges): IntegerTriple {
  const leftR = positiveRange(ranges.left);
  const rightR = positiveRange(ranges.right);
  const left = randomInt(leftR.min, leftR.max);
  const right = randomInt(rightR.min, rightR.max);
  return { left, right, result: left * right };
}

/**
 * Division backwards: pick divisor (right) and quotient so the dividend
 * (left = quotient × right) lands in the first-operand range.
 */
function generateDivision(ranges: OperandRanges): IntegerTriple | null {
  const leftR = positiveRange(ranges.left);
  const rightR = positiveRange(ranges.right);
  const right = randomInt(rightR.min, rightR.max);

  const qMin = Math.ceil(leftR.min / right);
  const qMax = Math.floor(leftR.max / right);
  if (qMin < 1 || qMin > qMax) {
    return null;
  }
  const result = randomInt(qMin, qMax);
  const left = result * right;
  if (!inRange(left, leftR)) {
    return null;
  }
  return { left, right, result };
}

function generateTriple(
  operator: Operator,
  ranges: OperandRanges,
): IntegerTriple | null {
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

function isValidTriple(
  operator: Operator,
  triple: IntegerTriple,
  ranges: OperandRanges,
): boolean {
  const { left, right, result } = triple;

  if (!Number.isInteger(left) || !Number.isInteger(right) || !Number.isInteger(result)) {
    return false;
  }
  if (left < 0 || right < 0 || result < 0) {
    return false;
  }
  if (right === 0 && operator === "/") {
    return false;
  }

  switch (operator) {
    case "+":
      return (
        inRange(left, ranges.left) &&
        inRange(right, ranges.right) &&
        left + right === result
      );
    case "-":
      return (
        inRange(left, ranges.left) &&
        inRange(right, ranges.right) &&
        left >= right &&
        left - right === result
      );
    case "*":
      return (
        inRange(left, positiveRange(ranges.left)) &&
        inRange(right, positiveRange(ranges.right)) &&
        left * right === result
      );
    case "/":
      return (
        inRange(left, positiveRange(ranges.left)) &&
        inRange(right, positiveRange(ranges.right)) &&
        right !== 0 &&
        left === result * right
      );
  }
}

function difficultyFor(operator: Operator, triple: IntegerTriple): number {
  const magnitude = Math.max(triple.left, triple.right, triple.result);
  const base = operator === "+" || operator === "-" ? 1 : 2;
  return base + Math.floor(magnitude / 20);
}

/**
 * Integer arithmetic generator.
 * Builds a complete solved equation, then optionally hides left/right via reverse.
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
    if (!triple || !isValidTriple(operator, triple, ranges)) {
      continue;
    }

    const problem: Problem = {
      left: int(triple.left),
      operator,
      right: int(triple.right),
      result: int(triple.result),
      hidden: "result",
      difficulty: difficultyFor(operator, triple),
      category: "integer",
    };

    return applyReverse(problem, settings);
  }

  return applyReverse(
    {
      left: int(2),
      operator: "+",
      right: int(2),
      result: int(4),
      hidden: "result",
      difficulty: 1,
      category: "integer",
    },
    settings,
  );
}
