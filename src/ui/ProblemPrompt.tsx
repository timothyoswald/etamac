import type { PromptPart } from "../problems/display";
import styles from "./ProblemPrompt.module.css";

interface ProblemPromptProps {
  parts: PromptPart[];
}

/**
 * Renders a problem prompt; fractions stack numerator over denominator.
 */
export function ProblemPrompt({ parts }: ProblemPromptProps) {
  return (
    <p className={styles.prompt} aria-live="polite">
      {parts.map((part, index) => {
        if (part.kind === "text") {
          return (
            <span key={index} className={styles.text}>
              {part.text}
            </span>
          );
        }
        return (
          <span
            key={index}
            className={styles.fraction}
            aria-label={`${part.numerator} over ${part.denominator}`}
          >
            <span className={styles.numerator}>{part.numerator}</span>
            <span className={styles.bar} aria-hidden="true" />
            <span className={styles.denominator}>{part.denominator}</span>
          </span>
        );
      })}
    </p>
  );
}
