import { useCallback, useEffect, useMemo, useState } from "react";
import { Game, type GamePhase } from "../game/Game";
import {
  loadSettings,
  normalizeSettings,
  saveSettings,
  type Settings,
} from "../game/Settings";
import type { SessionStats } from "../game/Session";
import type { Problem } from "../problems/types";
import { GameOverScreen } from "./GameOverScreen";
import { GameScreen } from "./GameScreen";
import { ReadyScreen } from "./ReadyScreen";
import { SettingsScreen } from "./SettingsScreen";
import styles from "./App.module.css";

interface PlayState {
  problem: Problem;
  stats: SessionStats;
  accuracy: number;
  secondsRemaining: number | null;
}

type Screen = GamePhase | "settings";

/**
 * App shell: ready ↔ settings → playing → game over.
 */
export function App() {
  const game = useMemo(() => new Game(loadSettings()), []);
  const [screen, setScreen] = useState<Screen>("ready");
  const [settings, setSettings] = useState<Settings>(() =>
    normalizeSettings(game.settings),
  );
  const [play, setPlay] = useState<PlayState | null>(null);

  const syncPlay = useCallback((): PlayState | null => {
    const session = game.session;
    if (!session) {
      return null;
    }
    return {
      problem: session.getCurrentProblem(),
      stats: session.getStats(),
      accuracy: session.getAccuracy(),
      secondsRemaining: session.getSecondsRemaining(),
    };
  }, [game]);

  const startGame = useCallback(() => {
    game.start();
    setPlay(syncPlay());
    setScreen("playing");
  }, [game, syncPlay]);

  const endGame = useCallback(() => {
    game.end();
    setPlay(syncPlay());
    setScreen("over");
  }, [game, syncPlay]);

  const restartGame = useCallback(() => {
    game.restart();
    setPlay(syncPlay());
    setScreen("playing");
  }, [game, syncPlay]);

  const goToMenu = useCallback(() => {
    game.reset();
    setPlay(null);
    setScreen("ready");
  }, [game]);

  function handleSaveSettings(next: Settings) {
    const normalized = normalizeSettings(next);
    saveSettings(normalized);
    game.updateSettings(normalized);
    setSettings(normalized);
    setScreen("ready");
  }

  // Countdown tick while playing a timed session.
  useEffect(() => {
    if (screen !== "playing" || !game.session?.isTimed()) {
      return;
    }

    const id = window.setInterval(() => {
      if (game.session?.isExpired()) {
        endGame();
        return;
      }
      setPlay(syncPlay());
    }, 250);

    return () => window.clearInterval(id);
  }, [screen, game, syncPlay, endGame]);

  function handleSubmit(answer: string) {
    if (screen !== "playing" || !game.session || game.session.isExpired()) {
      return;
    }

    const result = game.session.submit(answer);
    if (!result) {
      return;
    }

    if (game.session.isExpired()) {
      endGame();
      return;
    }

    setPlay(syncPlay());
  }

  function handleSkip() {
    if (screen !== "playing" || !game.session) {
      return;
    }
    game.session.skip();
    setPlay(syncPlay());
  }

  return (
    <div className={styles.app}>
      {screen === "ready" && (
        <ReadyScreen
          timerSeconds={settings.timerSeconds}
          onStart={startGame}
          onOpenSettings={() => setScreen("settings")}
        />
      )}

      {screen === "settings" && (
        <SettingsScreen
          settings={settings}
          onSave={handleSaveSettings}
          onCancel={() => setScreen("ready")}
        />
      )}

      {screen === "playing" && play && (
        <GameScreen
          problem={play.problem}
          score={play.stats.score}
          accuracy={play.accuracy}
          secondsRemaining={play.secondsRemaining}
          onSubmit={handleSubmit}
          onSkip={play.secondsRemaining === null ? handleSkip : undefined}
          onEnd={play.secondsRemaining === null ? endGame : undefined}
        />
      )}

      {screen === "over" && play && (
        <GameOverScreen
          stats={play.stats}
          accuracy={play.accuracy}
          freePlay={play.secondsRemaining === null}
          onRestart={restartGame}
          onMenu={goToMenu}
        />
      )}
    </div>
  );
}
