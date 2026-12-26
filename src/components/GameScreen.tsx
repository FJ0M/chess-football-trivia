// The game screen: the board and the layout around it. The pieces around the board live in
// PlayerBar.tsx, MatchPanel.tsx (question / Who am I? / result), PowerBar.tsx and BoardArt.tsx.
// Class names (.board, .sq, .pc, .quiz, .powers, .pw, .player) are the ones every
// style in themes.css dresses up.

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { GameStyle } from "../theme/themes";
import type { SfxName } from "../audio/sfx";
import { setDucked } from "../audio/engine";
import type { PassAndPlayView } from "../settings/settings";
import { useGame } from "../game/useGame";
import { clockOwner, savable, type SetupChoice } from "../game/match";
import { destsFor, isPromotion, pieceAt, powerTargets, resolveMove, turnOf, ROLE_NAME } from "../game/rules";
import { clubShort } from "../game/clubs";
import { useMatchStats } from "../game/useMatchStats";
import type { MatchStats } from "../game/history";
import { saveMatch, type SavedMatch } from "../game/savedMatch";
import type { Color, GameState } from "../game/types";
import { material } from "../game/material";
import { useCommentary } from "../game/useCommentary";
import { boardFrames } from "../game/replay";
import { BoardFx, ScreenFx } from "./MatchFx";
import { markTip, seenTips, tipFor, TIP_TEXT, type TipId } from "../game/tips";
import { FILES, GLYPH, HotSpotIcon, MarkerArrow, ScoutEye, TvGlyph, boardArray, checkedKing } from "./BoardArt";
import { BotTrivia, Panel } from "./MatchPanel";
import { PlayerBar, Scoreline } from "./PlayerBar";
import { PowerBar } from "./PowerBar";
import { TWO_COLUMNS, coverDelayMs, useCoverWait, useMedia, usePrefersReducedMotion, useStableGame } from "./matchHooks";

interface Props {
  style: GameStyle;
  play: (s: SfxName) => void;
  setup: SetupChoice;
  view: PassAndPlayView;
  /** Animations on (off with the Reduce motion setting or the phone's own setting). */
  motion?: boolean;
  /** The commentator's ticker under the board. */
  commentary?: boolean;
  paused: boolean;
  onPause: () => void;
  onExit: () => void;
  /** Label for the button on the full-time panel (default "New game"). */
  exitLabel?: string;
  onFinish: (game: GameState, stats: MatchStats) => void;
  /** Watch the replay of the match that just finished. */
  onReplay?: () => void;
  /** A saved match to carry on with. */
  resume?: SavedMatch;
}

export function GameScreen(props: Props) {
  const g = useGame(props.setup, props.play, props.paused, props.resume?.game);
  return <MatchView {...props} g={g} />;
}

/** What the screen needs from a match: useGame on this device, or useOnlineGame (src/online) for a match on the server. */
export type MatchControls = ReturnType<typeof useGame>;

interface ViewProps extends Omit<Props, "setup" | "paused" | "resume"> {
  g: MatchControls;
  /** Set up a match saved on this device (not online ones: the server keeps those). */
  setup?: SetupChoice;
  resume?: SavedMatch;
  /** Online: the side this phone plays. The board faces it and only it can move. */
  me?: Color;
  /** Online: offer the other player a draw (they answer on their phone). */
  onOfferDraw?: () => void;
  /** Online: a line above the buttons (a draw offer to answer, or waiting on one). */
  banner?: ReactNode;
  /** Online: more on the full-time panel (Rematch). */
  overExtra?: ReactNode;
  /** Online: the counts so far for this match (kept on the phone between visits), and where to keep them. */
  initialStats?: MatchStats;
  onStats?: (stats: MatchStats) => void;
}

export function MatchView({ g, style, play, setup, view, motion = true, commentary = true, onPause, onExit, exitLabel, onFinish, onReplay, resume, me, onOfferDraw, banner, overExtra, initialStats, onStats }: ViewProps) {
  const { game, phase } = g;
  const online = me !== undefined;
  // The clocks change the game state 5 times a second. Everything that only depends on the
  // position (legal moves, power-up targets, prices) works from this copy, which only changes
  // when something other than a clock does.
  const board0 = useStableGame(game);
  const stats = useMatchStats(board0, phase, resume?.stats ?? initialStats);
  const latest = useRef({ game, phase });
  latest.current = { game, phase };
  // Save the match after every finished turn, so a reload doesn't lose it.
  useEffect(() => {
    const save = setup && savable({ game, phase });
    if (save) saveMatch(setup, save, stats.current);
    onStats?.(stats.current);
  }, [game.fen, game.step, game.outcome, phase.kind]); // eslint-disable-line react-hooks/exhaustive-deps
  // Leaving the app (a call, a text, the home screen) pauses the match, clocks and bots included.
  useEffect(() => {
    // Online the server pauses the match itself when a phone drops out.
    if (online || !setup) return;
    const hide = () => {
      if (!document.hidden) return;
      onPause();
      // Save the clocks as they are now too, not just as they were at the start of the turn.
      const save = savable(latest.current, true);
      if (save) saveMatch(setup, save, stats.current);
    };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", hide);
    return () => { document.removeEventListener("visibilitychange", hide); window.removeEventListener("pagehide", hide); };
  }, [onPause]);
  const [sel, setSel] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<"resign" | "draw" | null>(null);

  const turn = turnOf(game);
  // At full time the screen faces the winner (in "Flat on the table" that's who lifts the trophy).
  const winner = game.outcome && "winner" in game.outcome ? game.outcome.winner : null;
  const active: Color = "color" in phase ? phase.color : phase.kind === "shootout" ? phase.taker : phase.kind === "over" && winner ? winner : turn;
  const humans = (["white", "black"] as Color[]).filter((c) => game.players[c].kind === "human");
  const local = game.options.mode === "local";
  // "Flat on the table" turns the whole card round for Black, so the board inside is drawn from Black's side:
  // after the 180° turn the pieces stay where they sit on the table and only the screen faces the other way.
  // "Pass the phone" just draws the board from the side of whoever is up.
  const orientation: Color = me ?? (local ? active : humans[0] ?? "white");
  /** "Flat on the table": the whole game turns 180 degrees for Black, so the board and every card face them. */
  const flipAll = local && view === "flip" && active === "black";
  const humanToAct = online ? active === me : game.players[active].kind === "human";
  // In "Flat on the table" the layout is symmetric about the board (app.css, .flip-mode): equal space on
  // each side, each scrolling on its own. Turning the screen 180 degrees then leaves the board exactly
  // where it was, so it never jumps between turns and the page scroll never has to change.

  const dests = useMemo(() => (phase.kind === "move" && humanToAct ? destsFor(board0) : new Map<string, string[]>()), [board0, phase.kind, humanToAct]);
  const targets = useMemo(() => {
    if (phase.kind !== "target") return new Set<string>();
    return new Set(powerTargets(board0, phase.power, phase.first));
  }, [board0, phase]);

  function tap(sq: string) {
    // Looking back at an earlier move: a tap on the board brings it back to now.
    if (shown) { goLive(); return; }
    if (phase.kind === "target") { g.tapTarget(sq); return; }
    if (phase.kind !== "move" || !humanToAct) return;
    const piece = pieceAt(game.fen, sq);
    if (sel && dests.get(sel)?.includes(sq)) {
      // The "Who am I?" decides the real piece, so any promotion the rules allow will do
      // (during Extra Time or a Free Kick a queen might give check where a knight doesn't).
      const uci = isPromotion(game, sel, sq) ? (["q", "r", "b", "n"].map((r) => sel + sq + r).find((u) => resolveMove(game, u)) ?? sel + sq + "q") : sel + sq;
      setSel(null);
      g.move(uci);
      return;
    }
    if (piece && piece.color === turn && dests.has(sq)) { setSel(sq); play("select"); return; }
    if (piece && piece.color === turn) {
      const frozen = game.frozen.some((f) => f.square === sq);
      play("locked");
      if (frozen) setSelNote("That piece is frozen this turn");
    }
    setSel(null);
  }
  // Drag-to-move: press on one of your pieces and drag it to a square. A press that doesn't
  // move far stays a tap, so tap-tap still works. The board never scrolls, so touch can drag freely.
  const dragRef = useRef<{ from: string; x: number; y: number; moved: boolean } | null>(null);
  const [drag, setDrag] = useState<{ from: string; dx: number; dy: number } | null>(null);
  const dropped = useRef<string | null>(null);
  const swallowClick = useRef(false);
  const squareAt = (x: number, y: number) => document.elementFromPoint(x, y)?.closest("[data-sq]")?.getAttribute("data-sq") ?? null;
  const dragHandlers = {
    onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
      if (shown || phase.kind !== "move" || !humanToAct || e.button > 0) return;
      const from = (e.target as Element).closest("[data-sq]")?.getAttribute("data-sq");
      const piece = from ? pieceAt(game.fen, from) : null;
      dragRef.current = from && piece?.color === turn && dests.has(from) ? { from, x: e.clientX, y: e.clientY, moved: false } : null;
    },
    onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
      const r = dragRef.current;
      if (!r) return;
      // "Flat on the table" turns the screen round for Black, so screen movement is backwards.
      const k = flipAll ? -1 : 1;
      const dx = (e.clientX - r.x) * k;
      const dy = (e.clientY - r.y) * k;
      if (!r.moved) {
        if (Math.hypot(dx, dy) < 8) return;
        r.moved = true;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        if (sel !== r.from) { setSel(r.from); play("select"); }
      }
      setDrag({ from: r.from, dx, dy });
    },
    onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
      const r = dragRef.current;
      dragRef.current = null;
      if (!r?.moved) return;
      setDrag(null);
      swallowClick.current = true;
      const to = squareAt(e.clientX, e.clientY);
      if (to && dests.get(r.from)?.includes(to)) { dropped.current = to; tap(to); }
    },
    onPointerCancel() { dragRef.current = null; setDrag(null); },
    onClickCapture(e: React.MouseEvent) {
      // The click after a drag isn't a tap.
      if (swallowClick.current) { swallowClick.current = false; e.stopPropagation(); }
    },
  };
  const [selNote, setSelNote] = useState<string | null>(null);
  useEffect(() => { setSelNote(null); }, [game, phase]);
  useEffect(() => { if (game.outcome) onFinish(game, stats.current); }, [game.outcome]); // eslint-disable-line react-hooks/exhaustive-deps

  const rows = orientation === "white" ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const cols = orientation === "white" ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
  // Flicking back through the moves (like chess.com): only this screen looks back, the match carries on.
  // `back` is which earlier position is showing (an index into the board frames), null for the live board.
  const frames = useMemo(() => boardFrames(game.replay), [game.replay]);
  const liveAt = frames.length && frames[frames.length - 1].fen === game.fen ? frames.length - 1 : frames.length;
  const [back, setBack] = useState<number | null>(null);
  const last = game.lastMove;
  const top: Color = orientation === "white" ? "black" : "white";
  const bottom: Color = orientation;
  const mat = material(game.captured);
  const names = { white: callName(game, "white"), black: callName(game, "black") };
  const line = useCommentary(board0, g.events, commentary && phase.kind !== "whoami", names, g.evaluate);
  const osReduce = usePrefersReducedMotion();
  const fx = motion && !osReduce;
  // The piece that just moved slides in from where it came from (squares across and down, as drawn).
  const slide = useMemo(() => {
    if (!fx || !game.lastMove || back !== null) return null;
    const [from, to] = game.lastMove;
    // A piece you dragged is already there: no slide.
    if (dropped.current === to) { dropped.current = null; return null; }
    const sign = orientation === "white" ? 1 : -1;
    const dx = (FILES.indexOf(from[0]) - FILES.indexOf(to[0])) * sign;
    const dy = (Number(to[1]) - Number(from[1])) * sign;
    return dx || dy ? ({ "--dx": dx, "--dy": dy } as CSSProperties) : null;
  }, [game.lastMove, orientation, fx, back !== null]); // eslint-disable-line react-hooks/exhaustive-deps
  const flipMode = local && view === "flip";
  // The screen never scrolls, so where there's only one column (phones and tablets held upright, and
  // "Flat on the table") questions, cards and results sit over the board instead of pushing it off the
  // screen (it isn't playable then anyway). With a second column beside the board they go there.
  const twoColumns = useMedia(TWO_COLUMNS);
  const [peek, setPeek] = useState(false);
  useEffect(() => { setPeek(false); }, [phase.kind]);
  // Music and crowd drop while a question, a "Who am I?" or a penalty is up.
  const thinking = phase.kind === "question" || phase.kind === "whoami" || phase.kind === "shootout";
  useEffect(() => { setDucked(thinking); }, [thinking]);
  useEffect(() => () => setDucked(false), []);
  // A bot's question is a one-line summary under the board, never a cover over it, so you can see what it just did.
  const botTrivia = !humanToAct && (phase.kind === "cards" || phase.kind === "question" || phase.kind === "result");
  const panelOnBoard = (flipMode || !twoColumns) && !botTrivia && (phase.kind === "cards" || phase.kind === "question" || phase.kind === "result" || phase.kind === "shootout");
  // You can look back whenever the board is on show: not under a question, a "Who am I?", penalties or full time
  // (that has the full replay).
  const canLook = liveAt > 0 && !panelOnBoard && phase.kind !== "whoami" && phase.kind !== "shootout" && phase.kind !== "over";
  const shown = canLook && back !== null ? frames[Math.min(back, liveAt - 1)] : null;
  const goLive = () => setBack(null);
  const lookBack = () => { if (canLook) { setBack((b) => Math.max(0, (b ?? liveAt) - 1)); setSel(null); } };
  const lookOn = () => setBack((b) => (b === null || b + 1 >= liveAt ? null : b + 1));
  // Whenever something needs you (your move after theirs, a question, a "Who am I?"), the board comes back
  // to now by itself, so you never answer or move without seeing the live position. While you wait, it stays put.
  const needsYou = humanToAct ? `${phase.kind}:${game.history.length}:${game.step ?? ""}` : "";
  useEffect(() => { if (needsYou) setBack(null); }, [needsYou]);
  // Arrow keys on a keyboard.
  useEffect(() => {
    if (!canLook && back === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, select")) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); lookBack(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); lookOn(); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  // The king in check glows (and the mated king keeps glowing at full time).
  const liveCheck = useMemo(() => checkedKing(board0), [board0]);
  // What the board draws: the live match, or the earlier position you're looking at (just the pieces and that move).
  const board = boardArray(shown ? shown.fen : game.fen);
  const drawnLast = shown ? shown.last : last;
  const checkSq = shown ? null : liveCheck;
  const hotSpots = shown ? [] : game.hotSpots;
  const frozen = shown ? [] : game.frozen;
  // The cover waits a moment so the move that caused it is seen first: longer after a Hot Spot (Scorched Turf).
  const coverWait = useCoverWait(panelOnBoard, coverDelayMs(phase, fx));
  // One-time tips for new players: each rule the first time it matters (src/game/tips.ts).
  const [tipSeen] = useState(seenTips);
  const [tipDone, setTipDone] = useState<TipId[]>([]);
  const tipMe: Color | null = me ?? (humans.length === 1 ? humans[0] : humanToAct ? active : null);
  const tip = tipMe ? tipFor(board0, phase, tipMe, new Set([...tipSeen, ...tipDone])) : null;
  // Once shown it counts as seen, so it never comes back in a later game.
  useEffect(() => { if (tip) markTip(tip); }, [tip]);
  const commentaryLine = line && <p className="commentary" aria-live="polite" title={line.text}><Mic /><span key={line.id}>{line.text}</span></p>;

  return (
    <div className={`screen style-${style.id}${flipMode ? " flip-mode" : ""}${flipAll ? " flip-all" : ""}`}>
      {/* The two sides of the board. They only become boxes of their own in "Flat on the table";
          everywhere else they're display: contents, so the layout is the same as without them. */}
      <div className="side far">
        <div className="strip">
          <span>{game.options.chess960 ? `Chess960 · No. ${game.options.position}` : game.options.trivia ? <><em className="wide-only">Football </em>trivia</> : "Plain chess"}</span>
          <Scoreline game={game} score={mat.goals} />
          {/* Action replay: flick back through the moves played so far, like the replay on TV (the board goes back
              to live by itself when you're needed). The controls lie over the board while it's on. */}
          <span className="move-nav">
            <button type="button" className={`tv-replay${shown ? " on" : ""}`} aria-label={shown ? "Back to live" : "Action replay: look back at the moves"} aria-pressed={!!shown} disabled={!canLook} onClick={shown ? goLive : lookBack}>
              <TvGlyph kind="rewind" /><span>Replay</span>
            </button>
            <span className="now">Move {Math.ceil((game.history.length + 1) / 2)}</span>
          </span>
        </div>
        {/* Flat on the table: the commentary sits on the far side, where there's room, facing the player who's waiting. */}
        {flipMode && commentaryLine}
        <PlayerBar game={game} color={top} active={active} ticking={clockOwner(game, phase)} bubble={g.bubble} bench={mat.bench[top]} lead={mat.score[top] - mat.score[bottom]} ebk={g.ebk[top]} style={style} />
      </div>
      {/* The board takes whatever height is left; .board-wrap is a size container, so the board is the
          largest square that fits in it. Questions and the "Who am I?" are drawn in the same space. */}
      <div className="board-wrap">
        {/* During a "Who am I?" the board is hidden (and the clocks stop): it's just the footballer. */}
        {phase.kind === "whoami" && <div className="whoami-stage"><Panel g={g} phase={phase} game={game} humanToAct={humanToAct} onExit={onExit} onReplay={onReplay} exitLabel={exitLabel} overExtra={overExtra} /></div>}
        <div className={`board${drag ? " dragging" : ""}${shown ? " looking-back" : ""}`} role="grid" aria-label="Chess board" hidden={phase.kind === "whoami"} {...dragHandlers}>
          {rows.map((r) => cols.map((c) => {
            const sq = FILES[c] + (r + 1);
            const p = board[r][c];
            const cls = [
              "sq", (r + c) % 2 === 1 ? "l" : "",
              drawnLast && (drawnLast[0] === sq || drawnLast[1] === sq) ? "last" : "",
              sel === sq ? "sel" : "",
              hotSpots.includes(sq) ? "hot" : "",
              frozen.some((f) => f.square === sq) ? "frozen" : "",
              !shown && targets.has(sq) ? "target" : "",
              !shown && phase.kind === "target" && phase.first === sq ? "sel" : "",
              !shown && g.overlay.attacked?.includes(sq) ? "flagged" : "",
              !shown && g.overlay.scout === sq ? "scout" : "",
              checkSq === sq ? "check" : "",
            ].join(" ");
            const isDest = !!sel && !!dests.get(sel)?.includes(sq);
            const states = [
              checkSq === sq ? "in check" : "",
              hotSpots.includes(sq) ? "Hot Spot" : "",
              frozen.some((f) => f.square === sq) ? "frozen" : "",
              sel === sq ? "selected" : "",
              isDest ? (p ? "can capture here" : "can move here") : "",
              !shown && targets.has(sq) ? "power-up target" : "",
            ].filter(Boolean);
            // Coordinates sit inside the edge squares: files along the bottom row, ranks up the left column.
            const fileMark = r === rows[7] ? FILES[c] : null;
            const rankMark = c === cols[0] ? String(r + 1) : null;
            return (
              <button key={sq} type="button" className={`${cls}${drag?.from === sq ? " drag-from" : ""}`} data-sq={sq} onClick={() => tap(sq)} aria-label={`${sq}${p ? ` ${p.color} ${ROLE_NAME[p.role]}` : ""}${states.length ? ` (${states.join(", ")})` : ""}`}>
                {hotSpots.includes(sq) && <HotSpotIcon />}
                {p && <span className={`pc ${p.color === "white" ? "w" : "b"}${slide && last && last[1] === sq ? " slide" : ""}${drag?.from === sq ? " held" : ""}`}
                  style={drag?.from === sq ? { transform: `translate(${drag.dx}px, ${drag.dy}px) scale(1.15)` } : slide && last && last[1] === sq ? slide : undefined}>{GLYPH[p.role]}{"︎"}</span>}
                {isDest && <span className={p ? "dot cap" : "dot"} />}
                {rankMark && <span className="coord rank" aria-hidden="true">{rankMark}</span>}
                {fileMark && <span className="coord file" aria-hidden="true">{fileMark}</span>}
                {!shown && g.overlay.scout === sq && <span className="scout-tag" aria-hidden="true"><ScoutEye /></span>}
              </button>
            );
          }))}
          {/* No last-move arrow while a Scout Report is showing, so the only marking is the scouted piece. */}
          {style.id === "tactics" && drawnLast && (shown || !g.overlay.scout) && <MarkerArrow from={drawnLast[0]} to={drawnLast[1]} orientation={orientation} color="#fff7a8" id="ah" />}
          {!shown && g.overlay.tip && <MarkerArrow from={g.overlay.tip[0]} to={g.overlay.tip[1]} orientation={orientation} color="#ff2d95" id="tip" outline />}
          {fx && !shown && <BoardFx events={g.events} now={g.now} orientation={orientation} />}
        </div>
        {/* Looking back: what this position was, and the way back to now (it lies over the board, so nothing moves). */}
        {/* The TV replay sweep, once, as it starts. */}
        {shown && fx && <div className="tv-wipe" aria-hidden="true"><span>Action replay</span></div>}
        {/* After a Hot Spot the cards wait a moment, so the Scorched Turf animation shows before they cover the board. */}
        {panelOnBoard && (
          <div className={`board-cover${coverWait ? " waiting" : ""}${peek ? " peek" : ""}`}>
            {!peek && <Panel g={g} phase={phase} game={game} humanToAct={humanToAct} onExit={onExit} onReplay={onReplay} exitLabel={exitLabel} overExtra={overExtra} />}
            {/* The card choice depends on the position (a wrong Screamer freezes the piece you moved), so you can look first,
                and while a question or its result is up the board is a tap away too. */}
            {phase.kind !== "shootout" && (
              <button type="button" className="peek-btn" aria-pressed={peek} onClick={() => setPeek((v) => !v)}>
                {peek ? "Back to the cards" : "See the board"}
              </button>
            )}
          </div>
        )}
      </div>
      <div className="side near">
        <PlayerBar game={game} color={bottom} active={active} ticking={clockOwner(game, phase)} bubble={g.bubble} bench={mat.bench[bottom]} lead={mat.score[bottom] - mat.score[top]} ebk={g.ebk[bottom]} style={style} />

        <div className="controls">
          {/* The board never jumps: everything here that comes and goes during play has a fixed space
              (playtest 2026-12-04). The commentary is always two lines, the panel slot is always at least
              as tall as the "to move" box (an invisible copy of it holds the space, so each Look sizes it
              in its own fonts), even while the cards cover the board, and a tip lies over them. */}
          <div className="stage">
            {!flipMode && commentaryLine}
            <div className="panel-slot">
              <div className="quiz idle slot-ghost" aria-hidden="true"><div className="meta"><span>Open play</span></div><p className="q small">&nbsp;<span className="ghost-2"><br />&nbsp;</span></p></div>
              {botTrivia ? <BotTrivia phase={phase} game={game} /> : phase.kind !== "whoami" && !panelOnBoard && <Panel g={g} phase={phase} game={game} humanToAct={humanToAct} onExit={onExit} onReplay={onReplay} exitLabel={exitLabel} overExtra={overExtra} />}
            </div>
            {/* Action replay: the controls lie over the commentary and the question slot (not needed while you look back),
                so the whole board stays in view and nothing moves. */}
            {shown && (
              <div className="tv-bar" role="group" aria-label="Action replay">
                <button type="button" className="tv-btn" aria-label="Previous move" disabled={back === 0} onClick={lookBack}><TvGlyph kind="back" /></button>
                <div className="tv-now" aria-live="polite">
                  <span className="tv-tag"><i aria-hidden="true" />Replay</span>
                  <b>{shown.text}</b>
                  {shown.detail && <small>{shown.detail}</small>}
                </div>
                <button type="button" className="tv-btn" aria-label="Next move" onClick={lookOn}><TvGlyph kind="on" /></button>
                <button type="button" className="tv-btn tv-live" onClick={goLive}><i aria-hidden="true" />Live</button>
              </div>
            )}
            {tip && (
              <div className="tip-bar" role="status">
                <span>{TIP_TEXT[tip]}</span>
                <button type="button" onClick={() => setTipDone((d) => [...d, tip])}>Got it</button>
              </div>
            )}
          </div>
          {game.options.trivia && phase.kind !== "over" && phase.kind !== "shootout" && phase.kind !== "whoami" && (
            <PowerBar game={board0} phase={phase} color={me ?? (local ? active : humans[0] ?? turn)} enabled={humanToAct && phase.kind === "move"} onPick={g.choosePower} play={play} />
          )}
          {style.id === "broadcast" ? <div className="ticker"><b>LIVE</b> · {selNote ?? g.note}</div> : <p className="hint" aria-live="polite">{phase.kind === "over" ? "" : selNote ?? g.note}</p>}
          {phase.kind !== "over" && banner}
          {phase.kind !== "over" && (
            <div className="game-actions">
              {confirm ? (
                <>
                  <span>{confirm === "resign" ? "Resign this game?" : onOfferDraw ? `Offer a draw?${game.options.trivia ? " (It goes to penalties.)" : ""}` : "Both agree a draw?"}</span>
                  <button type="button" onClick={() => { if (confirm === "resign") g.resign(me ?? (humans.length === 1 ? humans[0] : turn)); else if (onOfferDraw) onOfferDraw(); else g.agreeDraw(); setConfirm(null); }}>Yes</button>
                  <button type="button" onClick={() => setConfirm(null)}>No</button>
                </>
              ) : (
                <>
                  <button type="button" onClick={() => setConfirm("resign")}>Resign</button>
                  {(local || onOfferDraw) && <button type="button" disabled={!!onOfferDraw && (phase.kind !== "move" || !!banner)} onClick={() => setConfirm("draw")}>Offer draw</button>}
                  <button type="button" onClick={onPause}>Menu</button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      {fx && <ScreenFx events={g.events} now={g.now} names={names} />}
    </div>
  );
}

/** The name the commentator uses: "You" reads oddly in third person, so it's your club instead. */
function callName(game: GameState, c: Color): string {
  const p = game.players[c];
  if (p.name.trim().toLowerCase() !== "you") return p.name;
  return p.club ? clubShort(p.club) : c === "white" ? "White" : "Black";
}

function Mic() {
  return (
    <svg className="mic" viewBox="0 0 24 24" aria-label="Commentator" role="img">
      <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
      <path d="M6 11a6 6 0 0 0 12 0M12 17v4M8.5 21h7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
