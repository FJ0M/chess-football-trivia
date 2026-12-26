import { describe, expect, it } from "vitest";
import { coverDelayMs, sameApartFromClocks } from "./matchHooks";
import { newGame, setClock, usePowerUp } from "../game/rules";

const g = newGame({ mode: "local", trivia: true, timed: true, minutes: 10, chess960: false, position: 518 },
  { white: { name: "A", kind: "human", club: null }, black: { name: "B", kind: "human", club: null } }, () => 0.3);

describe("sameApartFromClocks", () => {
  it("ignores a clock tick", () => {
    expect(sameApartFromClocks(g, setClock(g, "white", 1234))).toBe(true);
  });
  it("notices anything else", () => {
    expect(sameApartFromClocks(g, { ...g, fen: g.fen.replace(" w ", " b ") })).toBe(false);
    const rich = { ...g, players: { ...g.players, white: { ...g.players.white, form: 12, cooldowns: { ...g.players.white.cooldowns, "park-the-bus": 0 } } } };
    expect(sameApartFromClocks(rich, usePowerUp(rich, "park-the-bus").state)).toBe(false);
  });
});

describe("coverDelayMs", () => {
  const card = { difficulty: "easy" } as never;
  it("waits longer after a Hot Spot, a moment after a capture, and not at all otherwise", () => {
    expect(coverDelayMs({ kind: "cards", color: "white", cards: [], bonus: true, landed: null, label: "" }, true)).toBe(1400);
    expect(coverDelayMs({ kind: "cards", color: "white", cards: [], bonus: false, landed: null, label: "" }, true)).toBe(800);
    expect(coverDelayMs({ kind: "question", color: "white", q: {} as never, card, puskas: false, bonus: true, landed: null } as never, true)).toBe(1400);
    expect(coverDelayMs({ kind: "question", color: "white", q: {} as never, card, puskas: false, bonus: false, landed: null } as never, true)).toBe(0);
  });
  it("never waits with animations off", () => {
    expect(coverDelayMs({ kind: "cards", color: "white", cards: [], bonus: true, landed: null, label: "" }, false)).toBe(0);
  });
});
