// The daily puzzle: one chess position and one trivia question a day, the same for everyone,
// with a streak for playing every day.
//
// There's no server, so the day's puzzle comes from the date: day 1 was 26 December 2026, and
// day N uses the Nth puzzle in data/daily-puzzles.json and the Nth question id in
// data/daily-questions.json. Both lists are append-only, so adding questions to the bank (or
// puzzles to the list) never changes a day that's already been played.

import { Chess } from "chessops/chess";
import { makeFen, parseFen } from "chessops/fen";
import { parseUci } from "chessops/util";
import { shuffleOptions } from "./trivia";
import { importWithRetry } from "./bots";
import type { Color, Question } from "./types";

export interface DailyPuzzle {
  /** The position, solver to move. */
  fen: string;
  /** The solution in UCI: solver, reply, solver, ... ending on the solver's move. */
  moves: string[];
  /** Mate, win material, or ("advantage") a forced line to a winning position. */
  kind: "mate" | "material" | "advantage";
  /** Solver moves in the line. */
  length: number;
}

export interface DailyData {
  puzzles: DailyPuzzle[];
  questions: string[];
}

/** Day 1 of the daily puzzle (local date). */
const FIRST_DAY = Date.UTC(2026, 11, 26);
const DAY_MS = 86_400_000;

/** The daily puzzle's number for a local date: 1 on 26 December 2026. Changes at local midnight. */
export function dayNumber(date: Date = new Date()): number {
  return Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - FIRST_DAY) / DAY_MS) + 1;
}

/** The local date of a daily puzzle number. */
export function dateOf(day: number): Date {
  const d = new Date(FIRST_DAY + (day - 1) * DAY_MS);
  return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

/** Time until the next puzzle (local midnight), in ms. */
export function msToNext(now: Date = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return next.getTime() - now.getTime();
}

export function loadDailyData(): Promise<DailyData> {
  return importWithRetry(() => Promise.all([import("../../data/daily-puzzles.json"), import("../../data/daily-questions.json")]))
    .then(([p, q]) => ({ puzzles: p.default.puzzles as DailyPuzzle[], questions: q.default.ids as string[] }));
}

/** Wraps round when the list runs out (after a year or so), so there's always a puzzle. */
const nth = <T>(list: T[], day: number): T => list[(((day - 1) % list.length) + list.length) % list.length];

export function puzzleFor(data: DailyData, day: number): DailyPuzzle {
  return nth(data.puzzles, day);
}

/** A small seeded random number generator, so everyone sees the options in the same order. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * The day's question, with its options in the same order for everyone. If the planned question
 * has gone from the bank, a stand-in is picked from the date instead.
 */
export function questionFor(data: DailyData, day: number, bank: Question[]): Question | null {
  const general = bank.filter((q) => !q.club && q.verified);
  if (!general.length) return null;
  const id = nth(data.questions, day);
  const q = general.find((x) => x.id === id) ?? general[Math.floor(seeded(day)() * general.length)];
  return shuffleOptions(q, seeded(day * 7919));
}

// ---------------------------------------------------------------- the puzzle board

export const turnOfFen = (fen: string): Color => (fen.split(" ")[1] === "b" ? "black" : "white");

/** Plays a UCI move on a FEN; null if it isn't legal. */
export function applyUci(fen: string, uci: string): string | null {
  const pos = Chess.fromSetup(parseFen(fen).unwrap()).unwrap();
  const move = parseUci(uci);
  if (!move || !pos.isLegal(move)) return null;
  pos.play(move);
  return makeFen(pos.toSetup());
}

export function isMate(fen: string): boolean {
  return Chess.fromSetup(parseFen(fen).unwrap()).unwrap().isCheckmate();
}

/** Legal destinations for each piece of the side to move, as square names. */
export function legalDests(fen: string): Map<string, string[]> {
  const pos = Chess.fromSetup(parseFen(fen).unwrap()).unwrap();
  const out = new Map<string, string[]>();
  const name = (sq: number) => "abcdefgh"[sq & 7] + String((sq >> 3) + 1);
  for (const [from, set] of pos.allDests()) {
    const to = [...set].map(name);
    if (to.length) out.set(name(from), to);
  }
  return out;
}

/**
 * Checks the solver's move against the line. `step` is the index in `moves` of the expected move.
 * A promotion is completed from the line; on the last move any checkmate counts too.
 * Returns the UCI that was played, or null if the move is wrong.
 */
export function checkMove(puzzle: DailyPuzzle, fen: string, step: number, from: string, to: string): string | null {
  const want = puzzle.moves[step];
  if (want && want.slice(0, 4) === from + to) return want;
  const last = step === puzzle.moves.length - 1;
  if (last && puzzle.kind === "mate") {
    for (const uci of [from + to, from + to + "q"]) {
      const next = applyUci(fen, uci);
      if (next && isMate(next)) return uci;
    }
  }
  return null;
}

export function puzzleTitle(p: DailyPuzzle): string {
  const side = turnOfFen(p.fen) === "white" ? "White" : "Black";
  if (p.kind === "mate") return p.length === 1 ? `${side} to play: mate in one` : `${side} to play: mate in ${p.length}`;
  if (p.kind === "material") return `${side} to play and win material`;
  return p.length === 1 ? `${side} to play: find the winning move` : `${side} to play: find the winning line`;
}

// ---------------------------------------------------------------- results and the streak

export interface DayResult {
  /** Wrong moves tried on the puzzle. */
  misses: number;
  /** Hints taken: each shows the piece to move, then the move, one step at a time. */
  hints?: number;
  /** "solved" once the line is played out, "shown" if the answer was revealed. */
  chess?: "solved" | "shown";
  /** The option picked (in the day's order), and whether it was right. */
  choice?: number;
  right?: boolean;
}

export interface DailyRecord {
  days: Record<number, DayResult>;
  best: number;
}

const KEY = "cft.daily.v1";

function store(): Storage | undefined {
  try { return window.localStorage; } catch { return undefined; }
}

export function loadDaily(storage: Storage | undefined = store()): DailyRecord {
  try {
    const raw = JSON.parse(storage?.getItem(KEY) ?? "null") as DailyRecord | null;
    if (raw && typeof raw === "object" && raw.days) return { days: raw.days, best: raw.best ?? 0 };
  } catch { /* fall through */ }
  return { days: {}, best: 0 };
}

export function saveDaily(r: DailyRecord, storage: Storage | undefined = store()): void {
  try { storage?.setItem(KEY, JSON.stringify(r)); } catch { /* private mode: no streak */ }
}

/** Both halves played. */
export const isDone = (r: DayResult | undefined): boolean => !!r?.chess && r.choice !== undefined;

/**
 * Days in a row with the daily finished, counting back from today. If today's isn't done yet
 * the streak from yesterday still stands (you've until midnight to keep it).
 */
export function streakOf(r: DailyRecord, today: number): number {
  let day = isDone(r.days[today]) ? today : today - 1;
  let n = 0;
  while (isDone(r.days[day])) { n++; day--; }
  return n;
}

/** Updates one day's result, keeping the best streak, and saves. */
export function recordDay(r: DailyRecord, day: number, patch: Partial<DayResult>, storage?: Storage): DailyRecord {
  const days = { ...r.days, [day]: { ...(r.days[day] ?? { misses: 0 }), ...patch } };
  // Keep about a year and a bit, so storage stays small.
  for (const k of Object.keys(days)) if (Number(k) < day - 400) delete days[Number(k)];
  const next: DailyRecord = { days, best: r.best };
  next.best = Math.max(r.best, streakOf(next, day));
  saveDaily(next, storage);
  return next;
}

/** "Daily #12" summary for sharing with a mate. */
export function shareText(day: number, res: DayResult, streak: number, gameName: string): string {
  const hints = res.hints ?? 0;
  const chess = res.chess === "shown" ? "♟️ ❌ shown the answer"
    : `♟️ ✅ ${[hints ? `${hints} hint${hints === 1 ? "" : "s"}` : "no hints", res.misses ? `${res.misses} wrong move${res.misses === 1 ? "" : "s"}` : "first go"].join(", ")}`;
  const quiz = res.right ? "⚽ ✅ right" : "⚽ ❌ wrong";
  return `${gameName} Daily #${day}\n${chess}\n${quiz}\n🔥 ${streak}-day streak`;
}
