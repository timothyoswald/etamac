import type { Operator } from "../problems/types";

/** Inclusive integer range. */
export interface IntegerRange {
  min: number;
  max: number;
}

/** Separate ranges for the first (left) and second (right) operands. */
export interface OperandRanges {
  left: IntegerRange;
  right: IntegerRange;
}

/**
 * Player-configurable game options.
 * Designed so future categories (percentages, exponents, etc.) can be added
 * without changing call sites that only care about enabled features.
 */
export interface Settings {
  /** Which arithmetic operations are allowed. */
  operations: Operator[];

  /** First/second operand ranges, keyed by operator. */
  ranges: Record<Operator, OperandRanges>;

  /** Whether decimal problems may appear. */
  decimals: boolean;

  /** Max decimal places when decimals are enabled. */
  decimalPlaces: number;

  /** Whether fraction problems may appear. */
  fractions: boolean;

  /** Whether percent problems may appear ("x is ?% of y"). */
  percents: boolean;

  /** Inclusive range for the percent value (p in "p%"). */
  percentRange: IntegerRange;

  /** Inclusive range for the whole (y in "of y"). */
  percentWholeRange: IntegerRange;

  /** Probability in [0, 1] that a problem hides left or right instead of result. */
  reverseProbability: number;

  /** Session length in seconds, or null for free play (no timer). */
  timerSeconds: number | null;
}

/** Fixed denominators for fraction generation (not user-configurable). */
export const FRACTION_DENOMINATORS: readonly number[] = Array.from(
  { length: 19 },
  (_, i) => i + 2,
);

function both(min: number, max: number): OperandRanges {
  return { left: { min, max }, right: { min, max } };
}

export const DEFAULT_SETTINGS: Settings = {
  operations: ["+", "-", "*", "/"],
  ranges: {
    "+": both(2, 100),
    "-": both(2, 100),
    "*": both(2, 12),
    "/": both(2, 12),
  },
  decimals: true,
  decimalPlaces: 1,
  fractions: true,
  percents: true,
  percentRange: { min: 1, max: 100 },
  percentWholeRange: { min: 10, max: 200 },
  reverseProbability: 0.25,
  timerSeconds: 120,
};

export const ALL_OPERATORS: Operator[] = ["+", "-", "*", "/"];

export const OPERATOR_LABELS: Record<Operator, string> = {
  "+": "Addition",
  "-": "Subtraction",
  "*": "Multiplication",
  "/": "Division",
};

export const TIMER_OPTIONS = [null, 30, 60, 90, 120, 180] as const;

export type TimerOption = (typeof TIMER_OPTIONS)[number];

const STORAGE_KEY = "etamac.settings";

export function clampRange(
  range: IntegerRange | undefined,
  fallback: IntegerRange,
): IntegerRange {
  const rawMin = Math.round(range?.min ?? fallback.min);
  const rawMax = Math.round(range?.max ?? fallback.max);
  const min = Math.max(0, rawMin);
  const max = Math.max(min, rawMax);
  return { min, max };
}

function clampOperandRanges(
  input: unknown,
  fallback: OperandRanges,
): OperandRanges {
  // Legacy single { min, max } applied to both operands.
  if (
    input !== null &&
    typeof input === "object" &&
    "min" in input &&
    "max" in input &&
    !("left" in input)
  ) {
    const shared = clampRange(input as IntegerRange, fallback.left);
    return { left: { ...shared }, right: { ...shared } };
  }

  const record = input as Partial<OperandRanges> | undefined;
  return {
    left: clampRange(record?.left, fallback.left),
    right: clampRange(record?.right, fallback.right),
  };
}

/** Clamp and repair a partial settings object into a valid Settings. */
export function normalizeSettings(
  input: Partial<Settings> & { maxInteger?: number },
): Settings {
  const operations = (input.operations ?? DEFAULT_SETTINGS.operations).filter(
    (op): op is Operator => ALL_OPERATORS.includes(op),
  );

  const legacyMax =
    typeof input.maxInteger === "number" && Number.isFinite(input.maxInteger)
      ? Math.max(1, Math.round(input.maxInteger))
      : null;

  const ranges = {} as Record<Operator, OperandRanges>;
  for (const op of ALL_OPERATORS) {
    const fallback = DEFAULT_SETTINGS.ranges[op];
    const fromInput = input.ranges?.[op];
    if (fromInput) {
      ranges[op] = clampOperandRanges(fromInput, fallback);
    } else if (legacyMax !== null) {
      ranges[op] = both(1, legacyMax);
    } else {
      ranges[op] = {
        left: { ...fallback.left },
        right: { ...fallback.right },
      };
    }
  }

  const rawTimer = input.timerSeconds;
  const timerSeconds: number | null =
    rawTimer === null || rawTimer === 0
      ? null
      : TIMER_OPTIONS.includes(rawTimer as TimerOption)
        ? (rawTimer as number)
        : DEFAULT_SETTINGS.timerSeconds;

  const reverseProbability = Math.min(
    1,
    Math.max(
      0,
      input.reverseProbability ?? DEFAULT_SETTINGS.reverseProbability,
    ),
  );

  return {
    operations:
      operations.length > 0 ? operations : [...DEFAULT_SETTINGS.operations],
    ranges,
    decimals: input.decimals ?? DEFAULT_SETTINGS.decimals,
    decimalPlaces: 1,
    fractions: input.fractions ?? DEFAULT_SETTINGS.fractions,
    percents: input.percents ?? DEFAULT_SETTINGS.percents,
    percentRange: clampRange(
      input.percentRange,
      DEFAULT_SETTINGS.percentRange,
    ),
    percentWholeRange: clampRange(
      input.percentWholeRange,
      DEFAULT_SETTINGS.percentWholeRange,
    ),
    reverseProbability,
    timerSeconds,
  };
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return normalizeSettings(DEFAULT_SETTINGS);
    }
    return normalizeSettings(JSON.parse(raw) as Partial<Settings>);
  } catch {
    return normalizeSettings(DEFAULT_SETTINGS);
  }
}

export function saveSettings(settings: Settings): void {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(normalizeSettings(settings)),
  );
}
