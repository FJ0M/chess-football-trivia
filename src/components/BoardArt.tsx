// The board's drawn bits: pieces, the check square, the marker-pen arrow and the square icons.

import { positionCheck } from "../game/match";
import { turnOf } from "../game/rules";
import type { Color, GameState } from "../game/types";

export const GLYPH: Record<string, string> = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
export const FILES = "abcdefgh";

/** The square of the king in check (the side to move's), or null. */
export function checkedKing(game: GameState): string | null {
  if (!positionCheck(game)) return null;
  const turn = turnOf(game);
  const b = boardArray(game.fen);
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = b[r][c];
    if (p && p.role === "k" && p.color === turn) return FILES[c] + (r + 1);
  }
  return null;
}

export function boardArray(fen: string): Array<Array<{ role: string; color: Color } | null>> {
  const rows = fen.split(" ")[0].split("/");
  const out: Array<Array<{ role: string; color: Color } | null>> = [];
  for (let i = 0; i < 8; i++) {
    const row: Array<{ role: string; color: Color } | null> = [];
    for (const ch of rows[7 - i]) {
      if (/\d/.test(ch)) for (let k = 0; k < Number(ch); k++) row.push(null);
      else row.push({ role: ch.toLowerCase(), color: ch === ch.toUpperCase() ? "white" : "black" });
    }
    out.push(row);
  }
  return out;
}

export function ScoutEye() {
  return (
    <svg viewBox="0 0 24 24">
      <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z" fill="#fff" stroke="#14532d" strokeWidth="2" />
      <circle cx="12" cy="12" r="3.2" fill="#14532d" />
    </svg>
  );
}

/** A marker-pen arrow between two squares. `n` is the board size (8, or 4 for the Settings preview). */
export function MarkerArrow({ from, to, orientation, color, id, outline, n = 8 }: { from: string; to: string; orientation: Color; color: string; id: string; outline?: boolean; n?: number }) {
  const xy = (sq: string) => {
    const f = FILES.indexOf(sq[0]), r = Number(sq[1]) - 1;
    return orientation === "white" ? [f + 0.5, n - 1 - r + 0.5] : [n - 1 - f + 0.5, r + 0.5];
  };
  const [x1, y1] = xy(from);
  const [x2, y2] = xy(to);
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ex = x2 - ((x2 - x1) / len) * 0.3, ey = y2 - ((y2 - y1) / len) * 0.3;
  const mx = (x1 + ex) / 2 + ((ey - y1) / len) * 0.4, my = (y1 + ey) / 2 - ((ex - x1) / len) * 0.4;
  return (
    <svg className="arrow" viewBox={`0 0 ${n} ${n}`} aria-hidden="true">
      <defs>
        <marker id={id} viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto">
          <path d="M0 0L10 5L0 10z" fill={color} stroke={outline ? "#fff" : "none"} strokeWidth="1.2" />
        </marker>
      </defs>
      {outline && <path d={`M${x1} ${y1} Q ${mx} ${my} ${ex} ${ey}`} fill="none" stroke="#fff" strokeWidth=".26" strokeLinecap="round" opacity=".9" />}
      <path d={`M${x1} ${y1} Q ${mx} ${my} ${ex} ${ey}`} fill="none" stroke={color} strokeWidth={outline ? ".14" : ".12"} strokeLinecap="round" strokeDasharray={outline ? undefined : ".25 .14"} markerEnd={`url(#${id})`} />
    </svg>
  );
}

export function HotSpotIcon() {
  return (
    <svg className="hs" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#fff" stroke="#111" strokeWidth="1.5" />
      <path d="M12 7l4 3-1.5 4.5h-5L8 10z" fill="#111" />
      <path d="M12 7V2.5M16 10l4-1.5M14.5 14.5l2.5 4M9.5 14.5L7 18.5M8 10L4 8.5" stroke="#111" strokeWidth="1.3" fill="none" />
    </svg>
  );
}

/** The TV action-replay buttons' symbols (the match screen's look-back bar and the Replay screen). */
export function TvGlyph({ kind }: { kind: "rewind" | "back" | "on" | "start" | "end" | "play" | "pause" }) {
  const d = {
    rewind: "M11 5 2 12l9 7zM21 5l-9 7 9 7z",
    back: "M17 4 6 12l11 8z",
    on: "M7 4l11 8-11 8z",
    start: "M5 5h2.5v14H5zM19 5 9 12l10 7z",
    end: "M16.5 5H19v14h-2.5zM5 5l10 7-10 7z",
    play: "M7 4l12 8-12 8z",
    pause: "M6 5h4v14H6zM14 5h4v14h-4z",
  }[kind];
  return <svg className="tv-glyph" viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="currentColor" /></svg>;
}
