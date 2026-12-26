// Match replay: every moment of a match (moves, power-ups, questions, penalties) is kept
// as a frame on the game, so a finished match can be stepped through afterwards. The last
// REPLAY_MAX replays are kept on this device, next to Game history (matched by `at`).
//
// "Where it turned": each position gets a score for who was on top on the board (the
// engine's, or the material count until the engine has looked), turned into White's
// chance of winning. The moments that moved it most are the turning points.

import { opposite } from "chessops/util";
import { DRAW_WORDS } from "./history";
import { materialCp } from "./material";
import { POWER_UP_BY_ID } from "./powerups";
import { ROLE_NAME, positionOf } from "./rules";
import type { Effect, Match } from "./match";
import type { Color, GameState, Outcome, ReplayFrame } from "./types";

// ---------------------------------------------------------------- recording

const form = (g: GameState): [number, number] => [g.players.white.form, g.players.black.form];

function frame(g: GameState, kind: ReplayFrame["kind"], text: string, extra: Partial<ReplayFrame> = {}): ReplayFrame {
  return { kind, fen: g.fen, ...(g.lastMove ? { last: [...g.lastMove] as [string, string] } : {}), text, form: form(g), ply: g.history.length, ...extra };
}

/** "12. Nf3" or "12… Nxe5", with a tag for a Free Kick or Extra Time move. */
export function moveLabel(g: GameState): string {
  const n = g.history.length;
  const h = g.history[n - 1];
  if (!h) return "";
  const num = Math.ceil(n / 2);
  const tag = h.step === "free-kick" ? " (Free Kick)" : h.step === "extra-time" ? " (Extra Time)" : "";
  return `${num}${h.color === "white" ? "." : "\u2026"} ${h.san}${tag}`;
}

/** The full-time line: "Checkmate! Freddie wins.", "It's a draw (stalemate)." */
export function outcomeText(game: GameState, o: Outcome): string {
  const n = (c: Color) => game.players[c].name;
  // "You win", not "You wins".
  const wins = (c: Color) => `${n(c)} ${n(c).trim().toLowerCase() === "you" ? "win" : "wins"}`;
  switch (o.kind) {
    case "checkmate": return `Checkmate! ${wins(o.winner)}.`;
    case "resign": return `${wins(o.winner)} by resignation.`;
    case "timeout": return `${wins(o.winner)} on time.`;
    case "shootout": return `${wins(o.winner)} the Penalty Shootout ${o.score[o.winner]}-${o.score[opposite(o.winner)]}.`;
    case "draw": return `It's a draw (${DRAW_WORDS[o.reason] ?? o.reason}).`;
  }
}

/** The frames one step of the match engine adds, from the match before and after it and the step's effects. */
export function framesFor(before: Match, after: Match, fx: Effect[]): ReplayFrame[] {
  const g = after.game;
  const out: ReplayFrame[] = [];
  const events = fx.flatMap((e) => (e.kind === "event" ? [e.event] : []));
  const name = (c: Color) => g.players[c].name;
  for (const e of events) {
    if (e.kind === "move") {
      const extras = [
        e.captured ? `took a ${ROLE_NAME[e.captured] ?? "piece"}` : "",
        events.some((x) => x.kind === "hot-spot") ? "landed on a Hot Spot" : "",
        events.some((x) => x.kind === "checkmate") ? "checkmate" : e.check ? "check" : "",
      ].filter(Boolean);
      out.push(frame(g, "move", moveLabel(g), { color: e.color, detail: `${name(e.color)}${extras.length ? `: ${extras.join(", ")}` : ""}` }));
    } else if (e.kind === "power") {
      const def = POWER_UP_BY_ID[e.power];
      const on = e.square ? ` on ${e.square}${e.square2 ? ` and ${e.square2}` : ""}` : "";
      out.push(frame(g, "power", `${name(e.color)}: ${def?.name ?? e.power}${on}`, { color: e.color, detail: after.note || def?.effect }));
    } else if (e.kind === "answer" && before.phase.kind === "question" && after.phase.kind === "result") {
      const p = before.phase, r = after.phase;
      const tail = r.lines.length ? `${/[!?.]$/.test(r.title) ? "" : "."} ${r.lines.join(", ")}` : "";
      out.push(frame(g, "answer", `${r.title}${tail}`, {
        color: e.color, good: e.correct, detail: `${p.label}. ${p.q.question} Answer: ${p.q.options[p.q.answer]}`,
      }));
    } else if (e.kind === "whoami" && after.phase.kind === "result") {
      const r = after.phase;
      out.push(frame(g, "whoami", `Who am I? ${r.title}`, { color: e.color, good: e.correct, detail: [`It was ${r.options[0]}.`, ...r.lines].join(" ") }));
    }
  }
  // A penalty taken (the shootout doesn't change the game, only the phase).
  const bk = before.phase.kind === "shootout" ? before.phase.kicks.length : 0;
  if (after.phase.kind === "shootout" && after.phase.kicks.length > bk) {
    const p = after.phase;
    const k = p.kicks[p.kicks.length - 1];
    const tally = (c: Color) => p.kicks.filter((x) => x.color === c && x.scored).length;
    out.push(frame(g, "kick", `Penalty: ${name(k.color)} ${k.scored ? "scores" : "misses"} (${tally("white")}-${tally("black")})`, {
      color: k.color, good: k.scored, detail: `${p.q.question} Answer: ${p.q.options[p.q.answer]}`,
    }));
  }
  if (g.outcome && !before.game.outcome) out.push(frame(g, "end", `Full time. ${outcomeText(g, g.outcome)}`));
  return out;
}

/**
 * The match after a step, with its replay up to date. The replay is carried over from the
 * match before the step, because some rules put back an older game (a question's result,
 * VAR Review) that doesn't have the latest frames.
 */
export function withReplay(before: Match, after: Match, fx: Effect[]): Match {
  const added = framesFor(before, after, fx);
  const log = before.game.replay;
  if (!added.length && after.game.replay === log) return after;
  const next = added.length ? [...(log ?? [startFrame(before.game)]), ...added] : log;
  return { ...after, game: { ...after.game, replay: next } };
}

/** The first frame: kick-off, or for a match saved before replays existed, where it was picked up. */
export function startFrame(g: GameState): ReplayFrame {
  return frame(g, "start", g.history.length ? "Picked up a saved match (earlier moves weren't kept)" : "Kick-off");
}

// ---------------------------------------------------------------- looking back mid-match

/**
 * The positions a player can flick back through during a match: kick-off, then every move
 * and every power-up that changed the board (questions and penalties don't move a piece).
 */
export function boardFrames(frames: ReplayFrame[] | undefined): ReplayFrame[] {
  const out: ReplayFrame[] = [];
  for (const f of frames ?? []) {
    if (f.kind !== "start" && f.kind !== "move" && f.kind !== "power") continue;
    if (f.kind !== "start" && out.length && out[out.length - 1].fen === f.fen) continue;
    out.push(f);
  }
  return out;
}

// ---------------------------------------------------------------- where it turned

export const MATE_CP = 100000;

/** White's chance of winning from a score in centipawns (the curve Lichess uses), 0 to 1. */
export function winChance(cp: number): number {
  return 1 / (1 + Math.exp(-0.00368208 * cp));
}

/** A quick score for a position with no engine: mate and stalemate, else the material count. White's view, centipawns. */
export function staticCp(fen: string): number {
  try {
    const pos = positionOf(fen);
    if (pos.isCheckmate()) return pos.turn === "white" ? -MATE_CP : MATE_CP;
    if (pos.isStalemate()) return 0;
  } catch { /* fall through */ }
  return materialCp(fen);
}

/** White's chance of winning at each frame. `cp[i]` is the engine's score, or null to use the static one. */
export function edgeLine(frames: ReplayFrame[], cp: Array<number | null | undefined>): number[] {
  return frames.map((f, i) => winChance(cp[i] ?? staticCp(f.fen)));
}

export interface TurningPoint {
  /** The frame it happened on. */
  index: number;
  /** Who it went for. */
  side: Color;
  /** White's chance before and after, 0 to 1. */
  from: number;
  to: number;
}

/** Smallest swing in White's chance of winning that counts as a turning point. */
export const TURN_MIN = 0.15;

/**
 * The moments that swung the game most (up to `max`, in match order): board changes that
 * moved White's chance of winning by at least TURN_MIN. A shootout's winning penalty is
 * always one.
 */
export function turningPoints(frames: ReplayFrame[], edge: number[], max = 4): TurningPoint[] {
  const swings: Array<TurningPoint & { size: number }> = [];
  for (let i = 1; i < frames.length; i++) {
    if (frames[i].fen === frames[i - 1].fen) continue;
    const d = edge[i] - edge[i - 1];
    if (Math.abs(d) >= TURN_MIN) swings.push({ index: i, side: d > 0 ? "white" : "black", from: edge[i - 1], to: edge[i], size: Math.abs(d) });
  }
  const top = swings.sort((a, b) => b.size - a.size).slice(0, max);
  const kicks = frames.map((f, i) => [f, i] as const).filter(([f]) => f.kind === "kick");
  const end = frames[frames.length - 1];
  if (kicks.length && end?.kind === "end") {
    const [k, i] = kicks[kicks.length - 1];
    if (k.color) top.push({ index: i, side: k.good ? k.color : opposite(k.color), from: edge[i], to: edge[i], size: 0 });
  }
  return top.sort((a, b) => a.index - b.index).map(({ size: _size, ...t }) => t);
}

// ---------------------------------------------------------------- storage

export interface SavedReplay {
  /** The Game history entry's `at`. */
  at: string;
  names: Record<Color, string>;
  /** vs bot: the human's colour (the board faces them). */
  you?: Color;
  chess960: boolean;
  /** "Won by checkmate", as Game history says it. */
  result: string;
  frames: ReplayFrame[];
}

const KEY = "cft.replays.v1";
/** Replays kept on the device, newest first (a long match is around 30 KB). */
export const REPLAY_MAX = 20;

type Store = Pick<Storage, "getItem" | "setItem">;
function safeStorage(): Store | undefined {
  try { return window.localStorage; } catch { return undefined; }
}

export function loadReplays(storage: Store | undefined = safeStorage()): SavedReplay[] {
  try {
    const raw = JSON.parse(storage?.getItem(KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((r) => r && typeof r.at === "string" && Array.isArray(r.frames) && r.frames.length) : [];
  } catch { return []; }
}

export function findReplay(at: string, storage: Store | undefined = safeStorage()): SavedReplay | null {
  return loadReplays(storage).find((r) => r.at === at) ?? null;
}

/** Keeps a finished match's replay, newest first. If storage is full, drops the oldest until it fits. */
export function saveReplay(r: SavedReplay, storage: Store | undefined = safeStorage()): void {
  let list = [r, ...loadReplays(storage).filter((x) => x.at !== r.at)].slice(0, REPLAY_MAX);
  while (list.length) {
    try { storage?.setItem(KEY, JSON.stringify(list)); return; } catch { list = list.slice(0, -1); }
  }
}

export function clearReplays(storage: Store | undefined = safeStorage()): void {
  try { storage?.setItem(KEY, "[]"); } catch { /* ignore */ }
}
