// Web Push from the online server, with nothing but WebCrypto (it runs in a Cloudflare Worker).
// Two standards: the message is encrypted for the phone (RFC 8291, "aes128gcm"), and the request
// is signed with the server's VAPID key (RFC 8292) so the push service knows who's sending.

export interface PushSubscriptionJSON {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}

/** The server's VAPID key pair: the private one as a JWK, the public one as base64url (what phones subscribe with). */
export interface VapidKeys {
  privateJwk: JsonWebKey;
  publicKey: string;
}

const enc = new TextEncoder();

export function b64url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function unb64url(s: string): Uint8Array {
  const b = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4));
  const out = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i);
  return out;
}
function concat(...parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let i = 0;
  for (const p of parts) { out.set(p, i); i += p.length; }
  return out;
}
async function hmac(key: Uint8Array, data: Uint8Array): Promise<Uint8Array> {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, data));
}
/** A P-256 private key from its raw public point (65 bytes) and private scalar. */
function jwkFrom(publicRaw: Uint8Array, d: Uint8Array | string): JsonWebKey {
  return { kty: "EC", crv: "P-256", x: b64url(publicRaw.slice(1, 33)), y: b64url(publicRaw.slice(33, 65)), d: typeof d === "string" ? d : b64url(d), ext: true };
}

export async function makeVapidKeys(): Promise<VapidKeys> {
  const pair = (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const privateJwk = (await crypto.subtle.exportKey("jwk", pair.privateKey)) as JsonWebKey;
  const publicKey = b64url(new Uint8Array((await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer));
  return { privateJwk, publicKey };
}

/**
 * Encrypts a message for one phone (RFC 8291). `local` and `salt` are only passed in by the tests
 * (the RFC's worked example); normally each message gets a fresh key pair and salt.
 */
export async function encrypt(sub: PushSubscriptionJSON, plaintext: Uint8Array, local?: { publicRaw: Uint8Array; d: string }, salt = crypto.getRandomValues(new Uint8Array(16))): Promise<Uint8Array> {
  const uaPublic = unb64url(sub.keys.p256dh);
  const auth = unb64url(sub.keys.auth);
  let asPrivate: CryptoKey, asPublic: Uint8Array;
  if (local) {
    asPrivate = await crypto.subtle.importKey("jwk", jwkFrom(local.publicRaw, local.d), { name: "ECDH", namedCurve: "P-256" }, false, ["deriveBits"]);
    asPublic = local.publicRaw;
  } else {
    const pair = (await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"])) as CryptoKeyPair;
    asPrivate = pair.privateKey;
    asPublic = new Uint8Array((await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer);
  }
  const ua = await crypto.subtle.importKey("raw", uaPublic, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: ua } as EcdhKeyDeriveParams, asPrivate, 256));
  // ikm = HKDF(auth, shared, "WebPush: info" || 0 || ua_public || as_public)
  const prkKey = await hmac(auth, shared);
  const ikm = await hmac(prkKey, concat(enc.encode("WebPush: info\0"), uaPublic, asPublic, new Uint8Array([1])));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, concat(enc.encode("Content-Encoding: aes128gcm\0"), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, concat(enc.encode("Content-Encoding: nonce\0"), new Uint8Array([1])))).slice(0, 12);
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  // One record: the message, then the 0x02 "last record" delimiter.
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, concat(plaintext, new Uint8Array([2]))));
  const header = new Uint8Array(21);
  header.set(salt, 0);
  new DataView(header.buffer).setUint32(16, 4096);
  header[20] = asPublic.length;
  return concat(header, asPublic, sealed);
}

/** The VAPID Authorization header for a push service (RFC 8292). */
export async function vapidAuth(endpoint: string, keys: VapidKeys, subject: string, now = Date.now()): Promise<string> {
  const head = b64url(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64url(enc.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: subject })));
  const key = await crypto.subtle.importKey("jwk", keys.privateJwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(`${head}.${body}`)));
  return `vapid t=${head}.${body}.${b64url(sig)}, k=${keys.publicKey}`;
}

/** Sends one notification. Returns "gone" when the phone has unsubscribed (the subscription should be dropped). */
export async function sendPush(sub: PushSubscriptionJSON, payload: unknown, keys: VapidKeys, subject: string): Promise<"ok" | "gone" | "failed"> {
  try {
    const body = await encrypt(sub, enc.encode(JSON.stringify(payload)));
    const res = await fetch(sub.endpoint, {
      method: "POST",
      headers: { Authorization: await vapidAuth(sub.endpoint, keys, subject), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: String(3 * 24 * 3600), Urgency: "normal" },
      body,
    });
    if (res.status === 404 || res.status === 410) return "gone";
    return res.ok ? "ok" : "failed";
  } catch { return "failed"; }
}

/** A subscription a phone sent, checked: an https push endpoint and the two keys. */
export function cleanSubscription(raw: unknown): PushSubscriptionJSON | null {
  const s = raw as PushSubscriptionJSON | null;
  if (!s || typeof s.endpoint !== "string" || s.endpoint.length > 1000 || !s.endpoint.startsWith("https://")) return null;
  const { p256dh, auth } = s.keys ?? ({} as PushSubscriptionJSON["keys"]);
  if (typeof p256dh !== "string" || typeof auth !== "string" || p256dh.length > 200 || auth.length > 100) return null;
  return { endpoint: s.endpoint, keys: { p256dh, auth } };
}
