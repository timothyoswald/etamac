import { Decimal } from "../utils/Decimal";
import { Fraction } from "../utils/Fraction";
import { formatProblem } from "./display";
import type { Problem, Value } from "./types";

function getHiddenValue(problem: Problem): Value {
  switch (problem.hidden) {
    case "left":
      return problem.left;
    case "right":
      return problem.right;
    case "result":
      return problem.result;
  }
}

/**
 * Compare player input to the hidden value.
 * Integers, decimals, and fractions each accept equivalent written forms.
 * Percent answers may include a trailing "%" when the percent is hidden.
 */
export function checkAnswer(problem: Problem, input: string): boolean {
  let trimmed = input.trim();
  if (trimmed === "") {
    return false;
  }

  if (
    problem.category === "percent" &&
    problem.hidden === "result" &&
    trimmed.endsWith("%")
  ) {
    trimmed = trimmed.slice(0, -1).trim();
  }

  const hidden = getHiddenValue(problem);

  switch (hidden.kind) {
    case "integer": {
      if (!/^-?\d+$/.test(trimmed)) {
        return false;
      }
      return Number(trimmed) === hidden.value;
    }
    case "decimal": {
      try {
        const actual = Decimal.fromString(trimmed);
        const expected = new Decimal(hidden.value, hidden.scale);
        return actual.equals(expected);
      } catch {
        return false;
      }
    }
    case "fraction": {
      try {
        if (/^-?\d+(\.\d+)?$/.test(trimmed) && !trimmed.includes("/")) {
          const asDecimal = Decimal.fromString(trimmed);
          const expected = new Fraction(hidden.numerator, hidden.denominator);
          const scaled = asDecimal.multiply(
            new Decimal(expected.denominator, 0),
          );
          return scaled.equals(new Decimal(expected.numerator, 0));
        }
        const actual = Fraction.fromString(trimmed);
        const expected = new Fraction(hidden.numerator, hidden.denominator);
        return actual.equals(expected);
      } catch {
        const { expectedAnswer } = formatProblem(problem);
        return trimmed === expectedAnswer;
      }
    }
  }
}
