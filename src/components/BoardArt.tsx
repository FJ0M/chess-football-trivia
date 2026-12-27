// The board's drawn bits: pieces, the check square, the marker-pen arrow and the square icons.

import { positionCheck } from "../game/match";
import { turnOf } from "../game/rules";
import type { Color, GameState } from "../game/types";


// The pieces are drawn, not typed: the chess characters (♚ ♛ …) come out in a different font, size and
// even colour on each device (a tablet showed every piece black, phones every piece white: Freddie,
// 2026-12-27), so the board uses these shapes instead. Fill is currentColor, outline is --pstroke.
const BASE = "M9 39.5h27v-4h-27z M12 35.5v-3h21v3z";
const SHAPES: Record<string, string[]> = {
  p: [
    "M22.5 6.5a5.5 5.5 0 0 1 3.4 9.8h2.1v3h-3c0 5 2.5 9 6.5 13h-18c4-4 6.5-8 6.5-13h-3v-3h2.1a5.5 5.5 0 0 1 3.4-9.8z",
    "M10 39.5h25v-4c0-1.6-1.4-3-3-3h-19c-1.6 0-3 1.4-3 3z",
  ],
  r: [BASE, "M14 32.5l1.5-15.5h14l1.5 15.5z M12.5 17v-8h4.5v3.5h3.5v-3.5h4v3.5h3.5v-3.5h4.5v8z"],
  b: [
    BASE,
    "M15.5 32.5c-3-6-2-13.5 7-20.5c9 7 10 14.5 7 20.5z M25.5 16.5l-4.5 7.5l2 1.2l4.5-7.5z",
    "M25 9.5a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0z",
  ],
  n: [
    BASE,
    "M13 32.5c0-6.5 4.5-9.5 7.5-13c-3 1-6 2-8 4c-2 .8-4-.8-3.5-3c1.5-4 5.5-8 8-11l-.5-4l3 2.5l1.5-3l2 3.5c7 1 11.5 7.5 10.5 24z M19.6 14.5a1.3 1.3 0 1 0-2.6 0a1.3 1.3 0 1 0 2.6 0z",
  ],
  q: [
    BASE,
    "M12 32.5l-3.5-18l6.5 9.5l.5-12.5l4.5 12l2.5-13.5l2.5 13.5l4.5-12l.5 12.5l6.5-9.5l-3.5 18z",
    "M10.7 12.5a2.2 2.2 0 1 1-4.4 0a2.2 2.2 0 1 1 4.4 0z M17.7 10.5a2.2 2.2 0 1 1-4.4 0a2.2 2.2 0 1 1 4.4 0z M24.7 8.5a2.2 2.2 0 1 1-4.4 0a2.2 2.2 0 1 1 4.4 0z M31.7 10.5a2.2 2.2 0 1 1-4.4 0a2.2 2.2 0 1 1 4.4 0z M38.7 12.5a2.2 2.2 0 1 1-4.4 0a2.2 2.2 0 1 1 4.4 0z",
  ],
  k: [
    BASE,
    "M12.5 32.5c-4.5-6.5-4.5-14 1.5-15.5c4-1 7 2.5 8.5 6c1.5-3.5 4.5-7 8.5-6c6 1.5 6 9 1.5 15.5z",
    "M19.5 21c0-3 1.3-5 3-5.5c1.7.5 3 2.5 3 5.5l-3 4z M21.2 4h2.6v10h-2.6z M18 6.8h9v2.6h-9z",
  ],
};

/** One chess piece, drawn. Sized by the font size (1em), coloured by the CSS around it (see .pc in themes.css). */
export function PieceArt({ role }: { role: string }) {
  return (
    <svg className="pcs" viewBox="0 0 45 45" aria-hidden="true" focusable="false">
      {(SHAPES[role] ?? SHAPES.p).map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}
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
