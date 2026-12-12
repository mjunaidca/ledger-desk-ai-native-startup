// Step 18 spike: a signed, expiring approval link. HMAC-SHA256 over the payload; the secret
// lives in the Worker's environment (a test value here). Nothing in Pi checks who sends a
// signal (pi-durable README, "Signals"), so this check is the only proof of who approved.
export interface LinkPayload {
  conversation: string; // the Durable Object name the approval belongs to
  taskId: string; // the parked tool call's task
  key: string; // the signal key, derived from the call's arguments
  reviewer: string; // the named reviewer this link was sent to
  argsHash: string; // what was approved: a different posting needs a different link
  exp: number; // expiry, ms since epoch
}

const enc = new TextEncoder();
const b64url = (b: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function hmacKey(secret: string) {
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

export async function sha256(text: string): Promise<string> {
  return b64url(await crypto.subtle.digest("SHA-256", enc.encode(text)));
}

export async function signLink(p: LinkPayload, secret: string): Promise<string> {
  const body = b64url(enc.encode(JSON.stringify(p)));
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret), enc.encode(body));
  return `${body}.${b64url(sig)}`;
}

export type LinkCheck = { ok: true; payload: LinkPayload } | { ok: false; reason: "malformed" | "bad_signature" | "expired" };

export async function verifyLink(token: string, secret: string, now: number): Promise<LinkCheck> {
  const [body, sig] = token.split(".");
  if (!body || !sig) return { ok: false, reason: "malformed" };
  let good = false;
  try {
    good = await crypto.subtle.verify("HMAC", await hmacKey(secret), fromB64url(sig), enc.encode(body));
  } catch {
    return { ok: false, reason: "malformed" };
  }
  if (!good) return { ok: false, reason: "bad_signature" };
  const payload = JSON.parse(new TextDecoder().decode(fromB64url(body))) as LinkPayload;
  if (now >= payload.exp) return { ok: false, reason: "expired" };
  return { ok: true, payload };
}

// Assumed by Claude:
// - This is a throwaway research spike for step 18, not product code; the real worker is built in venture/product/.
// - The local test runtime's "kill every object" stands in for a real eviction on Cloudflare.
