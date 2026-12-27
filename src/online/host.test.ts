import { describe, expect, it } from "vitest";
import { Host, cleanSettings, type Content } from "./host";
import { addResult, fromSide, onlyClocks, pairKey, redact } from "./protocol";
import { ONLINE_CLUE_MS, startMatch, step, type Match } from "../game/match";
import { newGame } from "../game/rules";
import type { Color, Difficulty, Question, ReplayFrame } from "../game/types";
import type { WhoAmI } from "../game/whoami";

const DIFFS: Difficulty[] = ["easy", "medium", "hard"];
const QUESTIONS: Question[] = DIFFS.flatMap((d) =>
  Array.from({ length: 12 }, (_, i) => ({
    id: `${d}-${i}`, question: `Question ${d} ${i}?`, options: ["A", "B", "C", "D"], answer: 1, difficulty: d,
    topic: i % 2 ? "Premier League" : "Transfers", club: null, verified: true, explanation: "Because B.",
  })),
);
const SET: WhoAmI = { id: "w1", clues: ["c1", "c2", "c3", "c4", "c5"], options: ["Mark Noble", "B", "C", "D"], answer: 0, name: "Mark Noble", club: null, verified: true };
const CONTENT: Content = { questions: QUESTIONS, sets: [SET], clubs: ["west-ham", "brighton", "fulham"] };

function room(kind: "live" | "turns" = "live", timed = false) {
  const host = Host.create("room1", { settings: { kind, trivia: true, timed, minutes: 5, chess960: false, position: 518 }, side: "white", name: "Freddie", club: "brighton", seen: [] }, 1000);
  host.setContent(() => CONTENT);
  const joined = host.join({ name: "Ryan", club: "west-ham", seen: [] }, 1000)!;
  return { host, white: host.s.seats.white!.token, black: joined.token };
}
const act = (h: Host, c: Color, a: unknown, now: number) => h.receive(c, { t: "act", a: a as never }, now);

describe("online host: seats", () => {
  it("the inviter keeps their colour, the friend takes the other seat, and a third person can't join", () => {
    const { host, white, black } = room();
    expect(host.colorOf(white)).toBe("white");
    expect(host.colorOf(black)).toBe("black");
    expect(host.colorOf("nope")).toBeNull();
    expect(host.join({ name: "Ollie", club: null, seen: [] }, 2000)).toBeNull();
    expect(host.s.match?.game.players.black.name).toBe("Ryan");
    expect(host.s.match?.game.options.mode).toBe("online");
    expect(host.info().full).toBe(true);
  });

  it("two players with the same name are told apart", () => {
    const host = Host.create("r", { settings: cleanSettings({}), side: "black", name: "Fred", club: null, seen: [] }, 0);
    host.setContent(() => CONTENT);
    host.join({ name: "fred", club: null, seen: [] }, 0);
    expect(host.s.seats.white!.name).toBe("fred 2");
  });

  it("settings that make no sense fall back to the defaults, and taking turns has no clock", () => {
    expect(cleanSettings({ kind: "turns", timed: true, minutes: 7 } as never)).toMatchObject({ kind: "turns", timed: false, minutes: 10, trivia: true });
  });
});

describe("online host: turns and answers", () => {
  it("only the player whose turn it is can move", () => {
    const { host } = room();
    host.connect("white", 1000); host.connect("black", 1000);
    act(host, "black", { type: "move", uci: "e7e5" }, 1100);
    expect(host.s.match!.game.history.length).toBe(0);
    const out = act(host, "white", { type: "move", uci: "e2e4" }, 1200);
    expect("error" in out).toBe(false);
    expect(host.s.match!.game.history.length).toBe(1);
  });

  it("a capture's question goes to the capturer, who never sees the right answer until they've answered", () => {
    const { host } = room();
    host.connect("white", 1000); host.connect("black", 1000);
    let now = 1000;
    for (const [c, uci] of [["white", "e2e4"], ["black", "d7d5"], ["white", "e4d5"]] as const) act(host, c, { type: "move", uci }, (now += 100));
    const m = host.s.match!;
    expect(m.phase.kind).toBe("cards");
    act(host, "black", { type: "pick", index: 0, puskas: false }, (now += 100));
    expect(host.s.match!.phase.kind).toBe("cards");
    act(host, "white", { type: "pick", index: 1, puskas: false }, (now += 100));
    const p = host.s.match!.phase;
    expect(p.kind).toBe("question");
    for (const c of ["white", "black"] as Color[]) {
      const v = host.view(c, now).match!.phase;
      expect(v.kind === "question" && v.q.answer).toBe(-1);
      expect(v.kind === "question" && v.q.explanation).toBeUndefined();
    }
    // The options are shuffled per question, so the right one is wherever the server put it.
    const right = p.kind === "question" ? p.q.answer : -1;
    act(host, "white", { type: "answer", choice: right }, (now += 100));
    const r = host.view("white", now).match!.phase;
    expect(r.kind).toBe("result");
    expect(r.kind === "result" && r.correct).toBe(true);
    expect(r.kind === "result" && r.answer).toBe(right);
  });

  it("an answer after the time is up counts as too late", () => {
    const { host } = room();
    host.connect("white", 1000); host.connect("black", 1000);
    let now = 1000;
    for (const [c, uci] of [["white", "e2e4"], ["black", "d7d5"], ["white", "e4d5"]] as const) act(host, c, { type: "move", uci }, (now += 100));
    act(host, "white", { type: "pick", index: 0, puskas: false }, (now += 100));
    act(host, "white", { type: "answer", choice: 1 }, now + 60_000);
    const r = host.s.match!.phase;
    expect(r.kind === "result" && r.choice).toBeNull();
  });

  it("a guess has to be typed: an option number would let you guess the footballer from four", () => {
    const { host } = room();
    expect("error" in act(host, "white", { type: "guess", input: 0 }, 1000)).toBe(true);
    expect("error" in act(host, "white", { type: "launch-missiles" }, 1000)).toBe(true);
  });

  it("resigning always resigns your own side", () => {
    const { host } = room();
    host.connect("white", 1000); host.connect("black", 1000);
    act(host, "black", { type: "resign", color: "white" }, 1100);
    const o = host.s.match!.game.outcome;
    expect(o && "winner" in o && o.winner).toBe("white");
    expect(host.status("black").result).toBe("lost");
  });
});

describe("online host: sleeping between moves", () => {
  it("knows when the clock next needs looking at, and is quiet while it's stopped", () => {
    const { host } = room("live", true);
    host.connect("white", 1000);
    expect(host.nextDue(1000)).toBeNull();
    host.connect("black", 2000);
    // White's 5 minutes: nothing until the last 10 seconds.
    expect(host.nextDue(2000)).toBe(5 * 60_000 - 10_000 + 5);
    host.disconnect("black", 3000);
    expect(host.nextDue(3000)).toBeNull();
  });

  it("waking only when due still ticks the last 10 seconds and lets the flag fall on time", () => {
    const { host } = room("live", true);
    host.connect("white", 0); host.connect("black", 0);
    let now = 0, ticks = 0, wakes = 0;
    while (!host.s.match!.game.outcome && wakes < 100) {
      now += host.nextDue(now)!;
      wakes++;
      ticks += host.tick(now).fx.filter((e) => e.kind === "sfx" && e.sound === "tick").length;
    }
    const o = host.s.match!.game.outcome;
    expect(o && "winner" in o && o.winner).toBe("black");
    expect(now).toBeGreaterThanOrEqual(5 * 60_000);
    expect(now).toBeLessThan(5 * 60_000 + 100);
    expect(ticks).toBe(10);
    expect(wakes).toBe(11);
  });

  it("an online question times out when due, with its last 3 seconds ticking", () => {
    const { host } = room("live");
    host.connect("white", 0); host.connect("black", 0);
    // Captures and Hot Spots aside, a question comes when a player picks a card: play until one does.
    let now = 0;
    const moves = ["e2e4", "d7d5", "e4d5"];
    for (const uci of moves) {
      const m = host.s.match!;
      if (m.phase.kind !== "move") break;
      now += 100;
      act(host, m.phase.kind === "move" && m.game.history.length % 2 ? "black" : "white", { type: "move", uci }, now);
    }
    const m = host.s.match!;
    if (m.phase.kind === "cards") { now += 100; act(host, m.phase.color, { type: "pick", index: 0 }, now); }
    const p = host.s.match!.phase;
    expect(p.kind).toBe("question");
    if (p.kind !== "question") return;
    let ticks = 0, wakes = 0;
    while (host.s.match!.phase.kind === "question" && wakes < 20) {
      now += host.nextDue(now)!;
      wakes++;
      ticks += host.tick(now).fx.filter((e) => e.kind === "sfx" && e.sound === "tick").length;
    }
    expect(host.s.match!.phase.kind).not.toBe("question");
    expect(now - p.startedAt).toBeLessThan(p.limitMs + 100);
    expect(ticks).toBe(3);
    expect(wakes).toBe(4);
  });

  it("recounting phones pauses and resumes the same as one at a time", () => {
    const { host } = room("live", true);
    host.recount({ white: 1, black: 2 }, 0);
    expect(host.running()).toBe(true);
    const out = host.recount({ white: 1, black: 0 }, 5000);
    expect(out.changed).toBe(true);
    expect(host.running()).toBe(false);
    expect(host.s.match!.game.players.white.clockMs).toBe(5 * 60_000 - 5000);
  });
});

describe("online host: pausing", () => {
  it("live: the clocks run only while both phones are connected", () => {
    const { host } = room("live", true);
    host.connect("white", 1000);
    expect(host.running()).toBe(false);
    host.connect("black", 2000);
    expect(host.running()).toBe(true);
    host.tick(12_000);
    const left = host.s.match!.game.players.white.clockMs!;
    expect(left).toBe(5 * 60_000 - 10_000);
    host.disconnect("black", 13_000);
    expect(host.running()).toBe(false);
    host.tick(60_000);
    expect(host.s.match!.game.players.white.clockMs).toBe(left - 1000);
    host.connect("black", 70_000);
    host.tick(71_000);
    expect(host.s.match!.game.players.white.clockMs).toBe(left - 2000);
  });

  it("taking turns: runs while the player who's up is there, whether or not the other is", () => {
    const { host } = room("turns");
    host.connect("black", 1000);
    expect(host.running()).toBe(false);
    host.connect("white", 1000);
    host.disconnect("black", 1000);
    expect(host.running()).toBe(true);
    act(host, "white", { type: "move", uci: "e2e4" }, 1100);
    expect(host.running()).toBe(false);
    expect(host.status("black").yourMove).toBe(true);
    expect(host.status("white").yourMove).toBe(false);
  });

  it("a Manager's Tip waiting on the engine is asked for again when that player comes back", () => {
    const { host } = room();
    host.s.lookup = { kind: "lookup", id: "managers-tip", color: "white", targets: [], fen: "x", chess960: false };
    expect(host.connect("white", 0).lookup?.id).toBe("managers-tip");
    expect(host.connect("black", 0).lookup).toBeNull();
  });
});

describe("online: what each player can see", () => {
  const online = () => startMatch(newGame({ mode: "online", online: "live", trivia: true, timed: false, chess960: false, position: 518 }, {
    white: { name: "A", kind: "human", club: null }, black: { name: "B", kind: "human", club: null },
  }));

  it("a Who am I? shows only the clues read out so far, and not the name", () => {
    const m: Match = { ...online(), phase: { kind: "whoami", color: "white", set: SET, square: "e8", clues: 2, bonus: false, clueAt: 0 } };
    const p = redact(m).phase;
    expect(p.kind === "whoami" && p.set.clues).toEqual(["c1", "c2"]);
    expect(p.kind === "whoami" && (p.set.name ?? p.set.options.join(""))).toBe("");
  });

  it("your mate's question result says only whether they were right, never what they picked", () => {
    const base = online();
    const m: Match = { ...base, phase: {
      kind: "result", color: "white", correct: false, title: "A got it wrong", lines: ["B gets +2 Form"], options: ["w", "x", "y", "z"], answer: 2,
      choice: 1, explanation: "It was y", next: base.game, auto: false, shownAt: 0,
    } };
    const theirs = redact(m, "black").phase;
    expect(theirs.kind === "result" && [theirs.correct, theirs.options, theirs.answer, theirs.choice, theirs.explanation]).toEqual([false, [], -1, null, undefined]);
    expect(theirs.kind === "result" && theirs.lines).toEqual(["B gets +2 Form"]);
    // The player who answered still sees everything.
    const mine = redact(m, "white").phase;
    expect(mine.kind === "result" && [mine.answer, mine.choice]).toEqual([2, 1]);
  });

  it("online, the next Who am I? clue comes by itself", () => {
    const m: Match = { ...online(), phase: { kind: "whoami", color: "white", set: SET, square: "e8", clues: 1, bonus: false, clueAt: 0 } };
    const banks = { white: { bank: {} as never, whoami: { draw: () => SET, check: () => false } }, black: { bank: {} as never, whoami: { draw: () => SET, check: () => false } } };
    const a = step(m, { type: "tick", dt: 200 }, { now: ONLINE_CLUE_MS - 1, banks, engineReady: true }).match;
    expect(a.phase.kind === "whoami" && a.phase.clues).toBe(1);
    const b = step(m, { type: "tick", dt: 200 }, { now: ONLINE_CLUE_MS, banks, engineReady: true }).match;
    expect(b.phase.kind === "whoami" && b.phase.clues).toBe(2);
  });

  it("until full time only the board part of the replay is sent (to flick back through), without the questions", () => {
    const m = online();
    const frames: ReplayFrame[] = [
      { kind: "start", fen: m.game.fen, text: "Kick-off", form: [0, 0], ply: 0 },
      { kind: "answer", fen: m.game.fen, text: "Right answer", detail: "Q? Answer: A", form: [1, 0], ply: 0, good: true },
      { kind: "move", fen: "x", text: "1. e4", detail: "Freddie", form: [1, 0], ply: 1 },
    ];
    const sent = redact({ ...m, game: { ...m.game, replay: frames } }).game.replay ?? [];
    expect(sent.map((f) => f.text)).toEqual(["Kick-off", "1. e4"]);
    expect(sent.some((f) => f.detail)).toBe(false);
  });

  it("only the clocks moving isn't worth sending", () => {
    const m = online();
    const t = { ...m, game: { ...m.game, players: { ...m.game.players, white: { ...m.game.players.white, clockMs: 5 } } } };
    expect(onlyClocks(m, t)).toBe(true);
    expect(onlyClocks(m, { ...t, note: "x" })).toBe(false);
  });
});

describe("online host: your-move notifications", () => {
  it("the inviter hears when their mate joins, if they've left", () => {
    const host = Host.create("r", { settings: cleanSettings({ kind: "turns" }), side: "white", name: "Freddie", club: null, seen: [] }, 0);
    host.setContent(() => CONTENT);
    host.join({ name: "Ryan", club: null, seen: [] }, 0);
    expect(host.joinedNotice()).toEqual([{ color: "white", title: "Ryan joined your match", body: "You're White: your move." }]);
  });

  it("taking turns: the player who's away hears it's their move, once", () => {
    const { host } = room("turns");
    host.connect("white", 1000);
    const out = act(host, "white", { type: "move", uci: "e2e4" }, 1100) as { notify: { color: Color; title: string }[] };
    expect(out.notify).toEqual([expect.objectContaining({ color: "black", title: "Your move v Freddie" })]);
    expect(host.tick(1400).notify).toEqual([]);
    host.disconnect("white", 1500);
    expect(host.tick(1600).notify).toEqual([]);
  });

  it("nobody is told about a move they're watching", () => {
    const { host } = room("live");
    host.connect("white", 1000); host.connect("black", 1000);
    const out = act(host, "white", { type: "move", uci: "e2e4" }, 1100) as { notify: unknown[] };
    expect(out.notify).toEqual([]);
  });

  it("full time reaches whoever isn't there, once", () => {
    const { host } = room("turns");
    host.connect("white", 1000);
    const out = act(host, "white", { type: "resign", color: "white" }, 1100) as { notify: { color: Color; body: string }[] };
    expect(out.notify).toEqual([expect.objectContaining({ color: "black", body: "Ryan wins by resignation." })]);
    host.disconnect("white", 1200);
    expect(host.tick(1300).notify).toEqual([]);
  });

  it("keeps a few phones per player, newest first, and forgets one that's gone", () => {
    const { host } = room();
    const sub = (n: number) => ({ endpoint: `https://push.example/${n}`, keys: { p256dh: "p", auth: "a" } });
    for (let i = 0; i < 6; i++) host.setPush("white", sub(i));
    expect(host.s.seats.white!.push!.map((p) => p.endpoint)).toEqual([5, 4, 3, 2].map((n) => `https://push.example/${n}`));
    host.dropPush("https://push.example/5");
    host.setPush("white", null, "https://push.example/4");
    expect(host.s.seats.white!.push!.length).toBe(2);
  });
});

describe("online host: draws and rematches", () => {
  const draw = (h: Host, c: Color, op: "offer" | "accept" | "decline", now = 1100) => h.receive(c, { t: "draw", op }, now);

  it("a draw offer needs the other player to say yes (and with trivia on it goes to penalties)", () => {
    const { host } = room();
    host.connect("white", 1000); host.connect("black", 1000);
    draw(host, "white", "offer");
    expect(host.view("black", 1100).drawOffer).toBe("white");
    draw(host, "white", "accept");
    expect(host.s.match!.phase.kind).toBe("move");
    draw(host, "black", "accept");
    expect(host.s.match!.phase.kind).toBe("shootout");
    expect(host.s.drawOffer).toBeNull();
  });

  it("an offer can be turned down, and lapses once a move is made", () => {
    const { host } = room();
    host.connect("white", 1000); host.connect("black", 1000);
    draw(host, "white", "offer");
    draw(host, "black", "decline");
    expect(host.s.drawOffer).toBeNull();
    draw(host, "white", "offer");
    act(host, "white", { type: "move", uci: "e2e4" }, 1200);
    expect(host.s.drawOffer).toBeNull();
  });

  it("the player who's away hears about a draw offer", () => {
    const { host } = room("turns");
    host.connect("white", 1000);
    const out = draw(host, "white", "offer") as { notify: { color: Color; title: string }[] };
    expect(out.notify).toEqual([expect.objectContaining({ color: "black", title: "Freddie offers a draw" })]);
  });

  it("a rematch needs both, and swaps colours with fresh seats", () => {
    const { host, white, black } = room();
    host.connect("white", 1000); host.connect("black", 1000);
    expect((host.receive("white", { t: "rematch" }, 1000) as { changed: boolean }).changed).toBe(false);
    act(host, "black", { type: "resign" }, 1100);
    expect((host.receive("white", { t: "rematch" }, 1200) as { rematch?: boolean }).rematch).toBeFalsy();
    expect(host.view("black", 1200).rematchWant).toEqual(["white"]);
    expect((host.receive("black", { t: "rematch" }, 1300) as { rematch?: boolean }).rematch).toBe(true);
    const next = Host.rematch(host.s, "room2", 2000, () => CONTENT);
    host.setRematch("room2", next.s);
    expect(next.s.match!.game.players.white.name).toBe("Ryan");
    expect(next.s.match!.game.players.black.name).toBe("Freddie");
    const mine = host.view("white", 2000).rematch!;
    expect(mine).toMatchObject({ id: "room2", color: "black" });
    expect(next.colorOf(mine.token)).toBe("black");
    expect(next.colorOf(white)).toBeNull();
    expect(next.colorOf(host.view("black", 2000).rematch!.token)).toBe("white");
    expect(next.colorOf(black)).toBeNull();
  });
});

describe("online: the running score", () => {
  it("is kept by name, whoever's White, and capitals don't matter", () => {
    let t = addResult(null, "Freddie", "Ryan", "Ryan", 0);
    t = addResult(t, "ryan ", "FREDDIE", "FREDDIE", 0);
    t = addResult(t, "Ryan", "Freddie", null, 0);
    expect(pairKey("Freddie", "Ryan")).toBe(pairKey(" ryan", "freddie"));
    expect(fromSide(t, "Freddie", "Ryan")).toEqual({ you: 1, them: 1, draws: 1 });
  });

  it("a finished match is handed over for the score once, and both sides see it from their side", () => {
    const { host } = room();
    host.connect("white", 1000); host.connect("black", 1000);
    act(host, "black", { type: "resign" }, 1100);
    expect(host.resultToRecord()).toEqual({ a: "Freddie", b: "Ryan", winner: "Freddie" });
    host.s.h2hDone = true;
    host.s.h2h = addResult({ wins: { freddie: 2, ryan: 4 }, draws: 1, at: 0 }, "Freddie", "Ryan", "Freddie", 0);
    expect(host.resultToRecord()).toBeNull();
    expect(host.view("white", 0).h2h).toEqual({ you: 3, them: 4, draws: 1 });
    expect(host.status("black").h2h).toEqual({ you: 4, them: 3, draws: 1 });
  });
});
