import { describe, expect, it } from "vitest";
import { createBotWith } from "../../src/bots/bot";
import type { Analyser, EngineLine } from "../../src/bots/engine";
import { BOT_PROFILES } from "../../src/bots/profiles";
import { choosePowerUp } from "./powerUps";

/** Fake engine that always returns the given lines. */
function fakeEngine(lines: EngineLine[]): Analyser {
  return { analyse: async () => lines };
}

describe("rule-of-thumb power-ups (playtest only)", () => {
  const fen = "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3";
  const always = () => 0;

  it("fouls the most valuable enemy piece it's allowed to (not the queen)", () => {
    const pick = choosePowerUp(BOT_PROFILES.chillwall, { fen, form: 5, available: [{ id: "tactical-foul", cost: 5 }] }, always, 0);
    expect(pick?.id).toBe("tactical-foul");
    expect(["a8", "h8"]).toContain(pick?.target);
  });

  it("Red Card never targets a pawn on its 6th or 7th rank", () => {
    // Black pawns on a3 (black's 6th rank) and h5 (black's 4th).
    const f = "4k3/8/8/7p/8/p7/8/4K3 w - - 0 1";
    const pick = choosePowerUp(BOT_PROFILES.chillwall, { fen: f, form: 9, available: [{ id: "red-card", cost: 7 }] }, always, 0);
    expect(pick).toEqual({ id: "red-card", target: "h5" });
  });

  it("uses VAR Review after a blunder", () => {
    const pick = choosePowerUp(BOT_PROFILES.eezy, { fen, form: 3, available: [{ id: "var-review", cost: 3 }] }, () => 0.99, 400);
    expect(pick).toEqual({ id: "var-review" });
  });

  it("Ragnar saves up instead of buying small things", () => {
    const req = { fen, form: 9, available: [{ id: "red-card", cost: 4 }] };
    expect(choosePowerUp(BOT_PROFILES.rookland, req, always, 0)).toBeNull();
    expect(choosePowerUp(BOT_PROFILES.rookland, { ...req, form: 12 }, always, 0)?.id).toBe("red-card");
    expect(choosePowerUp(BOT_PROFILES.rookland, { fen, form: 8, available: [{ id: "extra-time", cost: 8 }] }, always, 0)).toEqual({ id: "extra-time" });
  });

  it("buys nothing while in check (except VAR after a blunder)", () => {
    expect(choosePowerUp(BOT_PROFILES.chillwall, { fen, form: 9, inCheck: true, available: [{ id: "tactical-foul", cost: 3 }] }, always, 0)).toBeNull();
  });

  it("only buys Golden Boot when its next answer should be worth the cost", () => {
    const fen = "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3";
    const req = { fen, form: 6, available: [{ id: "golden-boot", cost: 2 }] };
    expect(choosePowerUp(BOT_PROFILES.eezy, req, () => 0, 0)).toBeNull();
    expect(choosePowerUp(BOT_PROFILES.eezy, req, () => 0, 0, { bootForm: 1.2 })).toBeNull();
    expect(choosePowerUp(BOT_PROFILES.eezy, req, () => 0, 0, { bootForm: 2.2 })).toEqual({ id: "golden-boot" });
  });

  it("looks at the position before a power-up, so Park the Bus fires when it's losing (bug 10)", async () => {
    const fen = "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3";
    const losing = fakeEngine([{ uci: "b1c3", scoreCp: -400, depth: 8, multipv: 1 }]);
    const level = fakeEngine([{ uci: "b1c3", scoreCp: 20, depth: 8, multipv: 1 }]);
    const req = { fen, form: 6, available: [{ id: "park-the-bus", cost: 2 }] };
    expect(await createBotWith("chillwall", losing, () => 0, undefined, choosePowerUp).choosePowerUp(req)).toEqual({ id: "park-the-bus" });
    expect(await createBotWith("chillwall", level, () => 0, undefined, choosePowerUp).choosePowerUp(req)).toBeNull();
  });
});
