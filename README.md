# Etamac

Browser-based arithmetic practice game inspired by [ZetaMac](https://arithmetic.zetamac.com/). Built with React, TypeScript, and Vite — no backend required.

**Play online:** https://timothyoswald.github.io/etamac/

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173/etamac/).

| Script | Description |
|--------|-------------|
| `npm run dev` | Start the development server |
| `npm run build` | Typecheck and build for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run the linter |

## How to play

- Type the answer; correct answers advance automatically (no Enter needed).
- Enter still submits whatever is in the box (useful to skip).
- Timed rounds end when the clock hits zero; free play has no timer.

## Problem types

| Type | Example |
|------|---------|
| Integers | `7 × 8 = ?` |
| Decimals (tenths) | `2.3 + 4.5 = ?` |
| Fractions | stacked fractions, numerators 1–50, denominators 2–20 |
| Percents | `13.2 is ?% of 40` |

Reverse problems can hide an operand instead of the result (`? × 8 = 56`).

## Settings

Open **Settings** from the start screen:

- Enable/disable `+ − × ÷`
- Separate min/max ranges for each operation’s 1st and 2nd operands
- Toggle decimals, fractions, and percents
- Percent value and whole ranges
- Reverse problems
- Timer: Free, or 30 / 60 / 90 / 120 / 180 seconds

Settings are saved in `localStorage`.

### Free play

With the timer set to **Free**:

- Practice with no countdown
- **Reveal answer** shows the solution for the current problem
- **Next problem** skips without changing your score
- **End session** opens the results screen

## Architecture

```
src/
  game/       # Game, Session, Settings
  problems/   # types, generator facade, category generators, display, answer checking
  ui/         # React screens and components
  utils/      # Decimal, Fraction, random helpers
```

Design rules:

- Game logic only calls `nextProblem(settings)` — it never imports category generators.
- Generators return structured `Problem` objects; they never build UI strings.
- `display` turns problems into prompt parts; the UI renders them (including vertical fractions).

## Tech

- React 19
- TypeScript
- Vite
