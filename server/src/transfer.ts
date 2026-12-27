// Moving saves to the game's new address (see src/online/transfer.ts). Kept by the Ledger
// (instance "transfers") for 30 days.
//
//   POST /transfer          { saves } → { code }
//   GET  /transfer/:code    → { saves }

import { cleanCode, cleanSaves, MAX_SAVES_BYTES, type Saves } from "../../src/online/transfer";

export interface TransferStore {
  /** Keeps the saves under a new code, or null if this phone has made too many codes this hour. */
  putTransfer(text: string, who: string): Promise<string | null>;
  /** The saves' text, or null if there's no such code (or it ran out). */
  getTransfer(code: string): Promise<string | null>;
}

type Reply = (body: unknown, status?: number) => Response;

export async function handleTransfer(request: Request, code: string | undefined, store: TransferStore, json: Reply): Promise<Response> {
  if (code !== undefined) {
    const c = cleanCode(code);
    const text = c && request.method === "GET" ? await store.getTransfer(c) : null;
    if (text === null) return json({ error: "That code didn't work. Check it, or make a new one in the old app." }, 404);
    return json({ saves: JSON.parse(text) as Saves });
  }
  if (request.method !== "POST") return json({ error: "Not found" }, 404);
  const body = await request.text();
  if (body.length > MAX_SAVES_BYTES) return json({ error: "Your saves are too big to move" }, 413);
  let raw: unknown = null;
  try { raw = (JSON.parse(body) as { saves?: unknown }).saves; } catch { /* handled below */ }
  const saves = cleanSaves(raw);
  if (!saves) return json({ error: "There are no saves to move" }, 400);
  const made = await store.putTransfer(JSON.stringify(saves), request.headers.get("CF-Connecting-IP") ?? "unknown");
  if (!made) return json({ error: "That's a lot of codes! Try again in an hour." }, 429);
  return json({ code: made });
}
