// Each player's bar (name, club, bench, Form, clock) and the score in the top strip.

import type { ReactNode } from "react";
import type { GameStyle } from "../theme/themes";
import { ROLE_NAME } from "../game/rules";
import { clubShort } from "../game/clubs";
import { ODDS_NAME } from "../game/handicap";
import type { Color, GameState } from "../game/types";
import type { BenchRole } from "../game/material";
import { EbkBadge } from "./MatchFx";
import { PieceArt } from "./BoardArt";
import { FORM_CAP } from "../game/powerups";

/** Pass and Play handicap, shown on each player's bar: "Gave a knight" / "x1.5 Form". */
function handicapTag(game: GameState, color: Color): string {
  const h = game.options.mode === "local" ? game.options.handicap : null;
  if (!h) return "";
  if (h.weaker === color) return h.formBoost !== 1 && game.options.trivia ? `x${h.formBoost} Form` : "";
  return h.odds !== "none" ? `Gave ${h.odds === "p" ? "a pawn" : `a ${ODDS_NAME[h.odds].toLowerCase()}`}` : "";
}

/** "White", or "White (blue)" in a Look where White's pieces aren't white. */
function sideName(c: Color, style: GameStyle): string {
  const name = c === "white" ? "White" : "Black";
  const shade = style.sides?.[c === "white" ? 0 : 1];
  return shade ? `${name} (${shade})` : name;
}

export function PlayerBar({ game, color, active, ticking, bubble, bench, lead, ebk, style }: {
  game: GameState; color: Color; active: Color; ticking: Color | null; bubble: { color: Color; text: string } | null; bench: BenchRole[]; lead: number; ebk: boolean; style: GameStyle;
}): ReactNode {
  const p = game.players[color];
  // Yellow card and Pressing come first: the bar is one line during a match, so anything that doesn't fit is cut off at the end.
  const status = [
    p.wrongStreak >= 2 ? "Yellow card" : "",
    game.pressing && game.pressing !== color ? "Pressed: backwards moves only" : "",
    handicapTag(game, color),
  ].filter(Boolean);
  return (
    <div className={`player${active === color ? " up" : ""}`}>
      <div className="who">
        <span className="badge">{p.name[0]?.toUpperCase()}</span>
        <span className="who-text">
          <span>{p.name}{ebk && <EbkBadge className="ebk-mini" />} <span className="tag">{status.length ? `${status.join(", ")} · ` : ""}{sideName(color, style)} · {clubShort(p.club)}{p.kind === "bot" ? " · Bot" : ""}</span></span>
          {/* The bench: the opponent's pieces this player has taken (they're the other colour). */}
          <span className="bench" aria-label={bench.length ? `Taken: ${bench.map((r) => ROLE_NAME[r]).join(", ")}` : "Nothing taken yet"}>
            {bench.map((r, i) => <span key={i} className={`bp ${color === "white" ? "b" : "w"}`}><PieceArt role={r} /></span>)}
            {lead > 0 && <b className="lead">+{lead}</b>}
          </span>
        </span>
      </div>
      {bubble?.color === color && <span className="bubble" role="status">{bubble.text}</span>}
      <span className="form">
        {/* Big enough to read at a glance, the opponent's especially: it says which power-ups they can afford (Freddie, 2026-12-27). */}
        {game.options.trivia && (
          <span className="form-chip" aria-label={`Form ${p.form} of ${FORM_CAP}`}>
            <small>Form</small><b key={p.form}>{p.form}</b>
          </span>
        )}
        {p.clockMs !== null && <StadiumClock ms={p.clockMs} running={ticking === color && !game.outcome} />}
      </span>
    </div>
  );
}

/** "3-1" in the strip: the points of the pieces each side has taken, White (home) first. */
export function Scoreline({ game, score }: { game: GameState; score: Record<Color, number> }) {
  const w = abbr(game.players.white.name), b0 = abbr(game.players.black.name);
  const b = b0 === w ? abbr(game.players.black.name, true) : b0;
  return (
    <span className="scoreline" aria-label={`Score (a goal per piece taken): ${game.players.white.name} ${score.white}, ${game.players.black.name} ${score.black}`}>
      <span>{w}</span><b>{score.white}-{score.black}</b><span>{b}</span>
    </span>
  );
}

/** A TV-style three-letter name: "Ryan" is RYA. Two players with the same start get initials and digits ("Player 1" is P1). */
function abbr(name: string, alt = false): string {
  const clean = name.trim() || "?";
  if (alt || /\d$/.test(clean)) return (clean[0] + (clean.match(/\d+$/)?.[0] ?? clean.slice(-1))).toUpperCase();
  return clean.replace(/\s+/g, "").slice(0, 3).toUpperCase();
}

function StadiumClock({ ms, running }: { ms: number; running: boolean }) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return (
    <span className={`clock stadium${running ? " running" : ""}${s <= 30 ? " low" : ""}`} role="timer" aria-label={`${Math.floor(s / 60)} minutes ${s % 60} seconds left`}>
      <span className="digits" data-ghost="88:88">{mm}<span className="colon">:</span>{ss}</span>
    </span>
  );
}
