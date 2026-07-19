import type { SessionStats } from "../game/Session";
import styles from "./GameOverScreen.module.css";

interface GameOverScreenProps {
  stats: SessionStats;
  accuracy: number;
  freePlay?: boolean;
  onRestart: () => void;
  onMenu: () => void;
}

export function GameOverScreen({
  stats,
  accuracy,
  freePlay = false,
  onRestart,
  onMenu,
}: GameOverScreenProps) {
  const accuracyLabel = `${Math.round(accuracy * 100)}%`;

  return (
    <div className={styles.screen}>
      <h1 className={styles.title}>
        {freePlay ? "Session over" : "Time\u2019s up"}
      </h1>

      <dl className={styles.stats}>
        <div className={styles.row}>
          <dt>Score</dt>
          <dd>{stats.score}</dd>
        </div>
        <div className={styles.row}>
          <dt>Accuracy</dt>
          <dd>{accuracyLabel}</dd>
        </div>
        <div className={styles.row}>
          <dt>Best streak</dt>
          <dd>{stats.bestStreak}</dd>
        </div>
        <div className={styles.row}>
          <dt>Attempted</dt>
          <dd>{stats.attempted}</dd>
        </div>
      </dl>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.restart}
          onClick={onRestart}
          autoFocus
        >
          Press Enter to play again
        </button>
        <button type="button" className={styles.menu} onClick={onMenu}>
          Menu
        </button>
      </div>
    </div>
  );
}
