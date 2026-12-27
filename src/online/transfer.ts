// Moving your saves to the game's new address. Saves live in the browser, one set per web address,
// so a new address starts empty. The old copy sends its saves to the online server and gets a short
// code; the new copy fetches them with that code (from a link, or typed in). On iPhone, Safari and a
// Home Screen app keep separate saves, so the code works more than once until it runs out.
// Shared by the app (src/move/) and the server (server/src/index.ts).

/** Saves are every localStorage entry whose name starts with this. */
export const SAVE_PREFIX = "cft.";
/** A code works for this long. */
export const KEEP_TRANSFER_MS = 30 * 24 * 3600 * 1000;
/** The most a set of saves can be (localStorage itself holds about 5 MB). */
export const MAX_SAVES_BYTES = 6_000_000;
/** One phone (by IP address) can make this many codes an hour. */
export const TRANSFERS_PER_HOUR = 10;

/** No 0/O, 1/I/L: easy to read off one screen and type into another. */
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const CODE_LENGTH = 8;

export type Saves = Record<string, string>;

export function makeCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(CODE_LENGTH));
  return [...bytes].map((b) => ALPHABET[b % ALPHABET.length]).join("");
}

/** A code as typed ("abcd-2345", "ABCD 2345") → "ABCD2345", or null if it can't be one. */
export function cleanCode(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const c = raw.toUpperCase().replace(/[\s-]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
  return c.length === CODE_LENGTH && [...c].every((ch) => ALPHABET.includes(ch)) ? c : null;
}

/** "ABCD2345" → "ABCD-2345", for showing. */
export const showCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;

/** Only the game's own entries, all strings; anything else means it isn't a set of saves. */
export function cleanSaves(raw: unknown): Saves | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const out: Saves = {};
  for (const [k, v] of Object.entries(raw)) {
    if (!k.startsWith(SAVE_PREFIX) || typeof v !== "string") return null;
    out[k] = v;
  }
  return Object.keys(out).length ? out : null;
}

/** The game's saves in a browser's storage. */
export function collectSaves(store: Storage): Saves {
  const out: Saves = {};
  for (let i = 0; i < store.length; i++) {
    const k = store.key(i);
    const v = k?.startsWith(SAVE_PREFIX) ? store.getItem(k) : null;
    if (k && v !== null) out[k] = v;
  }
  return out;
}

/** Replaces the game's saves in this browser with these (other sites' entries are left alone). */
export function applySaves(store: Storage, saves: Saves) {
  for (const k of Object.keys(collectSaves(store))) store.removeItem(k);
  for (const [k, v] of Object.entries(saves)) store.setItem(k, v);
}

/** Splits text into pieces of at most `size` characters (the server stores big saves in parts). */
export function chunk(text: string, size: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < text.length; i += size) out.push(text.slice(i, i + size));
  return out.length ? out : [""];
}
