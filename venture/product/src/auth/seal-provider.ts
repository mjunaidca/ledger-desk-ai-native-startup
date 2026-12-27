// Step 47: a firm's client secret, sealed before it reaches the database and opened only where sign-in reads the row.
// Better Auth's SSO plugin keeps a provider as one text of JSON. Both ways pass through here, so the plugin never knows.
// - Whoever reads the table, or a copy of it, gets no secret: the key comes from sign-in's own Worker secret.
// - The seal binds the rest of the provider (AES-GCM's extra data). Somebody who can change the table can't point a
//   firm's provider at an address of their own and have us send the secret there: with any part changed it doesn't open.
// - It names the key it was made with. After a change of that Worker secret the one before still opens it
//   (BETTER_AUTH_SECRET_BEFORE), and the next sign-in at that firm seals it again. So does a row from before this file.
const enc = new TextEncoder();
const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

/** What the reader gets beside the provider's own settings; never written. */
export interface Read { clientSecret?: string; /** Kept in the clear, or under the key before. */ sealAgain?: true; /** Sealed, and none of our keys opens it. */ shut?: true }
type Config = Record<string, unknown> & Read & { sealed?: unknown };

interface Key { id: string; key: CryptoKey }
async function keyFrom(secret: string): Promise<Key> {
  const from = await crypto.subtle.importKey("raw", enc.encode(secret), "HKDF", false, ["deriveKey", "deriveBits"]);
  const made = (info: string) => ({ name: "HKDF", hash: "SHA-256", salt: new Uint8Array(32), info: enc.encode(`ledger-desk/firm-sign-in/v1/${info}`) });
  const id = new Uint8Array(await crypto.subtle.deriveBits(made("name"), from, 48));
  return { id: [...id].map((n) => n.toString(16).padStart(2, "0")).join(""), key: await crypto.subtle.deriveKey(made("key"), from, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]) };
}
const bound = (rest: object) => enc.encode(`ledger-desk/firm-sign-in/v1|${JSON.stringify(rest)}`);

const parse = (text: unknown): Config | null => {
  if (typeof text !== "string") return null;
  try { const v: unknown = JSON.parse(text); return v && typeof v === "object" && !Array.isArray(v) ? (v as Config) : null; } catch { return null; }
};

export function providerSeal(secret: string, before?: string) {
  let kept: Promise<Key[]> | undefined;
  const keys = () => (kept ??= Promise.all([secret, ...(before && before !== secret ? [before] : [])].map(keyFrom)));
  return {
    async close(text: unknown): Promise<unknown> {
      if (text === null || text === undefined) return text;
      const config = parse(text);
      if (!config) throw new Error("A firm's sign-in settings could not be read, so they were not kept.");
      const { clientSecret, sealed: _old, sealAgain: _a, shut, ...rest } = config;
      // A reader that couldn't open it must never write it back without its secret.
      if (shut) throw new Error("A firm's sign-in settings that do not open are not written again.");
      if (clientSecret === undefined) return JSON.stringify(rest);
      const { id, key } = (await keys())[0]!;
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const shutUp = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: bound(rest) }, key, enc.encode(clientSecret)));
      return JSON.stringify({ ...rest, sealed: `v1.${id}.${b64(iv)}.${b64(shutUp)}` });
    },
    async open(text: unknown): Promise<unknown> {
      const config = parse(text);
      if (!config) return text;
      const { sealed, sealAgain: _a, shut: _s, ...rest } = config;
      if (sealed === undefined) return JSON.stringify(rest.clientSecret === undefined ? rest : { ...rest, sealAgain: true });
      const [v, id, iv, data] = String(sealed).split(".");
      const all = await keys();
      const at = all.findIndex((k) => k.id === id);
      try {
        if (v !== "v1" || at < 0) throw new Error("no key");
        const clientSecret = new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv!), additionalData: bound(rest) }, all[at]!.key, unb64(data!)));
        return JSON.stringify({ ...rest, clientSecret, ...(at > 0 ? { sealAgain: true } : {}) });
      } catch {
        return JSON.stringify({ ...rest, shut: true });
      }
    },
  };
}
/** What `open` said about a provider's settings. */
export const readOf = (text: unknown): Read => parse(text) ?? {};

// Assumed by Claude:
// - The key is made from BETTER_AUTH_SECRET, not from a new Worker secret: sign-in can't run without it, so there is no
//   state in which a secret is taken and can't be sealed. Whoever has both the database and that Worker secret can open it.
// - A SAML provider has no secret of ours: its certificate is public.
