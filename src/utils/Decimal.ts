/**
 * Exact decimal arithmetic using a scaled integer.
 * Example: 5.5 is stored as value=55, scale=1.
 */
export class Decimal {
  readonly value: number;
  readonly scale: number;

  constructor(value: number, scale: number) {
    if (!Number.isInteger(value)) {
      throw new Error(`Decimal value must be an integer, got ${value}`);
    }
    if (!Number.isInteger(scale) || scale < 0) {
      throw new Error(`Decimal scale must be a non-negative integer, got ${scale}`);
    }
    this.value = value;
    this.scale = scale;
  }

  static fromString(input: string): Decimal {
    const trimmed = input.trim();
    if (!/^-?\d+(\.\d+)?$/.test(trimmed)) {
      throw new Error(`Invalid decimal string: ${input}`);
    }

    const negative = trimmed.startsWith("-");
    const raw = negative ? trimmed.slice(1) : trimmed;
    const [whole, frac = ""] = raw.split(".");
    const scale = frac.length;
    const digits = `${whole}${frac}`;
    const magnitude = Number(digits);
    if (!Number.isInteger(magnitude)) {
      throw new Error(`Invalid decimal string: ${input}`);
    }
    return new Decimal(negative ? -magnitude : magnitude, scale);
  }

  /** 10^n as an integer (n >= 0). */
  static pow10(n: number): number {
    let result = 1;
    for (let i = 0; i < n; i++) {
      result *= 10;
    }
    return result;
  }

  private static align(a: Decimal, b: Decimal): [number, number, number] {
    const scale = Math.max(a.scale, b.scale);
    const av = a.value * Decimal.pow10(scale - a.scale);
    const bv = b.value * Decimal.pow10(scale - b.scale);
    return [av, bv, scale];
  }

  add(other: Decimal): Decimal {
    const [av, bv, scale] = Decimal.align(this, other);
    return new Decimal(av + bv, scale);
  }

  subtract(other: Decimal): Decimal {
    const [av, bv, scale] = Decimal.align(this, other);
    return new Decimal(av - bv, scale);
  }

  multiply(other: Decimal): Decimal {
    return new Decimal(this.value * other.value, this.scale + other.scale);
  }

  /**
   * Exact division only. Returns null when the quotient cannot be
   * represented with at most `maxScale` decimal places.
   */
  divide(other: Decimal, maxScale = 8): Decimal | null {
    if (other.value === 0) {
      return null;
    }

    // (a / 10^sa) / (b / 10^sb) = (a * 10^sb) / (b * 10^sa)
    // Seek scale s <= maxScale such that (a * 10^(sb+s)) is divisible by (b * 10^sa).
    for (let scale = 0; scale <= maxScale; scale++) {
      const numerator =
        this.value * Decimal.pow10(other.scale + scale);
      const denominator = other.value * Decimal.pow10(this.scale);
      if (numerator % denominator === 0) {
        return new Decimal(numerator / denominator, scale);
      }
    }
    return null;
  }

  /**
   * Drop trailing zeros in the fractional part until scale <= maxScale.
   * Returns null if digits would be lost.
   */
  withMaxScale(maxScale: number): Decimal | null {
    let { value, scale } = this;
    while (scale > maxScale) {
      if (value % 10 !== 0) {
        return null;
      }
      value /= 10;
      scale -= 1;
    }
    return new Decimal(value, scale);
  }

  /** Force a specific scale by padding zeros (scale may only increase). */
  withScale(scale: number): Decimal {
    if (scale < this.scale) {
      const trimmed = this.withMaxScale(scale);
      if (!trimmed) {
        throw new Error(`Cannot reduce scale from ${this.scale} to ${scale}`);
      }
      return trimmed;
    }
    return new Decimal(
      this.value * Decimal.pow10(scale - this.scale),
      scale,
    );
  }

  equals(other: Decimal): boolean {
    const [av, bv] = Decimal.align(this, other);
    return av === bv;
  }

  toString(): string {
    const sign = this.value < 0 ? "-" : "";
    const abs = Math.abs(this.value);
    if (this.scale === 0) {
      return `${sign}${abs}`;
    }
    const digits = String(abs).padStart(this.scale + 1, "0");
    const split = digits.length - this.scale;
    let frac = digits.slice(split);
    // Drop trailing zeros so 337.0 → 337 and 1.50 → 1.5
    while (frac.endsWith("0")) {
      frac = frac.slice(0, -1);
    }
    if (frac.length === 0) {
      return `${sign}${digits.slice(0, split)}`;
    }
    return `${sign}${digits.slice(0, split)}.${frac}`;
  }
}
