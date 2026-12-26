import { describe, expect, it } from "vitest";
import { step, startMatch, type Action, type Data, type Match } from "./match";
import { newGame, type PlayerInit } from "./rules";
import type { Card } from "./trivia";
import type { WhoAmI } from "./whoami";
import type { Color, GameOptions, GameState, Question, ReplayFrame } from "./types";
import { REPLAY_MAX, boardFrames, edgeLine, findReplay, loadReplays, saveReplay, staticCp, turningPoints, winChance, type SavedReplay } from "./replay";

const human = (name: string): PlayerInit => ({ name, kind: "human", club: null });
const opts = (o: Partial<GameOptions> = {}): GameOptions => ({ mode: "local", trivia: true, timed: false, chess960: false, position: 518, ...o });
const game = (o: Partial<GameOptions> = {}): GameState => newGame(opts(o), { white: human("Ryan"), black: human("Ollie") });

const Q: Question = { id: "q1", question: "Who scored?", options: ["A", "B", "C", "D"], answer: 2, difficulty: "medium", topic: "Premier League", club: null, verified: true };
const CARDS: Card[] = [
  { topic: "Premier League", difficulty: "easy", club: null },
  { topic: "Premier League", difficulty: "medium", club: null },
  { topic: "Premier League", difficulty: "hard", club: null },
];
const SET: WhoAmI = { id: "w1", clues: ["c1", "c2", "c3", "c4", "c5"], options: ["Mark Noble", "B", "C", "D"], answer: 0, name: "Mark Noble", club: null, verified: true };
function banks(): Data {
  const side = () => ({
    bank: { deal: () => CARDS, draw: (c: Card) => ({ ...Q, difficulty: c.difficulty }), any: () => Q },
    whoami: { draw: () => SET, check: () => false },
  });
  return { white: side(), black: side() };
}
function run(m: Match, actions: Action[]): Match {
  for (const a of actions) m = step(m, a, { now: 1000, banks: banks(), engineReady: true }).match;
  return m;
}
const moves = (...ucis: string[]): Action[] => ucis.map((uci) => ({ type: "move", uci }));
const kinds = (m: Match) => m.game.replay!.map((f) => f.kind);

describe("recording a replay", () => {
  it("starts at kick-off and keeps every move with its position", () => {
    const m = run(startMatch(game({ trivia: false })), moves("f2f3", "e7e5", "g2g4", "d8h4"));
    expect(kinds(m)).toEqual(["start", "move", "move", "move", "move", "end"]);
    const r = m.game.replay!;
    expect(r[0].text).toBe("Kick-off");
    expect(r[1]).toMatchObject({ text: "1. f3", color: "white", last: ["f2", "f3"], ply: 1 });
    expect(r[4]).toMatchObject({ text: "2\u2026 Qh4#", detail: "Ollie: checkmate", fen: m.game.fen });
    expect(r[5].text).toBe("Full time. Checkmate! Ollie wins.");
  });

  it("keeps a question's answer, even though the result puts back a game from before it", () => {
    let m = run(startMatch(game()), [...moves("e2e4", "d7d5", "e4d5"), { type: "pick", index: 1, puskas: false }, { type: "answer", choice: 2 }]);
    m = run(m, [{ type: "continue" }, ...moves("d8d5")]);
    const r = m.game.replay!;
    expect(r.map((f) => f.kind)).toEqual(["start", "move", "move", "move", "answer", "move"]);
    expect(r[3].detail).toBe("Ryan: took a pawn");
    expect(r[4]).toMatchObject({ color: "white", good: true, detail: "Premier League · Highlight. Who scored? Answer: C" });
    expect(r[4].text).toMatch(/^Ryan got it right! \+\d Form/);
    expect(r[4].form[0]).toBeGreaterThan(0);
  });

  it("keeps power-ups and penalties, and saved matches carry their replay", () => {
    let m = run(startMatch(game()), [{ type: "agree-draw" }]);
    for (let i = 0; i < 6 && m.phase.kind !== "over"; i++) m = run(m, [{ type: "kick", choice: i % 2 ? 0 : 2 }, { type: "kick-settle" }]);
    const r = m.game.replay!;
    expect(r.filter((f) => f.kind === "kick").map((f) => f.text)).toEqual([
      "Penalty: Ryan scores (1-0)", "Penalty: Ollie misses (1-0)", "Penalty: Ryan scores (2-0)", "Penalty: Ollie misses (2-0)", "Penalty: Ryan scores (3-0)", "Penalty: Ollie misses (3-0)",
    ]);
    expect(r[r.length - 1].text).toBe("Full time. Ryan wins the Penalty Shootout 3-0.");
    // A resumed match carries on its replay.
    const resumed = startMatch({ ...m.game, outcome: null }, true);
    expect(resumed.game.replay).toBe(m.game.replay);
  });

  it("a match saved before replays existed starts where it was picked up", () => {
    const g = run(startMatch(game({ trivia: false })), moves("e2e4")).game;
    const { replay: _r, ...old } = g;
    const m = run(startMatch(old as GameState, true), moves("e7e5"));
    expect(m.game.replay!.map((f) => f.kind)).toEqual(["start", "move"]);
    expect(m.game.replay![0].text).toMatch(/^Picked up/);
  });

  it("logs a power-up with its target", () => {
    const g = game();
    const ready = (p: GameState["players"]["white"]) => ({ ...p, form: 12, cooldowns: Object.fromEntries(Object.keys(p.cooldowns).map((k) => [k, 0])) as typeof p.cooldowns });
    const m0 = startMatch({ ...g, fen: "4k3/8/8/3p4/8/8/8/4K3 w - - 0 1", hotSpots: [], players: { white: ready(g.players.white), black: ready(g.players.black) } });
    const m = run(m0, [{ type: "power", id: "tactical-foul" }, { type: "target", square: "d5" }]);
    const f = m.game.replay!.at(-1)!;
    expect(f).toMatchObject({ kind: "power", color: "white", text: "Ryan: Tactical Foul on d5" });
    expect(f.form[0]).toBeLessThan(12);
  });
});

describe("where it turned", () => {
  const f = (fen: string, kind: ReplayFrame["kind"] = "move", extra: Partial<ReplayFrame> = {}): ReplayFrame => ({ kind, fen, text: "", form: [0, 0], ply: 0, ...extra });
  const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

  it("scores positions: even at the start, mate is decisive", () => {
    expect(winChance(0)).toBe(0.5);
    expect(staticCp(START)).toBe(0);
    expect(winChance(staticCp("rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3"))).toBeLessThan(0.01);
  });

  it("picks the biggest swings on the board, in match order", () => {
    const frames = [f(START, "start"), f("a"), f("b"), f("b", "answer"), f("c"), f("d")];
    const edge = [0.5, 0.52, 0.85, 0.85, 0.8, 0.2];
    const t = turningPoints(frames, edge);
    expect(t.map((x) => [x.index, x.side])).toEqual([[2, "white"], [5, "black"]]);
    expect(turningPoints(frames, edge, 1).map((x) => x.index)).toEqual([5]);
  });

  it("a shootout's winning penalty is a turning point", () => {
    const frames = [f(START, "start"), f(START, "kick", { color: "white", good: true }), f(START, "kick", { color: "black", good: false }), f(START, "end")];
    expect(turningPoints(frames, edgeLine(frames, []))).toMatchObject([{ index: 2, side: "white" }]);
  });
});

describe("storing replays", () => {
  function memory() {
    const m = new Map<string, string>();
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } };
  }
  const rep = (at: string): SavedReplay => ({ at, names: { white: "A", black: "B" } as Record<Color, string>, chess960: false, result: "Won", frames: [{ kind: "start", fen: "x", text: "Kick-off", form: [0, 0], ply: 0 }] });

  it("keeps the newest, up to the limit, and finds one by its history date", () => {
    const s = memory();
    for (let i = 0; i < REPLAY_MAX + 3; i++) saveReplay(rep(`2026-12-${String(i).padStart(2, "0")}`), s);
    const list = loadReplays(s);
    expect(list).toHaveLength(REPLAY_MAX);
    expect(list[0].at).toBe(`2026-12-${REPLAY_MAX + 2}`);
    expect(findReplay("2026-12-00", s)).toBeNull();
    expect(findReplay(`2026-12-${REPLAY_MAX + 1}`, s)?.result).toBe("Won");
  });

  it("drops the oldest when storage is full", () => {
    const s = memory();
    saveReplay(rep("a"), s); saveReplay(rep("b"), s);
    const full = { getItem: s.getItem, setItem: (k: string, v: string) => { if (JSON.parse(v).length > 2) throw new Error("full"); s.setItem(k, v); } };
    saveReplay(rep("c"), full);
    expect(loadReplays(s).map((r) => r.at)).toEqual(["c", "b"]);
  });
});

describe("boardFrames (flicking back mid-match)", () => {
  const f = (kind: ReplayFrame["kind"], fen: string, text: string = kind): ReplayFrame => ({ kind, fen, text, form: [0, 0], ply: 0 });
  it("keeps kick-off, moves and power-ups that changed the board", () => {
    const frames = [f("start", "a"), f("answer", "a"), f("move", "b"), f("power", "b", "Scout Report"), f("power", "c", "Red Card"), f("kick", "c"), f("end", "c")];
    expect(boardFrames(frames).map((x) => x.text)).toEqual(["start", "move", "Red Card"]);
  });
  it("is empty with no replay", () => {
    expect(boardFrames(undefined)).toEqual([]);
  });
});
