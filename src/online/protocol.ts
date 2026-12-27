// What the online server (server/, a Cloudflare Durable Object per match) and the app say to
// each other. The server runs the match engine (step() in match.ts) and keeps the answers:
// each player gets a copy of the match with nothing in it they shouldn't see yet.

import type { Action, Effect, Match } from "../game/match";
import type { Color, GameOptions } from "../game/types";
import { boardFrames } from "../game/replay";

/** Live: both on at once, with clocks if they like. Turns: a move whenever you're free, over hours or days. */
export type OnlineKind = "live" | "turns";

/** The match settings the person who makes the invite picks. */
export interface OnlineSettings {
  kind: OnlineKind;
  trivia: boolean;
  /** Live only: a chess clock. */
  timed: boolean;
  minutes: number;
  chess960: boolean;
  position: number;
  /** "No power-up limits" (GameOptions.noLimits): one setting for both players. Missing in older matches. */
  noLimits?: boolean;
}

export interface CreateRequest {
  settings: OnlineSettings;
  side: Color | "random";
  name: string;
  club: string | null;
  /** Question ids this player has already had on their phone, so they don't come up again. */
  seen: string[];
}
export interface CreateReply { id: string; token: string; color: Color }

export interface JoinRequest { name: string; club: string | null; seen: string[] }
export type JoinReply = { token: string; color: Color };

/** What anyone with the invite link can see before joining. */
export interface RoomInfo {
  id: string;
  kind: OnlineKind;
  settings: OnlineSettings;
  host: { name: string; club: string | null; color: Color };
  /** Someone has already taken the second seat. */
  full: boolean;
}

/** One player's view of their match, for the games list. */
export interface RoomStatus {
  kind: OnlineKind;
  you: Color;
  opponent: string | null;
  /** It's your move (or your question, or your penalty). */
  yourMove: boolean;
  over: boolean;
  /** The running score with this opponent (all your online matches under these names). */
  h2h?: HeadToHead | null;
  /** Won, lost or drawn, from your side, once it's over. */
  result?: "won" | "lost" | "drawn";
  moves: number;
  updatedAt: number;
}

// ---------------------------------------------------------------- the socket

export type ClientMessage =
  | { t: "act"; a: Action }
  /** The engine on this phone answered a Manager's Tip. */
  | { t: "lookup"; best: string | null | "error" }
  /** Offer a draw, or answer your mate's offer. */
  | { t: "draw"; op: "offer" | "accept" | "decline" }
  /** At full time: play again, colours swapped. */
  | { t: "rematch" }
  | { t: "ping" };

export interface View {
  you: Color;
  kind: OnlineKind;
  /** Null until the second player joins. */
  match: Match | null;
  /** Who has the game open right now. */
  connected: Record<Color, boolean>;
  /** Clocks and question timers are running (live: both connected; turns: whoever's turn it is is there). */
  running: boolean;
  /** The server's clock when this was sent (question timers count from server times). */
  serverNow: number;
  /** Who has offered a draw that hasn't been answered. */
  drawOffer: Color | null;
  /** At full time: who has asked for a rematch. */
  rematchWant: Color[];
  /** The rematch is on: your seat in it. */
  rematch: { id: string; token: string; color: Color } | null;
  /** Every online match between these two names so far (this one counts at full time). */
  h2h: HeadToHead | null;
}

/** Wins each and draws, from your side. */
export interface HeadToHead { you: number; them: number; draws: number }

/**
 * The running score between two players, kept by the server. There are no accounts, so the two
 * are recognised by their names (capitals and spaces don't matter): play under the same names and
 * the score carries on, whichever phone or browser you use.
 */
export interface Tally { wins: Record<string, number>; draws: number; at: number }

/** The key for two players' score: both names, folded, in order. */
export function pairKey(a: string, b: string): string {
  return [a, b].map(foldName).sort().join("\n");
}
export function foldName(s: string): string {
  return s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
}
/** Adds a finished match to the score. */
export function addResult(t: Tally | null, a: string, b: string, winner: string | null, now: number): Tally {
  const out: Tally = { wins: { ...(t?.wins ?? {}) }, draws: t?.draws ?? 0, at: now };
  for (const n of [a, b]) out.wins[foldName(n)] ??= 0;
  if (winner) out.wins[foldName(winner)]++;
  else out.draws++;
  return out;
}
export function fromSide(t: Tally | null, you: string, them: string): HeadToHead | null {
  if (!t) return null;
  return { you: t.wins[foldName(you)] ?? 0, them: t.wins[foldName(them)] ?? 0, draws: t.draws };
}

export type ServerMessage =
  | { t: "state"; view: View; fx: Effect[] }
  /** Your Manager's Tip: ask the engine on your phone. */
  | { t: "lookup"; e: Extract<Effect, { kind: "lookup" }> }
  | { t: "error"; message: string }
  | { t: "pong" };

/** The actions a player may send (the rest come from the server's own clock or the bots). */
export const PLAYER_ACTIONS: ReadonlySet<Action["type"]> = new Set<Action["type"]>([
  "move", "power", "target", "skip-extra", "pick", "answer", "next-clue", "guess", "promote", "continue", "kick", "resign",
]);

/** The GameOptions an online match plays with. Taking turns has no chess clock. */
export function onlineOptions(s: OnlineSettings): GameOptions {
  return {
    mode: "online", online: s.kind, trivia: s.trivia, timed: s.kind === "live" && s.timed, minutes: s.minutes,
    chess960: s.chess960, position: s.position, handicap: null, noLimits: s.trivia && !!s.noLimits,
  };
}

/**
 * The match as one player may see it: no right answer while a question, "Who am I?" or penalty
 * is still open, no clues that haven't been read out, and until full time only the board part
 * of the replay (the positions to flick back through, without the questions' details).
 */
export function redact(m: Match, viewer?: Color): Match {
  const p = m.phase;
  let phase = p;
  // Your mate's question: you see it, and then only whether they got it right, never what they picked
  // (or the right answer, which would give away their pick when they were right). Freddie, 2026-12-27.
  if (p.kind === "result" && viewer && p.color !== viewer) {
    const lines = p.lines.filter((l) => !l.startsWith('"'));
    phase = { ...p, lines, options: [], answer: -1, choice: null, explanation: undefined, next: { ...p.next, replay: undefined } };
    return finish(m, phase);
  }
  if (p.kind === "question") phase = { ...p, q: { ...p.q, answer: -1, explanation: undefined, source: undefined } };
  else if (p.kind === "shootout" && p.choice === null) phase = { ...p, q: { ...p.q, answer: -1, explanation: undefined, source: undefined } };
  else if (p.kind === "whoami") {
    phase = { ...p, set: { id: p.set.id, clues: p.set.clues.slice(0, p.clues), options: [], answer: -1, club: p.set.club, verified: true } };
  } else if (p.kind === "result") phase = { ...p, next: { ...p.next, replay: undefined } };
  return finish(m, phase);
}

function finish(m: Match, phase: Match["phase"]): Match {
  const game = m.game.outcome ? m.game : { ...m.game, replay: m.game.replay && boardFrames(m.game.replay).map((f) => ({ ...f, detail: undefined })) };
  return { ...m, phase, game };
}

/** True when a change to the match is only the clocks running down (so it needn't be sent: each phone runs the clock itself). */
export function onlyClocks(a: Match, b: Match): boolean {
  if (a === b) return true;
  if (a.phase !== b.phase || a.note !== b.note || a.overlay !== b.overlay || a.runs !== b.runs || a.ebk !== b.ebk) return false;
  const ga = a.game, gb = b.game;
  if (ga === gb) return true;
  for (const k of Object.keys(gb) as (keyof typeof gb)[]) {
    if (k === "players") continue;
    if (ga[k] !== gb[k]) return false;
  }
  for (const c of ["white", "black"] as Color[]) {
    const pa = ga.players[c], pb = gb.players[c];
    if (pa === pb) continue;
    for (const k of Object.keys(pb) as (keyof typeof pb)[]) if (k !== "clockMs" && pa[k] !== pb[k]) return false;
  }
  return true;
}
