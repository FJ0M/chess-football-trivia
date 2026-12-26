// "Send feedback": a bug, an idea or a question, sent to the game's maker through the online
// server. From the pause menu the match in progress goes with it, so a bug can be rebuilt.

import { useState } from "react";
import { FEEDBACK_KINDS, KIND_LABEL, MAX_NAME, MAX_TEXT, type FeedbackKind } from "../online/feedback";
import { loadOnlineName, OnlineError, sendFeedback } from "../online/client";

export interface FeedbackContext {
  /** Where it was opened from, for the inbox. */
  from: string;
  /** The match in progress (the saved match), offered as an attachment. */
  match?: unknown;
  /** The online match's id. */
  online?: string;
  /** The look in use. */
  look: string;
}

export function FeedbackSheet({ context, onClose }: { context: FeedbackContext; onClose: () => void }) {
  const hasMatch = !!context.match || !!context.online;
  const [kind, setKind] = useState<FeedbackKind>(hasMatch ? "bug" : "idea");
  const [text, setText] = useState("");
  const [name, setName] = useState(loadOnlineName);
  const [attach, setAttach] = useState(true);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  const send = async () => {
    if (!text.trim() || state === "sending") return;
    setState("sending"); setError("");
    const device = `${context.look} look · ${window.innerWidth}×${window.innerHeight} · ${navigator.userAgent}`;
    try {
      await sendFeedback({
        kind, text, name, from: context.from, device,
        ...(attach && context.match ? { match: context.match } : {}),
        ...(attach && context.online ? { online: context.online } : {}),
      });
      setState("sent");
    } catch (e) {
      setError(e instanceof OnlineError ? e.message : "Something went wrong. Try again.");
      setState("idle");
    }
  };

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <section className="sheet feedback" role="dialog" aria-modal="true" aria-labelledby="feedback-title" onClick={(e) => e.stopPropagation()}>
        <header className="sheet-head">
          <h2 id="feedback-title">Send feedback</h2>
          <button type="button" className="ghost" onClick={onClose}>{state === "sent" ? "Done" : "Cancel"}</button>
        </header>
        {state === "sent" ? (
          <p className="feedback-sent">Thanks, it's on its way. Only the game's maker reads it.</p>
        ) : (
          <>
            <div className="feedback-kinds" role="radiogroup" aria-label="What is it?">
              {FEEDBACK_KINDS.map((k) => (
                <button key={k} type="button" role="radio" aria-checked={kind === k} className={`chip${kind === k ? " on" : ""}`} onClick={() => setKind(k)}>{KIND_LABEL[k]}</button>
              ))}
            </div>
            <label className="field">
              <span>{kind === "bug" ? "What happened, and what did you expect?" : kind === "idea" ? "What's the idea?" : "Tell us"}</span>
              <textarea value={text} rows={5} maxLength={MAX_TEXT} onChange={(e) => setText(e.target.value)} autoFocus
                placeholder={kind === "bug" ? "My king was frozen and the bot got stuck thinking…" : ""} />
            </label>
            <label className="field"><span>Your name (optional)</span><input value={name} maxLength={MAX_NAME} onChange={(e) => setName(e.target.value)} /></label>
            {hasMatch && (
              <label className="switch"><input type="checkbox" checked={attach} onChange={(e) => setAttach(e.target.checked)} />
                <span>Attach this match <small>The board, moves and settings, so a bug can be rebuilt</small></span></label>
            )}
            {error && <p className="feedback-error" role="alert">{error}</p>}
            <button type="button" className="kickoff" disabled={!text.trim() || state === "sending"} onClick={send}>{state === "sending" ? "Sending…" : "Send"}</button>
            <p className="sheet-note">Only the game's maker reads it. Your look and screen size go with it.</p>
          </>
        )}
      </section>
    </div>
  );
}
