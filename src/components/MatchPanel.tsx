// The panel beside or over the board: question cards, the question, its result, the
// "Who am I?", the Penalty Shootout and full time. Bots' questions get a one-line summary.

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useGame } from "../game/useGame";
import { cardLabel, RESULT_MS, RESULT_MS_HUMAN, type Phase } from "../game/match";
import { POWER_UP_BY_ID } from "../game/powerups";
import { SET_PIECE_EVERY, PROMO_ORDER, PUSKAS_MISS_FORM, REWARD, promotionChoices, promotionStalemates, turnOf, WHO_AM_I_PIECES, ROLE_NAME } from "../game/rules";
import { clubShort } from "../game/clubs";
import { DRAW_WORDS } from "../game/history";
import { CLUE_MS } from "../game/whoami";
import { TIMER_MS } from "../game/trivia";
import type { Color, GameState, Outcome } from "../game/types";

type G = ReturnType<typeof useGame>;

export function Panel({ g, phase, game, humanToAct, onExit, exitLabel }: { g: G; phase: Phase; game: GameState; humanToAct: boolean; onExit: () => void; exitLabel?: string }): ReactNode {
  const timerStyle = (startedAt: number, limit: number) => ({ "--left": `${Math.max(0, 1 - (g.now - startedAt) / limit) * 100}%` }) as CSSProperties;

  if (!g.ready && game.options.trivia) return <div className="quiz"><p className="q">Warming up the question bank…</p></div>;

  if (phase.kind === "cards") {
    const name = game.players[phase.color].name;
    return (
      <div className="quiz">
        <div className="meta"><span>{phase.label}</span><span>{name === "You" ? "You pick" : `${name} picks`}</span></div>
        <div className="cards">
          {phase.cards.map((c, i) => (
            <button key={i} type="button" className={`qcard d-${c.difficulty}`} disabled={!humanToAct} onClick={() => g.pickCard(i, false)}>
              <b>{c.topic}</b>
              <span>{cardLabel(c).split(" · ")[1]}</span>
              <small>+{REWARD[c.difficulty]} Form · {({ easy: "no risk", medium: "wrong: opponent +2", hard: "wrong: piece booked" } as const)[c.difficulty]}</small>
            </button>
          ))}
        </div>
        {humanToAct && (
          <button type="button" className={`cta${phase.bonus ? " free-puskas" : ""}`} onClick={() => g.pickCard(phase.cards.findIndex((c) => c.difficulty === "hard"), true)}>
            {phase.bonus
              ? <>Free Puskás from the Hot Spot: +{REWARD.puskas} Form, 8 seconds. Wrong costs nothing</>
              : <>Go for a Puskás: turn the Screamer into the goal of the season. +{REWARD.puskas} Form, 8 seconds. Wrong: booked and -{PUSKAS_MISS_FORM} Form</>}
          </button>
        )}
      </div>
    );
  }

  if (phase.kind === "question") {
    const name = game.players[phase.color].name;
    const left = Math.max(0, Math.ceil((phase.limitMs - (g.now - phase.startedAt)) / 1000));
    return (
      <div className="quiz">
        <div className="meta"><span>{phase.label}</span><span>{name} · {left}s</span></div>
        <p className="q">{phase.q.question}</p>
        <div className="timer live" style={timerStyle(phase.startedAt, phase.limitMs)} />
        <div className="answers">
          {phase.q.options.map((o, k) => (
            <button key={k} type="button" disabled={!humanToAct} onClick={() => g.answer(k)}>
              <b>{"ABCD"[k]}</b><span>{o}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (phase.kind === "whoami") {
    return <WhoAmIPanel g={g} phase={phase} game={game} humanToAct={humanToAct} timerStyle={timerStyle} />;
  }

  if (phase.kind === "promote") {
    const name = game.players[phase.color].name;
    const choices = promotionChoices(phase.earned);
    return (
      <div className="quiz promote good">
        <div className="meta"><span>Right on clue {phase.clues}: it was {phase.set.name ?? phase.set.options[phase.set.answer]}</span><span>{name} picks a piece</span></div>
        <p className="fine">You earned a {ROLE_NAME[phase.earned]}. Take it, or any lower piece.</p>
        <div className="promo-picks">
          {PROMO_ORDER.map((r) => {
            const ok = choices.includes(r);
            const stale = ok && promotionStalemates(game, phase.square, r);
            return (
              <button key={r} type="button" disabled={!ok || !humanToAct} className={stale ? "warn" : ""} onClick={() => g.promote(r)}>
                <span className="glyph" aria-hidden="true">{(phase.color === "white" ? PROMO_GLYPH_W : PROMO_GLYPH_B)[r]}</span>
                <b>{ROLE_NAME[r][0].toUpperCase() + ROLE_NAME[r].slice(1)}</b>
                {stale && <small>Stalemate!</small>}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (phase.kind === "result") {
    return (
      <div className={`quiz result ${phase.correct ? "good" : "bad"}`}>
        <div className="meta"><span>{phase.title}</span></div>
        <div className="answers">
          {phase.options.map((o, k) => (
            <button key={k} type="button" disabled className={k === phase.answer ? "right" : k === phase.choice ? "wrong" : "dim"} aria-label={`${o}${k === phase.answer ? ", right answer" : k === phase.choice ? ", your answer, wrong" : ""}`}><b>{"ABCD"[k]}</b><span>{o}</span>{k === phase.answer ? <i className="mark" aria-hidden="true">✓</i> : k === phase.choice ? <i className="mark" aria-hidden="true">✗</i> : null}</button>
          ))}
        </div>
        <ul className="lines">{phase.lines.map((l) => <li key={l}>{l}</li>)}</ul>
        {phase.explanation && <p className="explain">{phase.explanation}</p>}
        <div className="timer live" style={timerStyle(phase.shownAt, phase.auto ? RESULT_MS : RESULT_MS_HUMAN)} />
        {!phase.auto && <button type="button" className="cta" onClick={g.continueOn}>Play on</button>}
      </div>
    );
  }

  if (phase.kind === "shootout") {
    const taker = game.players[phase.taker];
    const tally = (c: Color) => phase.kicks.filter((k) => k.color === c).map((k) => (k.scored ? "●" : "○")).join(" ");
    const takerHuman = taker.kind === "human";
    return (
      <div className="quiz">
        <div className="meta"><span>Penalty Shootout · {taker.name} to take</span><span>{game.players.white.name} {tally("white") || "–"} | {game.players.black.name} {tally("black") || "–"}</span></div>
        <p className="q">{phase.q.question}</p>
        <div className="timer live" style={timerStyle(phase.startedAt, TIMER_MS.normal)} />
        <div className="answers">
          {phase.q.options.map((o, k) => (
            <button key={k} type="button" disabled={!takerHuman || phase.choice !== null} className={phase.choice === null ? "" : k === phase.q.answer ? "right" : k === phase.choice ? "wrong" : "dim"} onClick={() => g.kick(k)}>
              <b>{"ABCD"[k]}</b><span>{o}</span>
              {phase.choice !== null && k === phase.q.answer ? <i className="mark" aria-hidden="true">✓</i> : phase.choice !== null && k === phase.choice ? <i className="mark" aria-hidden="true">✗</i> : null}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (phase.kind === "over" && game.outcome) {
    return (
      <div className="quiz result">
        <div className="meta"><span>Full time</span></div>
        <p className="q">{outcomeText(game, game.outcome)}</p>
        <button type="button" className="cta" onClick={onExit}>{exitLabel ?? "New game"}</button>
      </div>
    );
  }

  if (phase.kind === "thinking") {
    return (
      <div className="quiz idle">
        <div className="meta"><span>{POWER_UP_BY_ID[phase.power].name}</span><span>{game.players[turnOf(game)].name}</span></div>
        <p className="q small">The engine is reading the game…</p>
      </div>
    );
  }

  // Waiting for a move.
  const mover = game.players[turnOf(game)];
  // Nothing to say beyond whose move it is: short phones show the commentary here instead (app.css).
  const routine = game.step === "normal" && phase.kind === "move";
  return (
    <div className={`quiz idle${routine ? " routine" : ""}`}>
      <div className="meta">
        <span>{game.step === "free-kick" ? "Free Kick" : game.step === "extra-time" ? "Extra Time" : phase.kind === "target" ? POWER_UP_BY_ID[phase.power].name : "Open play"}</span>
        <span>{mover.name} to move</span>
      </div>
      <p className={`q small${phase.kind === "move" && mover.kind === "human" && game.step === "normal" ? " explainer" : ""}`}>{phase.kind === "target" ? `Pick a target to finish ${POWER_UP_BY_ID[phase.power].name}.` : mover.kind === "bot" ? `${mover.name} is thinking…` : game.step === "extra-time" ? "Second move for the same piece: no captures or checks. You can skip it if it would hurt you." : game.options.trivia ? `Questions on captures, every ${SET_PIECE_EVERY}th quiet move and Hot Spots (from move 4).` : "Plain chess: no trivia this game."}</p>
      {game.step === "extra-time" && humanToAct && phase.kind === "move" && <button type="button" className="cta" onClick={g.skipExtra}>Skip the second move</button>}
    </div>
  );
}

const PROMO_GLYPH_W: Record<string, string> = { q: "♕", r: "♖", b: "♗", n: "♘" };
const PROMO_GLYPH_B: Record<string, string> = { q: "♛", r: "♜", b: "♝", n: "♞" };

function WhoAmIPanel({ g, phase, game, humanToAct, timerStyle }: {
  g: G; phase: Extract<Phase, { kind: "whoami" }>; game: GameState; humanToAct: boolean; timerStyle: (startedAt: number, limit: number) => React.CSSProperties;
}): ReactNode {
  const [text, setText] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (humanToAct) input.current?.focus(); }, [humanToAct]);
  const name = game.players[phase.color].name;
  const piece = WHO_AM_I_PIECES[phase.clues - 1];
  const next = Math.max(0, Math.ceil((CLUE_MS - (g.now - phase.clueAt)) / 1000));
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (text.trim()) g.guess(text); };
  return (
    <div className="quiz whoami">
      <div className="meta"><span>Promotion · Who am I?{phase.bonus ? ` · ${clubShort(game.players[phase.color].club)}` : ""}</span><span>{name} · guess now for a {ROLE_NAME[piece]}</span></div>
      <p className="fine">The clock is paused and the board is hidden. Type the footballer's name.</p>
      <ol className="clues">
        {phase.set.clues.slice(0, phase.clues).map((c, i) => <li key={i}>{c}</li>)}
      </ol>
      <div className="timer live" style={timerStyle(phase.clueAt, CLUE_MS)} />
      {humanToAct ? (
        <form className="guess" onSubmit={submit}>
          <input
            ref={input} type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="Who am I?"
            aria-label="Your answer" autoComplete="off" autoCorrect="off" autoCapitalize="words" spellCheck={false} enterKeyHint="go"
          />
          <button type="submit" className="go" disabled={!text.trim()}>Guess</button>
        </form>
      ) : (
        <p className="q small">{name} is thinking…</p>
      )}
      {humanToAct && (
        <button type="button" className="cta" onClick={g.nextClue}>
          {phase.clues < 5 ? `Next clue (${next}s): ${WHO_AM_I_PIECES[phase.clues] === piece ? "still" : "drops to"} a ${ROLE_NAME[WHO_AM_I_PIECES[phase.clues]]}` : `Last clue: ${next}s to guess`}
        </button>
      )}
      <small className="fine">One guess. Capitals and accents don't matter, the surname is enough, and a small typo is fine. Right: that piece or any lower one. Wrong or out of time: a knight, and your opponent gets +2 Form.</small>
    </div>
  );
}

/** A bot's question in one line: what it went for, then whether it scored (the board stays in view). */
export function BotTrivia({ phase, game }: { phase: Phase; game: GameState }): ReactNode {
  if (phase.kind !== "cards" && phase.kind !== "question" && phase.kind !== "result") return null;
  const name = game.players[phase.color].name;
  if (phase.kind === "cards") return <div className="bot-trivia" role="status"><b>{name}</b> <span>{phase.label.replace(": pick a question", "")}: picking a question…</span></div>;
  if (phase.kind === "question") {
    return (
      <div className="bot-trivia" role="status">
        <b>{name}</b> <span>goes for {/^[AEIOU]/.test(phase.label.split(" · ")[1] ?? "") ? "an" : "a"} {phase.label.split(" · ")[1] ?? phase.label}…</span>
        <small className="bq">{phase.q.question}</small>
      </div>
    );
  }
  return (
    <div className={`bot-trivia ${phase.correct ? "good" : "bad"}`} role="status">
      <b>{phase.correct ? "✓" : "✗"} {name}</b> <span>{phase.correct ? "scores" : "misses"}{phase.lines.length ? `: ${phase.lines[0]}` : ""}</span>
      <small className="bq">Answer: {phase.options[phase.answer]}</small>
    </div>
  );
}

function outcomeText(game: GameState, o: Outcome): string {
  const n = (c: Color) => game.players[c].name;
  // "You win", not "You wins".
  const wins = (c: Color) => `${n(c)} ${n(c).trim().toLowerCase() === "you" ? "win" : "wins"}`;
  switch (o.kind) {
    case "checkmate": return `Checkmate! ${wins(o.winner)}.`;
    case "resign": return `${wins(o.winner)} by resignation.`;
    case "timeout": return `${wins(o.winner)} on time.`;
    case "shootout": return `${wins(o.winner)} the Penalty Shootout ${o.score[o.winner]}-${o.score[o.winner === "white" ? "black" : "white"]}.`;
    case "draw": return `It's a draw (${DRAW_WORDS[o.reason] ?? o.reason}).`;
  }
}
