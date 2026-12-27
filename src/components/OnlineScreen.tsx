// Online play: your online matches, making an invite link, joining from one, and the match itself.
// The match screen is the same as every other game (MatchView); the server runs the match (src/online).

import { useEffect, useState } from "react";
import { ClubPicker } from "./ClubPicker";
import { ScreenHead } from "./Menus";
import { MatchView } from "./GameScreen";
import { NoLimitsSwitch } from "./SetupScreen";
import type { GameStyle } from "../theme/themes";
import type { SfxName } from "../audio/sfx";
import type { PassAndPlayView } from "../settings/settings";
import type { MatchStats } from "../game/history";
import type { Color, GameState } from "../game/types";
import { backRank, randomPosition, STANDARD_POSITION } from "../game/chess960";
import { clubShort } from "../game/clubs";
import { DEFAULT_MINUTES, TIME_CONTROLS } from "../game/powerups";
import {
  createRoom, forgetGame, inviteLink, joinRoom, loadGames, loadOnlineName, onlineAvailable, rememberGame, roomInfo, roomStatus, saveOnlineName, seenIds, updateGame,
  type MyGame,
} from "../online/client";
import type { HeadToHead, OnlineKind, RoomInfo, RoomStatus } from "../online/protocol";
import { useOnlineGame } from "../online/useOnlineGame";
import { pushState, signUpMatch, turnOffPush, turnOnPush, type PushState } from "../online/push";

const SETUP_KEY = "cft.setup.v1";
/** Your club from the last game you set up (the same one the bot setup remembers). */
function lastClub(): string {
  try { return (JSON.parse(localStorage.getItem(SETUP_KEY) ?? "{}").clubs?.[0] as string) || "west-ham"; } catch { return "west-ham"; }
}

const KIND_TEXT: Record<OnlineKind, string> = { live: "Live", turns: "Taking turns" };

/** "Head to head: you 3, Ryan 1, 2 drawn" (every online match under your two names). */
export function scoreLine(h: HeadToHead, opp: string): string {
  const played = h.you + h.them + h.draws;
  if (!played) return `First match against ${opp}`;
  return `Head to head: you ${h.you}, ${opp} ${h.them}${h.draws ? `, ${h.draws} drawn` : ""}`;
}

// ---------------------------------------------------------------- the lobby

export function OnlineLobby({ joinId, onOpen, onBack }: { joinId: string | null; onOpen: (g: MyGame) => void; onBack: () => void }) {
  const [mode, setMode] = useState<"list" | "new" | "join">(joinId ? "join" : loadGames().length ? "list" : "new");
  if (!onlineAvailable()) {
    return (
      <section className="setup online" aria-labelledby="online-title">
        <ScreenHead id="online-title" title="Play online" onBack={onBack} />
        <p>Online play isn't switched on yet: the server still needs setting up.</p>
      </section>
    );
  }
  if (mode === "join" && joinId) return <JoinScreen id={joinId} onOpen={onOpen} onBack={() => setMode("list")} />;
  if (mode === "new") return <NewMatch onOpen={onOpen} onBack={loadGames().length ? () => setMode("list") : onBack} />;
  return <MyGames onOpen={onOpen} onNew={() => setMode("new")} onBack={onBack} />;
}

function MyGames({ onOpen, onNew, onBack }: { onOpen: (g: MyGame) => void; onNew: () => void; onBack: () => void }) {
  const [games, setGames] = useState(loadGames);
  const [status, setStatus] = useState<Record<string, RoomStatus | "gone" | "error">>({});
  useEffect(() => {
    let alive = true;
    const check = () => {
      for (const g of loadGames()) {
        roomStatus(g).then(
          (s) => alive && setStatus((cur) => ({ ...cur, [g.id]: s })),
          (e: { status?: number }) => alive && setStatus((cur) => ({ ...cur, [g.id]: e.status === 404 || e.status === 403 ? "gone" : "error" })),
        );
      }
    };
    check();
    // Taking turns: the list keeps itself up to date while it's open.
    const id = setInterval(check, 20_000);
    return () => { alive = false; clearInterval(id); };
  }, []);
  const drop = (id: string) => { forgetGame(id); setGames(loadGames()); };
  // Your move first, then waiting on them, then finished.
  const rank = (g: MyGame) => { const s = status[g.id]; return typeof s === "object" ? (s.over ? 2 : s.yourMove ? 0 : 1) : 1; };
  const sorted = [...games].sort((a, b) => rank(a) - rank(b) || b.createdAt - a.createdAt);
  // The latest running score with each opponent (an older match only knows the score as it was then).
  const best = new Map<string, HeadToHead>();
  for (const st of Object.values(status)) {
    if (typeof st !== "object" || !st.opponent || !st.h2h) continue;
    const n = (h: HeadToHead) => h.you + h.them + h.draws;
    const cur = best.get(st.opponent);
    if (n(st.h2h) > 0 && (!cur || n(st.h2h) > n(cur))) best.set(st.opponent, st.h2h);
  }
  return (
    <section className="setup online" aria-labelledby="online-title">
      <ScreenHead id="online-title" title="Play online" onBack={onBack} />
      <button type="button" className="kickoff" onClick={onNew}>Invite a mate</button>
      <Alerts />
      <h3>Your online matches</h3>
      {sorted.length === 0 && <p className="fine">None yet. Invite a mate and send them the link.</p>}
      <ul className="online-games">
        {sorted.map((g) => {
          const s = status[g.id];
          const line = s === "gone" ? "This match has gone from the server"
            : s === "error" ? "Couldn't check: no connection?"
            : !s ? "Checking…"
            : !s.opponent ? "Waiting for your mate to join"
            : s.over ? (s.result === "won" ? "You won" : s.result === "lost" ? "You lost" : "Drawn")
            : s.yourMove ? "Your move" : `${s.opponent}'s move`;
          const hot = typeof s === "object" && s.yourMove;
          return (
            <li key={g.id} className={`online-game${hot ? " hot" : ""}`}>
              <button type="button" className="online-open" disabled={s === "gone"} onClick={() => onOpen(g)}>
                <b>{typeof s === "object" && s.opponent ? `vs ${s.opponent}` : g.opponent ? `vs ${g.opponent}` : "Invite sent"}</b>
                <span>{KIND_TEXT[g.kind]} · {g.color === "white" ? "White" : "Black"}{typeof s === "object" && s.moves ? ` · move ${s.moves}` : ""}</span>
                <small>{line}</small>
                {typeof s === "object" && s.opponent && best.get(s.opponent) && <small className="online-h2h">{scoreLine(best.get(s.opponent)!, s.opponent)}</small>}
              </button>
              {(s === "gone" || (typeof s === "object" && s.over)) && <button type="button" className="ghost" aria-label="Remove from the list" onClick={() => drop(g.id)}>×</button>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function NameAndClub({ name, club, onName, onClub }: { name: string; club: string; onName: (s: string) => void; onClub: (s: string) => void }) {
  return (
    <>
      <label className="field"><span>Your name</span><input value={name} maxLength={16} placeholder="So your mate knows it's you" onChange={(e) => onName(e.target.value)} /></label>
      <div className="field"><span>Your club</span><ClubPicker value={club} label="Your club" onChange={onClub} /></div>
    </>
  );
}

function NewMatch({ onOpen, onBack }: { onOpen: (g: MyGame) => void; onBack: () => void }) {
  const [name, setName] = useState(loadOnlineName);
  const [club, setClub] = useState(lastClub);
  const [kind, setKind] = useState<OnlineKind>("live");
  const [side, setSide] = useState<Color | "random">("random");
  const [trivia, setTrivia] = useState(true);
  const [timed, setTimed] = useState(false);
  const [minutes, setMinutes] = useState(DEFAULT_MINUTES);
  const [chess960, setChess960] = useState(false);
  const [noLimits, setNoLimits] = useState(false);
  const [position, setPosition] = useState(() => randomPosition());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function create() {
    const me = name.trim();
    if (!me) { setError("Pop your name in first, so your mate knows who it's from"); return; }
    setBusy(true); setError(null);
    saveOnlineName(me);
    try {
      const r = await createRoom({
        settings: { kind, trivia, timed: kind === "live" && timed, minutes, chess960, position: chess960 ? position : STANDARD_POSITION, noLimits: trivia && noLimits },
        side, name: me, club, seen: seenIds(me),
      });
      const g: MyGame = { id: r.id, token: r.token, color: r.color, kind, name: me, opponent: null, createdAt: Date.now() };
      rememberGame(g);
      void signUpMatch(g);
      onOpen(g);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <section className="setup online" aria-labelledby="online-title">
      <ScreenHead id="online-title" title="Invite a mate" onBack={onBack} />
      <p className="fine">You get a link to send. Whoever opens it plays you on their own phone: no accounts, no passwords.</p>
      <div className="seg" role="radiogroup" aria-label="How you'll play">
        {(["live", "turns"] as const).map((k) => (
          <button key={k} type="button" role="radio" aria-checked={kind === k} className={kind === k ? "on" : ""} onClick={() => setKind(k)}>{KIND_TEXT[k]}</button>
        ))}
      </div>
      <p className="fine">{kind === "live"
        ? "Both of you at once. If a phone locks or loses signal, the match pauses until they're back."
        : "Make your move whenever you're free, over hours or days. Open the app to see if it's your go."}</p>
      <h3>You</h3>
      <NameAndClub name={name} club={club} onName={setName} onClub={setClub} />
      <div className="seg small" role="radiogroup" aria-label="Your colour">
        {(["white", "black", "random"] as const).map((c) => (
          <button key={c} type="button" role="radio" aria-checked={side === c} className={side === c ? "on" : ""} onClick={() => setSide(c)}>
            {c === "white" ? "White" : c === "black" ? "Black" : "Random"}
          </button>
        ))}
      </div>
      <h3>Rules</h3>
      <label className="switch"><input type="checkbox" checked={trivia} onChange={(e) => setTrivia(e.target.checked)} /><span>Football trivia <small>Off = plain chess</small></span></label>
      {kind === "live" && (
        <>
          <label className="switch"><input type="checkbox" checked={timed} onChange={(e) => setTimed(e.target.checked)} /><span>Timed <small>{minutes} minutes each</small></span></label>
          {timed && (
            <div className="seg small" role="group" aria-label="Minutes each">
              {TIME_CONTROLS.map((m) => <button key={m} type="button" className={minutes === m ? "on" : ""} onClick={() => setMinutes(m)}>{m} min</button>)}
            </div>
          )}
        </>
      )}
      <label className="switch"><input type="checkbox" checked={chess960} onChange={(e) => setChess960(e.target.checked)} /><span>Chess960 <small>Random back rank</small></span></label>
      {chess960 && (
        <div className="c960">
          <span>Position {position}: <b>{backRank(position).split("").join(" ")}</b></span>
          <button type="button" className="ghost" onClick={() => setPosition(randomPosition())}>Reroll</button>
        </div>
      )}
      {trivia && <NoLimitsSwitch checked={noLimits} onChange={setNoLimits} />}
      {trivia && <p className="fine">Online, "Who am I?" has a timer: a new clue every minute.</p>}
      {error && <p className="why" role="alert">{error}</p>}
      <button type="button" className="kickoff" onClick={create} disabled={busy}>{busy ? "Making the link…" : "Get the invite link"}</button>
    </section>
  );
}

function JoinScreen({ id, onOpen, onBack }: { id: string; onOpen: (g: MyGame) => void; onBack: () => void }) {
  const mine = loadGames().find((g) => g.id === id);
  const [info, setInfo] = useState<RoomInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState(loadOnlineName);
  const [club, setClub] = useState(lastClub);
  const [busy, setBusy] = useState(false);
  // Your own link (or one you've joined already) just opens the match.
  useEffect(() => { if (mine) onOpen(mine); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (mine) return;
    roomInfo(id).then(setInfo, (e: Error) => setError(e.message));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function join() {
    const me = name.trim();
    if (!me) { setError("Pop your name in first"); return; }
    setBusy(true); setError(null);
    saveOnlineName(me);
    try {
      const r = await joinRoom(id, { name: me, club, seen: seenIds(me) });
      const g: MyGame = { id, token: r.token, color: r.color, kind: info?.kind ?? "live", name: me, opponent: info?.host.name ?? null, createdAt: Date.now() };
      rememberGame(g);
      void signUpMatch(g);
      onOpen(g);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  const s = info?.settings;
  const rules = s ? [KIND_TEXT[s.kind], s.trivia ? "football trivia" : "plain chess", s.timed ? `${s.minutes} minutes each` : "", s.chess960 ? `Chess960 No. ${s.position}` : "", s.noLimits ? "no power-up limits" : ""].filter(Boolean).join(" · ") : "";
  return (
    <section className="setup online" aria-labelledby="online-title">
      <ScreenHead id="online-title" title="You've been invited" onBack={onBack} />
      {!info && !error && <p>Finding the match…</p>}
      {info && (
        <>
          <p className="online-invite"><b>{info.host.name}</b>{info.host.club ? ` (${clubShort(info.host.club)})` : ""} wants a game. You'd be {info.host.color === "white" ? "Black" : "White"}.</p>
          <p className="fine">{rules}</p>
          {info.full ? <p className="why">Someone has already taken this seat.</p> : (
            <>
              <NameAndClub name={name} club={club} onName={setName} onClub={setClub} />
              <button type="button" className="kickoff" onClick={join} disabled={busy}>{busy ? "Joining…" : "Join the match"}</button>
            </>
          )}
        </>
      )}
      {error && <p className="why" role="alert">{error}</p>}
    </section>
  );
}

// ---------------------------------------------------------------- the match

interface MatchProps {
  entry: MyGame;
  style: GameStyle;
  play: (s: SfxName) => void;
  view: PassAndPlayView;
  motion?: boolean;
  commentary?: boolean;
  onPause: () => void;
  onExit: () => void;
  onFinish: (game: GameState, stats: MatchStats, you: Color) => void;
  onReplay?: () => void;
  /** The match has kicked off (true) or is still waiting on the invite (false). */
  onLive: (live: boolean) => void;
  /** Go to another online match (the rematch). */
  onOpen: (g: MyGame) => void;
}

export function OnlineMatch({ entry, onFinish, onExit, onLive, onOpen, ...rest }: MatchProps) {
  const { g, view, link, error, send } = useOnlineGame(entry, rest.play);
  // Counts kept from earlier visits to this match (read once: the screen keeps counting from there).
  const [stats0] = useState(() => loadGames().find((x) => x.id === entry.id)?.stats);
  const live = !!(g && view);
  useEffect(() => { onLive(live); }, [live, onLive]);
  // The rematch is on: remember the new seat and go straight to it.
  const next = view?.rematch;
  useEffect(() => {
    if (!next || !view?.match) return;
    const opp = view.match.game.players[view.you === "white" ? "black" : "white"].name;
    const ng: MyGame = { id: next.id, token: next.token, color: next.color, kind: entry.kind, name: entry.name, opponent: opp, createdAt: Date.now() };
    if (!loadGames().some((x) => x.id === ng.id)) rememberGame(ng);
    onOpen(ng);
  }, [next?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (g && view) {
    const me = view.you;
    const opp = g.game.players[me === "white" ? "black" : "white"].name;
    const offer = view.drawOffer;
    const banner = offer === me ? (
      <div className="online-offer" role="status"><span>Draw offered. Waiting for {opp} to answer…</span></div>
    ) : offer ? (
      <div className="online-offer" role="alert">
        <span><b>{opp} offers a draw.</b>{g.game.options.trivia ? " Say yes and it goes to penalties." : ""}</span>
        <button type="button" onClick={() => send({ t: "draw", op: "accept" })}>Accept</button>
        <button type="button" onClick={() => send({ t: "draw", op: "decline" })}>No thanks</button>
      </div>
    ) : null;
    const want = view.rematchWant;
    const overExtra = (
      <div className="online-rematch">
        {view.h2h && <p className="online-h2h">{scoreLine(view.h2h, opp)}</p>}
        {want.includes(me) ? <p className="fine" role="status">Rematch asked for. Waiting for {opp}…</p> : (
          <button type="button" className="cta" onClick={() => send({ t: "rematch" })}>{want.length ? `${opp} wants a rematch: play again` : "Rematch (swap colours)"}</button>
        )}
      </div>
    );
    return <MatchView {...rest} g={g} me={me} onExit={onExit} exitLabel="Back to online matches" onFinish={(game, stats) => onFinish(game, stats, me)}
      initialStats={stats0} onStats={(s) => { if (!loadGames().find((x) => x.id === entry.id)?.recorded) updateGame(entry.id, { stats: s }); }}
      onOfferDraw={() => send({ t: "draw", op: "offer" })} banner={banner} overExtra={overExtra} />;
  }
  return <InviteWait entry={entry} link={link} error={error} onExit={onExit} />;
}

/** Before your mate joins: the link to send them. The match starts by itself when they do. */
function InviteWait({ entry, link, error, onExit }: { entry: MyGame; link: string; error: string | null; onExit: () => void }) {
  const url = inviteLink(entry.id);
  const [note, setNote] = useState<string | null>(null);
  const text = `${entry.name} wants a game of They Think It's Checkmate… (${entry.kind === "live" ? "live" : "taking turns"}). Tap to join:`;
  async function share() {
    try {
      if (navigator.share) { await navigator.share({ text, url }); return; }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setNote("Copied. Paste it to your mate.");
    } catch { /* they closed the share sheet */ }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(url); setNote("Link copied"); } catch { setNote("Press and hold the link to copy it"); }
  }
  return (
    <section className="setup online" aria-labelledby="online-title">
      <ScreenHead id="online-title" title={entry.opponent ? `vs ${entry.opponent}` : "Invite a mate"} onBack={onExit} />
      {entry.opponent ? <p>{link === "open" ? "Loading the match…" : "Connecting…"}</p> : (
        <>
          <p>Send this link to your mate. The match kicks off as soon as they open it and join.</p>
          <p className="online-link"><a href={url}>{url}</a></p>
          <div className="online-share">
            <button type="button" className="kickoff" onClick={share}>Share the link</button>
            <button type="button" className="ghost" onClick={copy}>Copy</button>
          </div>
          {note && <p className="fine" role="status">{note}</p>}
          <p className="fine" aria-live="polite">{link === "open" ? "Waiting for your mate to join…" : link === "connecting" ? "Connecting…" : "No connection. Trying again…"}</p>
          {entry.kind === "turns" && <p className="fine">Taking turns: you can leave this screen. The match is under Play online until it's over.</p>}
          <Alerts />
        </>
      )}
      {error && <p className="why" role="alert">{error}</p>}
    </section>
  );
}

/** "Your move" notifications: turn them on, or what's stopping them. */
export function Alerts() {
  const [state, setState] = useState<PushState>(pushState);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const flip = async (on: boolean) => {
    setBusy(true); setErr(null);
    try { setState(await (on ? turnOnPush() : turnOffPush())); } catch { setErr("Couldn't set that up. Check your connection and try again."); }
    setBusy(false);
  };
  if (state === "unsupported") return null;
  return (
    <div className={`online-alerts alerts-${state}`} role="group" aria-label="Your-move notifications">
      {state === "home-screen" && (
        <p><b>Want a buzz when it's your move?</b> On iPhone, add the game to your Home Screen first: tap Share <span aria-hidden="true">⎋</span>, then <b>Add to Home Screen</b>, and open it from there. Matches started here in Safari stay in Safari, so start new ones from the Home Screen app.</p>
      )}
      {state === "off" && (
        <>
          <p><b>Your-move alerts</b><br /><small>A notification when it's your go and you're not looking.</small></p>
          <button type="button" className="ghost" disabled={busy} onClick={() => flip(true)}>{busy ? "…" : "Turn on"}</button>
        </>
      )}
      {state === "on" && (
        <>
          <p><b>Your-move alerts are on</b><br /><small>For every online match on this phone.</small></p>
          <button type="button" className="ghost" disabled={busy} onClick={() => flip(false)}>Turn off</button>
        </>
      )}
      {state === "blocked" && <p><b>Notifications are turned off for the game</b> in your phone's settings. Turn them back on there to get your-move alerts.</p>}
      {err && <p className="why" role="alert">{err}</p>}
    </div>
  );
}
