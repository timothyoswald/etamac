import type { Settings } from "../game/Settings";
import { pickRandom } from "../utils/random";
import { generate as generateArithmetic } from "./arithmetic";
import { generate as generateDecimals } from "./decimals";
import { generate as generateFractions } from "./fractions";
import { generate as generatePercents } from "./percents";
import type { Problem } from "./types";

type ProblemKind = "integer" | "decimal" | "fraction" | "percent";

function enabledKinds(settings: Settings): ProblemKind[] {
  const kinds: ProblemKind[] = ["integer"];
  if (settings.decimals) {
    kinds.push("decimal");
  }
  if (settings.fractions) {
    kinds.push("fraction");
  }
  if (settings.percents) {
    kinds.push("percent");
  }
  return kinds;
}

/**
 * Facade used by game logic. Callers must not import category generators.
 * Picks among enabled problem kinds (integer always available).
 */
export function nextProblem(settings: Settings): Problem {
  const kind = pickRandom(enabledKinds(settings));
  switch (kind) {
    case "decimal":
      return generateDecimals(settings);
    case "fraction":
      return generateFractions(settings);
    case "percent":
      return generatePercents(settings);
    case "integer":
      return generateArithmetic(settings);
  }
}
