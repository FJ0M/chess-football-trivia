// Opens the sealed part of the gift with the key from the link (see sealed.ts).

import type { Question } from "./questions";

export interface Personal {
  /** Who the gift is for, on the contract. */
  name: string;
  /** Who it's from. */
  from: string;
  /** The gaffer's team talk before the first penalty. */
  teamTalk: string;
  /** The note on the contract. */
  note: string;
  questions: Question[];
}

const fromB64 = (s: string): Uint8Array => {
  const b = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
};

export const toB64 = (u: Uint8Array): string =>
  btoa(String.fromCharCode(...u)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

/** `#k=abc&preview` → { k: "abc", preview: "" }. */
export function readHash(hash: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of hash.replace(/^#/, "").split("&")) {
    if (!part) continue;
    const [k, ...v] = part.split("=");
    out[decodeURIComponent(k)] = decodeURIComponent(v.join("="));
  }
  return out;
}

async function importKey(key: string, use: KeyUsage): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", fromB64(key), "AES-GCM", false, [use]);
}

/** Encrypts: base64url of a 12-byte IV followed by the ciphertext. */
export async function seal(text: string, key: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await importKey(key, "encrypt"), new TextEncoder().encode(text)));
  const all = new Uint8Array(iv.length + ct.length);
  all.set(iv);
  all.set(ct, iv.length);
  return toB64(all);
}

/** The personal part, or null with no key, a wrong key or nothing sealed. */
export async function openSealed(sealed: string, key: string | undefined): Promise<Personal | null> {
  if (!sealed || !key) return null;
  try {
    const all = fromB64(sealed);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: all.slice(0, 12) }, await importKey(key, "decrypt"), all.slice(12));
    return JSON.parse(new TextDecoder().decode(plain)) as Personal;
  } catch {
    return null;
  }
}
