// Turning a flick of the ball into a shot, and choosing where the keeper goes.
// Positions are percentages of the play box (.xm-play); the ball starts on the spot.

export interface Point { x: number; y: number }
/** One pointer position, in screen pixels, with its time in ms. */
export interface Sample extends Point { t: number }
export interface Size { w: number; h: number }
/** Where a shot goes, and how long it takes to get there. */
export interface Aim extends Point { ms: number }
/** The keeper's move from the middle of his goal: pixels, and degrees of lean. */
export interface Dive { dx: number; dy: number; rot: number }

export const SPOT: Point = { x: 50, y: 78 };
/** Shots are kept inside the frame, so a right answer can't be lost to a wild flick. */
const FRAME = { left: 20, right: 80, top: 4, bottom: 31 };

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/**
 * The shot from a flick, or null if it wasn't one (a tap, a slow drag or a flick away from goal).
 * The direction aims it, and the harder the flick the higher and faster it goes.
 */
export function aimFrom(samples: Sample[], pitch: Size): Aim | null {
  const end = samples[samples.length - 1];
  if (!end) return null;
  // Only the last moment counts, so you can hold the ball and line it up first.
  const start = samples.find((s) => end.t - s.t <= 120) ?? end;
  const from = start === end ? samples[samples.length - 2] : start;
  if (!from) return null;
  const across = end.x - from.x;
  const up = from.y - end.y;
  const speed = Math.hypot(across, up) / Math.max(end.t - from.t, 8);
  if (up < 18 || speed < 0.15) return null;
  const power = clamp((speed - 0.3) / 1.7, 0, 1);
  const y = FRAME.bottom - power * (FRAME.bottom - FRAME.top);
  const distance = ((SPOT.y - y) / 100) * pitch.h;
  const x = SPOT.x + ((across / up) * distance * 100) / pitch.w;
  return { x: clamp(x, FRAME.left, FRAME.right), y, ms: Math.round(650 - power * 250) };
}

/** Where the keeper throws himself: onto the ball for a save, well away from it for a goal. */
export function keeperTarget(ball: Point, goal: boolean, random: () => number = Math.random): Point {
  if (!goal) return ball;
  const side = Math.abs(ball.x - 50) < 4 ? (random() < 0.5 ? -1 : 1) : ball.x > 50 ? -1 : 1;
  return { x: 50 + side * clamp(Math.abs(ball.x - 50), 22, 30), y: FRAME.top + FRAME.bottom - ball.y };
}

/** The dive that puts the keeper's gloves on `at`. */
export function diveTo(at: Point, pitch: Size): Dive {
  const width = pitch.w * 0.76 * 0.22; // the goal's share of the pitch, then the keeper's of the goal (xmas.css)
  const reach = width * 0.87; // from the point he turns about to his gloves
  const side = at.x < 50 ? -1 : 1;
  const low = (at.y - FRAME.top) / (FRAME.bottom - FRAME.top);
  const rot = side * clamp((Math.abs(at.x - 50) / 30) * 65 + low * 35, 0, 85);
  const rad = (rot * Math.PI) / 180;
  return {
    dx: ((at.x - 50) / 100) * pitch.w - reach * Math.sin(rad),
    dy: ((at.y - 38) / 100) * pitch.h + width * 0.267 + reach * Math.cos(rad),
    rot,
  };
}
