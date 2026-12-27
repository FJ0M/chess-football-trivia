// The online play server. A Worker takes the requests, and each match lives in its own
// Durable Object ("Room"), which keeps the match, runs the clocks and talks to both phones
// over WebSockets. The match rules themselves are in src/online/host.ts (shared with the tests).
//
//   POST /rooms                     make a match: { settings, side, name, club, seen } → { id, token, color }
//   GET  /rooms/:id                 what the invite link shows (who's inviting, the settings)
//   POST /rooms/:id/join            take the empty seat: { name, club, seen } → { token, color }
//   GET  /rooms/:id/status?token=   your match for the games list (whose move it is, the result)
//   GET  /rooms/:id/ws?token=       the match itself (WebSocket)
//   POST /rooms/:id/push?token=     your-move notifications for this seat: { subscription } or { remove: endpoint }
//   GET  /push-key                  the server's public key, for phones subscribing to notifications
//   /feedback                       players' feedback and the private inbox (see feedback.ts)
//   /transfer                       moving saves to the game's new address (see transfer.ts)

import { DurableObject } from "cloudflare:workers";
import { Host, randomToken, type Content, type Notice, type Out, type RoomState } from "../../src/online/host";
import { cleanSubscription, makeVapidKeys, sendPush, type VapidKeys } from "../../src/online/webpush";
import { addResult, pairKey, type ClientMessage, type CreateRequest, type JoinRequest, type ServerMessage, type Tally } from "../../src/online/protocol";
import type { Color, Question } from "../../src/game/types";
import type { WhoAmI } from "../../src/game/whoami";
import type { Action } from "../../src/game/match";
import { CLUBS } from "../../src/game/clubs";
import { randomPosition } from "../../src/game/chess960";
import { handleFeedback, KEEP_FEEDBACK, PER_HOUR, type FeedbackStore } from "./feedback";
import type { FeedbackEntry } from "../../src/online/feedback";
import { handleTransfer, type TransferStore } from "./transfer";
import { chunk, KEEP_TRANSFER_MS, makeCode, TRANSFERS_PER_HOUR } from "../../src/online/transfer";
import questionsJson from "../../data/questions.json";
import whoamiJson from "../../data/whoami.json";

interface Env {
  ROOMS: DurableObjectNamespace<Room>;
  LEDGER: DurableObjectNamespace<Ledger>;
  /** Who's sending the notifications (the VAPID "sub"): the game's address. */
  PUSH_SUBJECT: string;
  /** SHA-256 (hex) of the key that opens the feedback inbox. */
  FEEDBACK_KEY_HASH?: string;
}

let vapid: Promise<VapidKeys> | null = null;
/** The server's notification keys: made once, kept by the Ledger, cached here. */
function vapidKeys(env: Env): Promise<VapidKeys> {
  vapid ??= env.LEDGER.get(env.LEDGER.idFromName("vapid")).vapidKeys();
  vapid.catch(() => { vapid = null; });
  return vapid;
}

let content: Content | null = null;
/** The question bank, read once per server and shared by every match on it. */
function loadContent(): Content {
  content ??= {
    questions: (questionsJson as unknown as { questions: Question[] }).questions,
    sets: (whoamiJson as unknown as { sets: WhoAmI[] }).sets,
    clubs: CLUBS.map((c) => c.id),
  };
  return content;
}

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...CORS } });

/** A phone that hasn't been heard from for this long has gone (it pings every 10 seconds). */
const SILENT_MS = 30_000;
/** During a live match the server looks for phones that have gone quiet this often (see reap). */
const REAP_MS = 20_000;
/** A match nobody has touched for this long is deleted. */
const KEEP_MS = 45 * 24 * 3600 * 1000;
/** The phones' keep-alive ping, answered by Cloudflare without waking the match up. */
const PING = JSON.stringify({ t: "ping" });
const PONG = JSON.stringify({ t: "pong" });

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    const url = new URL(request.url);
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] === "push-key") return json({ key: (await vapidKeys(env)).publicKey });
    if (parts[0] === "feedback" && !parts[1]) return handleFeedback(request, url, env.LEDGER.get(env.LEDGER.idFromName("feedback")), env.FEEDBACK_KEY_HASH, json);
    if (parts[0] === "transfer" && !parts[2]) return handleTransfer(request, parts[1], env.LEDGER.get(env.LEDGER.idFromName("transfers")), json);
    if (parts[0] !== "rooms") return json({ ok: true, name: "They Think It's Checkmate… online" });
    let id = parts[1];
    if (!id) {
      if (request.method !== "POST") return json({ error: "Not found" }, 404);
      id = randomToken(8);
    }
    if (!/^[a-z0-9]{6,12}$/.test(id)) return json({ error: "No such match" }, 404);
    const stub = env.ROOMS.get(env.ROOMS.idFromName(id));
    const res = await stub.fetch(new Request(`https://room/${id}/${parts[2] ?? (parts[1] ? "" : "create")}${url.search}`, request));
    if (res.webSocket) return res;
    const out = new Response(res.body, res);
    for (const [k, v] of Object.entries(CORS)) out.headers.set(k, v);
    return out;
  },
};

/** What each socket remembers about itself (it survives the match sleeping). */
interface Tag {
  color: Color;
  /** When this phone last sent something other than a ping. */
  heard: number;
  /** Closed by the server for going quiet: no longer counted. */
  gone?: boolean;
}

/**
 * One match. It sleeps between moves: the sockets use Cloudflare's WebSocket hibernation, pings are
 * answered without waking it, and instead of ticking the clocks it sets an alarm for the next moment
 * something is due (see Host.nextDue). While it sleeps it costs nothing, and when it wakes it reloads
 * the match from storage, which is saved whenever the match changes. The clocks' times are saved with
 * the moment they were read (lastTick), so a match reloaded later works out the time since then.
 */
export class Room extends DurableObject<Env> {
  private host: Host | null = null;
  private loaded = false;
  /** The alarm as last set (undefined until read from storage). */
  private alarmAt: number | null | undefined = undefined;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair(PING, PONG));
  }

  private async load(): Promise<Host | null> {
    if (!this.loaded) {
      const s = await this.ctx.storage.get<RoomState>("room");
      if (s) {
        this.host = new Host(s, loadContent);
        this.host.connected = this.counts();
        this.carryOut(this.host.restore());
      }
      this.loaded = true;
    }
    return this.host;
  }

  private async save() {
    if (this.host) await this.ctx.storage.put("room", this.host.s);
  }

  private tag(ws: WebSocket): Tag | null {
    try { return ws.deserializeAttachment() as Tag | null; } catch { return null; }
  }
  /** The open sockets, with their colours. */
  private open(except?: WebSocket): Array<[WebSocket, Color]> {
    const out: Array<[WebSocket, Color]> = [];
    for (const ws of this.ctx.getWebSockets()) {
      const t = this.tag(ws);
      if (ws !== except && t && !t.gone && ws.readyState !== WebSocket.CLOSED && ws.readyState !== WebSocket.CLOSING) out.push([ws, t.color]);
    }
    return out;
  }
  private counts(except?: WebSocket): Record<Color, number> {
    const n = { white: 0, black: 0 };
    for (const [, c] of this.open(except)) n[c]++;
    return n;
  }

  /** Sets the alarm for whatever comes first: a clock running down, a look for quiet phones, or deleting an old match. */
  private async schedule() {
    const now = Date.now();
    const host = this.host;
    let at = host ? host.s.updatedAt + KEEP_MS : now + KEEP_MS;
    const due = host?.nextDue(now);
    if (due !== null && due !== undefined) at = Math.min(at, now + due);
    if (host?.s.settings.kind === "live" && host.running()) at = Math.min(at, now + REAP_MS);
    if (this.alarmAt === undefined) this.alarmAt = await this.ctx.storage.getAlarm();
    // An alarm that's already set for sooner wakes the match anyway (and it sets the next one then): saves a write.
    if (this.alarmAt !== null && this.alarmAt > now && this.alarmAt <= at) return;
    this.alarmAt = at;
    await this.ctx.storage.setAlarm(at);
  }

  async alarm() {
    this.alarmAt = null;
    const host = await this.load();
    const now = Date.now();
    if (!host) { await this.ctx.storage.deleteAll(); return; }
    if (now - host.s.updatedAt >= KEEP_MS - 60_000 && !this.ctx.getWebSockets().length) {
      await this.ctx.storage.deleteAll();
      this.host = null;
      this.alarmAt = undefined;
      return;
    }
    const dropped = this.reap(now);
    const out = dropped ? host.recount(this.counts(), now) : host.tick(now);
    this.carryOut(out);
    await this.schedule();
  }

  /**
   * A locked phone can leave its socket half-open without saying goodbye: closes the ones gone quiet.
   * Checked whenever the match wakes (so the other player's move finds them, and they get a notification
   * instead), and every REAP_MS during a live match (whose clocks stop while a player is away).
   */
  private reap(now: number): boolean {
    let dropped = false;
    for (const ws of this.ctx.getWebSockets()) {
      const t = this.tag(ws);
      if (!t || t.gone) continue;
      const pong = this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() ?? 0;
      if (now - Math.max(t.heard, pong) <= SILENT_MS) continue;
      ws.serializeAttachment({ ...t, gone: true });
      try { ws.close(4000, "Gone quiet"); } catch { /* already closed */ }
      dropped = true;
    }
    return dropped;
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const [id, what] = url.pathname.split("/").filter(Boolean);
    const host = await this.load();
    const now = Date.now();

    if (what === "create") {
      if (host) return json({ error: "Try again" }, 409);
      const req = (await request.json().catch(() => null)) as CreateRequest | null;
      if (!req) return json({ error: "Bad request" }, 400);
      this.host = Host.create(id, req, now);
      this.host.setContent(loadContent);
      await this.save();
      await this.schedule();
      const color = this.host.s.hostColor;
      return json({ id, token: this.host.s.seats[color]!.token, color });
    }
    if (!host) return json({ error: "No such match" }, 404);

    if (!what && request.method === "GET") return json(host.info());
    if (what === "join" && request.method === "POST") {
      const req = (await request.json().catch(() => null)) as JoinRequest | null;
      if (!req) return json({ error: "Bad request" }, 400);
      const seat = host.join(req, now);
      if (!seat) return json({ error: "Someone's already taken that seat" }, 409);
      this.notify(host.joinedNotice());
      await this.loadScore();
      await this.save();
      // The inviter may be waiting on the link screen: kick off.
      this.broadcast({ changed: true, fx: [{ kind: "sfx", sound: "kickoff" }], later: [], lookup: null, notify: [] });
      await this.schedule();
      return json(seat);
    }
    const color = host.colorOf(url.searchParams.get("token"));
    if (!color) return json({ error: "That link isn't for this match" }, 403);
    if (what === "status") return json(host.status(color, now));
    if (what === "push" && request.method === "POST") {
      const body = (await request.json().catch(() => null)) as { subscription?: unknown; remove?: string } | null;
      const sub = cleanSubscription(body?.subscription);
      if (!sub && typeof body?.remove !== "string") return json({ error: "Bad request" }, 400);
      host.setPush(color, sub, body?.remove);
      await this.save();
      return json({ ok: true });
    }
    if (what === "ws") {
      if (request.headers.get("Upgrade") !== "websocket") return json({ error: "Expected a WebSocket" }, 426);
      const pair = new WebSocketPair();
      const [client, server] = [pair[0], pair[1]];
      this.ctx.acceptWebSocket(server);
      server.serializeAttachment({ color, heard: now } satisfies Tag);
      // The new phone always gets the match, even if nothing else changed.
      this.carryOut({ ...host.recount(this.counts(), now), changed: true });
      await this.schedule();
      return new Response(null, { status: 101, webSocket: client });
    }
    return json({ error: "Not found" }, 404);
  }

  async webSocketMessage(ws: WebSocket, data: string | ArrayBuffer) {
    const host = await this.load();
    const t = this.tag(ws);
    if (!host || !t || t.gone || typeof data !== "string" || data.length > 4000) return;
    const now = Date.now();
    ws.serializeAttachment({ ...t, heard: now });
    if (data === PING) { this.send(ws, { t: "pong" }); return; }
    let msg: ClientMessage;
    try { msg = JSON.parse(data); } catch { return; }
    if (msg.t === "ping") { this.send(ws, { t: "pong" }); return; }
    if (this.reap(now)) this.carryOut(host.recount(this.counts(), now));
    const out = host.receive(t.color, msg, now);
    if ("error" in out) { this.send(ws, { t: "error", message: out.error }); return; }
    this.carryOut(out);
    await this.schedule();
  }

  async webSocketClose(ws: WebSocket, code: number, reason: string) {
    try { ws.close(code === 1005 || code === 1006 ? 1000 : code, reason); } catch { /* already closed */ }
    await this.gone(ws);
  }
  async webSocketError(ws: WebSocket) {
    await this.gone(ws);
  }
  private async gone(ws: WebSocket) {
    const host = await this.load();
    if (!host) return;
    this.carryOut(host.recount(this.counts(ws), Date.now()));
    await this.schedule();
  }

  private send(ws: WebSocket, m: ServerMessage) {
    try { ws.send(JSON.stringify(m)); } catch { /* closing */ }
  }

  private broadcast(out: Out) {
    if (!this.host) return;
    const now = Date.now();
    for (const [ws, c] of this.open()) this.send(ws, { t: "state", view: this.host.view(c, now), fx: out.fx });
  }

  /** Both want a rematch: set up the new match in a room of its own and hand each player their seat. */
  private async startRematch() {
    const host = this.host;
    if (!host || host.s.rematch?.id) return;
    const id = randomToken(8);
    const next = Host.rematch(host.s, id, Date.now(), loadContent, Math.random, randomPosition());
    await this.env.ROOMS.get(this.env.ROOMS.idFromName(id)).adopt(next.s);
    host.setRematch(id, next.s);
    await this.save();
    this.broadcast({ changed: true, fx: [], later: [], lookup: null, notify: [] });
    const away = (["white", "black"] as Color[]).filter((c) => host.connected[c] === 0);
    this.notify(away.map((c) => ({ color: c, title: `Rematch on v ${host.s.seats[c === "white" ? "black" : "white"]!.name}`, body: "Same rules, colours swapped. Tap to play." })));
  }

  /** A rematch arriving from the last match's room. */
  async adopt(state: RoomState) {
    await this.load();
    if (this.host) return;
    this.host = new Host(state, loadContent);
    await this.loadScore();
    await this.save();
    await this.schedule();
  }

  private ledger() { return this.env.LEDGER.get(this.env.LEDGER.idFromName("scores")); }
  private pair(): string | null {
    const s = this.host?.s;
    return s?.seats.white && s.seats.black ? pairKey(s.seats.white.name, s.seats.black.name) : null;
  }
  /** The two players' running score so far, for the match screen and the list. */
  private async loadScore() {
    const key = this.pair();
    if (key && this.host) this.host.s.h2h = await this.ledger().tally(key).catch(() => null);
  }
  /** Full time: the result goes into the running score (once). */
  private async recordScore() {
    const host = this.host;
    const r = host?.resultToRecord();
    const key = this.pair();
    if (!host || !r || !key) return;
    host.s.h2hDone = true;
    try {
      host.s.h2h = await this.ledger().record(key, r.a, r.b, r.winner);
    } catch { host.s.h2hDone = false; return; }
    await this.save();
    this.broadcast({ changed: true, fx: [], later: [], lookup: null, notify: [] });
  }

  /** Sends notifications to the phones of players who are away (and forgets phones that have unsubscribed). */
  private notify(list: Notice[]) {
    const host = this.host;
    if (!host || !list.length) return;
    const id = host.s.id;
    const jobs = list.flatMap((n) => (host.s.seats[n.color]?.push ?? []).map(async (sub) => {
      const res = await sendPush(sub, { title: n.title, body: n.body, open: id, tag: `cft-${id}` }, await vapidKeys(this.env), this.env.PUSH_SUBJECT);
      if (res === "gone") { host.dropPush(sub.endpoint); await this.save(); }
    }));
    if (jobs.length) this.ctx.waitUntil(Promise.allSettled(jobs));
  }

  /**
   * Sends the news, asks for engine moves, sets short timers and saves. Only real changes are saved and
   * sent: the phones run the clocks for show between updates, and the alarm (see schedule) wakes the
   * match when a clock runs down.
   */
  private carryOut(out: Out) {
    const host = this.host;
    if (!host) return;
    if (out.changed || out.fx.length) this.broadcast(out);
    if (out.lookup) for (const [ws, c] of this.open()) if (c === out.lookup.color) this.send(ws, { t: "lookup", e: out.lookup });
    if (out.notify.length) this.notify(out.notify);
    if (out.rematch) void this.startRematch();
    if (host.s.match?.game.outcome && !host.s.h2hDone) void this.recordScore();
    // The short pauses (after a penalty, say): a timer keeps the match awake for those few seconds.
    for (const l of out.later) setTimeout(() => {
      if (!this.host) return;
      this.carryOut(this.host.later(l.action as Action, Date.now()));
      void this.schedule();
    }, l.delayMs);
    if (out.changed) void this.save();
  }
}

/** Things kept once for the whole server: the notification keys, each pair of players' running score, and players' feedback. */
export class Ledger extends DurableObject<Env> implements FeedbackStore, TransferStore {
  async tally(key: string): Promise<Tally | null> {
    return (await this.ctx.storage.get<Tally>(`h2h:${key}`)) ?? null;
  }
  async record(key: string, a: string, b: string, winner: string | null): Promise<Tally> {
    const t = addResult(await this.tally(key), a, b, winner, Date.now());
    await this.ctx.storage.put(`h2h:${key}`, t);
    return t;
  }

  async vapidKeys(): Promise<VapidKeys> {
    let keys = await this.ctx.storage.get<VapidKeys>("vapid");
    if (!keys) {
      keys = await makeVapidKeys();
      await this.ctx.storage.put("vapid", keys);
    }
    return keys;
  }

  /** Keeps a player's feedback, unless that phone has sent too much this hour. */
  async addFeedback(entry: FeedbackEntry, who: string): Promise<boolean> {
    const hour = Math.floor(entry.at / 3600_000);
    const rateKey = `rate:${who}`;
    const rate = await this.ctx.storage.get<{ hour: number; n: number }>(rateKey);
    const n = rate?.hour === hour ? rate.n : 0;
    if (n >= PER_HOUR) return false;
    await this.ctx.storage.put(rateKey, { hour, n: n + 1 });
    await this.ctx.storage.put(`fb:${entry.id}`, entry);
    const all = await this.ctx.storage.list({ prefix: "fb:" });
    if (all.size > KEEP_FEEDBACK) await this.ctx.storage.delete([...all.keys()].slice(0, all.size - KEEP_FEEDBACK));
    return true;
  }
  /** Newest first. */
  async listFeedback(): Promise<FeedbackEntry[]> {
    return [...(await this.ctx.storage.list<FeedbackEntry>({ prefix: "fb:", reverse: true })).values()];
  }
  async deleteFeedback(id: string): Promise<void> {
    await this.ctx.storage.delete(`fb:${id}`);
  }

  /** Saves are kept in parts: "txh:CODE" says when and how many, "txp:CODE:0"... hold the text. */
  async putTransfer(text: string, who: string): Promise<string | null> {
    const at = Date.now();
    const hour = Math.floor(at / 3600_000);
    const rateKey = `txr:${who}`;
    const rate = await this.ctx.storage.get<{ hour: number; n: number }>(rateKey);
    const n = rate?.hour === hour ? rate.n : 0;
    if (n >= TRANSFERS_PER_HOUR) return null;
    await this.dropOldTransfers(at);
    await this.ctx.storage.put(rateKey, { hour, n: n + 1 });
    const code = makeCode();
    const parts = chunk(text, 300_000);
    const entries: Record<string, unknown> = { [`txh:${code}`]: { at, n: parts.length } };
    parts.forEach((p, i) => { entries[`txp:${code}:${i}`] = p; });
    await this.ctx.storage.put(entries);
    return code;
  }
  async getTransfer(code: string): Promise<string | null> {
    const head = await this.ctx.storage.get<{ at: number; n: number }>(`txh:${code}`);
    if (!head || Date.now() - head.at > KEEP_TRANSFER_MS) return null;
    const keys = Array.from({ length: head.n }, (_, i) => `txp:${code}:${i}`);
    const got = await this.ctx.storage.get<string>(keys);
    return keys.map((k) => got.get(k) ?? "").join("");
  }
  /** Codes past their 30 days, and older hours' rate counts, are deleted when a new code is made. */
  private async dropOldTransfers(now: number) {
    const gone: string[] = [];
    for (const [k, v] of await this.ctx.storage.list<{ at: number; n: number }>({ prefix: "txh:" })) {
      if (now - v.at > KEEP_TRANSFER_MS) gone.push(k, ...Array.from({ length: v.n }, (_, i) => `txp:${k.slice(4)}:${i}`));
    }
    for (const [k, v] of await this.ctx.storage.list<{ hour: number }>({ prefix: "txr:" })) {
      if (v.hour !== Math.floor(now / 3600_000)) gone.push(k);
    }
    for (let i = 0; i < gone.length; i += 128) await this.ctx.storage.delete(gone.slice(i, i + 128));
  }
}
