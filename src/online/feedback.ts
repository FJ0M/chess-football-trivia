// Player feedback: what the app sends, how the server checks it, and the private inbox page
// the game's maker reads it on. Shared by the app, the server (server/src/feedback.ts) and the tests.
// Nothing here is public: the inbox needs a key, and the repo only holds the key's SHA-256 hash.

export const FEEDBACK_KINDS = ["bug", "idea", "question", "other"] as const;
export type FeedbackKind = (typeof FEEDBACK_KINDS)[number];
export const KIND_LABEL: Record<FeedbackKind, string> = { bug: "Something's wrong", idea: "Idea", question: "Question", other: "Other" };

export const MAX_TEXT = 2000;
export const MAX_NAME = 24;
/** The attached match, as JSON. Bigger than this and its replay frames are left off. */
export const MAX_MATCH = 100_000;

export interface FeedbackRequest {
  kind: FeedbackKind;
  text: string;
  name?: string;
  /** Where in the app it was sent from ("settings", "pause", "online pause"). */
  from?: string;
  /** The look, screen size and browser: helps with "it looks wrong on my phone". */
  device?: string;
  /** The match in progress (the saved match: setup, game, stats), for rebuilding a bug. */
  match?: unknown;
  /** The online match's id, when sent from one (the server still has it). */
  online?: string;
}

export interface FeedbackEntry extends FeedbackRequest {
  id: string;
  at: number;
}

const str = (v: unknown, max: number): string => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Checks and trims what a phone sent. Null if there's nothing worth keeping. */
export function cleanFeedback(raw: unknown): FeedbackRequest | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const text = str(r.text, MAX_TEXT);
  if (!text) return null;
  const kind = FEEDBACK_KINDS.includes(r.kind as FeedbackKind) ? (r.kind as FeedbackKind) : "other";
  const out: FeedbackRequest = { kind, text };
  const name = str(r.name, MAX_NAME);
  if (name) out.name = name;
  const from = str(r.from, 40);
  if (from) out.from = from;
  const device = str(r.device, 300);
  if (device) out.device = device;
  const online = str(r.online, 12);
  if (/^[a-z0-9]{6,12}$/.test(online)) out.online = online;
  const match = slimMatch(r.match);
  if (match !== undefined) out.match = match;
  return out;
}

/** The match as sent, or without its replay and older snapshots if it's too big, or nothing. */
export function slimMatch(m: unknown): unknown {
  if (!m || typeof m !== "object") return undefined;
  const size = (v: unknown) => JSON.stringify(v).length;
  if (size(m) <= MAX_MATCH) return m;
  const s = m as { game?: Record<string, unknown> };
  if (s.game && typeof s.game === "object") {
    const game = { ...s.game, replay: undefined, snapshots: Array.isArray(s.game.snapshots) ? s.game.snapshots.slice(-1) : undefined };
    const slim = { ...s, game };
    if (size(slim) <= MAX_MATCH) return slim;
  }
  return undefined;
}

/** True when the key's SHA-256 (hex) is the one the server was given. */
export async function keyMatches(key: string, hashHex: string | undefined): Promise<boolean> {
  if (!key || !hashHex) return false;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  // Compare every character, so how long it takes doesn't give the hash away bit by bit.
  let diff = hex.length ^ hashHex.toLowerCase().length;
  for (let i = 0; i < hex.length; i++) diff |= hex.charCodeAt(i) ^ (hashHex.toLowerCase().charCodeAt(i) || 0);
  return diff === 0;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** "vs Pawny Dribbles · move 12 · White to move", from an attached match. */
export function matchSummary(m: unknown): string {
  const g = (m as { game?: { players?: Record<string, { name?: string }>; history?: unknown[]; turn?: string; fen?: string } } | null)?.game;
  if (!g) return "a match";
  const names = g.players ? `${g.players.white?.name ?? "?"} vs ${g.players.black?.name ?? "?"}` : "a match";
  const move = Array.isArray(g.history) ? ` · move ${Math.ceil((g.history.length + 1) / 2)}` : "";
  const side = (g.fen ?? "").split(" ")[1];
  const turn = side === "w" ? " · White to move" : side === "b" ? " · Black to move" : "";
  return `${names}${move}${turn}`;
}

const WHEN = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** The inbox: newest first, each with a Delete button. The key rides along in the forms. */
export function renderInbox(list: FeedbackEntry[], key: string): string {
  const k = esc(key);
  const items = list.map((f) => {
    const fen = (f.match as { game?: { fen?: string } } | undefined)?.game?.fen;
    return `<article class="${esc(f.kind)}">
  <header><b>${esc(KIND_LABEL[f.kind] ?? f.kind)}</b> · ${esc(f.name || "No name")} · <time>${esc(WHEN.format(f.at))}</time></header>
  <p>${esc(f.text).replace(/\n/g, "<br>")}</p>
  <small>${f.from ? `From ${esc(f.from)}` : ""}${f.online ? ` · online match ${esc(f.online)}` : ""}${f.device ? ` · ${esc(f.device)}` : ""}</small>
  ${f.match ? `<details><summary>Attached match: ${esc(matchSummary(f.match))}</summary>${fen ? `<p>FEN <code>${esc(fen)}</code></p>` : ""}<button type="button" class="copy">Copy match JSON</button><pre>${esc(JSON.stringify(f.match, null, 1))}</pre></details>` : ""}
  <form method="post" action="?key=${k}"><input type="hidden" name="delete" value="${esc(f.id)}"><button>Delete</button></form>
</article>`;
  }).join("\n");
  return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Feedback (${list.length})</title>
<style>
body{font:16px/1.45 system-ui,sans-serif;margin:0 auto;max-width:720px;padding:16px;background:#f4f1e8;color:#18304a}
h1{font-size:24px;margin:0 0 12px} article{background:#fff;border-radius:12px;padding:12px 14px;margin:0 0 12px;border-left:6px solid #c9d1d4}
article.bug{border-color:#d1342f} article.idea{border-color:#2e9d4f} article.question{border-color:#1f5fbf}
header{font-size:14px;color:#55657a} p{margin:6px 0;white-space:normal;overflow-wrap:anywhere} small{color:#55657a;display:block;overflow-wrap:anywhere}
pre{max-height:240px;overflow:auto;background:#f4f4f4;padding:8px;font-size:11px} code{overflow-wrap:anywhere} form{margin-top:8px;text-align:right}
button{font:inherit;font-size:14px;padding:4px 12px;border-radius:8px;border:1px solid #9aa6b2;background:#fff;cursor:pointer}
</style></head><body>
<h1>Feedback (${list.length})</h1>
${items || "<p>Nothing yet.</p>"}
<script>
document.addEventListener("click", function (e) {
  var b = e.target.closest && e.target.closest(".copy");
  if (!b) return;
  navigator.clipboard.writeText(b.nextElementSibling.textContent).then(function () { b.textContent = "Copied"; });
});
document.addEventListener("submit", function (e) { if (!confirm("Delete this one?")) e.preventDefault(); });
</script>
</body></html>`;
}
