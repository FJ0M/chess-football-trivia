// "Your move" notifications on this phone, for online matches. The server sends one when it becomes
// your move (or the match ends) while you don't have it open. On an iPhone or iPad, web apps can
// only get notifications once they're on the Home Screen (iOS 16.4 and later), opened from there.

import { loadGames, pushKey, setRoomPush, type MyGame } from "./client";
import { unb64url, type PushSubscriptionJSON } from "./webpush";

export type PushState =
  /** This browser can't do web notifications at all. */
  | "unsupported"
  /** iPhone/iPad in Safari: add to the Home Screen first. */
  | "home-screen"
  /** Can be turned on. */
  | "off"
  | "on"
  /** Turned down in the phone's settings. */
  | "blocked";

const KEY = "cft.online.push.v1";

export function isIos(): boolean {
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}
export function isStandalone(): boolean {
  return window.matchMedia?.("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
}

function wanted(): boolean {
  try { return localStorage.getItem(KEY) === "1"; } catch { return false; }
}
function setWanted(on: boolean) {
  try { if (on) localStorage.setItem(KEY, "1"); else localStorage.removeItem(KEY); } catch { /* ignore */ }
}

export function pushState(): PushState {
  const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  if (!supported) return isIos() && !isStandalone() ? "home-screen" : "unsupported";
  if (Notification.permission === "denied") return "blocked";
  return Notification.permission === "granted" && wanted() ? "on" : "off";
}

async function subscription(create: boolean): Promise<PushSubscriptionJSON | null> {
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub && create) {
    const { key } = await pushKey();
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: unb64url(key) });
  }
  return sub ? (sub.toJSON() as PushSubscriptionJSON) : null;
}

/** Asks for permission (must come from a tap) and signs up every online match on this phone. */
export async function turnOnPush(): Promise<PushState> {
  const p = await Notification.requestPermission();
  if (p !== "granted") return p === "denied" ? "blocked" : "off";
  const sub = await subscription(true);
  if (!sub) return "off";
  setWanted(true);
  await Promise.allSettled(loadGames().filter((g) => !g.over).map((g) => setRoomPush(g, { subscription: sub })));
  return "on";
}

export async function turnOffPush(): Promise<PushState> {
  setWanted(false);
  const sub = await subscription(false).catch(() => null);
  if (sub) await Promise.allSettled(loadGames().map((g) => setRoomPush(g, { remove: sub.endpoint })));
  return "off";
}

/** A new match you've made or joined gets notifications too, if they're on. */
export async function signUpMatch(g: MyGame): Promise<void> {
  if (pushState() !== "on") return;
  const sub = await subscription(false).catch(() => null);
  if (sub) await setRoomPush(g, { subscription: sub }).catch(() => undefined);
}
