// Talking to the online server from the app: making and joining matches, the list of your
// online matches on this phone, and the invite link.

import { seenKey } from "../game/trivia";
import type { MatchStats } from "../game/history";
import type { Color } from "../game/types";
import type { PushSubscriptionJSON } from "./webpush";
import type { FeedbackRequest } from "./feedback";
import type { Saves } from "./transfer";
import type { CreateReply, CreateRequest, JoinReply, JoinRequest, OnlineKind, RoomInfo, RoomStatus } from "./protocol";

/** The server's address, set when the app is built (see .github/workflows/deploy.yml). Empty: online play is off. */
export const SERVER: string = (import.meta.env.VITE_ONLINE_URL as string | undefined)?.replace(/\/$/, "") || (import.meta.env.DEV ? "http://127.0.0.1:8787" : "");
export const onlineAvailable = (): boolean => !!SERVER;

/** One of your online matches, kept on this phone (the token is your seat: whoever has it plays your side). */
export interface MyGame {
  id: string;
  token: string;
  color: Color;
  kind: OnlineKind;
  /** Your name in this match. */
  name: string;
  opponent: string | null;
  createdAt: number;
  /** Full time: kept for a while so you see the result, then dropped. */
  over?: boolean;
  /** The result is in Game history, and counted for your badges and trivia rating (so opening the finished match again doesn't count it twice). */
  recorded?: boolean;
  /** What you've done in the match so far (answers, streaks, power-ups), for history and badges. Kept here, so it adds up over visits. */
  stats?: MatchStats;
}

const KEY = "cft.online.v1";
const NAME_KEY = "cft.online.name.v1";
const MAX = 30;

export function loadGames(): MyGame[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((g) => g && typeof g.id === "string" && typeof g.token === "string") : [];
  } catch { return []; }
}
function saveGames(list: MyGame[]) {
  try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX))); } catch { /* private browsing */ }
}
export function rememberGame(g: MyGame) {
  saveGames([g, ...loadGames().filter((x) => x.id !== g.id)]);
}
export function updateGame(id: string, patch: Partial<MyGame>) {
  saveGames(loadGames().map((g) => (g.id === id ? { ...g, ...patch } : g)));
}
export function forgetGame(id: string) {
  saveGames(loadGames().filter((g) => g.id !== id));
}

/** The name you last played online with. */
export function loadOnlineName(): string {
  try { return localStorage.getItem(NAME_KEY) ?? ""; } catch { return ""; }
}
export function saveOnlineName(name: string) {
  try { localStorage.setItem(NAME_KEY, name); } catch { /* ignore */ }
}

/** Question ids you've already had on this phone (so the server doesn't ask them again). */
export function seenIds(name: string): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(seenKey(name)) ?? "[]");
    return Array.isArray(raw) ? raw.slice(-3000) : [];
  } catch { return []; }
}

/** The link that opens the app straight onto the join screen. */
export function inviteLink(id: string): string {
  const u = new URL(location.href);
  u.search = `?join=${id}`;
  u.hash = "";
  return u.toString();
}

/** A match from the address: ?join=<id> from an invite, ?open=<id> from a notification. Removed from the address once read. */
export function takeLink(): { join: string | null; open: string | null } {
  try {
    const u = new URL(location.href);
    const ok = (id: string | null) => (id && /^[a-z0-9]{6,12}$/.test(id) ? id : null);
    const join = ok(u.searchParams.get("join"));
    const open = ok(u.searchParams.get("open"));
    if (!u.searchParams.has("join") && !u.searchParams.has("open")) return { join: null, open: null };
    u.searchParams.delete("join");
    u.searchParams.delete("open");
    history.replaceState(null, "", u.toString());
    return { join, open };
  } catch { return { join: null, open: null }; }
}

export class OnlineError extends Error {
  constructor(message: string, public status = 0) { super(message); }
}

async function call<T>(path: string, body?: unknown): Promise<T> {
  if (!SERVER) throw new OnlineError("Online play isn't switched on yet");
  let res: Response;
  try {
    res = await fetch(SERVER + path, body === undefined ? undefined : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    throw new OnlineError("Couldn't reach the server. Check your connection.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new OnlineError((data as { error?: string }).error ?? "Something went wrong", res.status);
  return data as T;
}

export const createRoom = (req: CreateRequest) => call<CreateReply>("/rooms", req);
export const roomInfo = (id: string) => call<RoomInfo>(`/rooms/${id}`);
export const joinRoom = (id: string, req: JoinRequest) => call<JoinReply>(`/rooms/${id}/join`, req);
export const roomStatus = (g: MyGame) => call<RoomStatus>(`/rooms/${g.id}/status?token=${encodeURIComponent(g.token)}`);
export const pushKey = () => call<{ key: string }>("/push-key");
export const setRoomPush = (g: MyGame, body: { subscription: PushSubscriptionJSON } | { remove: string }) => call<{ ok: true }>(`/rooms/${g.id}/push?token=${encodeURIComponent(g.token)}`, body);
export const sendFeedback = (req: FeedbackRequest) => call<{ ok: true }>("/feedback", req);
export const sendSaves = (saves: Saves) => call<{ code: string }>("/transfer", { saves });
export const fetchSaves = (code: string) => call<{ saves: Saves }>(`/transfer/${code}`);
export const socketUrl = (g: MyGame) => `${SERVER.replace(/^http/, "ws")}/rooms/${g.id}/ws?token=${encodeURIComponent(g.token)}`;
