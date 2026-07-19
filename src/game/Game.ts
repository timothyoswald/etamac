import { DEFAULT_SETTINGS, type Settings } from "./Settings";
import { Session } from "./Session";

export type GamePhase = "ready" | "playing" | "over";

/**
 * Top-level game controller: settings, session lifecycle, and phase.
 */
export class Game {
  settings: Settings;
  phase: GamePhase;
  session: Session | null;

  constructor(settings: Settings = DEFAULT_SETTINGS) {
    this.settings = settings;
    this.phase = "ready";
    this.session = null;
  }

  updateSettings(settings: Settings): void {
    this.settings = settings;
  }

  start(): Session {
    this.session = new Session(this.settings);
    this.phase = "playing";
    return this.session;
  }

  end(): void {
    this.phase = "over";
  }

  /** Return to ready without starting a new session. */
  reset(): void {
    this.session = null;
    this.phase = "ready";
  }

  /** End current session (if any) and start a fresh one. */
  restart(): Session {
    return this.start();
  }
}
