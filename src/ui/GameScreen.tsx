import { useEffect, useState } from "react";
import { checkAnswer } from "../problems/check";
import { formatProblem } from "../problems/display";
import type { Problem } from "../problems/types";
import { AnswerInput } from "./AnswerInput";
import { ProblemPrompt } from "./ProblemPrompt";
import styles from "./GameScreen.module.css";

interface GameScreenProps {
  problem: Problem;
  score: number;
  accuracy: number;
  /** Null in free play (no timer). */
  secondsRemaining: number | null;
  onSubmit: (answer: string) => void;
  /** Skip to next problem without scoring (free play). */
  onSkip?: () => void;
  /** End the session early (free play). */
  onEnd?: () => void;
}

/**
 * Main play surface: timer, score, accuracy, question, answer input.
 * Correct answers auto-submit as you type (ZetaMac-style); Enter still
 * submits whatever is in the box (e.g. to skip a wrong attempt).
 */
export function GameScreen({
  problem,
  score,
  accuracy,
  secondsRemaining,
  onSubmit,
  onSkip,
  onEnd,
}: GameScreenProps) {
  const [answer, setAnswer] = useState("");
  const [revealed, setRevealed] = useState(false);
  const { parts, prompt, expectedAnswer } = formatProblem(problem);
  const freePlay = secondsRemaining === null;

  useEffect(() => {
    setRevealed(false);
    setAnswer("");
  }, [prompt]);

  function commit(value: string) {
    setAnswer("");
    setRevealed(false);
    onSubmit(value);
  }

  function handleChange(value: string) {
    if (checkAnswer(problem, value)) {
      commit(value);
      return;
    }
    setAnswer(value);
  }

  function handleSubmit() {
    if (answer.trim() === "") {
      return;
    }
    commit(answer);
  }

  function handleSkip() {
    setAnswer("");
    setRevealed(false);
    onSkip?.();
  }

  const accuracyLabel = `${Math.round(accuracy * 100)}%`;

  return (
    <div className={styles.screen}>
      <header className={styles.hud}>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Time</span>
          <span className={styles.statValue}>
            {freePlay ? "∞" : secondsRemaining}
          </span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Score</span>
          <span className={styles.statValue}>{score}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Accuracy</span>
          <span className={styles.statValue}>{accuracyLabel}</span>
        </div>
      </header>

      <main className={styles.play}>
        <ProblemPrompt parts={parts} />
        <AnswerInput
          key={prompt}
          value={answer}
          onChange={handleChange}
          onSubmit={handleSubmit}
        />

        {revealed && (
          <p className={styles.solution} aria-live="polite">
            Answer: <span className={styles.solutionValue}>{expectedAnswer}</span>
          </p>
        )}

        {freePlay && (
          <div className={styles.freeActions}>
            {!revealed ? (
              <button
                type="button"
                className={styles.secondary}
                onClick={() => setRevealed(true)}
              >
                Reveal answer
              </button>
            ) : (
              <button
                type="button"
                className={styles.secondary}
                onClick={handleSkip}
              >
                Next problem
              </button>
            )}
            {onEnd && (
              <button type="button" className={styles.end} onClick={onEnd}>
                End session
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
