// The Form meter and the power-ups drawer it opens.

import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { SfxName } from "../audio/sfx";
import type { Phase } from "../game/match";
import { FORM_CAP, POWER_UPS, POWER_UP_BY_ID, fergieMs, fmtSeconds, powerRule, type PowerUpDef } from "../game/powerups";
import { comebackShift, powerBlocked, powerCost, powerTargets, turnOf } from "../game/rules";
import { PowerIcon } from "./PowerIcons";
import type { Color, GameState, PowerUpId } from "../game/types";

function powerEffect(game: GameState, p: PowerUpDef): string {
  return p.id === "fergie-time" ? `+${fmtSeconds(fergieMs(game.options.minutes))} on your clock` : p.effect;
}

/** Can this power-up be finished once confirmed? Targeted ones need at least one valid target. */
function hasTargets(game: GameState, id: PowerUpId): boolean {
  const def = POWER_UP_BY_ID[id];
  if (def.target === "none") return true;
  const firsts = powerTargets(game, id);
  if (def.target !== "two-own-pieces") return firsts.length > 0;
  return firsts.some((f) => powerTargets(game, id, f).length > 0);
}

/**
 * The Form meter is a button: tapping it opens the power-ups in a drawer over the screen (from the
 * bottom on phones, from the side in landscape), so they never push the board off the screen.
 */
export const PowerBar = memo(function PowerBar({ game, phase, color, enabled, onPick, play }: { game: GameState; phase: Phase; color: Color; enabled: boolean; onPick: (id: PowerUpId) => void; play: (s: SfxName) => void }): ReactNode {
  const me = game.players[color];
  // "+3" floats up from the meter whenever this player's Form goes up.
  const [pop, setPop] = useState<{ n: number; id: number } | null>(null);
  const lastForm = useRef({ color, form: me.form });
  useEffect(() => {
    const prev = lastForm.current;
    lastForm.current = { color, form: me.form };
    if (prev.color === color && me.form > prev.form) setPop({ n: me.form - prev.form, id: Date.now() });
  }, [me.form, color]);
  useEffect(() => {
    if (!pop) return;
    const t = setTimeout(() => setPop(null), 1400);
    return () => clearTimeout(t);
  }, [pop]);
  const myTurn = turnOf(game) === color;
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<PowerUpId | null>(null);
  useEffect(() => { if (!enabled) setPending(null); }, [enabled]);
  // A question, a target to pick or the other player's turn: the drawer gets out of the way.
  useEffect(() => { setOpen(false); setPending(null); }, [phase.kind, color]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setPending(null); } };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);
  // Ready ones first, then the ones you're saving for, then the ones cooling down.
  const rank = (p: PowerUpDef) => (me.cooldowns[p.id] > 0 ? 2 : me.form < powerCost(game, color, p.id) ? 1 : 0);
  const list = POWER_UPS.filter((p) => !p.timedOnly || game.options.timed).map((p, i) => ({ p, i })).sort((a, b) => rank(a.p) - rank(b.p) || a.i - b.i).map((x) => x.p);
  const def = pending ? POWER_UP_BY_ID[pending] : null;
  const pendingCost = pending ? powerCost(game, color, pending) : 0;
  const pendingBlocked = useMemo(() => (pending ? powerBlocked(game, pending) ?? (hasTargets(game, pending) ? null : "No valid target right now") : null), [game, pending]);
  const ready = enabled ? list.filter((p) => !powerBlocked(game, p.id)).length : 0;
  const label = (me.kind === "human" && (game.options.mode === "bot" || game.options.mode === "online")) || me.name.toLowerCase() === "you" ? "Your Form" : `${me.name}'s Form`;
  const close = () => { setOpen(false); setPending(null); };
  const meter = (
    <>
      <span className="label">{label}</span>
      <span className="pips" aria-hidden="true">{Array.from({ length: FORM_CAP }, (_, i) => <i key={i} className={i < me.form ? "on" : ""} />)}</span>
      <b className="num">{me.form}<small>/{FORM_CAP}</small>{pop && <span key={pop.id} className="form-pop" aria-hidden="true">+{pop.n}</span>}</b>
    </>
  );

  return (
    <div className="powerbox">
      <button type="button" className={`form-meter power-toggle${ready ? " ready" : ""}`} aria-expanded={open} aria-haspopup="dialog"
        aria-label={`Power-ups: ${me.name} has ${me.form} Form to spend${ready ? `, ${ready} ready to use` : ""}`}
        onClick={() => { play("select"); if (open) close(); else setOpen(true); }}>
        {meter}
        <span className="open-tag"><Bolt />Power-ups{ready ? <em>{ready}</em> : null}</span>
      </button>
      {open && (
        <>
          <div className="drawer-backdrop" onClick={close} />
          <div className="power-drawer" role="dialog" aria-label="Power-ups">
            <div className="drawer-head">
              <div className="form-meter">{meter}</div>
              <button type="button" className="drawer-close" aria-label="Close power-ups" onClick={close}>×</button>
            </div>
            {comebackShift(game, color) < 0 && <p className="fine drawer-note comeback">Comeback: you're 3+ points down, so power-ups cost 1 less.</p>}
            {!enabled && <p className="fine drawer-note">{myTurn ? "Power-ups are used before you move." : "You can use power-ups on your turn."}</p>}
            <div className="powers" aria-label="Power-ups">
              {list.map((p) => {
                const blocked = myTurn ? powerBlocked(game, p.id) : "Not your turn";
                const cd = me.cooldowns[p.id];
                const cost = powerCost(game, color, p.id);
                const on = (phase.kind === "target" || phase.kind === "thinking") && phase.power === p.id;
                // Faded: you can't afford it or it's cooling down. Other reasons show when you tap it.
                const faded = cd > 0 || me.form < cost;
                const tap = () => {
                  if (!enabled) return;
                  play("select");
                  setPending((cur) => (cur === p.id ? null : p.id));
                };
                return (
                  <button key={p.id} type="button" title={`${powerEffect(game, p)}${powerRule(game, p) ? `. ${powerRule(game, p)}` : ""}`} className={`pw${faded ? " faded" : ""}${blocked || !enabled ? " locked" : ""}${on || pending === p.id ? " on" : ""}${me.form >= cost ? " afford" : ""}`} onClick={tap}>
                    <PowerIcon id={p.id} className="pw-icon" />
                    <span>{p.name}</span>
                    <Stars n={p.stars} />
                    <span className="cost">{cost} Form</span>
                    <span className={`state${cd > 0 || me.form < cost ? " wait" : " ok"}`}>{cd > 0 ? `Ready in ${cd} move${cd === 1 ? "" : "s"}` : me.form < cost ? `Need ${cost - me.form} more Form` : "Ready"}</span>
                  </button>
                );
              })}
            </div>
            {def && (
              <div className="confirm" role="dialog" aria-label={`Use ${def.name}?`}>
                <div className="confirm-head"><PowerIcon id={def.id} className="pw-icon big" /><b>{def.name}</b><Stars n={def.stars} /><span className="cost">{pendingCost} Form</span></div>
                <p>{powerEffect(game, def)}{powerRule(game, def) ? `. ${powerRule(game, def)}.` : "."}</p>
                {pendingBlocked ? <p className="why">{pendingBlocked}</p> : <p className="fine">Once you confirm it can't be cancelled{def.target !== "none" ? ": you'll have to pick a target" : ""}.</p>}
                <div className="row-btns">
                  <button type="button" className="go" disabled={!!pendingBlocked} onClick={() => { const id = pending!; close(); onPick(id); }}>Confirm</button>
                  <button type="button" onClick={() => setPending(null)}>Not now</button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
});

/** Power-up value, 1 to 5 stars: roughly how much it swings the board. */
function Stars({ n }: { n: number }) {
  return (
    <span className="stars" role="img" aria-label={`Value ${n} out of 5`} title={`Value: ${n} out of 5 stars`}>
      {"★".repeat(n)}<span className="off">{"★".repeat(5 - n)}</span>
    </span>
  );
}

function Bolt() {
  return <svg className="pw-icon bolt" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z" /></svg>;
}
