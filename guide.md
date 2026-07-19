# Build a Browser-Based Arithmetic Game Inspired by ZetaMac

I want to build a browser-based arithmetic practice game inspired by ZetaMac. The UI should feel very similar to ZetaMac (large centered question, answer box, timer, score, immediate next question after pressing Enter), but the codebase should be clean, modular, and easy to extend.

## Tech Stack

Use:

- React
- TypeScript
- Vite

No backend is needed. Everything should run entirely in the browser.

## High-Level Architecture

Separate the project into four logical modules:

```
src/
    game/
        Game.ts
        Session.ts
        Settings.ts

    problems/
        generator.ts
        types.ts
        arithmetic.ts
        decimals.ts
        fractions.ts
        reverse.ts

    ui/
        React components

    utils/
        Fraction.ts
        Decimal.ts
        random.ts
```

The important design principle is that the game logic should **never know how problems are generated.**

The game should simply call something like

```ts
const problem = generator.nextProblem(settings);
```

and receive a complete problem object.

---



# Core Problem Model

Every problem should represent a **solved equation**, not merely a string.

For example,

```
7 × 8 = 56

16 × (9/4) = 36

5.50 + 4.94 = 10.44
```

Represent this internally as

```ts
interface Problem {
    left: Value;
    operator: Operator;
    right: Value;
    result: Value;

    hidden: "left" | "right" | "result";

    difficulty: number;
    category: ProblemCategory;
}
```

The renderer should decide which field is hidden.

Examples:

```
7 × 8 = ?

? × 8 = 56

7 × ? = 56
```

This architecture should make "classic" and "reverse" problems identical internally.

---



# Display

Keep display separate from generation.

Each problem should have a renderer that converts the internal representation into display text.

The generator should never build strings directly.

---



# Number Types

Support multiple value types.

```ts
type Value =
    | IntegerValue
    | DecimalValue
    | FractionValue;
```

---



# Decimal Arithmetic

Do NOT use JavaScript floating point for arithmetic.

Implement a Decimal class.

Store

```
5.50
```

as something like

```
value = 550
scale = 2
```

Implement

- addition
- subtraction
- multiplication
- division (when exact)
- formatting

Avoid floating-point precision errors.

---



# Fraction Arithmetic

Implement a Fraction class.

It should contain

- numerator
- denominator

with methods

- simplify()
- add()
- subtract()
- multiply()
- divide()
- equals()
- toString()

Always reduce fractions.

---



# Problem Generators

Each problem category should have its own generator.

Examples:

- integer arithmetic
- decimal arithmetic
- fraction arithmetic

Each generator should expose something like

```ts
generate(settings): Problem
```

---



# Generate Problems Backwards

Rather than randomly generating operands and hoping the answer is nice, generate problems backwards whenever practical.

For example,

Instead of

```
10.7 × ?
```

Generate

```
answer = 95.23

choose operand = 10.7

compute second operand = 8.9

accept only if valid
```

Similarly for fractions.

Use rejection sampling whenever constraints are violated.

---



# Difficulty

Difficulty should be configurable through settings.

Possible settings include

- max integer
- decimal places
- allowed denominators
- operations
- reverse problem probability

---



# UI

Create a minimal but polished interface.

Display

- timer
- score
- accuracy
- current question
- answer input

The answer input should automatically stay focused.

Pressing Enter should

- check correctness
- update score
- immediately show the next question

No mouse interaction should be required.

---



# Game Logic

Implement

- countdown timer
- score
- accuracy
- streak
- game over screen

The game logic should not depend on specific problem types.

---



# Settings

Allow configuring

- addition
- subtraction
- multiplication
- division
- decimals
- fractions
- reverse problems
- timer length

Design this so adding future options (percentages, exponents, radicals, negatives, etc.) is straightforward.

---



# Code Quality

Please prioritize architecture over features.

Use:

- strong TypeScript types
- reusable classes
- small files
- clear interfaces
- comments where useful

Avoid giant React components.

Keep problem generation completely independent from rendering and UI.

Build a clean foundation that can easily support additional arithmetic types later.