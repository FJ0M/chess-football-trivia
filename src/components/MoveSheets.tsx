// The game's move to a new web address (see src/online/transfer.ts).
// MovedSheet: in the copy at the old address, sends your saves to the server for a code.
// BringSavesSheet: in the copy at the new address, fetches them with that code.

import { useState } from "react";
import { fetchSaves, OnlineError, onlineAvailable, sendSaves } from "../online/client";
import { applySaves, cleanCode, collectSaves, showCode } from "../online/transfer";

/** The game's new address, set only when building the copy for the old one (see .github/workflows/deploy.yml). */
export const MOVED_TO: string = ((import.meta.env.VITE_MOVED_TO as string | undefined) ?? "").replace(/\/?$/, "/").replace(/^\/$/, "");

/** A code from the address (?move=CODE, from the old copy's link). Removed from the address once read. */
export function takeMoveCode(): string | null {
  try {
    const u = new URL(location.href);
    if (!u.searchParams.has("move")) return null;
    const code = cleanCode(u.searchParams.get("move"));
    u.searchParams.delete("move");
    history.replaceState(history.state, "", u.toString());
    return code;
  } catch { return null; }
}

const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const errorText = (e: unknown) => (e instanceof OnlineError ? e.message : "Something went wrong. Try again.");

export function MovedSheet({ onClose }: { onClose: () => void }) {
  const [code, setCode] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const host = MOVED_TO.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const empty = Object.keys(collectSaves(localStorage)).length === 0;

  const move = async () => {
    setBusy(true); setError("");
    try { setCode((await sendSaves(collectSaves(localStorage))).code); } catch (e) { setError(errorText(e)); }
    setBusy(false);
  };

  return (
    <div className="sheet-backdrop">
      <section className="sheet moved" role="dialog" aria-modal="true" aria-labelledby="moved-title">
        <header className="sheet-head"><h2 id="moved-title">The game has moved</h2></header>
        <p>It now lives at <strong>{host}</strong>. This address stops working soon.</p>
        {code ? (
          <>
            <p className="move-code-label">Your code (works for 30 days):</p>
            <p className="move-code" aria-label={code.split("").join(" ")}>{showCode(code)}</p>
            <a className="kickoff move-go" href={`${MOVED_TO}?move=${code}`} target="_blank" rel="noopener">Open the new address</a>
            <ol className="move-steps">
              <li>The button opens the new address and offers to bring your saves.</li>
              {isIos()
                ? <li>Add it to your Home Screen: tap Share, then <strong>Add to Home Screen</strong>.</li>
                : <li>Install it again if you'd like it on your Home Screen.</li>}
              <li>If the new app opens without your saves, go to <strong>Settings</strong>, tap <strong>Bring my saves</strong> and type the code.</li>
              <li>Once it all looks right, delete this old one.</li>
            </ol>
            <p className="sheet-note">Anything you play here from now on won't move, unless you make a new code.</p>
          </>
        ) : empty || !onlineAvailable() ? (
          <a className="kickoff move-go" href={MOVED_TO} target="_blank" rel="noopener">Open the new address</a>
        ) : (
          <>
            <p>Your ratings, trophies, history and online matches can come with you.</p>
            {error && <p className="feedback-error" role="alert">{error}</p>}
            <button type="button" className="kickoff" disabled={busy} onClick={move}>{busy ? "Packing…" : "Move my saves"}</button>
          </>
        )}
        <button type="button" className="ghost" onClick={onClose}>Play here for now</button>
      </section>
    </div>
  );
}

export function BringSavesSheet({ initialCode, onClose }: { initialCode?: string | null; onClose: () => void }) {
  const [text, setText] = useState(initialCode ? showCode(initialCode) : "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const code = cleanCode(text);
  const hasSaves = Object.keys(collectSaves(localStorage)).some((k) => k !== "cft.settings.v1");

  const bring = async () => {
    if (!code) return;
    setBusy(true); setError("");
    try {
      applySaves(localStorage, (await fetchSaves(code)).saves);
      location.reload();
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <section className="sheet bring-saves" role="dialog" aria-modal="true" aria-labelledby="bring-title" onClick={(e) => e.stopPropagation()}>
        <header className="sheet-head">
          <h2 id="bring-title">Bring my saves</h2>
          <button type="button" className="ghost" onClick={onClose}>Cancel</button>
        </header>
        <p className="sheet-note">Played at the game's old address? Open it there, tap <strong>Move my saves</strong>, and type the code it gives you here.</p>
        <label className="field"><span>Code</span>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="ABCD-2345" autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={12} />
        </label>
        {hasSaves && <p className="sheet-note">This replaces what's saved here now.</p>}
        {error && <p className="feedback-error" role="alert">{error}</p>}
        <button type="button" className="kickoff" disabled={!code || busy} onClick={bring}>{busy ? "Bringing…" : "Bring my saves"}</button>
      </section>
    </div>
  );
}
