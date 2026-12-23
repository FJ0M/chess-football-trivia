// Ryan's Christmas present: a penalty shootout that unlocks the game.
// Five goals (each one a right answer) win the shootout; a miss goes to VAR and gets a retake.
// Then a contract to sign, a knight that dribbles the game open, and how to put it on the home screen.

import { useEffect, useMemo, useRef, useState } from "react";
import { playSfx } from "../audio/sfx";
import { startCrowd } from "../audio/crowd";
import { unlockAudio } from "../audio/engine";
import { WEST_HAM, type Question } from "./questions";
import { SEALED } from "./sealed";
import { openSealed, readHash, type Personal } from "./secret";
import { Confetti, Knight, Snow } from "./Bits";

/** Christmas Day, midnight UK time (GMT in December). */
export const UNLOCK = Date.UTC(2026, 11, 25, 0, 0, 0);
const GOALS_TO_WIN = 5;

type Phase = "loading" | "locked" | "intro" | "talk" | "kick" | "shot" | "var" | "won" | "contract" | "knight" | "install";
type Corner = "tl" | "tr" | "bl" | "br";

interface Kick {
  q: string;
  options: string[];
  right: number;
  fact?: string;
}

function shuffle<T>(a: T[]): T[] {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function toKick(q: Question): Kick {
  const order = shuffle([0, 1, 2, 3]);
  return { q: q.q, options: order.map((i) => q.options[i]), right: order.indexOf(q.answer), fact: q.fact };
}

/** Personal and West Ham questions take turns, personal first. */
export function kickOrder(personal: Question[], westHam: Question[]): Question[] {
  const out: Question[] = [];
  for (let i = 0; i < Math.max(personal.length, westHam.length); i++) {
    if (personal[i]) out.push(personal[i]);
    if (westHam[i]) out.push(westHam[i]);
  }
  return out;
}

const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

// The game's own bots, watching from the touchline.
const GOAL_TALK: [string, string][] = [
  ["Sal Safehands", "Didn't even see it. Are these gloves on backwards?"],
  ["Sal Safehands", "Top bins. Unsaveable. Even for me."],
  ["Pawny Dribbles", "GET IN! Wait, whose side am I on?"],
  ["Barry Bubbles", "Forever blowing… goals!"],
  ["Lenny Longball", "Back of the net. Simple game, football."],
  ["Gambit Gary", "Textbook. I'd have played it as a gambit, mind."],
  ["Eezy Peasy", "Easy peasy. Like a stroll in the park."],
];
const MISS_TALK: [string, string][] = [
  ["Mo Mate", "My nan could've scored that."],
  ["Sal Safehands", "Safe hands. Safe as houses."],
  ["Ragnar Rookland", "HAH! Even a rook moves straighter than that."],
  ["Billy Chillwall", "Lovely. Clean sheet in the quiz."],
  ["Eezy Peasy", "Not so easy peasy now, is it?"],
  ["Florence Knightingale", "Oh dear. That finishing needs some care."],
];

const CORNERS: Corner[] = ["tl", "tr", "bl", "br"];
const opposite = (c: Corner): Corner => ({ tl: "br", tr: "bl", bl: "tr", br: "tl" } as const)[c];

const realNow = () => Date.now();

export function Gift({ now = realNow }: { now?: () => number }) {
  const hash = useMemo(() => readHash(location.hash), []);
  const [personal, setPersonal] = useState<Personal | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [queue, setQueue] = useState<Kick[]>([]);
  const [kickNo, setKickNo] = useState(0);
  const [goals, setGoals] = useState(0);
  const [history, setHistory] = useState<boolean[]>([]);
  const [shot, setShot] = useState<{ ball: Corner; keeper: Corner; goal: boolean; picked: number } | null>(null);
  const [landed, setLanded] = useState(false);
  /** The question card drops out of the way while the ball flies, so small screens see the shot too. */
  const [revealed, setRevealed] = useState(true);
  const [talk, setTalk] = useState<[string, string] | null>(null);
  const [varDone, setVarDone] = useState(false);
  const [signed, setSigned] = useState(false);

  useEffect(() => {
    void openSealed(SEALED, hash.k).then((p) => {
      setPersonal(p);
      setQueue(kickOrder(p?.questions ?? [], WEST_HAM).map(toKick));
      setPhase(now() < UNLOCK && !("preview" in hash) ? "locked" : "intro");
    });
  }, [hash, now]);

  const name = personal?.name ?? "the new signing";
  const kick = queue[kickNo % Math.max(queue.length, 1)];

  function answer(i: number) {
    if (phase !== "kick" || !kick) return;
    const goal = i === kick.right;
    const ball = pick(CORNERS);
    const keeper = goal ? opposite(ball) : ball;
    setShot({ ball, keeper, goal, picked: i });
    setLanded(false);
    setRevealed(false);
    setTalk(null);
    setPhase("shot");
    playSfx("whoosh");
    setTimeout(() => {
      setLanded(true);
      setHistory((h) => [...h, goal]);
      if (goal) {
        setGoals((g) => g + 1);
        playSfx("cheer");
      } else {
        playSfx("save");
        // The missed question comes round again later.
        setQueue((q) => [...q, kick]);
      }
      setTimeout(() => setRevealed(true), 900);
      setTimeout(() => setTalk(pick(goal ? GOAL_TALK : MISS_TALK)), 1300);
    }, 650);
  }

  function next() {
    if (!shot) return;
    if (shot.goal && goals >= GOALS_TO_WIN) {
      setPhase("won");
      playSfx("hatTrick");
      setTimeout(() => playSfx("win"), 900);
      setTimeout(() => setPhase("contract"), 3400);
      return;
    }
    if (!shot.goal && phase === "shot") {
      setVarDone(false);
      setPhase("var");
      playSfx("scan");
      setTimeout(() => { setVarDone(true); playSfx("doubleWhistle"); }, 2600);
      return;
    }
    setShot(null);
    setLanded(false);
    setTalk(null);
    setKickNo((k) => k + 1);
    setPhase("kick");
    playSfx("kickoff");
  }

  function stepUp() {
    unlockAudio();
    startCrowd();
    playSfx("tap");
    setPhase("talk");
  }

  function sign() {
    if (signed) return;
    setSigned(true);
    playSfx("badge");
    setTimeout(() => { setPhase("knight"); playSfx("whoosh"); }, 2200);
    setTimeout(() => setPhase("install"), 2200 + 4200);
  }

  const lit = phase === "won" || phase === "contract";
  const inMatch = phase === "intro" || phase === "talk" || phase === "kick" || phase === "shot" || phase === "var" || phase === "won" || phase === "contract";

  return (
    <div className={`xmas ${lit ? "lit" : ""}`}>
      {phase === "loading" && <div className="xm-full" />}
      {phase === "locked" && <Locked now={now} onOpen={() => setPhase("intro")} />}

      {inMatch && (
        <>
          <Stadium goals={goals} shot={shot} landed={landed} lit={lit} />
          <Scoreboard history={history} goals={goals} kickNo={phase === "kick" || phase === "shot" || phase === "var" ? kickNo + 1 : 0} />
        </>
      )}

      {phase === "intro" && (
        <div className="xm-overlay xm-intro">
          <p className="xm-line1">A Christmas transfer is waiting for you…</p>
          <p className="xm-line2">…but first, the shootout.</p>
          <button className="xm-btn" onClick={stepUp}>Step up</button>
          <p className="xm-small">Sound on for the full stadium experience 🔊</p>
        </div>
      )}

      {phase === "talk" && (
        <div className="xm-sheet">
          <div className="xm-card xm-talk">
            <h2>Team talk</h2>
            <p>{personal?.teamTalk ?? "Five penalties stand between you and your Christmas present. Every one is a question. Get it right and you score. Get it wrong and VAR might give you a retake. No pressure."}</p>
            <p className="xm-sig">{personal ? `The Gaffer (${personal.from})` : "The Gaffer"}</p>
            <button className="xm-btn" onClick={() => { setPhase("kick"); playSfx("kickoff"); }}>Place the ball</button>
          </div>
        </div>
      )}

      {(phase === "kick" || phase === "shot") && kick && (
        <div className={`xm-sheet ${revealed ? "" : "away"}`}>
          <div className="xm-card xm-q">
            <p className="xm-qtext">{kick.q}</p>
            <div className="xm-opts">
              {kick.options.map((o, i) => {
                const state = phase === "shot" && landed ? (i === kick.right && shot?.goal ? "right" : i === shot?.picked && !shot.goal ? "wrong" : "") : "";
                return (
                  <button key={i} className={`xm-opt ${state}`} disabled={phase !== "kick"} onClick={() => answer(i)}>{o}</button>
                );
              })}
            </div>
            {phase === "shot" && landed && (
              <div className="xm-after">
                <p className={`xm-result ${shot?.goal ? "goal" : "saved"}`}>{shot?.goal ? "GOAL!" : "SAVED!"}</p>
                {shot?.goal && kick.fact && <p className="xm-fact">{kick.fact}</p>}
                {talk && (
                  <div className="xm-bubble">
                    <span className="xm-who">{talk[0]}</span>
                    <span>“{talk[1]}”</span>
                  </div>
                )}
                <button className="xm-btn" onClick={next}>
                  {shot?.goal ? (goals >= GOALS_TO_WIN ? "Full time!" : "Next penalty") : "Hang on… VAR?"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {phase === "var" && (
        <div className="xm-var">
          <div className="xm-var-screen">
            <p className="xm-var-title">VAR CHECK</p>
            {!varDone ? (
              <>
                <p className="xm-var-line">Checking: keeper off his line</p>
                <div className="xm-var-scan" />
              </>
            ) : (
              <>
                <p className="xm-var-decision">DECISION: RETAKE</p>
                <p className="xm-var-line">Keeper was a mile off his line. Have another go (it's a different question).</p>
                <button className="xm-btn" onClick={next}>Retake</button>
              </>
            )}
          </div>
        </div>
      )}

      {phase === "won" && (
        <div className="xm-overlay xm-won">
          <p className="xm-won-title">SHOOTOUT WON!</p>
          <p className="xm-line2">The floodlights are on. Your contract is on its way…</p>
        </div>
      )}
      {(phase === "won" || phase === "contract") && <Confetti />}

      {phase === "contract" && (
        <div className="xm-sheet xm-contract-wrap">
          <div className="xm-contract">
            <p className="xm-c-club">They Think It's Checkmate… F.C.</p>
            <h2>Professional Player Contract</h2>
            <dl>
              <dt>Player</dt><dd>{personal?.name ?? "The new signing"}</dd>
              <dt>Position</dt><dd>Grandmaster centre-forward</dd>
              <dt>Length</dt><dd>Forever. No release clause.</dd>
              <dt>Signing-on fee</dt><dd>One chess game where every move is a football question</dd>
            </dl>
            <div className="xm-note">
              <p>{personal?.note ?? "Merry Christmas! Welcome to the club."}</p>
              {personal && <p className="xm-sig">{personal.from}</p>}
            </div>
            <button className={`xm-signline ${signed ? "signed" : ""}`} onClick={sign} aria-label="Sign the contract">
              {signed ? <span className="xm-scrawl">{name}</span> : <span className="xm-tap">Tap here to sign</span>}
            </button>
            {signed && <p className="xm-c-done">{personal?.name ?? "You"} has signed for They Think It's Checkmate…</p>}
          </div>
        </div>
      )}

      {phase === "knight" && <Knight />}
      {phase === "install" && <Install name={personal?.name} />}
      {(phase === "locked" || phase === "intro") && <Snow />}
    </div>
  );
}

function Locked({ now, onOpen }: { now: () => number; onOpen: () => void }) {
  const [t, setT] = useState(now());
  useEffect(() => {
    const id = setInterval(() => setT(now()), 1000);
    return () => clearInterval(id);
  }, [now]);
  const left = Math.max(0, UNLOCK - t);
  useEffect(() => { if (left === 0) onOpen(); }, [left, onOpen]);
  const s = Math.floor(left / 1000);
  const parts: [number, string][] = [[Math.floor(s / 86400), "days"], [Math.floor(s / 3600) % 24, "hrs"], [Math.floor(s / 60) % 60, "mins"], [s % 60, "secs"]];
  return (
    <div className="xm-full xm-locked">
      <p className="xm-lock-title">No peeking!</p>
      <p className="xm-line2">You're not in the squad yet.</p>
      <div className="xm-clock">
        {parts.map(([n, l]) => (
          <div key={l}><span>{String(n).padStart(2, "0")}</span><small>{l}</small></div>
        ))}
      </div>
      <p className="xm-small">Kick-off: Christmas morning. Come back then.</p>
    </div>
  );
}

function Stadium({ goals, shot, landed, lit }: { goals: number; shot: { ball: Corner; keeper: Corner; goal: boolean } | null; landed: boolean; lit: boolean }) {
  const ballClass = shot ? (shot.goal ? `at-${shot.ball}` : landed ? `parry-${shot.ball}` : `at-${shot.ball} short`) : "";
  return (
    <div className="xm-stadium">
      <div className="xm-lights">
        {Array.from({ length: GOALS_TO_WIN }, (_, i) => (
          <span key={i} className={`xm-lamp ${lit || i < goals ? "on" : ""}`} />
        ))}
      </div>
      <div className="xm-stand" />
      <div className="xm-pitch">
        <div className={`xm-goal ${shot?.goal && landed ? "rippling" : ""}`}>
          <div className="xm-net" />
          <div className={`xm-keeper ${shot ? `dive-${shot.keeper}` : ""}`}>
            <svg viewBox="0 0 60 80" aria-hidden="true">
              <path d="M18 10 L30 -2 L44 12 Z" fill="#d62b2b" />
              <circle cx="44" cy="12" r="3.2" fill="#fff" />
              <rect x="16" y="9" width="28" height="5" rx="2.5" fill="#fff" />
              <circle cx="30" cy="20" r="8" fill="#f1c7a0" />
              <path d="M18 30 h24 l2 26 h-28 z" fill="#2fbf71" />
              <path d="M18 31 L4 14 M42 31 L56 14" stroke="#2fbf71" strokeWidth="7" strokeLinecap="round" />
              <circle cx="4" cy="12" r="5" fill="#ffd23f" />
              <circle cx="56" cy="12" r="5" fill="#ffd23f" />
              <path d="M22 56 v20 M38 56 v20" stroke="#1c1c1c" strokeWidth="7" strokeLinecap="round" />
            </svg>
          </div>
        </div>
        <div className="xm-box" />
        <div className="xm-spot" />
        <div className={`xm-ball ${ballClass}`}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="10" cy="10" r="9.3" fill="#fff" stroke="#222" strokeWidth="0.8" />
            <path d="M10 6.2 l3.6 2.6 -1.4 4.2 h-4.4 l-1.4 -4.2z" fill="#222" />
            <path d="M10 6.2 V1 M13.6 8.8 l4.8 -1.6 M12.2 13 l2.8 4.2 M7.8 13 l-2.8 4.2 M6.4 8.8 l-4.8 -1.6" stroke="#222" strokeWidth="0.8" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function Scoreboard({ history, goals, kickNo }: { history: boolean[]; goals: number; kickNo: number }) {
  return (
    <div className="xm-score">
      <span className="xm-score-label">{kickNo > 0 ? `PEN ${kickNo}` : "SHOOTOUT"}</span>
      <span className="xm-score-balls">
        {Array.from({ length: GOALS_TO_WIN }, (_, i) => <span key={i} className={`xm-pip ${i < goals ? "in" : ""}`} />)}
      </span>
      <span className="xm-score-misses">{history.filter((h) => !h).length > 0 ? `${history.filter((h) => !h).length} saved` : ""}</span>
    </div>
  );
}

interface InstallPrompt extends Event { prompt: () => Promise<void> }

function Install({ name }: { name?: string }) {
  const promptRef = useRef<InstallPrompt | null>(null);
  const [canPrompt, setCanPrompt] = useState(false);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    const on = (e: Event) => { e.preventDefault(); promptRef.current = e as InstallPrompt; setCanPrompt(true); };
    window.addEventListener("beforeinstallprompt", on);
    return () => window.removeEventListener("beforeinstallprompt", on);
  }, []);
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone = window.matchMedia?.("(display-mode: standalone)").matches;

  function kickOff() {
    // Ryan's name and club are ready on the setup screen.
    try {
      const key = "cft.setup.v1";
      const saved = JSON.parse(localStorage.getItem(key) ?? "{}") ?? {};
      const names = Array.isArray(saved.names) ? [...saved.names] : ["You", "Player 2"];
      const clubs = Array.isArray(saved.clubs) ? [...saved.clubs] : ["west-ham", "brighton"];
      if (name) names[0] = name;
      clubs[0] = "west-ham";
      localStorage.setItem(key, JSON.stringify({ ...saved, names, clubs }));
    } catch { /* ignore */ }
    playSfx("kickoff");
    location.href = "../";
  }

  return (
    <div className="xm-full xm-install">
      <img src="../icons/logo.svg" alt="" className="xm-logo" />
      <h1>Welcome to the club{name ? `, ${name}` : ""}.</h1>
      {!standalone && (
        <div className="xm-card xm-steps">
          <h2>Make it a proper app</h2>
          {ios ? (
            <ol>
              <li>Tap <b>Kick off</b> below.</li>
              <li>When the game opens, tap Safari's <b>Share</b> button <span className="xm-ico">⬆︎</span>.</li>
              <li>Choose <b>Add to Home Screen</b>.</li>
            </ol>
          ) : canPrompt && !installed ? (
            <>
              <p>Put it on your home screen so it opens like any other app.</p>
              <button className="xm-btn xm-btn-alt" onClick={() => { void promptRef.current?.prompt().then(() => setInstalled(true)); }}>Add to home screen</button>
            </>
          ) : installed ? (
            <p>Done. It's on your home screen.</p>
          ) : (
            <ol>
              <li>Tap <b>Kick off</b> below.</li>
              <li>Open your browser's menu <span className="xm-ico">⋮</span>.</li>
              <li>Choose <b>Add to Home screen</b> or <b>Install app</b>.</li>
            </ol>
          )}
          <p className="xm-small">It works offline too, for the train to the London Stadium.</p>
        </div>
      )}
      <button className="xm-btn xm-big" onClick={kickOff}>Kick off ▸</button>
    </div>
  );
}
