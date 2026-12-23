import { describe, expect, it } from "vitest";
import { webcrypto } from "node:crypto";
import { kickOrder } from "./Gift";
import { WEST_HAM } from "./questions";
import { openSealed, readHash, seal, toB64 } from "./secret";

if (!globalThis.crypto?.subtle) (globalThis as { crypto: unknown }).crypto = webcrypto;

describe("Christmas shootout", () => {
  it("opens what it sealed, and only with the right key", async () => {
    const key = toB64(crypto.getRandomValues(new Uint8Array(16)));
    const other = toB64(crypto.getRandomValues(new Uint8Array(16)));
    const sealed = await seal(JSON.stringify({ name: "Test", from: "Me", teamTalk: "", note: "", questions: [] }), key);
    expect((await openSealed(sealed, key))?.name).toBe("Test");
    expect(await openSealed(sealed, other)).toBeNull();
    expect(await openSealed(sealed, undefined)).toBeNull();
  });

  it("reads the key and preview flag from the link", () => {
    expect(readHash("#k=abc_-1&preview")).toEqual({ k: "abc_-1", preview: "" });
  });

  it("takes turns between personal and West Ham questions", () => {
    const p = WEST_HAM.slice(0, 2).map((q) => ({ ...q, q: `p:${q.q}` }));
    const order = kickOrder(p, WEST_HAM);
    expect(order).toHaveLength(p.length + WEST_HAM.length);
    expect(order[0].q.startsWith("p:")).toBe(true);
    expect(order[1].q.startsWith("p:")).toBe(false);
  });

  it("has four different options per question", () => {
    for (const q of WEST_HAM) expect(new Set(q.options).size).toBe(4);
  });
});
