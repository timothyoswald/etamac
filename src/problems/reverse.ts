import type { Settings } from "../game/Settings";
import { chance, pickRandom } from "../utils/random";
import type { HiddenField, Problem } from "./types";

/**
 * With probability `settings.reverseProbability`, hide left or right
 * instead of the result. Classic and reverse problems share the same shape.
 */
export function applyReverse(problem: Problem, settings: Settings): Problem {
  if (!chance(settings.reverseProbability)) {
    return { ...problem, hidden: "result" };
  }

  const hidden: HiddenField = pickRandom(["left", "right"]);
  return { ...problem, hidden };
}
