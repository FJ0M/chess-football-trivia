// Seals the personal part of the Christmas shootout (src/xmas/sealed.ts).
//
//   node tools/xmas/seal.mjs personal.json            # new key, printed
//   node tools/xmas/seal.mjs personal.json <key>      # same key, so the link Freddie has still works
//
// personal.json holds { name, from, teamTalk, note, questions: [{ q, options, answer, fact? }] }.
// Keep it and the key OUT of the repo: the repo and the site are public.
import { readFileSync, writeFileSync } from "node:fs";
import { webcrypto as crypto } from "node:crypto";

const [file, given] = process.argv.slice(2);
if (!file) { console.error("usage: node tools/xmas/seal.mjs personal.json [key]"); process.exit(1); }
const text = JSON.stringify(JSON.parse(readFileSync(file, "utf8")));
const b64 = (u) => Buffer.from(u).toString("base64url");
const keyBytes = given ? Buffer.from(given, "base64url") : crypto.getRandomValues(new Uint8Array(16));
const key = await crypto.subtle.importKey("raw", keyBytes, "AES-GCM", false, ["encrypt"]);
const iv = crypto.getRandomValues(new Uint8Array(12));
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text)));
const sealed = b64(Buffer.concat([iv, ct]));
const out = new URL("../../src/xmas/sealed.ts", import.meta.url);
const src = readFileSync(out, "utf8").replace(/export const SEALED = ".*";/, `export const SEALED = "${sealed}";`);
writeFileSync(out, src);
console.log(`sealed ${text.length} chars. Key: ${b64(keyBytes)}`);
console.log(`Link: https://fj0m.github.io/chess-football-trivia/xmas/#k=${b64(keyBytes)}`);
