// Match replay: step through a finished match, moment by moment (moves, power-ups,
// questions and penalties), with a line of who was on top and the turning points marked.

import { useEffect, useMemo, useRef, useState } from "react";
import { ScreenHead } from "./Menus";
import { FILES, MarkerArrow, PieceArt, TvGlyph, boardArray } from "./BoardArt";
import { loadBots } from "../game/bots";
import { edgeLine, turningPoints, type SavedReplay, type TurningPoint } from "../game/replay";
import type { Color, ReplayFrame } from "../game/types";
import type { SfxName } from "../audio/sfx";

const STEP_MS = 1100;

/** The engine's score for each frame (White's view), looked up one position at a time. Null until it has looked. */
function useEngineScores(frames: ReplayFrame[]): { cps: Array<number | null>; done: boolean } {
  const [cps, setCps] = useState<Array<number | null>>(() => frames.map(() => null));
  const [done, setDone] = useState(false);
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const mod = await loadBots();
        const out: Array<number | null> = frames.map(() => null);
        for (let i = 0; i < frames.length; i++) {
          if (!live) return;
          // Questions and penalties don't move a piece: same score as the moment before.
          if (i > 0 && frames[i].fen === frames[i - 1].fen) { out[i] = out[i - 1]; continue; }
          out[i] = await mod.evaluate(frames[i].fen, false, true).catch(() => null);
          if (i % 8 === 7 && live) setCps([...out]);
        }
        if (live) { setCps(out); setDone(true); }
      } catch {
        if (live) setDone(true); // no engine (offline): the material count stands
      }
    })();
    return () => { live = false; };
  }, [frames]);
  return { cps, done };
}

function ReplayBoard({ frame, styleId, orientation }: { frame: ReplayFrame; styleId: string; orientation: Color }) {
  const board = boardArray(frame.fen);
  const rows = orientation === "white" ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const cols = orientation === "white" ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
  const last = frame.last;
  return (
    <div className={`daily-board replay-board style-${styleId}`}>
      <div className="board" role="img" aria-label={`Board after ${frame.text}`}>
        {rows.map((r) => cols.map((c) => {
          const sq = FILES[c] + (r + 1);
          const p = board[r][c];
          const cls = ["sq", (r + c) % 2 === 1 ? "l" : "", last && (last[0] === sq || last[1] === sq) ? "last" : ""].join(" ");
          return (
            <div key={sq} className={cls}>
              {p && <span className={`pc ${p.color === "white" ? "w" : "b"}`}><PieceArt role={p.role} /></span>}
              {c === cols[0] && <span className="coord rank" aria-hidden="true">{r + 1}</span>}
              {r === rows[7] && <span className="coord file" aria-hidden="true">{FILES[c]}</span>}
            </div>
          );
        }))}
        {styleId === "tactics" && last && <MarkerArrow from={last[0]} to={last[1]} orientation={orientation} color="#fff7a8" id="replay-ah" />}
      </div>
    </div>
  );
}

/** Who was on top through the match: the line rises for `top`, with the turning points marked. Tap to jump there. */
function EdgeGraph({ edge, top, points, at, names, onSeek }: {
  edge: number[]; top: Color; points: TurningPoint[]; at: number; names: Record<Color, string>; onSeek: (i: number) => void;
}) {
  const W = 300, H = 56;
  const n = Math.max(1, edge.length - 1);
  const x = (i: number) => (i / n) * W;
  const y = (p: number) => (top === "white" ? 1 - p : p) * H;
  const line = edge.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p).toFixed(1)}`).join("");
  const area = `${line}L${W} ${H / 2}L0 ${H / 2}Z`;
  const bottom: Color = top === "white" ? "black" : "white";
  const seek = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    onSeek(Math.round(((e.clientX - r.left) / r.width) * n));
  };
  return (
    <div className="replay-graph">
      <span className="rg-top">{names[top]} on top</span>
      <div className="rg-plot">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" onPointerDown={seek} role="img" aria-label="Who was on top through the match. Tap to jump to a moment.">
        <clipPath id="rg-up"><rect x="0" y="0" width={W} height={H / 2} /></clipPath>
        <clipPath id="rg-down"><rect x="0" y={H / 2} width={W} height={H / 2} /></clipPath>
        <path d={area} className="rg-up" clipPath="url(#rg-up)" />
        <path d={area} className="rg-down" clipPath="url(#rg-down)" />
        <line x1="0" x2={W} y1={H / 2} y2={H / 2} className="rg-mid" />
        <path d={line} className="rg-line" />
        <line x1={x(at)} x2={x(at)} y1="0" y2={H} className="rg-now" />
      </svg>
      {/* The markers sit over the line as HTML, so they stay round however wide the graph is. */}
      {points.map((t) => (
        <button key={t.index} type="button" className={`rg-dot${t.index === at ? " on" : ""}`} style={{ left: `${(t.index / n) * 100}%`, top: `${(y(edge[t.index]) / H) * 100}%` }}
          aria-label={`Turning point at moment ${t.index}`} onClick={() => onSeek(t.index)} />
      ))}
      </div>
      <span className="rg-bottom">{names[bottom]} on top</span>
    </div>
  );
}

const pct = (p: number) => `${Math.round(p * 100)}%`;

export function ReplayScreen({ replay, styleId, play, onBack }: { replay: SavedReplay; styleId: string; play: (s: SfxName) => void; onBack: () => void }) {
  const { frames, names } = replay;
  const viewer: Color = replay.you ?? "white";
  const [at, setAt] = useState(frames.length - 1);
  const [playing, setPlaying] = useState(false);
  const { cps, done } = useEngineScores(frames);
  const edge = useMemo(() => edgeLine(frames, cps), [frames, cps]);
  const points = useMemo(() => turningPoints(frames, edge), [frames, edge]);
  const f = frames[at];

  const go = (i: number, sound = true) => {
    const next = Math.max(0, Math.min(frames.length - 1, i));
    if (next === at) return;
    if (sound) {
      const fr = frames[next];
      if (fr.kind === "move") play("move");
      else if (fr.kind === "answer" || fr.kind === "whoami" || fr.kind === "kick") play(fr.good ? "correct" : "wrong");
      else if (fr.kind === "power") play("powerup");
    }
    setAt(next);
  };
  const goRef = useRef(go);
  goRef.current = go;

  // Play: a moment every STEP_MS, stopping at full time.
  useEffect(() => {
    if (!playing) return;
    if (at >= frames.length - 1) { setPlaying(false); return; }
    const t = setTimeout(() => goRef.current(at + 1), STEP_MS);
    return () => clearTimeout(t);
  }, [playing, at, frames.length]);

  // Arrow keys step, space plays.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") { setPlaying(false); goRef.current(at - 1); }
      else if (e.key === "ArrowRight") { setPlaying(false); goRef.current(at + 1); }
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [at]);

  const turn = points.find((t) => t.index === at);
  const who = (c: Color) => (replay.you ? (c === replay.you ? "your way" : `${names[c]}'s way`) : `${names[c]}'s way`);
  const moment = (t: TurningPoint) => {
    const fr = frames[t.index];
    const move = fr.ply ? `Move ${Math.ceil(fr.ply / 2)}` : "Kick-off";
    return fr.kind === "kick" ? "Winning penalty" : `${move}: ${fr.kind === "move" ? fr.text.replace(/^\d+(\.|\u2026) /, "") : fr.text.replace(/^[^:]+: /, "")}`;
  };
  /** Chances to win from the viewer's side (you vs a bot, White in Pass and Play). */
  const mine = (p: number) => (viewer === "white" ? p : 1 - p);
  const chances = replay.you ? "your chances" : `${names.white}'s chances`;
  const side = (c?: Color) => (c ? (c === "white" ? "w" : "b") : "");

  return (
    <section className="setup replay" aria-labelledby="replay-title">
      <ScreenHead id="replay-title" title="Replay" onBack={onBack} />
      <p className="replay-sub"><b>{replay.you ? `vs ${names[replay.you === "white" ? "black" : "white"]}` : `${names.white} v ${names.black}`}</b> · {replay.result}</p>
      <div className="replay-form" aria-label="Form at this moment">
        <span><i className="dot-w" aria-hidden="true" />{names.white} <b>⚡{f.form[0]}</b></span>
        <span>{at + 1}/{frames.length}</span>
        <span><b>⚡{f.form[1]}</b> {names.black}<i className="dot-b" aria-hidden="true" /></span>
      </div>
      <ReplayBoard frame={f} styleId={styleId} orientation={viewer} />
      <div className={`replay-card ${f.good === true ? "good" : f.good === false ? "bad" : ""} ${turn ? "turn" : ""}`} aria-live="polite">
        <b><i className={`dot-${side(f.color)}`} aria-hidden="true" />{f.text}</b>
        {turn ? <small className="replay-turn">Turning point: swung it {who(turn.side)} ({chances} {pct(mine(turn.from))} → {pct(mine(turn.to))})</small>
          : f.detail && <small>{f.detail}</small>}
      </div>
      <div className="replay-controls">
        <button type="button" aria-label="Kick-off" onClick={() => { setPlaying(false); go(0, false); }}><TvGlyph kind="start" /></button>
        <button type="button" aria-label="Back one" onClick={() => { setPlaying(false); go(at - 1); }}><TvGlyph kind="back" /></button>
        <button type="button" className="play" aria-label={playing ? "Pause" : "Play"} onClick={() => { if (at >= frames.length - 1) setAt(0); setPlaying(!playing); }}><TvGlyph kind={playing ? "pause" : "play"} /></button>
        <button type="button" aria-label="Forward one" onClick={() => { setPlaying(false); go(at + 1); }}><TvGlyph kind="on" /></button>
        <button type="button" aria-label="Full time" onClick={() => { setPlaying(false); go(frames.length - 1, false); }}><TvGlyph kind="end" /></button>
      </div>
      <EdgeGraph edge={edge} top={viewer} points={points} at={at} names={names} onSeek={(i) => { setPlaying(false); go(i, false); }} />
      <div className="replay-points">
        <h3>Where it turned{done ? "" : " (the engine is still reading the game…)"}</h3>
        {points.length ? (
          <div className="replay-chips">
            {points.map((t) => (
              <button key={t.index} type="button" className={`chip ${t.side === viewer ? "up" : "down"}${t.index === at ? " on" : ""}`} onClick={() => { setPlaying(false); go(t.index, false); }}>
                {moment(t)}
              </button>
            ))}
          </div>
        ) : <p className="muted">{done ? "No big swings: a tight one all the way." : "Looking…"}</p>}
      </div>
    </section>
  );
}
