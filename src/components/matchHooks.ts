// Hooks for the match screen: the clock-proof game copy and media queries.

import { useEffect, useRef, useState } from "react";
import type { Color, GameState } from "../game/types";

/** Wide enough for a second column beside the board (matches the landscape layout in app.css). */
export const TWO_COLUMNS = "(orientation: landscape) and (min-width: 560px)";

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
