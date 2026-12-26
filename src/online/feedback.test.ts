import { describe, expect, it } from "vitest";
import { cleanFeedback, keyMatches, MAX_MATCH, MAX_TEXT, matchSummary, renderInbox, slimMatch, type FeedbackEntry } from "./feedback";
import { handleFeedback, PER_HOUR, type FeedbackStore } from "../../server/src/feedback";

const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

function memoryStore(): FeedbackStore & { items: Map<string, FeedbackEntry> } {
  const items = new Map<string, FeedbackEntry>();
  const sent = new Map<string, number>();
  return {
    items,
    async addFeedback(e, who) {
      const n = sent.get(who) ?? 0;
      if (n >= PER_HOUR) return false;
      sent.set(who, n + 1);
      items.set(e.id, e);
      return true;
    },
    async listFeedback() { return [...items.values()].reverse(); },
    async deleteFeedback(id) { items.delete(id); },
  };
}

describe("cleanFeedback", () => {
  it("keeps the text and trims everything to size", () => {
    const f = cleanFeedback({ kind: "bug", text: "  x".repeat(MAX_TEXT), name: "Ryan the West Ham fan, forever", online: "abc123", from: "pause menu", extra: 1 });
    expect(f?.kind).toBe("bug");
    expect(f?.text.length).toBe(MAX_TEXT);
    expect(f?.name).toBe("Ryan the West Ham fan, f");
    expect(f?.online).toBe("abc123");
    expect(f).not.toHaveProperty("extra");
  });
  it("turns away empty or odd messages", () => {
    expect(cleanFeedback(null)).toBeNull();
    expect(cleanFeedback({ kind: "bug", text: "   " })).toBeNull();
    expect(cleanFeedback({ kind: "hack", text: "hi", online: "../../x" })).toEqual({ kind: "other", text: "hi" });
  });
  it("drops the replay from a match that's too big, and the match if it's still too big", () => {
    const big = { setup: {}, game: { fen: "8/8/8/8/8/8/8/8 w - - 0 1", replay: ["x".repeat(MAX_MATCH)], snapshots: [1, 2, 3] } };
    expect(slimMatch(big)).toEqual({ setup: {}, game: { fen: big.game.fen, snapshots: [3] } });
    expect(slimMatch({ game: { fen: "x".repeat(MAX_MATCH) } })).toBeUndefined();
    expect(slimMatch({ a: 1 })).toEqual({ a: 1 });
  });
});

describe("the inbox", () => {
  it("only opens with the right key", async () => {
    const hash = await sha("secret-key");
    expect(await keyMatches("secret-key", hash)).toBe(true);
    expect(await keyMatches("secret-kez", hash)).toBe(false);
    expect(await keyMatches("secret-key", undefined)).toBe(false);
    expect(await keyMatches("", hash)).toBe(false);
  });
  it("escapes what players wrote", () => {
    const e: FeedbackEntry = { id: "1", at: Date.UTC(2026, 11, 26, 20, 0), kind: "bug", text: "<script>alert(1)</script>\nline 2", name: "<b>" };
    const html = renderInbox([e], "k\"ey");
    expect(html).not.toContain("<script>alert");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;<br>line 2");
    expect(html).toContain("&lt;b&gt;");
    expect(html).toContain('action="?key=k&quot;ey"');
  });
  it("sums up an attached match", () => {
    const m = { game: { fen: "8/8/8/8/8/8/8/8 b - - 0 1", players: { white: { name: "Freddie" }, black: { name: "Billy" } }, history: [1, 2, 3] } };
    expect(matchSummary(m)).toBe("Freddie vs Billy · move 2 · Black to move");
  });
});

describe("handleFeedback", () => {
  const url = (q = "") => new URL(`https://x.dev/feedback${q}`);
  const post = (body: unknown, ip = "1.2.3.4") => new Request("https://x.dev/feedback", { method: "POST", body: JSON.stringify(body), headers: { "CF-Connecting-IP": ip } });

  it("keeps feedback, shows it in the inbox, and deletes it", async () => {
    const store = memoryStore();
    const hash = await sha("k");
    const res = await handleFeedback(post({ kind: "idea", text: "More West Ham questions" }), url(), store, hash, json);
    expect(res.status).toBe(200);
    expect(store.items.size).toBe(1);
    expect((await handleFeedback(new Request("https://x.dev/feedback?key=nope"), url("?key=nope"), store, hash, json)).status).toBe(403);
    const page = await handleFeedback(new Request("https://x.dev/feedback?key=k"), url("?key=k"), store, hash, json);
    expect(await page.text()).toContain("More West Ham questions");
    const id = [...store.items.keys()][0];
    const del = await handleFeedback(new Request("https://x.dev/feedback?key=k", { method: "POST", body: `delete=${id}`, headers: { "Content-Type": "application/x-www-form-urlencoded" } }), url("?key=k"), store, hash, json);
    expect(del.status).toBe(303);
    expect(store.items.size).toBe(0);
  });
  it("won't list feedback without a key, refuses empty messages, and limits each phone", async () => {
    const store = memoryStore();
    expect((await handleFeedback(new Request("https://x.dev/feedback"), url(), store, "h", json)).status).toBe(404);
    expect((await handleFeedback(post({ text: "" }), url(), store, "h", json)).status).toBe(400);
    for (let i = 0; i < PER_HOUR; i++) expect((await handleFeedback(post({ text: `n${i}` }), url(), store, "h", json)).status).toBe(200);
    expect((await handleFeedback(post({ text: "one more" }), url(), store, "h", json)).status).toBe(429);
    expect((await handleFeedback(post({ text: "someone else" }, "5.6.7.8"), url(), store, "h", json)).status).toBe(200);
  });
});
