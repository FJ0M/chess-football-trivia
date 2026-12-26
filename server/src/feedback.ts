// Player feedback: phones send it here, it's kept by the Ledger (instance "feedback"), and the
// game's maker reads it at GET /feedback?key=... The key itself is never in the repo: only its
// SHA-256 hash, in wrangler.toml (FEEDBACK_KEY_HASH).
//
//   POST /feedback                 { kind, text, name?, from?, device?, match?, online? } → { ok: true }
//   GET  /feedback?key=            the inbox (a web page)
//   POST /feedback?key=            delete=<id> (the inbox's Delete buttons)

import { cleanFeedback, keyMatches, renderInbox, type FeedbackEntry } from "../../src/online/feedback";
import { randomToken } from "../../src/online/host";

/** Kept at most: the oldest go first. */
export const KEEP_FEEDBACK = 500;
/** One phone (by IP address) can send this many an hour. */
export const PER_HOUR = 10;

export interface FeedbackStore {
  addFeedback(entry: FeedbackEntry, who: string): Promise<boolean>;
  listFeedback(): Promise<FeedbackEntry[]>;
  deleteFeedback(id: string): Promise<void>;
}

type Reply = (body: unknown, status?: number) => Response;

const page = (html: string, status = 200) => new Response(html, {
  status,
  headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex" },
});

export async function handleFeedback(request: Request, url: URL, store: FeedbackStore, keyHash: string | undefined, json: Reply): Promise<Response> {
  const key = url.searchParams.get("key");
  if (key !== null) {
    if (!(await keyMatches(key, keyHash))) return page("<!doctype html><title>No</title><p>Wrong key.</p>", 403);
    if (request.method === "POST") {
      const id = (await request.formData().catch(() => null))?.get("delete");
      if (typeof id === "string") await store.deleteFeedback(id);
      return new Response(null, { status: 303, headers: { Location: `${url.pathname}?key=${encodeURIComponent(key)}`, "Referrer-Policy": "no-referrer" } });
    }
    return page(renderInbox(await store.listFeedback(), key));
  }
  if (request.method !== "POST") return json({ error: "Not found" }, 404);
  const text = await request.text();
  if (text.length > 400_000) return json({ error: "That's too long to send" }, 413);
  let raw: unknown = null;
  try { raw = JSON.parse(text); } catch { /* handled below */ }
  const req = cleanFeedback(raw);
  if (!req) return json({ error: "Write something first" }, 400);
  const at = Date.now();
  const entry: FeedbackEntry = { ...req, id: `${at.toString().padStart(14, "0")}-${randomToken(6)}`, at };
  const who = request.headers.get("CF-Connecting-IP") ?? "unknown";
  if (!(await store.addFeedback(entry, who))) return json({ error: "That's a lot of feedback! Try again in an hour." }, 429);
  return json({ ok: true });
}
