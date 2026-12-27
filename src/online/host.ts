// One online match, as the server runs it. This file has no Cloudflare code in it (that's the thin
// shell in server/src/index.ts), so it can be tested like the rest of the game.
//
// The match engine (step() in match.ts) runs here, not on the phones: the server deals the questions
// and checks the answers, and each player is only sent their own view (see redact() in protocol.ts).
// Each phone runs the clocks for show between updates; the server's clock is the one that counts.
//
// Pausing: in a live match the clocks and question timers only run while both players have the game
// open (a locked phone or a lost signal pauses it until they're back). Taking turns, they run while
// the player whose turn it is has it open.

import { actorOf, clockOwner, startMatch, step, ONLINE_CLUE_MS, RESULT_MS, RESULT_MS_HUMAN, type Action, type Data, type Effect, type Match } from "../game/match";
import { newGame, turnOf } from "../game/rules";
import { QuestionBank, TIMER_MS, withMatchSeen, type SeenStore } from "../game/trivia";
import { WhoAmIBank, type WhoAmI } from "../game/whoami";
import type { Color, PromoRole, Question } from "../game/types";
import {
  PLAYER_ACTIONS, onlineOptions, onlyClocks, redact,
  fromSide, type Tally,
  type ClientMessage, type CreateRequest, type JoinRequest, type OnlineSettings, type RoomInfo, type RoomStatus, type View,
} from "./protocol";
import { TIME_CONTROLS } from "../game/powerups";
import { outcomeText } from "../game/replay";
import type { PushSubscriptionJSON } from "./webpush";

type Lookup = Extract<Effect, { kind: "lookup" }>;

export interface Seat {
  token: string;
  name: string;
  club: string | null;
  /** Question ids this player had already seen on their phone when they joined. */
  seen: string[];
  /** Phones that want a notification when it's this player's move (at most a few). */
  push?: PushSubscriptionJSON[];
}

/** A notification for a player who doesn't have the match open. */
export interface Notice {
  color: Color;
  title: string;
  body: string;
}

/** Everything the server keeps about a match (saved after every change). */
export interface RoomState {
  v: 1;
  id: string;
  settings: OnlineSettings;
  hostColor: Color;
  seats: Record<Color, Seat | null>;
  match: Match | null;
  /** The extra club for Away day cards this match. */
  awayDay: string | null;
  /** Questions asked so far this match (to either player). */
  matchSeen: string[];
  /** When the clocks stopped (a player away), or null while they run. */
  pausedAt: number | null;
  /** When the clocks last moved on. */
  lastTick: number;
  /** A Manager's Tip waiting on the engine on that player's phone. */
  lookup: Lookup | null;
  createdAt: number;
  updatedAt: number;
  /** Who had to act last time we looked (a notification goes out when it changes to someone who's away). */
  lastActor?: Color | null;
  /** Players already told about full time. */
  toldOver?: Color[];
  /** A draw offer waiting for an answer (it lapses when a move is made). */
  drawOffer?: Color | null;
  /** At full time: who wants a rematch, and once both do, the new match. */
  rematch?: { want: Color[]; id?: string; tokens?: Record<Color, string> };
  /** The two players' running score (from the server's ledger), and whether this match is in it yet. */
  h2h?: Tally | null;
  h2hDone?: boolean;
}

/** The questions and "Who am I?" sets (loaded once per server, shared by every match on it). */
export interface Content {
  questions: Question[];
  sets: WhoAmI[];
  clubs: string[];
}

/** What came out of something happening: whether to send everyone the new match, and what to do next. */
export interface Out {
  /** The match changed (beyond the clocks): send each player their view. */
  changed: boolean;
  /** Sounds and animations for the phones. */
  fx: Effect[];
  /** Actions to run after a delay (the pause after a penalty). */
  later: Array<{ delayMs: number; action: Action }>;
  /** Ask that player's phone for an engine move. */
  lookup: Lookup | null;
  /** Notifications for players who are away. */
  notify: Notice[];
  /** Both want a rematch: the server should set up the new match (see rematchState). */
  rematch?: boolean;
}

const none = (): Out => ({ changed: false, fx: [], later: [], lookup: null, notify: [] });
function merge(a: Out, b: Out): Out {
  return { changed: a.changed || b.changed, fx: [...a.fx, ...b.fx], later: [...a.later, ...b.later], lookup: b.lookup ?? a.lookup, notify: [...a.notify, ...b.notify], rematch: a.rematch || b.rematch };
}
const other = (c: Color): Color => (c === "white" ? "black" : "white");
const MAX_PHONES = 4;

const NAME_MAX = 16;
const cleanName = (s: unknown, fallback: string): string => (typeof s === "string" ? s.replace(/\s+/g, " ").trim().slice(0, NAME_MAX) : "") || fallback;
const cleanSeen = (s: unknown): string[] => (Array.isArray(s) ? s.filter((x): x is string => typeof x === "string" && x.length < 40).slice(-4000) : []);
const ROLES: PromoRole[] = ["n", "b", "r", "q"];

export function randomToken(n = 24, rng: () => number = Math.random): string {
  const abc = "abcdefghijkmnpqrstuvwxyz23456789";
  let s = "";
  for (let i = 0; i < n; i++) s += abc[Math.floor(rng() * abc.length)];
  return s;
}

/** Checks the settings someone sent; anything odd falls back to a sensible default. */
export function cleanSettings(raw: Partial<OnlineSettings> | undefined): OnlineSettings {
  const s = raw ?? {};
  const minutes = (TIME_CONTROLS as readonly number[]).includes(Number(s.minutes)) ? Number(s.minutes) : 10;
  const position = Number.isInteger(s.position) && Number(s.position) >= 0 && Number(s.position) < 960 ? Number(s.position) : 518;
  const kind = s.kind === "turns" ? "turns" : "live";
  return { kind, trivia: s.trivia !== false, timed: kind === "live" && !!s.timed, minutes, chess960: !!s.chess960, position: s.chess960 ? position : 518, noLimits: s.trivia !== false && !!s.noLimits };
}

export class Host {
  /** Open sockets for each side (not saved: they come back when the phones reconnect). */
  connected: Record<Color, number> = { white: 0, black: 0 };
  private banks: Data | null = null;

  constructor(public s: RoomState, private content: () => Content, private rng: () => number = Math.random) {}

  static create(id: string, req: CreateRequest, now: number, rng: () => number = Math.random): Host {
    const color: Color = req.side === "white" || req.side === "black" ? req.side : rng() < 0.5 ? "white" : "black";
    const seat: Seat = { token: randomToken(24, rng), name: cleanName(req.name, "Player 1"), club: typeof req.club === "string" ? req.club : null, seen: cleanSeen(req.seen) };
    const s: RoomState = {
      v: 1, id, settings: cleanSettings(req.settings), hostColor: color,
      seats: { white: color === "white" ? seat : null, black: color === "black" ? seat : null },
      match: null, awayDay: null, matchSeen: [], pausedAt: null, lastTick: now, lookup: null, createdAt: now, updatedAt: now,
    };
    return new Host(s, () => { throw new Error("no content needed yet"); }, rng);
  }

  /** Hand over the question bank (the server loads it once a match needs it). */
  setContent(content: () => Content) { this.content = content; }

  info(): RoomInfo {
    const host = this.s.seats[this.s.hostColor]!;
    const other = this.s.hostColor === "white" ? "black" : "white";
    return { id: this.s.id, kind: this.s.settings.kind, settings: this.s.settings, host: { name: host.name, club: host.club, color: this.s.hostColor }, full: !!this.s.seats[other] };
  }

  colorOf(token: string | null | undefined): Color | null {
    if (!token) return null;
    for (const c of ["white", "black"] as Color[]) if (this.s.seats[c]?.token === token) return c;
    return null;
  }

  /** The second player takes the empty seat, and the match kicks off. Null if it's already taken. */
  join(req: JoinRequest, now: number): { token: string; color: Color } | null {
    const color: Color = this.s.hostColor === "white" ? "black" : "white";
    if (this.s.seats[color]) return null;
    const host = this.s.seats[this.s.hostColor]!;
    let name = cleanName(req.name, "Player 2");
    if (name.toLowerCase() === host.name.toLowerCase()) name = `${name} 2`.slice(0, NAME_MAX + 2);
    const seat: Seat = { token: randomToken(24, this.rng), name, club: typeof req.club === "string" ? req.club : null, seen: cleanSeen(req.seen) };
    this.s.seats[color] = seat;
    this.start(now);
    return { token: seat.token, color };
  }

  /** Both seats are taken: kick off. */
  private start(now: number) {
    const w = this.s.seats.white!, b = this.s.seats.black!;
    const others = this.content().clubs.filter((c) => c !== w.club && c !== b.club);
    this.s.awayDay = others.length ? others[Math.floor(this.rng() * others.length)] : null;
    const game = newGame(onlineOptions(this.s.settings), {
      white: { name: w.name, kind: "human", club: w.club },
      black: { name: b.name, kind: "human", club: b.club },
    });
    this.s.match = startMatch(game);
    this.s.lastTick = now;
    this.s.pausedAt = now;
    this.s.lastActor = null;
    this.touch(now);
  }

  /** The rematch: the same two players and rules, colours swapped (and a new Chess960 position). */
  static rematch(old: RoomState, id: string, now: number, content: () => Content, rng: () => number = Math.random, position?: number): Host {
    const seen = (c: Color) => [...old.seats[c]!.seen, ...old.matchSeen].slice(-4000);
    const seat = (c: Color): Seat => ({ ...old.seats[c]!, token: randomToken(24, rng), seen: seen(c) });
    const s: RoomState = {
      v: 1, id, settings: { ...old.settings, position: old.settings.chess960 ? position ?? old.settings.position : 518 }, hostColor: other(old.hostColor),
      seats: { white: seat("black"), black: seat("white") },
      match: null, awayDay: null, matchSeen: [], pausedAt: null, lastTick: now, lookup: null, createdAt: now, updatedAt: now,
    };
    const h = new Host(s, content, rng);
    h.start(now);
    return h;
  }

  /** Remembers the rematch, so each player's view can hand them their new seat. */
  setRematch(id: string, next: RoomState) {
    this.s.rematch = { want: ["white", "black"], id, tokens: { white: next.seats.black!.token, black: next.seats.white!.token } };
  }

  /** The note for the inviter, if they've gone, that their mate has joined. */
  joinedNotice(): Notice[] {
    const c = this.s.hostColor;
    const other = this.s.seats[c === "white" ? "black" : "white"];
    if (!other || this.connected[c] > 0) return [];
    const first = actorOf(this.s.match!) === c;
    this.s.lastActor = actorOf(this.s.match!);
    return [{ color: c, title: `${other.name} joined your match`, body: first ? "You're White: your move." : `${other.name} has the first move.` }];
  }

  /** A phone that wants your-move notifications for this seat (or stops wanting them). */
  setPush(color: Color, sub: PushSubscriptionJSON | null, endpoint?: string) {
    const seat = this.s.seats[color];
    if (!seat) return;
    const rest = (seat.push ?? []).filter((p) => p.endpoint !== (sub?.endpoint ?? endpoint));
    seat.push = sub ? [sub, ...rest].slice(0, MAX_PHONES) : rest;
  }

  /** Drops a subscription the push service says has gone. */
  dropPush(endpoint: string) {
    for (const c of ["white", "black"] as Color[]) {
      const seat = this.s.seats[c];
      if (seat?.push) seat.push = seat.push.filter((p) => p.endpoint !== endpoint);
    }
  }

  /** Who should hear what, now: it's become your move while you're away, or the match is over. */
  private notices(): Notice[] {
    const m = this.s.match;
    if (!m) return [];
    const out: Notice[] = [];
    const name = (c: Color) => this.s.seats[c]?.name ?? "Your mate";
    const opp = (c: Color): Color => (c === "white" ? "black" : "white");
    if (m.game.outcome) {
      const told = this.s.toldOver ?? [];
      for (const c of ["white", "black"] as Color[]) {
        if (told.includes(c) || this.connected[c] > 0) continue;
        out.push({ color: c, title: `Full time v ${name(opp(c))}`, body: outcomeText(m.game, m.game.outcome) });
      }
      this.s.toldOver = ["white", "black"];
      return out;
    }
    const actor = actorOf(m);
    if (actor && actor !== this.s.lastActor && this.connected[actor] === 0) {
      const p = m.phase;
      const what = p.kind === "shootout" ? "Penalty Shootout: your kick" : p.kind === "move" || p.kind === "target" ? "Your move" : "Your go";
      out.push({ color: actor, title: `${what} v ${name(opp(actor))}`, body: m.note || "Tap to carry on." });
    }
    if (actor) this.s.lastActor = actor;
    return out;
  }

  /** Both players have joined and the match isn't over. */
  get live(): boolean { return !!this.s.match && !this.s.match.game.outcome; }

  /** Whether the clocks and question timers are running now. */
  running(): boolean {
    const m = this.s.match;
    if (!m || m.game.outcome) return false;
    const on = (c: Color) => this.connected[c] > 0;
    if (this.s.settings.kind === "live") return on("white") && on("black");
    const actor = actorOf(m);
    return actor ? on(actor) : on("white") || on("black");
  }

  status(color: Color, now = Date.now()): RoomStatus {
    const m = this.s.match;
    const other = this.s.seats[color === "white" ? "black" : "white"];
    const o = m?.game.outcome;
    const winner = o && "winner" in o ? o.winner : null;
    return {
      kind: this.s.settings.kind, you: color, opponent: other?.name ?? null,
      yourMove: !!m && !o && actorOf(m) === color, over: !!o,
      ...(o ? { result: winner ? (winner === color ? "won" : "lost") : "drawn" } : {}),
      moves: m ? Math.ceil(m.game.history.length / 2) : 0,
      h2h: this.h2h(color),
      updatedAt: this.s.updatedAt || now,
    } as RoomStatus;
  }

  view(color: Color, now: number): View {
    return {
      you: color, kind: this.s.settings.kind, match: this.s.match ? redact(this.s.match, color) : null,
      connected: { white: this.connected.white > 0, black: this.connected.black > 0 }, running: this.running(), serverNow: now,
      drawOffer: this.s.drawOffer ?? null, rematchWant: this.s.rematch?.want ?? [],
      // In the rematch the colours swap: your seat there is the other colour.
      rematch: this.s.rematch?.id && this.s.rematch.tokens ? { id: this.s.rematch.id, token: this.s.rematch.tokens[color], color: other(color) } : null,
      h2h: this.h2h(color),
    };
  }

  /** The running score from one side (null until both have joined). */
  h2h(color: Color) {
    const me = this.s.seats[color], them = this.s.seats[other(color)];
    return me && them ? fromSide(this.s.h2h ?? { wins: {}, draws: 0, at: 0 }, me.name, them.name) : null;
  }

  /** Full time, not yet in the running score: the winner's name (null for a draw), for the ledger. */
  resultToRecord(): { a: string; b: string; winner: string | null } | null {
    const o = this.s.match?.game.outcome;
    if (!o || this.s.h2hDone) return null;
    const w = this.s.seats.white!.name, b = this.s.seats.black!.name;
    return { a: w, b, winner: "winner" in o ? (o.winner === "white" ? w : b) : null };
  }

  // ------------------------------------------------------------ the engine

  private data(): Data {
    if (this.banks) return this.banks;
    const { questions, sets } = this.content();
    const w = this.s.seats.white!, b = this.s.seats.black!;
    const clubs = new Set([w.club, b.club, this.s.awayDay].filter((c): c is string => !!c));
    const pool = questions.filter((q) => !q.club || clubs.has(q.club));
    const shared = new Set(this.s.matchSeen);
    const save = () => { this.s.matchSeen = [...shared]; };
    const matchSeen: SeenStore = {
      has: (id) => shared.has(id),
      add: (id) => { shared.add(id); save(); },
      delete: (id) => { shared.delete(id); save(); },
    };
    const banks = (c: Color): Data[Color] => {
      const seat = this.s.seats[c]!;
      const seen = withMatchSeen(new Set(seat.seen), matchSeen);
      const opp = this.s.seats[c === "white" ? "black" : "white"]!;
      const away = [opp.club, this.s.awayDay].filter((x): x is string => !!x && x !== seat.club);
      return { bank: new QuestionBank(pool, seen, this.rng, away), whoami: new WhoAmIBank(sets, seen, this.rng) };
    };
    this.banks = { white: banks("white"), black: banks("black") };
    return this.banks;
  }

  private run(action: Action, now: number): Out {
    const m = this.s.match;
    if (!m) return none();
    const before = m;
    const res = step(m, action, { now, banks: this.s.settings.trivia ? this.data() : null, engineReady: true });
    this.s.match = res.match;
    // A draw offer lapses once a move is made.
    if (this.s.drawOffer && res.match.game.history.length !== m.game.history.length) this.s.drawOffer = null;
    const out = none();
    out.changed = !onlyClocks(before, res.match);
    for (const e of res.fx) {
      if (e.kind === "sfx" || e.kind === "event") out.fx.push(e);
      else if (e.kind === "later") out.later.push({ delayMs: e.delayMs, action: e.action });
      else if (e.kind === "lookup") { this.s.lookup = e; out.lookup = e; }
    }
    if (res.match.phase.kind !== "thinking") this.s.lookup = null;
    if (out.changed) this.touch(now);
    return out;
  }

  private touch(now: number) { this.s.updatedAt = now; }

  /** Moves the clocks on to now (if they're running). */
  private advance(now: number): Out {
    if (!this.live || this.s.pausedAt !== null) { this.s.lastTick = now; return none(); }
    const dt = now - this.s.lastTick;
    this.s.lastTick = now;
    return dt > 0 ? this.run({ type: "tick", dt }, now) : none();
  }

  /** Stops or restarts the clocks when someone comes or goes (or the turn passes to someone who isn't there). */
  private settle(now: number): Out {
    if (!this.live) return none();
    const run = this.running();
    if (!run && this.s.pausedAt === null) {
      const out = this.advance(now);
      this.s.pausedAt = now;
      return { ...out, changed: true };
    }
    if (run && this.s.pausedAt !== null) {
      const away = now - this.s.pausedAt;
      this.s.pausedAt = null;
      this.s.lastTick = now;
      return { ...this.run({ type: "unpause", pausedMs: away }, now), changed: true };
    }
    return none();
  }

  /** The clocks move on: called when something is due (see nextDue) and whenever the server wakes. */
  tick(now: number): Out {
    return this.tell(merge(this.advance(now), this.settle(now)));
  }

  /** Adds any notifications due after something happened. */
  private tell(out: Out): Out {
    const n = this.notices();
    return n.length ? { ...out, notify: [...out.notify, ...n] } : out;
  }

  /** A delayed action comes due. */
  later(action: Action, now: number): Out {
    if (!this.live) return none();
    return this.tell(merge(merge(this.advance(now), this.run(action, now)), this.settle(now)));
  }

  connect(color: Color, now: number): Out {
    return this.recount({ ...this.connected, [color]: this.connected[color] + 1 }, now);
  }

  disconnect(color: Color, now: number): Out {
    return this.recount({ ...this.connected, [color]: Math.max(0, this.connected[color] - 1) }, now);
  }

  /** Phones came or went: `counts` is how many each side has open now. Stops or restarts the clocks. */
  recount(counts: Record<Color, number>, now: number): Out {
    const arrived = (["white", "black"] as Color[]).filter((c) => counts[c] > this.connected[c]);
    const moved = counts.white !== this.connected.white || counts.black !== this.connected.black;
    this.connected = { ...counts };
    const out = this.tell(merge(this.advance(now), this.settle(now)));
    // Their Manager's Tip was waiting on the engine when they dropped out: ask again.
    if (this.s.lookup && arrived.includes(this.s.lookup.color)) out.lookup = this.s.lookup;
    return { ...out, changed: out.changed || moved };
  }

  /**
   * How long until the clocks make something happen by themselves: a flag falls, a question or penalty
   * runs out, the next "Who am I?" clue comes, a result moves on, or a countdown second ticks (the
   * last 3 seconds of a question or penalty, the last 10 of a chess clock). Null while the clocks are
   * stopped. The server sleeps until then instead of ticking all the time.
   */
  nextDue(now: number): number | null {
    const m = this.s.match;
    if (!this.live || !m || this.s.pausedAt !== null || !this.running()) return null;
    const p = m.phase;
    const times: number[] = [];
    // `left` ms to go, with a tick at each whole second from `last` down.
    const countdown = (left: number, last: number) => {
      times.push(left);
      const k = Math.min(last, Math.ceil(left / 1000) - 1);
      if (k >= 1) times.push(left - k * 1000);
    };
    if (p.kind === "question") countdown(p.limitMs - (now - p.startedAt), 3);
    else if (p.kind === "whoami" && p.clueAt !== undefined) times.push(ONLINE_CLUE_MS - (now - p.clueAt));
    else if (p.kind === "result") times.push((p.auto ? RESULT_MS : RESULT_MS_HUMAN) - (now - p.shownAt));
    // A penalty runs out just after its time (see tick() in match.ts).
    else if (p.kind === "shootout" && p.choice === null) countdown(TIMER_MS.normal - (now - p.startedAt) + 1, 3);
    const g = m.game;
    const c = g.options.timed ? clockOwner(g, p) : null;
    if (c) countdown((g.players[c].clockMs ?? 0) - (now - this.s.lastTick), 10);
    if (!times.length) return null;
    // A few ms late, so the moment has surely passed when the server looks.
    return Math.max(0, Math.min(...times)) + 5;
  }

  /** After the server was asleep: anything that was waiting on a timer. */
  restore(): Out {
    const out = none();
    const p = this.s.match?.phase;
    if (p?.kind === "shootout" && p.choice !== null) out.later.push({ delayMs: 500, action: { type: "kick-settle" } });
    return out;
  }

  /** Something a player did. Returns an error message for the phone if it isn't allowed. */
  receive(color: Color, msg: ClientMessage, now: number): Out | { error: string } {
    const m = this.s.match;
    if (!m) return { error: "Waiting for your opponent to join" };
    const name = this.s.seats[color]!.name;
    const away = (c: Color) => this.connected[c] === 0;
    if (msg.t === "rematch") {
      if (!m.game.outcome) return none();
      const r = this.s.rematch ?? { want: [] };
      if (r.id || r.want.includes(color)) return none();
      this.s.rematch = { want: [...r.want, color] };
      this.touch(now);
      const out = none();
      out.changed = true;
      if (this.s.rematch.want.length === 2) out.rematch = true;
      else if (away(other(color))) out.notify.push({ color: other(color), title: `${name} wants a rematch`, body: "Same rules, colours swapped. Tap to say yes." });
      return out;
    }
    if (m.game.outcome) return none();
    if (msg.t === "draw") {
      const pre = this.advance(now);
      const offer = this.s.drawOffer ?? null;
      if (m.phase.kind !== "move" && m.phase.kind !== "target") return pre;
      if (msg.op === "offer" && !offer) {
        this.s.drawOffer = color;
        this.touch(now);
        const out = { ...pre, changed: true };
        if (away(other(color))) out.notify = [...out.notify, { color: other(color), title: `${name} offers a draw`, body: this.s.settings.trivia ? "Say yes and it goes to a Penalty Shootout." : "Tap to answer." }];
        return out;
      }
      if (offer !== other(color)) return pre;
      this.s.drawOffer = null;
      if (msg.op === "decline") return { ...pre, changed: true };
      if (msg.op === "accept") return this.tell(merge(merge(pre, this.run({ type: "agree-draw" }, now)), this.settle(now)));
      return pre;
    }
    if (msg.t === "lookup") {
      const l = this.s.lookup;
      if (!l || l.color !== color || m.phase.kind !== "thinking") return none();
      const best = msg.best === null || msg.best === "error" ? msg.best : typeof msg.best === "string" && /^[a-h][1-8][a-h][1-8][nbrq]?$/.test(msg.best) ? msg.best : "error";
      const pre = this.advance(now);
      return this.tell(merge(merge(pre, this.run({ type: "lookup-done", id: l.id, color: l.color, targets: l.targets, best }, now)), this.settle(now)));
    }
    if (msg.t !== "act") return none();
    const a = clean(msg.a, color);
    if (!a) return { error: "That move isn't allowed" };
    // Catch the clocks up first: a question answered after its time is up counts as too late.
    const pre = this.advance(now);
    // Not their turn (two taps crossing on the network, say): nothing happens.
    if (!this.allowed(color, a)) return pre;
    return this.tell(merge(merge(pre, this.run(a, now)), this.settle(now)));
  }

  private allowed(color: Color, a: Action): boolean {
    const m = this.s.match!;
    if (m.game.outcome) return false;
    const p = m.phase;
    switch (a.type) {
      case "move": case "power": case "target": case "skip-extra":
        return (p.kind === "move" || p.kind === "target") && turnOf(m.game) === color;
      case "pick": return p.kind === "cards" && p.color === color;
      case "answer": return p.kind === "question" && p.color === color;
      case "next-clue": case "guess": return p.kind === "whoami" && p.color === color;
      case "promote": return p.kind === "promote" && p.color === color;
      case "continue": return p.kind === "result" && p.color === color;
      case "kick": return p.kind === "shootout" && p.taker === color && p.choice === null;
      case "resign": return true;
      default: return false;
    }
  }
}

/** A player's action rebuilt from only the fields it should have, or null if anything's off. */
function clean(raw: unknown, color: Color): Action | null {
  if (!raw || typeof raw !== "object") return null;
  const a = raw as Record<string, unknown>;
  const type = a.type as Action["type"];
  if (!PLAYER_ACTIONS.has(type)) return null;
  const str = (v: unknown, max: number) => (typeof v === "string" && v.length <= max ? v : null);
  const choice = (v: unknown, n: number) => (v === null ? null : Number.isInteger(v) && (v as number) >= 0 && (v as number) < n ? (v as number) : undefined);
  switch (type) {
    case "move": { const uci = str(a.uci, 6); return uci ? { type, uci } : null; }
    case "power": { const id = str(a.id, 30); return id ? { type, id: id as never } : null; }
    case "target": { const square = str(a.square, 2); return square ? { type, square } : null; }
    case "skip-extra": case "next-clue": case "continue": return { type } as Action;
    case "pick": { const index = choice(a.index, 3); return typeof index === "number" ? { type, index, puskas: a.puskas === true } : null; }
    case "answer": { const c = choice(a.choice, 4); return c === undefined ? null : { type, choice: c }; }
    case "kick": { const c = choice(a.choice, 4); return c === undefined ? null : { type, choice: c }; }
    // Only typed guesses: a number would be an option index, and players never see the options.
    case "guess": { const input = a.input === null ? null : str(a.input, 60); return input === null && a.input !== null ? null : { type, input }; }
    case "promote": return ROLES.includes(a.role as PromoRole) ? { type, role: a.role as PromoRole } : null;
    case "resign": return { type, color };
    default: return null;
  }
}
