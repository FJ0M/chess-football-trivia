import { describe, expect, it } from "vitest";
import { resultKey } from "./useMatchStats";
import type { Phase } from "./match";
import type { GameState } from "./types";

const game = (plies: number) => ({ history: new Array(plies).fill({}) }) as unknown as GameState;
const result = (over: Partial<Extract<Phase, { kind: "result" }>> = {}) =>
  ({ kind: "result", color: "white", correct: true, title: "", lines: [], options: ["a", "b"], answer: 1, choice: 1, ...over }) as Extract<Phase, { kind: "result" }>;

describe("resultKey", () => {
  it("is the same for a result panel sent again (online the server repeats the match)", () => {
    expect(resultKey(game(7), result())).toBe(resultKey(game(7), { ...result() }));
  });
  it("differs for another answer", () => {
    const k = resultKey(game(7), result());
    expect(resultKey(game(9), result())).not.toBe(k);
    expect(resultKey(game(7), result({ color: "black" }))).not.toBe(k);
    expect(resultKey(game(7), result({ options: ["c", "d"] }))).not.toBe(k);
  });
});
