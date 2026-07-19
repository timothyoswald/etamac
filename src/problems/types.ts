/** Operators supported by the game. */
export type Operator = "+" | "-" | "*" | "/";

/** Which side of the equation is hidden for the player to fill in. */
export type HiddenField = "left" | "right" | "result";

/** Problem category — used for routing generation and future settings. */
export type ProblemCategory =
  | "integer"
  | "decimal"
  | "fraction"
  | "percent"
  | "reverse";

export interface IntegerValue {
  kind: "integer";
  value: number;
}

export interface DecimalValue {
  kind: "decimal";
  /** Scaled integer representation; actual numeric value is value / 10^scale. */
  value: number;
  scale: number;
}

export interface FractionValue {
  kind: "fraction";
  numerator: number;
  denominator: number;
}

/**
 * Discriminated union of all value types a problem can contain.
 * Generators produce these; display and answer-checking consume them.
 */
export type Value = IntegerValue | DecimalValue | FractionValue;

/**
 * A fully solved equation. The renderer decides which field is shown as "?".
 * Classic and reverse problems share this same shape.
 */
export interface Problem {
  left: Value;
  operator: Operator;
  right: Value;
  result: Value;
  hidden: HiddenField;
  difficulty: number;
  category: ProblemCategory;
}
