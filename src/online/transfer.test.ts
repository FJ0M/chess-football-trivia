import { describe, expect, it } from "vitest";
import { applySaves, chunk, cleanCode, cleanSaves, collectSaves, makeCode, showCode } from "./transfer";

describe("moving saves", () => {
  it("makes codes that read back as themselves", () => {
    for (let i = 0; i < 50; i++) {
      const c = makeCode();
      expect(cleanCode(c)).toBe(c);
      expect(cleanCode(showCode(c).toLowerCase())).toBe(c);
    }
  });

  it("forgives look-alike letters and spacing, and refuses the rest", () => {
    expect(cleanCode("abcd 2345")).toBe("ABCD2345");
    expect(cleanCode("ABCD-2345")).toBe("ABCD2345");
    expect(cleanCode("ABC")).toBeNull();
    expect(cleanCode("ABCD-23O5")).toBeNull(); // O reads as 0, which codes never use
    expect(cleanCode(42)).toBeNull();
  });

  it("only takes the game's own string entries", () => {
    expect(cleanSaves({ "cft.history.v1": "[]" })).toEqual({ "cft.history.v1": "[]" });
    expect(cleanSaves({ "other": "x" })).toBeNull();
    expect(cleanSaves({ "cft.x": 1 })).toBeNull();
    expect(cleanSaves({})).toBeNull();
    expect(cleanSaves([])).toBeNull();
  });

  it("replaces the game's saves and leaves other sites' entries alone", () => {
    localStorage.clear();
    localStorage.setItem("cft.old", "1");
    localStorage.setItem("someone-else", "keep");
    applySaves(localStorage, { "cft.history.v1": "[1]" });
    expect(collectSaves(localStorage)).toEqual({ "cft.history.v1": "[1]" });
    expect(localStorage.getItem("someone-else")).toBe("keep");
  });

  it("splits and rejoins text", () => {
    const text = "x".repeat(1001);
    expect(chunk(text, 300).length).toBe(4);
    expect(chunk(text, 300).join("")).toBe(text);
    expect(chunk("", 300)).toEqual([""]);
  });
});
