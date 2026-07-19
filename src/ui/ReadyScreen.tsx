import styles from "./ReadyScreen.module.css";

interface ReadyScreenProps {
  timerSeconds: number | null;
  onStart: () => void;
  onOpenSettings: () => void;
}

export function ReadyScreen({
  timerSeconds,
  onStart,
  onOpenSettings,
}: ReadyScreenProps) {
  const blurb =
    timerSeconds === null
      ? "Free play — practice with no timer."
      : `Answer as many as you can in ${timerSeconds} seconds.`;

  return (
    <div className={styles.screen}>
      <h1 className={styles.brand}>Etamac</h1>
      <p className={styles.blurb}>{blurb}</p>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.start}
          onClick={onStart}
          autoFocus
        >
          Press Enter to start
        </button>
        <button
          type="button"
          className={styles.settings}
          onClick={onOpenSettings}
        >
          Settings
        </button>
      </div>
    </div>
  );
}
