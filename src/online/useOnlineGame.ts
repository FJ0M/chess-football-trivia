// The online counterpart of useGame: the match runs on the server, and this hook keeps a socket
// open to it, shows what it sends, and sends what you do. It returns the same shape as useGame,
// so the game screen (MatchView) is the same for both.
//
// Between updates the clock of whoever's up runs down here for show; the server's clock counts.
// A dropped connection (a locked phone, a tunnel) reconnects by itself.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SfxName } from "../audio/sfx";
import { loadBots, type BotModule } from "../game/bots";
import { clockOwner, type Action, type GameEvent, type NewEvent } from "../game/match";
import { resolveMove } from "../game/rules";
import { browserSeenStore } from "../game/trivia";
import type { Color, GameState, PowerUpId, PromoRole } from "../game/types";
import type { MatchControls } from "../components/GameScreen";
import { socketUrl, updateGame, type MyGame } from "./client";
import type { ClientMessage, ServerMessage, View } from "./protocol";

export type Link = "connecting" | "open" | "offline";

export interface OnlineExtras {
  view: View | null;
  link: Link;
  /** Something the server turned down. */
  error: string | null;
  send: (m: ClientMessage) => void;
}

export function useOnlineGame(entry: MyGame, play: (s: SfxName) => void): { g: MatchControls | null } & OnlineExtras {
  const [view, setView] = useState<View | null>(null);
  const [received, setReceived] = useState({ local: Date.now(), skew: 0 });
  const [link, setLink] = useState<Link>("connecting");
  const [error, setError] = useState<string | null>(null);
  const [events, setEvents] = useState<GameEvent[]>([]);
  const [mod, setMod] = useState<BotModule | null>(null);
  const [tick, setTick] = useState(Date.now());
  const wsRef = useRef<WebSocket | null>(null);
  const modRef = useRef<BotModule | null>(null);
  const playRef = useRef(play);
  playRef.current = play;

  const eventId = useRef(0);
  const emit = useCallback((e: NewEvent) => {
    const at = Date.now();
    setEvents((cur) => [...cur.filter((x) => at - x.at < 6000), { ...e, id: ++eventId.current, at } as GameEvent]);
  }, []);

  const send = useCallback((m: ClientMessage) => {
    const ws = wsRef.current;
    if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(m));
    else setError("Not connected: trying again…");
  }, []);

  // The engine (for Manager's Tip, Scout Report and the commentator) runs on the phone.
  useEffect(() => { loadBots().then((m) => { modRef.current = m; setMod(m); }, () => {}); }, []);

  // ------------------------------------------------------------ the socket
  useEffect(() => {
    let alive = true;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let ping: ReturnType<typeof setInterval> | undefined;
    let tries = 0;
    const seen = browserSeenStore(entry.name);

    let lastHeard = Date.now();
    const onMessage = (raw: string) => {
      lastHeard = Date.now();
      let m: ServerMessage;
      try { m = JSON.parse(raw); } catch { return; }
      if (m.t === "state") {
        const local = Date.now();
        setReceived({ local, skew: m.view.serverNow - local });
        setView(m.view);
        setError(null);
        for (const e of m.fx) {
          if (e.kind === "sfx") e.delayMs ? setTimeout(() => alive && playRef.current(e.sound), e.delayMs) : playRef.current(e.sound);
          else if (e.kind === "event") e.delayMs ? setTimeout(() => alive && emit(e.event), e.delayMs) : emit(e.event);
        }
        // Questions you've had online don't come up again in your other games on this phone.
        const p = m.view.match?.phase;
        if (p && "color" in p && p.color === m.view.you) {
          if (p.kind === "question") seen.add(p.q.id);
          else if (p.kind === "whoami") seen.add(p.set.id);
        }
        const g = m.view.match?.game;
        if (g) {
          const opponent = g.players[m.view.you === "white" ? "black" : "white"].name;
          if (opponent !== entry.opponent || !!g.outcome !== !!entry.over) updateGame(entry.id, { opponent, over: !!g.outcome });
        }
      } else if (m.t === "lookup") {
        const e = m.e;
        const answer = (best: string | null | "error") => alive && send({ t: "lookup", best });
        const engine = modRef.current;
        if (!engine) answer("error");
        else engine.bestMove(e.fen, e.chess960, undefined, e.allowed).then((b) => answer(b ?? null), () => answer("error"));
      } else if (m.t === "error") setError(m.message);
    };

    const connect = () => {
      if (!alive) return;
      clearTimeout(retry);
      const old = wsRef.current;
      if (old && (old.readyState === WebSocket.OPEN || old.readyState === WebSocket.CONNECTING)) return;
      setLink("connecting");
      const ws = new WebSocket(socketUrl(entry));
      wsRef.current = ws;
      ws.onopen = () => { tries = 0; lastHeard = Date.now(); setLink("open"); };
      ws.onmessage = (e) => onMessage(String(e.data));
      ws.onclose = () => {
        if (wsRef.current !== ws || !alive) return;
        setLink("offline");
        // 1s, 2s, 4s… up to 10s between tries.
        retry = setTimeout(connect, Math.min(10_000, 1000 * 2 ** tries++));
      };
    };
    /** Gives up on a line that's gone dead without closing (a phone that slept) and opens a new one. */
    const restart = () => {
      const ws = wsRef.current;
      if (ws) { ws.onclose = null; ws.onmessage = null; try { ws.close(); } catch { /* already gone */ } }
      wsRef.current = null;
      tries = 0;
      connect();
    };
    connect();
    // Straight back when the phone wakes up or gets signal back.
    const wake = () => {
      if (document.hidden) return;
      if (wsRef.current?.readyState === WebSocket.OPEN && Date.now() - lastHeard > 15_000) restart();
      else { tries = 0; connect(); }
    };
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);
    // A ping every 10 seconds keeps the line open; nothing back for 30 seconds means it's dead, so start again.
    ping = setInterval(() => {
      const ws = wsRef.current;
      if (ws?.readyState === WebSocket.OPEN && Date.now() - lastHeard > 30_000) { restart(); return; }
      if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ t: "ping" }));
    }, 10_000);
    return () => {
      alive = false;
      clearTimeout(retry);
      clearInterval(ping);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", wake);
      const ws = wsRef.current;
      wsRef.current = null;
      ws?.close();
    };
  }, [entry.id, entry.token]); // eslint-disable-line react-hooks/exhaustive-deps

  // Five times a second, for the clocks and timers on screen.
  useEffect(() => {
    const id = setInterval(() => setTick(Date.now()), 200);
    return () => clearInterval(id);
  }, []);

  const match = view?.match ?? null;
  const now = tick + received.skew;
  // The clock of whoever's up runs down on screen between updates (only while the server's runs).
  const game: GameState | null = useMemo(() => {
    if (!match) return null;
    const g = match.game;
    const owner = view?.running ? clockOwner(g, match.phase) : null;
    const ms = owner ? g.players[owner].clockMs : null;
    if (!owner || ms === null) return g;
    const left = Math.max(0, ms - Math.max(0, tick - received.local));
    return { ...g, players: { ...g.players, [owner]: { ...g.players[owner], clockMs: left } } };
  }, [match, view?.running, tick, received.local]);

  const act = useCallback((a: Action) => send({ t: "act", a }), [send]);
  const actions = useMemo(() => ({
    move: (uci: string): boolean => {
      const g = view?.match?.game;
      if (!g || !resolveMove(g, uci)) return false;
      act({ type: "move", uci });
      return true;
    },
    choosePower: (id: PowerUpId) => act({ type: "power", id }),
    tapTarget: (square: string) => act({ type: "target", square }),
    skipExtra: () => act({ type: "skip-extra" }),
    pickCard: (index: number, puskas: boolean) => act({ type: "pick", index, puskas }),
    answer: (choice: number | null) => act({ type: "answer", choice }),
    nextClue: () => act({ type: "next-clue" }),
    guess: (input: string | number | null) => act({ type: "guess", input: typeof input === "number" ? null : input }),
    promote: (role: PromoRole) => act({ type: "promote", role }),
    continueOn: () => act({ type: "continue" }),
    kick: (choice: number | null) => act({ type: "kick", choice }),
    resign: (_color: Color) => act({ type: "resign", color: view?.you ?? "white" }),
    agreeDraw: () => {},
  }), [act, view?.match, view?.you]);

  const evaluate = useCallback((fen: string) => (mod ? mod.evaluate(fen, !!game?.options.chess960, false) : Promise.resolve(null)), [mod, game?.options.chess960]);

  let g: MatchControls | null = null;
  if (match && game && view) {
    const opp = game.players[view.you === "white" ? "black" : "white"].name;
    const over = !!game.outcome;
    // Say why nothing is happening: the other phone has dropped out, or it's their go.
    const waiting = over ? null
      : link !== "open" ? "Reconnecting…"
      : !view.running && view.kind === "live" ? `Waiting for ${opp} to come back. The clocks are stopped.`
      : !view.running && view.kind === "turns" ? `${opp}'s go. Come back later, or wait here and watch it happen.`
      : null;
    g = {
      game, phase: match.phase, note: waiting ?? error ?? match.note, bubble: null, overlay: match.overlay, now, ready: true, botMeta: [],
      engineReady: !!mod, events, ebk: match.ebk, runs: match.runs, evaluate, ...actions,
    };
  }
  return { g, view, link, error, send };
}
