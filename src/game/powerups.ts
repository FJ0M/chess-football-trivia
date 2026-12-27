// Power-up and chess hint definitions. Prices were rebalanced after
// playtest round 3 (see docs/game-design.md); tune further in playtesting.

import type { PowerUpId } from "./types";

export type TargetKind =
  | "none"
  /** An enemy piece that isn't the king. */
  | "enemy-piece"
  | "enemy-pawn"
  | "own-pawn"
  /** An empty square on your own 2nd rank. */
  | "own-second-rank"
  /** An empty square on your own back rank. */
  | "own-back-rank"
  /** Two of your own pieces, not the king. */
  | "two-own-pieces";

export interface PowerUpDef {
  id: PowerUpId;
  name: string;
  kind: "football" | "chess" | "hint";
  cost: number;
  cooldown: number;
  effect: string;
  rule?: string;
  target: TargetKind;
  /** Only shown in timed games. */
  timedOnly?: boolean;
  /** Needs the chess engine. */
  engine?: boolean;
  /** Rough board value, 1 to 5 stars (about 1 star per half-pawn to pawn of advantage). */
  stars: 1 | 2 | 3 | 4 | 5;
}

export const POWER_UPS: PowerUpDef[] = [
  { id: "fergie-time", name: "Fergie Time", kind: "football", cost: 2, cooldown: 8, stars: 2, effect: "Adds a tenth of your starting time to your clock", target: "none", timedOnly: true },
  { id: "tactical-foul", name: "Tactical Foul", kind: "football", cost: 5, cooldown: 10, stars: 2, effect: "Freeze one enemy piece for their next turn", rule: "Not the king, the queen, or a piece giving check. Your move this turn can't capture", target: "enemy-piece" },
  { id: "park-the-bus", name: "Park the Bus", kind: "football", cost: 2, cooldown: 6, stars: 1, effect: "Pieces on your back two ranks can't be captured next turn", rule: "Not while in check", target: "none" },
  { id: "var-review", name: "VAR Review", kind: "chess", cost: 6, cooldown: 15, stars: 5, effect: "Undo your last move and the opponent's reply", rule: "Form, cooldowns, streaks and freezes go back too, and the cost comes out of the Form you had before that move", target: "none" },
  { id: "counter-attack", name: "Counter-Attack", kind: "chess", cost: 3, cooldown: 8, stars: 1, effect: "One pawn moves two squares from anywhere", rule: "Path must be clear; can't reach the 7th rank or skip past an enemy pawn", target: "own-pawn" },
  { id: "substitution", name: "Back from Injury", kind: "chess", cost: 4, cooldown: 12, stars: 3, effect: "Bring a captured pawn back on your 2nd rank", rule: "Your move this turn can't capture", target: "own-second-rank" },
  { id: "formation-change", name: "Formation Change", kind: "chess", cost: 6, cooldown: 12, stars: 2, effect: "Swap two of your pieces (not the king)", rule: "Not while in check, not a frozen piece, no pawn past its 5th rank, and can't give check. Your move this turn can't capture", target: "two-own-pieces" },
  { id: "super-sub", name: "Super-Sub", kind: "football", cost: 7, cooldown: 15, stars: 4, effect: "Upgrade a pawn to a knight", rule: "Your move this turn can't capture", target: "own-pawn" },
  // Deadline Day (Freddie, 2026-12-26): a brand-new piece for 10 Form. A bishop since Ryan's feedback (2026-12-27).
  { id: "signing", name: "Deadline Day", kind: "football", cost: 10, cooldown: 20, stars: 5, effect: "Sign a new bishop onto an empty square on your back rank", rule: "It can't land giving check, and your move this turn can't capture", target: "own-back-rank" },
  { id: "red-card", name: "Red Card", kind: "football", cost: 5, cooldown: 15, stars: 3, effect: "Send off one enemy pawn", rule: "Not a pawn on its 6th or 7th rank. Your move this turn can't capture", target: "enemy-pawn" },
  // Pressing (Ryan's idea, 2026-12-27). It lifts when they're in check or have no backward move, so it can never cause a mate or stalemate.
  { id: "pressing", name: "Pressing", kind: "football", cost: 6, cooldown: 14, stars: 4, effect: "On their next turn, the opponent can only move pieces backwards", rule: "Lifted if they're in check or have no backward move. Your move this turn can't capture", target: "none" },
  { id: "extra-time", name: "Extra Time", kind: "chess", cost: 6, cooldown: 14, stars: 3, effect: "The piece you move gets a second move this turn", rule: "Neither move can capture, and the second can't give check", target: "none" },
  { id: "managers-tip", name: "Manager's Tip", kind: "hint", cost: 4, cooldown: 10, stars: 2, effect: "Shows the best move", target: "none", engine: true },
];

export const POWER_UP_BY_ID = Object.fromEntries(POWER_UPS.map((p) => [p.id, p])) as Record<PowerUpId, PowerUpDef>;

/**
 * Cooldowns at the start of a game: every power-up starts locked for half its cooldown
 * (rounded up), so there's something to spend Form on in the opening (review, 2026-11-14).
 */
export const START_COOLDOWN_SHARE = 0.5;
export function startingCooldowns(): Record<PowerUpId, number> {
  return Object.fromEntries(POWER_UPS.map((p) => [p.id, Math.ceil(p.cooldown * START_COOLDOWN_SHARE)])) as Record<PowerUpId, number>;
}

export const FORM_CAP = 12;

/** Clock lengths offered on the setup screen, in minutes each. */
export const TIME_CONTROLS = [3, 5, 10, 15, 30] as const;
export const DEFAULT_MINUTES = 10;

/** Fergie Time adds a tenth of the starting clock, rounded to 5 seconds: 3 min gets 20s, 10 min gets 1:00, 30 min gets 3:00. */
export function fergieMs(minutes: number = DEFAULT_MINUTES): number {
  return Math.max(5000, Math.round((minutes * 60_000 * 0.1) / 5000) * 5000);
}

export function fmtSeconds(ms: number): string {
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s} seconds` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** A power-up's small print for this game: "No power-up limits" takes the capture and check limits out. */
export function powerRule(game: { options: { noLimits?: boolean } }, def: PowerUpDef): string | undefined {
  if (!def.rule || !game.options.noLimits) return def.rule;
  if (def.id === "extra-time") return undefined;
  return def.rule.replace(/(\.\s*|,\s*and\s*)?[Yy]our move this turn can't capture/, "").trim() || undefined;
}
