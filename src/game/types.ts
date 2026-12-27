// Shared game types. Everything in GameState is plain data so it can be copied,
// snapshotted (for VAR Review) and handed to the bots.

import type { Handicap } from "./handicap";

export type Color = "white" | "black";
export type Difficulty = "easy" | "medium" | "hard";
export type PromoRole = "n" | "b" | "r" | "q";

export interface Question {
  id: string;
  question: string;
  options: string[];
  answer: number;
  difficulty: Difficulty;
  topic: string;
  club: string | null;
  verified: boolean;
  explanation?: string;
  source?: string;
}

export type PowerUpId =
  | "fergie-time"
  | "tactical-foul"
  | "park-the-bus"
  | "var-review"
  | "counter-attack"
  | "substitution"
  | "formation-change"
  | "super-sub"
  | "signing"
  | "red-card"
  | "extra-time"
  | "pressing"
  | "managers-tip";


export interface PlayerState {
  name: string;
  kind: "human" | "bot";
  botId?: string;
  club: string | null;
  form: number;
  /** Form boost (handicap): the fraction of a Form point carried to the next right answer. */
  formCarry?: number;
  /** Own moves left before each power-up can be used again. 0 = ready. */
  cooldowns: Record<PowerUpId, number>;
  /** Moves made since the last question (a Set piece question fires on the 5th quiet move). */
  kickoffCount: number;
  rightStreak: number;
  wrongStreak: number;
  clockMs: number | null;
}

export interface Frozen {
  square: string;
  owner: Color;
  reason: "booked" | "foul";
}

export type TurnStep =
  /** A normal turn. */
  | "normal"
  /** Free Kick: an extra move that can't capture or give check. */
  | "free-kick"
  /** The second move of Extra Time: can't capture or give check. */
  | "extra-time";

export interface MoveRecord {
  color: Color;
  uci: string;
  san: string;
  step: TurnStep;
}

export interface Snapshot {
  fen: string;
  hotSpots: string[];
  frozen: Frozen[];
  parkTheBus: Color | null;
  /** Pressing: this side used it, so the other side can only move backwards on its next turn. Missing in older saves. */
  pressing?: Color | null;
  captured: Record<Color, string[]>;
  history: MoveRecord[];
  repetition: Record<string, number>;
  lastMove: [string, string] | null;
  /** Both players as they were (VAR Review puts these back, apart from the clocks). */
  players: Record<Color, PlayerState>;
}

export type Outcome =
  | { kind: "checkmate"; winner: Color }
  | { kind: "resign"; winner: Color }
  | { kind: "timeout"; winner: Color }
  | { kind: "shootout"; winner: Color; score: Record<Color, number> }
  | { kind: "draw"; reason: DrawReason };

export type DrawReason = "stalemate" | "repetition" | "fifty-moves" | "insufficient" | "agreement" | "timeout-insufficient";

export interface GameOptions {
  mode: "bot" | "local" | "online";
  /** Online matches only: played live, or taking turns over hours or days (see src/online). */
  online?: "live" | "turns";
  trivia: boolean;
  timed: boolean;
  /** Minutes on each clock in a timed game (default 10). */
  minutes?: number;
  chess960: boolean;
  position: number;
  /** Pass and Play only: piece odds and a Form boost for the weaker player. */
  handicap?: Handicap | null;
  /**
   * "No power-up limits": power-ups don't stop you capturing on the same turn, and Extra Time's moves can
   * capture and check. Off unless someone turns it on (Freddie, 2026-12-27). Limits that keep the position
   * legal stay (a power-up still can't put a king in check while it's your move).
   */
  noLimits?: boolean;
}

export interface GameState {
  options: GameOptions;
  fen: string;
  players: Record<Color, PlayerState>;
  hotSpots: string[];
  frozen: Frozen[];
  /** The side whose back two ranks are protected during the opponent's next turn. */
  parkTheBus: Color | null;
  /** Pressing: this side used it, so the other side can only move backwards on its next turn. Missing in older saves. */
  pressing?: Color | null;
  /** Pieces of each colour that have been captured, as role letters. */
  captured: Record<Color, string[]>;
  history: MoveRecord[];
  repetition: Record<string, number>;
  lastMove: [string, string] | null;
  step: TurnStep;
  /** Extra Time used this turn: the same player moves again after this move. */
  extraTimePending: boolean;
  /** A power-up (or chess hint) has been used this turn. */
  powerUsed: boolean;
  powerUsedId: PowerUpId | null;
  /** Counter-Attack: this pawn may move two squares this turn. */
  counterAttack: string | null;
  /** Snapshots taken before each normal move, for VAR Review. */
  snapshots: Array<{ color: Color; snap: Snapshot }>;
  outcome: Outcome | null;
  /** A draw that will go to a Penalty Shootout (trivia games only). */
  pendingDraw: DrawReason | null;
  log: string[];
  /** Everything that happened, frame by frame, for the replay (see replay.ts). Missing in matches saved before replays. */
  replay?: ReplayFrame[];
}

/** One moment of a finished match's replay: the board after it, and what happened. */
export interface ReplayFrame {
  kind: "start" | "move" | "power" | "answer" | "whoami" | "kick" | "end";
  /** The position after this moment. */
  fen: string;
  last?: [string, string];
  /** Who did it (none for kick-off and full time). */
  color?: Color;
  /** One line: "12. Nxe5", "Red Card on e5", "Right answer: Highlight". */
  text: string;
  /** More about it: the question asked, the power-up's effect. */
  detail?: string;
  /** A right answer or a scored penalty (true), a wrong one or a miss (false). */
  good?: boolean;
  /** Each side's Form after this moment: [white, black]. */
  form: [number, number];
  /** Moves played so far (half-moves). */
  ply: number;
}

/** What a move triggered, decided after the move is played. */
export type Trigger =
  | { kind: "none" }
  | { kind: "promotion"; role: PromoRole; square: string; bonus: boolean }
  | { kind: "hot-spot"; square: string }
  | { kind: "capture" }
  | { kind: "set-piece" };
