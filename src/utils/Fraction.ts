function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const next = x % y;
    x = y;
    y = next;
  }
  return x;
}

/**
 * Exact rational arithmetic. Operations always return simplified fractions.
 */
export class Fraction {
  readonly numerator: number;
  readonly denominator: number;

  constructor(numerator: number, denominator: number) {
    if (!Number.isInteger(numerator) || !Number.isInteger(denominator)) {
      throw new Error("Fraction numerator and denominator must be integers");
    }
    if (denominator === 0) {
      throw new Error("Fraction denominator cannot be zero");
    }
    this.numerator = numerator;
    this.denominator = denominator;
  }

  static fromString(input: string): Fraction {
    const trimmed = input.trim();
    if (/^-?\d+$/.test(trimmed)) {
      return new Fraction(Number(trimmed), 1).simplify();
    }
    const match = /^(-?\d+)\s*\/\s*(-?\d+)$/.exec(trimmed);
    if (!match) {
      throw new Error(`Invalid fraction string: ${input}`);
    }
    return new Fraction(Number(match[1]), Number(match[2])).simplify();
  }

  simplify(): Fraction {
    const divisor = gcd(this.numerator, this.denominator);
    let numerator = this.numerator / divisor;
    let denominator = this.denominator / divisor;
    if (denominator < 0) {
      numerator = -numerator;
      denominator = -denominator;
    }
    return new Fraction(numerator, denominator);
  }

  add(other: Fraction): Fraction {
    return new Fraction(
      this.numerator * other.denominator + other.numerator * this.denominator,
      this.denominator * other.denominator,
    ).simplify();
  }

  subtract(other: Fraction): Fraction {
    return new Fraction(
      this.numerator * other.denominator - other.numerator * this.denominator,
      this.denominator * other.denominator,
    ).simplify();
  }

  multiply(other: Fraction): Fraction {
    return new Fraction(
      this.numerator * other.numerator,
      this.denominator * other.denominator,
    ).simplify();
  }

  divide(other: Fraction): Fraction {
    if (other.numerator === 0) {
      throw new Error("Cannot divide by zero fraction");
    }
    return new Fraction(
      this.numerator * other.denominator,
      this.denominator * other.numerator,
    ).simplify();
  }

  equals(other: Fraction): boolean {
    const a = this.simplify();
    const b = other.simplify();
    return a.numerator === b.numerator && a.denominator === b.denominator;
  }

  /** Whole numbers render without a denominator. */
  toString(): string {
    const simplified = this.simplify();
    if (simplified.denominator === 1) {
      return String(simplified.numerator);
    }
    return `${simplified.numerator}/${simplified.denominator}`;
  }

  /** Compare by cross-multiplication (exact). */
  isLessThan(other: Fraction): boolean {
    return (
      this.numerator * other.denominator < other.numerator * this.denominator
    );
  }
}
