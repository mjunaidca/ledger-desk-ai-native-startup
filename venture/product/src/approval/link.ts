// A signed, expiring approval link: HMAC-SHA256 over the claims. The mechanism was tried on
// Pi 1.8 in the 10 December experiment (step 18 evidence, approval-spike).
import { canonical } from "../dsor/money";

export interface LinkClaims {
  /** The one reviewer this link is for. */
  reviewerId: string;
  firmId: string;
  clientId: string;
  month: string;
  /** What the link approves: one exception, or the month's batch. */
  target: { kind: "exception"; proposalId: string } | { kind: "batch" };
  /** The payload hash, or for a batch the hash over every proposal hash, that the link is bound to. */
  payloadHash: string;
  /** When the link stops working, as epoch milliseconds. */
  expiresAt: number;
}

const enc = new TextEncoder();
const b64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function fromB64url(text: string): Uint8Array {
  const bin = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
const hmacKey = (secret: string) => crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);

export async function signLink(claims: LinkClaims, secret: string): Promise<string> {
  const body = b64url(enc.encode(canonical(claims)));
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret), enc.encode(body));
  return `${body}.${b64url(new Uint8Array(sig))}`;
}

export type LinkCheck = { ok: true; claims: LinkClaims } | { ok: false; reason: "bad_signature" | "expired" | "malformed" };

export async function verifyLink(token: string, secret: string, nowMs: number): Promise<LinkCheck> {
  const [body, sig, extra] = token.split(".");
  if (!body || !sig || extra !== undefined) return { ok: false, reason: "malformed" };
  let good = false;
  let claims: LinkClaims;
  try {
    good = await crypto.subtle.verify("HMAC", await hmacKey(secret), fromB64url(sig), enc.encode(body));
    if (!good) return { ok: false, reason: "bad_signature" };
    claims = JSON.parse(new TextDecoder().decode(fromB64url(body))) as LinkClaims;
  } catch {
    return { ok: false, reason: good ? "malformed" : "bad_signature" };
  }
  if (typeof claims.expiresAt !== "number" || nowMs >= claims.expiresAt) return { ok: false, reason: "expired" };
  return { ok: true, claims };
}
