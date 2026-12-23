import { describe, expect, it } from "vitest";
import { aimFrom, diveTo, keeperTarget, type Sample } from "./flick";

const pitch = { w: 390, h: 313 };
/** A steady swipe by (dx, dy) over `ms`. */
const swipe = (dx: number, dy: number, ms: number): Sample[] =>
  Array.from({ length: 6 }, (_, i) => ({ x: 200 + (dx * i) / 5, y: 420 + (dy * i) / 5, t: 1000 + (ms * i) / 5 }));

describe("flicking the ball", () => {
  it("goes where it's aimed", () => {
    expect(aimFrom(swipe(0, -120, 100), pitch)?.x).toBeCloseTo(50);
    expect(aimFrom(swipe(-50, -120, 100), pitch)!.x).toBeLessThan(40);
    expect(aimFrom(swipe(50, -120, 100), pitch)!.x).toBeGreaterThan(60);
  });

  it("goes higher and faster when it's harder", () => {
    const soft = aimFrom(swipe(0, -50, 110), pitch)!;
    const hard = aimFrom(swipe(0, -200, 110), pitch)!;
    expect(hard.y).toBeLessThan(soft.y);
    expect(hard.ms).toBeLessThan(soft.ms);
  });

  it("stays inside the goal however wild the flick", () => {
    for (const dx of [-900, 900]) {
      const a = aimFrom(swipe(dx, -60, 60), pitch)!;
      expect(a.x).toBeGreaterThanOrEqual(20);
      expect(a.x).toBeLessThanOrEqual(80);
    }
  });

  it("ignores taps, slow drags and flicks away from goal", () => {
    expect(aimFrom([], pitch)).toBeNull();
    expect(aimFrom(swipe(0, 0, 50), pitch)).toBeNull();
    expect(aimFrom(swipe(0, -100, 2000), pitch)).toBeNull();
    expect(aimFrom(swipe(0, 150, 100), pitch)).toBeNull();
  });

  it("counts a flick that only reports its start and end", () => {
    expect(aimFrom([{ x: 200, y: 420, t: 0 }, { x: 200, y: 250, t: 150 }], pitch)).not.toBeNull();
  });
});

describe("the keeper", () => {
  it("goes to the ball for a save and well away from it for a goal", () => {
    for (let x = 20; x <= 80; x += 5) {
      const ball = { x, y: 12 };
      expect(keeperTarget(ball, false)).toEqual(ball);
      expect(Math.abs(keeperTarget(ball, true).x - x)).toBeGreaterThanOrEqual(22);
    }
  });

  it("leans the way he dives", () => {
    expect(diveTo({ x: 25, y: 10 }, pitch).rot).toBeLessThan(0);
    expect(diveTo({ x: 75, y: 10 }, pitch).rot).toBeGreaterThan(0);
  });
});
