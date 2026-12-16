// A software passkey for tests: a made-up P-256 key that answers a WebAuthn challenge the way a
// phone or a laptop's fingerprint reader does. It exists only in a test's memory. Nothing here is a
// real person's key. Written from the WebAuthn Level 3 spec's formats (authenticator data, client
// data, COSE key, ECDSA signature in DER), read 14 December 2026.

const enc = new TextEncoder();
export const b64url = (bytes: Uint8Array): string => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64 = (bytes: Uint8Array): string => btoa(String.fromCharCode(...bytes));
const sha256 = async (data: Uint8Array) => new Uint8Array(await crypto.subtle.digest("SHA-256", data));
const concat = (...parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
};

/** The COSE form of a P-256 public key (CBOR map: kty 2, alg -7, crv 1, x, y), as WebAuthn stores it. */
function coseKey(x: Uint8Array, y: Uint8Array): Uint8Array {
  return concat(new Uint8Array([0xa5, 0x01, 0x02, 0x03, 0x26, 0x20, 0x01, 0x21, 0x58, 0x20]), x, new Uint8Array([0x22, 0x58, 0x20]), y);
}

/** WebCrypto signs ECDSA as r||s; WebAuthn sends it in DER. */
function der(raw: Uint8Array): Uint8Array {
  const int = (v: Uint8Array) => {
    let i = 0;
    while (i < v.length - 1 && v[i] === 0) i++;
    let b = v.slice(i);
    if ((b[0] ?? 0) & 0x80) b = concat(new Uint8Array([0]), b);
    return concat(new Uint8Array([0x02, b.length]), b);
  };
  const body = concat(int(raw.slice(0, 32)), int(raw.slice(32)));
  return concat(new Uint8Array([0x30, body.length]), body);
}

export interface SoftPasskey {
  credentialID: string;
  /** The row Better Auth's passkey plugin keeps for a registered passkey. */
  row(userId: string): Record<string, unknown>;
  /** Answers a registration challenge, as a new device does when its owner adds it (no attestation). */
  register(challenge: string): Promise<Record<string, unknown>>;
  /** Answers a challenge. `uv: false` is a touch with no fingerprint or PIN; `counter` is what the device reports. */
  answer(challenge: string, opts?: { origin?: string; rpID?: string; uv?: boolean; counter?: number; type?: string }): Promise<Record<string, unknown>>;
}

export async function softPasskey(rpID = "ledger.test", origin = "https://ledger.test"): Promise<SoftPasskey> {
  const keys = (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const jwk = (await crypto.subtle.exportKey("jwk", keys.publicKey)) as JsonWebKey;
  const fromB64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  const cose = coseKey(fromB64url(jwk.x as string), fromB64url(jwk.y as string));
  const credentialID = b64url(crypto.getRandomValues(new Uint8Array(16)));
  let used = 0;
  return {
    credentialID,
    row: (userId) => ({ name: "test key", publicKey: b64(cose), userId, credentialID, counter: 0, deviceType: "singleDevice", backedUp: false, transports: "internal", createdAt: new Date() }),
    async register(challenge) {
      const id = fromB64url(credentialID);
      const attested = concat(new Uint8Array(16), new Uint8Array([0, id.length]), id, cose);
      const authData = concat(await sha256(enc.encode(rpID)), new Uint8Array([0x01 | 0x04 | 0x40, 0, 0, 0, 0]), attested);
      const text = (t: string) => concat(new Uint8Array([0x60 | t.length]), enc.encode(t));
      // CBOR: { fmt: "none", attStmt: {}, authData: bytes }
      const attestation = concat(new Uint8Array([0xa3]), text("fmt"), text("none"), text("attStmt"), new Uint8Array([0xa0]), text("authData"), new Uint8Array([0x58, authData.length]), authData);
      const clientData = enc.encode(JSON.stringify({ type: "webauthn.create", challenge, origin, crossOrigin: false }));
      return { id: credentialID, rawId: credentialID, type: "public-key", response: { attestationObject: b64url(attestation), clientDataJSON: b64url(clientData), transports: ["internal"] }, clientExtensionResults: {} };
    },
    async answer(challenge, opts = {}) {
      used += 1;
      const counter = opts.counter ?? used;
      const flags = 0x01 | (opts.uv === false ? 0 : 0x04);
      const authData = concat(await sha256(enc.encode(opts.rpID ?? rpID)), new Uint8Array([flags]), new Uint8Array([(counter >>> 24) & 255, (counter >>> 16) & 255, (counter >>> 8) & 255, counter & 255]));
      const clientData = enc.encode(JSON.stringify({ type: opts.type ?? "webauthn.get", challenge, origin: opts.origin ?? origin, crossOrigin: false }));
      const signed = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, keys.privateKey, concat(authData, await sha256(clientData))));
      return {
        id: credentialID,
        rawId: credentialID,
        type: "public-key",
        response: { authenticatorData: b64url(authData), clientDataJSON: b64url(clientData), signature: b64url(der(signed)) },
        clientExtensionResults: {},
      };
    },
  };
}
