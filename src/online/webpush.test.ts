import { describe, expect, it } from "vitest";
import { b64url, encrypt, makeVapidKeys, unb64url, vapidAuth } from "./webpush";

// RFC 8291, Appendix A: the worked example.
const RFC = {
  plaintext: "When I grow up, I want to be a watermelon",
  asPublic: "BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8",
  asPrivate: "yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw",
  uaPublic: "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4",
  auth: "BTBZMqHH6r4Tts7J_aSIgg",
  salt: "DGv6ra1nlYgDCS1FRnbzlw",
  body: "DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN",
};

describe("web push", () => {
  it("encrypts exactly as the RFC's worked example", async () => {
    const out = await encrypt(
      { endpoint: "https://push.example.net/x", keys: { p256dh: RFC.uaPublic, auth: RFC.auth } },
      new TextEncoder().encode(RFC.plaintext),
      { publicRaw: unb64url(RFC.asPublic), d: RFC.asPrivate },
      unb64url(RFC.salt),
    );
    expect(b64url(out)).toBe(RFC.body);
  });

  it("signs a VAPID token for the push service's origin that the public key verifies", async () => {
    const keys = await makeVapidKeys();
    const h = await vapidAuth("https://web.push.apple.com/abc", keys, "https://example.org/", 1_800_000_000_000);
    const [, t, k] = /^vapid t=([^,]+), k=(.+)$/.exec(h)!;
    expect(k).toBe(keys.publicKey);
    const [head, body, sig] = t.split(".");
    expect(JSON.parse(atob(body.replace(/-/g, "+").replace(/_/g, "/")))).toMatchObject({ aud: "https://web.push.apple.com", sub: "https://example.org/" });
    const pub = await crypto.subtle.importKey("raw", unb64url(k), { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    expect(await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, pub, unb64url(sig), new TextEncoder().encode(`${head}.${body}`))).toBe(true);
  });
});
