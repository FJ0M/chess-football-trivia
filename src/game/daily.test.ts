import { describe, expect, it } from "vitest";
import puzzleFile from "../../data/daily-puzzles.json";
import questionFile from "../../data/daily-questions.json";
import bankFile from "../../data/questions.json";
import {
  applyUci, checkMove, dateOf, dayNumber, isMate, loadDaily, msToNext, puzzleFor, questionFor, recordDay, shareText, streakOf,
  type DailyData, type DailyPuzzle,
} from "./daily";
import type { Question } from "./types";

const data: DailyData = { puzzles: puzzleFile.puzzles as DailyPuzzle[], questions: questionFile.ids };
const bank = bankFile.questions as Question[];

function memStorage(): Storage {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k), clear: () => m.clear(), key: () => null, get length() { return m.size; } };
}

describe("daily numbering", () => {
  it("starts at 1 on 26 December 2026 and changes at local midnight", () => {
    expect(dayNumber(new Date(2026, 11, 26, 0, 1))).toBe(1);
    expect(dayNumber(new Date(2026, 11, 26, 23, 59))).toBe(1);
    expect(dayNumber(new Date(2026, 11, 27, 0, 0))).toBe(2);
    expect(dayNumber(new Date(2027, 2, 29, 12))).toBe(94); // across the clocks going forward
    expect(dateOf(94).getDate()).toBe(29);
  });
  it("counts down to midnight", () => {
    expect(msToNext(new Date(2027, 0, 1, 23, 0))).toBe(3_600_000);
  });
});

describe("daily data", () => {
  it("has months of puzzles, each a legal line that ends as promised", () => {
    expect(data.puzzles.length).toBeGreaterThanOrEqual(120);
    for (const p of data.puzzles) {
      expect(p.moves.length % 2, p.fen).toBe(1);
      let fen = p.fen;
      for (const m of p.moves) {
        const next = applyUci(fen, m);
        expect(next, `${p.fen} ${m}`).not.toBeNull();
        fen = next!;
      }
      if (p.kind === "mate") expect(isMate(fen), p.fen).toBe(true);
    }
  });
  it("has no puzzle twice", () => {
    const boards = data.puzzles.map((p) => p.fen.split(" ")[0]);
    expect(new Set(boards).size).toBe(boards.length);
  });
  it("asks a verified general question every day for two years, none twice", () => {
    expect(data.questions.length).toBeGreaterThanOrEqual(730);
    expect(new Set(data.questions).size).toBe(data.questions.length);
    const general = new Map(bank.filter((q) => !q.club && q.verified).map((q) => [q.id, q]));
    for (const id of data.questions) expect(general.has(id), id).toBe(true);
  });
  it("gives everyone the same question, options in the same order", () => {
    const a = questionFor(data, 5, bank)!;
    const b = questionFor(data, 5, [...bank].reverse())!;
    expect(a.id).toBe(data.questions[4]);
    expect(b).toEqual(a);
    expect(a.options[a.answer]).toBe(bank.find((q) => q.id === a.id)!.options[bank.find((q) => q.id === a.id)!.answer]);
  });
  it("keeps a day's question when new questions are added to the bank", () => {
    const extra: Question = { ...bank.find((q) => !q.club)!, id: "new-9999" };
    expect(questionFor(data, 40, [...bank, extra])).toEqual(questionFor(data, 40, bank));
  });
  it("wraps round when the puzzles run out", () => {
    expect(puzzleFor(data, data.puzzles.length + 1)).toBe(data.puzzles[0]);
  });
});

describe("checking moves", () => {
  // Back-rank mate: Re8#.
  const p: DailyPuzzle = { fen: "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1", moves: ["e1e8"], kind: "mate", length: 1 };
  it("accepts the line's move and refuses others", () => {
    expect(checkMove(p, p.fen, 0, "e1", "e8")).toBe("e1e8");
    expect(checkMove(p, p.fen, 0, "e1", "e7")).toBeNull();
  });
  it("accepts any checkmate on a mate puzzle's last move", () => {
    // Two rooks: Ra8# and Rb8# both mate.
    const two: DailyPuzzle = { fen: "6k1/5ppp/8/8/8/8/R4PPP/1R4K1 w - - 0 1", moves: ["a2a8"], kind: "mate", length: 1 };
    expect(checkMove(two, two.fen, 0, "b1", "b8")).toBe("b1b8");
  });
});

describe("streak", () => {
  it("counts days in a row with both halves done, and survives until midnight", () => {
    const s = memStorage();
    let r = loadDaily(s);
    r = recordDay(r, 10, { chess: "solved" }, s);
    expect(streakOf(r, 10)).toBe(0); // question not answered yet
    r = recordDay(r, 10, { choice: 1, right: true }, s);
    r = recordDay(r, 11, { chess: "shown", choice: 0, right: false }, s);
    expect(streakOf(r, 11)).toBe(2);
    expect(streakOf(r, 12)).toBe(2); // today not played yet
    expect(streakOf(r, 13)).toBe(0); // missed a day
    expect(r.best).toBe(2);
    expect(loadDaily(s)).toEqual(r);
  });
  it("shares a short result", () => {
    expect(shareText(12, { misses: 0, chess: "solved", choice: 2, right: true }, 3, "Game")).toBe("Game Daily #12\n♟️ ✅ no hints, first go\n⚽ ✅ right\n🔥 3-day streak");
    expect(shareText(13, { misses: 1, hints: 2, chess: "solved", choice: 0, right: false }, 4, "Game")).toBe("Game Daily #13\n♟️ ✅ 2 hints, 1 wrong move\n⚽ ❌ wrong\n🔥 4-day streak");
  });
});
