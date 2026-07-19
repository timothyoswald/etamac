import type { Operator, Problem, Value } from "./types";
import { Fraction } from "../utils/Fraction";
import { Decimal } from "../utils/Decimal";

/** Plain text segment in a problem prompt. */
export interface TextPromptPart {
  kind: "text";
  text: string;
}

/** Vertically stacked fraction segment. */
export interface FractionPromptPart {
  kind: "fraction";
  numerator: string;
  denominator: string;
}

export type PromptPart = TextPromptPart | FractionPromptPart;

export interface FormattedProblem {
  /** Structured prompt parts for rendering (fractions stack vertically). */
  parts: PromptPart[];
  /** Canonical expected answer string for the hidden value. */
  expectedAnswer: string;
  /** Flat text for keys / accessibility. */
  prompt: string;
}

const OPERATOR_SYMBOLS: Record<Operator, string> = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷",
};

function formatValue(value: Value): string {
  switch (value.kind) {
    case "integer":
      return String(value.value);
    case "decimal":
      return new Decimal(value.value, value.scale).toString();
    case "fraction":
      return new Fraction(value.numerator, value.denominator).toString();
  }
}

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

function valueParts(value: Value): PromptPart[] {
  if (value.kind === "fraction") {
    const simplified = new Fraction(value.numerator, value.denominator).simplify();
    if (simplified.denominator === 1) {
      return [{ kind: "text", text: String(simplified.numerator) }];
    }
    return [
      {
        kind: "fraction",
        numerator: String(simplified.numerator),
        denominator: String(simplified.denominator),
      },
    ];
  }
  return [{ kind: "text", text: formatValue(value) }];
}

function fieldParts(problem: Problem, field: "left" | "right" | "result"): PromptPart[] {
  if (problem.hidden === field) {
    return [{ kind: "text", text: "?" }];
  }
  const value =
    field === "left"
      ? problem.left
      : field === "right"
        ? problem.right
        : problem.result;
  return valueParts(value);
}

function text(value: string): PromptPart {
  return { kind: "text", text: value };
}

function formatArithmetic(problem: Problem): PromptPart[] {
  return [
    ...fieldParts(problem, "left"),
    text(` ${OPERATOR_SYMBOLS[problem.operator]} `),
    ...fieldParts(problem, "right"),
    text(" = "),
    ...fieldParts(problem, "result"),
  ];
}

function formatPercent(problem: Problem): PromptPart[] {
  return [
    ...fieldParts(problem, "left"),
    text(" is "),
    ...fieldParts(problem, "result"),
    text("% of "),
    ...fieldParts(problem, "right"),
  ];
}

function partsToString(parts: PromptPart[]): string {
  return parts
    .map((part) =>
      part.kind === "text"
        ? part.text
        : `${part.numerator}/${part.denominator}`,
    )
    .join("");
}

/**
 * Convert a Problem into display parts. Generators must never build these.
 */
export function formatProblem(problem: Problem): FormattedProblem {
  const parts =
    problem.category === "percent"
      ? formatPercent(problem)
      : formatArithmetic(problem);

  return {
    parts,
    prompt: partsToString(parts),
    expectedAnswer: formatValue(getHiddenValue(problem)),
  };
}
