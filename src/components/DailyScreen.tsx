// The daily puzzle screen: today's chess position, then today's question, then the streak.

import { useEffect, useMemo, useRef, useState } from "react";
import { loadGeneral } from "virtual:questions";
import { GAME_NAME, ScreenHead } from "./Menus";
import { FILES, MarkerArrow, PieceArt, boardArray } from "./BoardArt";
import {
  applyUci, checkMove, dateOf, dayNumber, isDone, legalDests, loadDaily, loadDailyData, msToNext, puzzleFor, puzzleTitle, questionFor, recordDay,
  shareText, streakOf, turnOfFen, type DailyData, type DailyPuzzle, type DailyRecord, type DayResult,
} from "../game/daily";
import type { Question } from "../game/types";
import type { SfxName } from "../audio/sfx";

/** Wrong moves before "Show me" is offered. */
const SHOW_AFTER = 2;
const REPLY_MS = 550;

function useClock(ms: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), ms); return () => clearInterval(t); }, [ms]);
  return now;
}

function countdown(ms: number): string {
  const m = Math.ceil(ms / 60000);
  const h = Math.floor(m / 60);
  return h ? `${h}h ${m % 60}m` : `${m}m`;
}

function PuzzleBoard({ puzzle, styleId, step, fen, last, solved, hint, onMove }: {
  puzzle: DailyPuzzle; styleId: string; step: number; fen: string; last: [string, string] | null; solved: boolean;
  /** The hinted piece's square, and the square it goes to once the move is hinted too. */
  hint: { from: string; to?: string } | null;
  onMove: (from: string, to: string) => void;
}) {
  const [sel, setSel] = useState<string | null>(null);
  const solver = turnOfFen(puzzle.fen);
  const myTurn = !solved && step % 2 === 0 && step < puzzle.moves.length;
  const dests = useMemo(() => (myTurn ? legalDests(fen) : new Map<string, string[]>()), [fen, myTurn]);
  useEffect(() => setSel(null), [fen]);
  const board = boardArray(fen);
  const rows = solver === "white" ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const cols = solver === "white" ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
  const tap = (sq: string) => {
    if (!myTurn) return;
    if (sel && dests.get(sel)?.includes(sq)) { onMove(sel, sq); setSel(null); return; }
    setSel(dests.has(sq) ? (sel === sq ? null : sq) : null);
  };
  return (
    <div className={`daily-board style-${styleId}`}>
      <div className="board" role="grid" aria-label="Puzzle board">
        {rows.map((r) => cols.map((c) => {
          const sq = FILES[c] + (r + 1);
          const p = board[r][c];
          const isDest = !!sel && !!dests.get(sel)?.includes(sq);
          const cls = ["sq", (r + c) % 2 === 1 ? "l" : "", last && (last[0] === sq || last[1] === sq) ? "last" : "", sel === sq ? "sel" : "", hint?.from === sq ? "hint" : ""].join(" ");
          return (
            <button key={sq} type="button" className={cls} data-sq={sq} onClick={() => tap(sq)}
              aria-label={`${sq}${p ? ` ${p.color} ${p.role}` : ""}${hint?.from === sq ? " (hint: move this piece)" : ""}${hint?.to === sq ? " (hint: move it here)" : ""}${isDest ? (p ? " (can capture here)" : " (can move here)") : ""}`}>
              {p && <span className={`pc ${p.color === "white" ? "w" : "b"}`}><PieceArt role={p.role} /></span>}
              {isDest && <span className={p ? "dot cap" : "dot"} />}
              {c === cols[0] && <span className="coord rank" aria-hidden="true">{r + 1}</span>}
              {r === rows[7] && <span className="coord file" aria-hidden="true">{FILES[c]}</span>}
            </button>
          );
        }))}
        {hint?.to && <MarkerArrow from={hint.from} to={hint.to} orientation={solver} color="#ff2d95" id="daily-hint" outline />}
        {styleId === "tactics" && last && !hint?.to && <MarkerArrow from={last[0]} to={last[1]} orientation={solver} color="#fff7a8" id="daily-ah" />}
      </div>
    </div>
  );
}

export function DailyScreen({ styleId, play, onBack }: { styleId: string; play: (s: SfxName) => void; onBack: () => void }) {
  const now = useClock(30_000);
  // The day is fixed when the screen opens, so a puzzle in progress at midnight carries on.
  const [day] = useState(() => dayNumber());
  const [data, setData] = useState<DailyData | null>(null);
  const [bank, setBank] = useState<Question[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [rec, setRec] = useState<DailyRecord>(loadDaily);
  const res = rec.days[day];

  useEffect(() => {
    loadDailyData().then(setData, () => setFailed(true));
    loadGeneral().then(setBank, () => setFailed(true));
  }, []);

  const puzzle = data ? puzzleFor(data, day) : null;
  const question = useMemo(() => (data && bank ? questionFor(data, day, bank) : null), [data, bank, day]);

  // Where the puzzle is: the step is the index of the next move in the line.
  const [step, setStep] = useState(0);
  const [fen, setFen] = useState<string | null>(null);
  const [last, setLast] = useState<[string, string] | null>(null);
  const [miss, setMiss] = useState<string | null>(null);
  /** Hints shown for the current move: 0 none, 1 the piece, 2 the move. */
  const [hintLevel, setHintLevel] = useState(0);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  // A finished puzzle shows its final position; otherwise the start.
  useEffect(() => {
    if (!puzzle || fen) return;
    if (res?.chess) {
      let f = puzzle.fen;
      for (const m of puzzle.moves) f = applyUci(f, m) ?? f;
      const end = puzzle.moves[puzzle.moves.length - 1];
      setFen(f); setStep(puzzle.moves.length); setLast([end.slice(0, 2), end.slice(2, 4)]);
    } else setFen(puzzle.fen);
  }, [puzzle, fen, res?.chess]);

  const update = (patch: Parameters<typeof recordDay>[2]) => setRec((r) => recordDay(r, day, patch));

  /** Plays the line on from `from`: the opponent's reply, and on "Show me" the solver's moves too. */
  const playOut = (startFen: string, from: number, all: boolean) => {
    let f = startFen;
    let i = from;
    const next = () => {
      if (!puzzle || i >= puzzle.moves.length) return;
      if (!all && i % 2 === 0) return; // the solver's turn again
      const m = puzzle.moves[i];
      const fenBefore = f;
      f = applyUci(f, m) ?? f;
      i++;
      const at = i;
      const fenNow = f;
      setFen(fenNow); setStep(at); setLast([m.slice(0, 2), m.slice(2, 4)]);
      play(parseCapture(fenBefore, m) ? "capture" : "move");
      if (at >= puzzle.moves.length) { if (all) update({ chess: "shown" }); return; }
      later(next, all ? 700 : REPLY_MS);
    };
    later(next, all ? 300 : REPLY_MS);
  };

  const onMove = (from: string, to: string) => {
    if (!puzzle || !fen) return;
    const uci = checkMove(puzzle, fen, step, from, to);
    if (!uci) {
      setMiss(`Not that one. ${(res?.misses ?? 0) + 1 >= SHOW_AFTER ? "Try again, or see the answer." : "Have another look."}`);
      play("wrong");
      update({ misses: (res?.misses ?? 0) + 1 });
      return;
    }
    setMiss(null);
    setHintLevel(0);
    const next = applyUci(fen, uci)!;
    const target = parseCapture(fen, uci);
    setFen(next); setLast([from, to]); setStep(step + 1);
    play(target ? "capture" : "move");
    if (step + 1 >= puzzle.moves.length) {
      later(() => play("correct"), 250);
      update({ chess: "solved" });
      return;
    }
    playOut(next, step + 1, false);
  };

  const takeHint = () => {
    if (!puzzle || hintLevel >= 2) return;
    setHintLevel(hintLevel + 1);
    update({ hints: (res?.hints ?? 0) + 1 });
  };
  const want = puzzle && step % 2 === 0 ? puzzle.moves[step] : undefined;
  const hint = want && hintLevel > 0 && !res?.chess ? { from: want.slice(0, 2), to: hintLevel > 1 ? want.slice(2, 4) : undefined } : null;

  const showMe = () => { if (fen && puzzle) { setMiss(null); playOut(fen, step, true); } };

  const answer = (k: number) => {
    if (!question || res?.choice !== undefined) return;
    const right = k === question.answer;
    play(right ? "correct" : "wrong");
    update({ choice: k, right });
  };

  const done = isDone(res);
  const streak = streakOf(rec, day);
  const [shared, setShared] = useState<string | null>(null);
  const share = async () => {
    if (!res) return;
    const text = shareText(day, res, streak, GAME_NAME);
    try {
      if (navigator.share) { await navigator.share({ text }); return; }
      await navigator.clipboard.writeText(text);
      setShared("Copied. Paste it to a mate.");
    } catch { setShared(text); }
  };

  const date = dateOf(day).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
  const chessDone = !!res?.chess;
  return (
    <section className="setup daily" aria-labelledby="daily-title">
      <ScreenHead id="daily-title" title="Daily puzzle" onBack={onBack} />
      <div className="daily-top">
        <span><b>#{day}</b> · {date}</span>
        <span className="daily-streak" title={`Best streak ${rec.best}`}>🔥 {streak}<small>{streak === 1 ? "day" : "days"}</small></span>
      </div>
      {failed && <p className="muted">Couldn't load today's puzzle. Check your connection and try again.</p>}
      {puzzle && fen && (
        <>
          <h3>1. The position</h3>
          <p className="daily-task">{puzzleTitle(puzzle)}{chessDone ? "" : ". Tap a piece, then its square."}</p>
          <PuzzleBoard puzzle={puzzle} styleId={styleId} step={step} fen={fen} last={last} solved={chessDone} hint={hint} onMove={onMove} />
          <div className="daily-status" aria-live="polite">
            {res?.chess === "solved" && <p className="good">Solved {solvedHow(res)}. Nice finish.</p>}
            {res?.chess === "shown" && <p>That's the answer. Tomorrow's yours.</p>}
            {!chessDone && miss && <p className="bad">{miss}</p>}
            {!chessDone && step % 2 === 0 && (
              <div className="daily-hints">
                {hintLevel < 2 && <button type="button" className="ghost" onClick={takeHint}>{hintLevel === 0 ? "Hint: which piece?" : "Hint: where to?"}</button>}
                {(res?.misses ?? 0) >= SHOW_AFTER && <button type="button" className="ghost" onClick={showMe}>Show me the answer</button>}
              </div>
            )}
            {!chessDone && <small className="daily-hint-count">{hintCount(res?.hints ?? 0)} so far. Fewer is better.</small>}
          </div>
        </>
      )}
      {chessDone && question && (
        <>
          <h3>2. The question</h3>
          <div className="daily-quiz">
            <small>{question.topic}</small>
            <p className="q">{question.question}</p>
            <div className="answers">
              {question.options.map((o, k) => {
                const picked = res?.choice !== undefined;
                const cls = !picked ? "" : k === question.answer ? "right" : k === res?.choice ? "wrong" : "dim";
                return (
                  <button key={k} type="button" className={cls} disabled={picked} onClick={() => answer(k)}
                    aria-label={`${o}${picked && k === question.answer ? ", right answer" : picked && k === res?.choice ? ", your answer, wrong" : ""}`}>
                    <b>{"ABCD"[k]}</b><span>{o}</span>{picked && k === question.answer ? <i aria-hidden="true">✓</i> : picked && k === res?.choice ? <i aria-hidden="true">✗</i> : null}
                  </button>
                );
              })}
            </div>
            {res?.choice !== undefined && question.explanation && <p className="explain">{question.explanation}</p>}
          </div>
        </>
      )}
      {done && res && (
        <div className="daily-done">
          <b>{streak > 1 ? `${streak} days in a row` : "Streak started"}</b>
          <span>{res.chess === "solved" ? `♟️ ✅${res.hints ? ` (${hintCount(res.hints).toLowerCase()})` : ""}` : "♟️ ❌"} {res.right ? "⚽ ✅" : "⚽ ❌"} · Best streak {Math.max(rec.best, streak)}</span>
          <small>Next puzzle in {countdown(msToNext(new Date(now)))}</small>
          <button type="button" className="kickoff" onClick={share}>Share your result</button>
          {shared && <small className="daily-shared">{shared}</small>}
        </div>
      )}
      {!done && <p className="muted daily-rule">Same puzzle for everyone today. Finish both halves to keep your streak going.</p>}
    </section>
  );
}

const hintCount = (n: number) => (n ? `${n} hint${n === 1 ? "" : "s"}` : "No hints");

/** "with 2 hints, after 1 wrong move", or "first go, no hints". */
function solvedHow(r: DayResult): string {
  const hints = r.hints ?? 0;
  const parts = [hints ? `with ${hintCount(hints).toLowerCase()}` : "", r.misses ? `after ${r.misses} wrong move${r.misses === 1 ? "" : "s"}` : ""].filter(Boolean);
  return parts.length ? parts.join(", ") : "first go, no hints";
}

/** Whether a UCI move takes something (for the sound). */
function parseCapture(fen: string, uci: string): boolean {
  const b = boardArray(fen);
  const to = uci.slice(2, 4);
  return !!b[Number(to[1]) - 1][FILES.indexOf(to[0])];
}
