// Keeps count, during a game, of the Form each side earns and their trivia score, for the game history.

import { useEffect, useRef } from "react";
import type { Phase } from "./match";
import type { Color, GameState } from "./types";
import { emptyStats, type MatchStats, type StatsTrack } from "./history";
import type { Answer } from "./triviaElo";
import { emptyFeats, type Feats } from "./badges";
import { materialCp } from "./material";

const COLORS: Color[] = ["white", "black"];

export function useMatchStats(game: GameState, phase: Phase, initial?: MatchStats): { current: MatchStats } {
  const stats = useRef<MatchStats>(initial ?? emptyStats());
  const lastForm = useRef<Record<Color, number>>({ white: game.players.white.form, black: game.players.black.form });
  const track = useRef<StatsTrack>(initial?.track ?? { kicks: 0, run: { white: 0, black: 0 }, cardRun: { white: 0, black: 0 } });
  stats.current.track = track.current;
  /** The question card each side is answering, so its result can be rated. */
  const pending = useRef<Partial<Record<Color, Answer["tier"]>>>({});
  /** For the badges: the club of the question being answered, the clue a "Who am I?" is on, and streaks. */
  const club = useRef<Partial<Record<Color, string | null>>>({});
  const clue = useRef<Partial<Record<Color, number>>>({});
  const lastPower = useRef<string | null>(null);
  const feats = (c: Color): Feats => {
    const all = (stats.current.feats ??= { white: emptyFeats(), black: emptyFeats() });
    return all[c];
  };

  // Badges: how far behind on material each side has been, and which power-ups each has used.
  useEffect(() => {
    const cp = materialCp(game.fen);
    for (const c of COLORS) {
      const f = feats(c);
      f.worstCp = Math.min(f.worstCp, c === "white" ? cp : -cp);
    }
    const id = game.powerUsedId;
    if (id && id !== lastPower.current) {
      const mover: Color = game.fen.split(" ")[1] === "b" ? "black" : "white";
      const f = feats(mover);
      if (!f.powerUps.includes(id)) f.powerUps.push(id);
    }
    lastPower.current = id;
  }, [game]); // eslint-disable-line react-hooks/exhaustive-deps

  // Form earned = every rise in a player's Form (spending on power-ups doesn't take it away).
  useEffect(() => {
    for (const c of COLORS) {
      const f = game.players[c].form;
      if (f > lastForm.current[c]) stats.current.formEarned[c] += f - lastForm.current[c];
      lastForm.current[c] = f;
    }
  }, [game]);

  // Each answered question or "Who am I?" shows one result panel; each Penalty Shootout kick is a question too.
  // The same panel can arrive more than once (online the server sends the match again and again; a paused
  // or reopened match shows it again), so each one is known by where in the match it came, not by the object.
  useEffect(() => {
    const t = track.current;
    const run = t.run, cardRun = t.cardRun;
    if (phase.kind === "question") {
      pending.current[phase.color] = phase.puskas ? "puskas" : phase.card.difficulty;
      club.current[phase.color] = phase.q.club;
      delete clue.current[phase.color];
    } else if (phase.kind === "whoami") {
      delete pending.current[phase.color];
      delete club.current[phase.color];
      clue.current[phase.color] = phase.clues;
    } else if (phase.kind === "result") {
      const key = resultKey(game, phase);
      if (t.result === key) return;
      t.result = key;
      const tally = stats.current.trivia[phase.color];
      tally.asked++;
      if (phase.correct) tally.right++;
      const c = phase.color;
      const f = feats(c);
      run[c] = phase.correct ? run[c] + 1 : 0;
      f.bestRun = Math.max(f.bestRun, run[c]);
      if (clue.current[c] !== undefined) {
        if (phase.correct && clue.current[c] === 1) f.clueOne++;
        delete clue.current[c];
      } else if (pending.current[c]) {
        // Hat-tricks: three right question cards in a row, then the count starts again (as in the rules).
        cardRun[c] = phase.correct ? cardRun[c] + 1 : 0;
        if (cardRun[c] === 3) { f.hatTricks++; cardRun[c] = 0; }
        if (phase.correct && pending.current[c] === "puskas") f.puskasRight++;
        const qc = club.current[c];
        if (phase.correct && qc) {
          if (!f.clubsRight.includes(qc)) f.clubsRight.push(qc);
          if (qc === game.players[c].club) f.clubRight++;
        }
      }
      delete club.current[c];
      const tier = pending.current[phase.color];
      if (tier) {
        stats.current.answers[phase.color].push({ tier, right: phase.correct });
        delete pending.current[phase.color];
      }
    } else if (phase.kind === "shootout") {
      // Count by kicks taken, since a shootout phase is copied (on pause) without a new kick.
      for (const k of phase.kicks.slice(t.kicks)) {
        const tally = stats.current.trivia[k.color];
        tally.asked++;
        if (k.scored) tally.right++;
      }
      t.kicks = Math.max(t.kicks, phase.kicks.length);
    }
  }, [phase]);

  return stats;
}

/**
 * Which answer a result panel is for: who answered, at which move, the right answer and their pick.
 * (Online the replay only arrives at full time, so it can't be counted on here.)
 */
export function resultKey(game: GameState, r: Extract<Phase, { kind: "result" }>): string {
  return [r.color, game.history.length, r.options[r.answer] ?? "", r.choice ?? "-"].join(":");
}
