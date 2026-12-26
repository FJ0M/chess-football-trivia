// Hooks for the match screen: the clock-proof game copy and media queries.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Phase } from "../game/match";
import type { Color, GameState } from "../game/types";

/** Wide enough for a second column beside the board (matches the landscape layout in app.css). */
export const TWO_COLUMNS = "(orientation: landscape) and (min-width: 560px)";

/**
 * How long the cover over the board waits before it shows, so the move that caused it is seen first:
 * longer after a Hot Spot (the Scorched Turf animation), a moment after a capture, none otherwise.
 */
export function coverDelayMs(phase: Phase, motion: boolean): number {
  if (!motion) return 0;
  if ((phase.kind === "question" || phase.kind === "cards") && phase.bonus) return 1400;
  return phase.kind === "cards" ? 800 : 0;
}

/**
 * True while a cover that has just appeared is still waiting out its delay. This used to be a CSS
 * animation of visibility, but iPhone Safari sometimes never repainted it at the end, so the question
 * stayed invisible until something else (like opening the power-ups) made the screen redraw.
 * A timer and a re-render can't get stuck like that. The delay only counts from when the cover first
 * appears, not from each change of what's on it.
 */
export function useCoverWait(shown: boolean, delayMs: number): boolean {
  const [wait, setWait] = useState(false);
  const delay = useRef(delayMs);
  delay.current = delayMs;
  // A layout effect, so the cover is hidden before the first paint rather than flashing up for a frame.
  useLayoutEffect(() => {
    if (!shown || delay.current <= 0) { setWait(false); return; }
    setWait(true);
    const t = setTimeout(() => setWait(false), delay.current);
    return () => clearTimeout(t);
  }, [shown]);
  return shown && wait;
}

export function useMedia(query: string): boolean {
  const media = () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia(query) : null);
  const [on, setOn] = useState(() => !!media()?.matches);
  useEffect(() => {
    const q = media();
    if (!q) return;
    const change = () => setOn(q.matches);
    change();
    q.addEventListener?.("change", change);
    return () => q.removeEventListener?.("change", change);
  }, [query]); // eslint-disable-line react-hooks/exhaustive-deps
  return on;
}

export function usePrefersReducedMotion(): boolean {
  const media = () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null);
  const [reduce, setReduce] = useState(() => !!media()?.matches);
  useEffect(() => {
    const q = media();
    if (!q) return;
    const on = () => setReduce(q.matches);
    q.addEventListener?.("change", on);
    return () => q.removeEventListener?.("change", on);
  }, []);
  return reduce;
}

/**
 * The game state with clock-only changes ignored: returns the previous object when nothing but
 * a player's clock has changed, so memos keyed on it don't rerun on every clock tick.
 */
export function useStableGame(game: GameState): GameState {
  const last = useRef(game);
  if (last.current !== game && !sameApartFromClocks(last.current, game)) last.current = game;
  return last.current;
}

export function sameApartFromClocks(a: GameState, b: GameState): boolean {
  for (const k of Object.keys(b) as (keyof GameState)[]) {
    if (k === "players") continue;
    if (a[k] !== b[k]) return false;
  }
  for (const c of ["white", "black"] as Color[]) {
    const pa = a.players[c], pb = b.players[c];
    if (pa === pb) continue;
    for (const k of Object.keys(pb) as (keyof typeof pb)[]) if (k !== "clockMs" && pa[k] !== pb[k]) return false;
  }
  return true;
}
