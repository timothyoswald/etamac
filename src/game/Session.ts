import { checkAnswer } from "../problems/check";
import { nextProblem } from "../problems/generator";
import type { Problem } from "../problems/types";
import type { Settings } from "./Settings";

export interface SessionStats {
  score: number;
  correct: number;
  attempted: number;
  streak: number;
  bestStreak: number;
}

export interface SubmitResult {
  correct: boolean;
  problem: Problem;
}

/**
 * One playthrough. Owns score/accuracy/timer state and fetches problems
 * only through the generator facade — never category generators.
 */
export class Session {
  readonly settings: Settings;
  private current: Problem;
  private stats: SessionStats;
  private readonly timed: boolean;
  private readonly endsAt: number | null;

  constructor(settings: Settings) {
    this.settings = settings;
    this.current = nextProblem(settings);
    this.timed = settings.timerSeconds !== null;
    this.endsAt = this.timed
      ? Date.now() + settings.timerSeconds! * 1000
      : null;
    this.stats = {
      score: 0,
      correct: 0,
      attempted: 0,
      streak: 0,
      bestStreak: 0,
    };
  }

  getCurrentProblem(): Problem {
    return this.current;
  }

  getStats(): SessionStats {
    return { ...this.stats };
  }

  isTimed(): boolean {
    return this.timed;
  }

  /**
   * Whole seconds remaining (ceiled), or null in free play.
   * Never negative when timed.
   */
  getSecondsRemaining(): number | null {
    if (!this.timed || this.endsAt === null) {
      return null;
    }
    return Math.max(0, Math.ceil((this.endsAt - Date.now()) / 1000));
  }

  isExpired(): boolean {
    if (!this.timed || this.endsAt === null) {
      return false;
    }
    return Date.now() >= this.endsAt;
  }

  /** Accuracy as a 0–1 ratio; 0 when nothing has been attempted. */
  getAccuracy(): number {
    if (this.stats.attempted === 0) return 0;
    return this.stats.correct / this.stats.attempted;
  }

  /**
   * Check the answer, update stats, and advance to the next problem.
   * Empty input is ignored (returns null).
   */
  submit(answer: string): SubmitResult | null {
    if (this.isExpired()) {
      return null;
    }

    if (answer.trim() === "") {
      return null;
    }

    const correct = checkAnswer(this.current, answer);
    this.stats.attempted += 1;

    if (correct) {
      this.stats.correct += 1;
      this.stats.score += 1;
      this.stats.streak += 1;
      this.stats.bestStreak = Math.max(
        this.stats.bestStreak,
        this.stats.streak,
      );
    } else {
      this.stats.streak = 0;
    }

    this.current = nextProblem(this.settings);
    return { correct, problem: this.current };
  }

  /** Advance without scoring (free-play reveal / skip). */
  skip(): Problem {
    this.current = nextProblem(this.settings);
    return this.current;
  }
}
