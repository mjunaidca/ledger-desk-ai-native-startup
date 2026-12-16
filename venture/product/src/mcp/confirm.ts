// Step 23: "Are you sure?" before an act that cannot be undone. Two ways, one binding:
// - Elicitation (protocol revision 2026-07-28): the tool answers input_required with the question and a sealed
//   requestState; the app asks the person and calls again with the answer and the state.
// - The two-call fallback, for apps that cannot ask: the first call returns a confirmation code; the person reads
//   the question and the code, and the second call carries the code back.
// Either way the confirmation is bound to the firm, the person, the tool, its exact arguments and an expiry, so it
// cannot be replayed by someone else, for another firm, for changed arguments, or late.
// The SDK's codec (createRequestStateCodec) does the sealing; read in @modelcontextprotocol/server 2.4.0's types.
import { createRequestStateCodec } from "@modelcontextprotocol/server";

export const CONFIRM_TTL_SECONDS = 300;

export interface Binding {
  /** The signed-in person's firm, from the session only. Named "firm" so the B2 check keeps its plain meaning. */
  firm: string;
  userId: string;
  tool: string;
  args: Record<string, unknown>;
}
interface Sealed {
  b: string;
}

const enc = new TextEncoder();
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
/** Canonical JSON, keys sorted at every depth. The fallback's own code is never part of what it confirms. */
const canonical = (v: unknown): string =>
  Array.isArray(v)
    ? `[${v.map(canonical).join(",")}]`
    : v && typeof v === "object"
      ? `{${Object.keys(v).sort().filter((k) => k !== "goAheadCode").map((k) => `${JSON.stringify(k)}:${canonical((v as Record<string, unknown>)[k])}`).join(",")}}`
      : JSON.stringify(v ?? null);
async function hmac(key: string, text: string): Promise<string> {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, enc.encode(text)));
}
/** What a confirmation is for, as one string. The arguments are compared exactly, keys in any order. */
const bindingOf = (b: Binding) => canonical([b.firm, b.userId, b.tool, b.args]);

/** A key of its own for confirmations, derived from the Worker's link secret, so a link can never pass as one. */
const keyFor = async (secret: string) => hmac(secret, "ledger-desk/step-23/confirmations");

export function confirmations(secret: string, now: () => number) {
  let codec: ReturnType<typeof createRequestStateCodec<Sealed>> | undefined;
  const sealer = async () => (codec ??= createRequestStateCodec<Sealed>({ key: await keyFor(secret), ttlSeconds: CONFIRM_TTL_SECONDS }));
  return {
    /** The state to send with the question. */
    async seal(b: Binding): Promise<string> {
      return (await sealer()).mint({ b: await hmac(await keyFor(secret), bindingOf(b)) });
    },
    /** For ServerOptions.requestState.verify: refuses a state that was changed, is late or is not ours. */
    async verify(state: string, ctx: never): Promise<Sealed> {
      return (await sealer()).verify(state, ctx);
    },
    /** True only when the state the SDK verified was sealed for this very call. */
    async matches(opened: unknown, b: Binding): Promise<boolean> {
      const s = opened as Sealed | undefined;
      return typeof s?.b === "string" && s.b === (await hmac(await keyFor(secret), bindingOf(b)));
    },
    /** The two-call fallback's code: eight characters, good until the end of the next five-minute window. */
    async code(b: Binding, at = now()): Promise<{ code: string; until: string }> {
      const window = Math.floor(at / (CONFIRM_TTL_SECONDS * 1000));
      const code = (await hmac(await keyFor(secret), `${window}|${bindingOf(b)}`)).slice(0, 8).toUpperCase();
      return { code, until: new Date((window + 2) * CONFIRM_TTL_SECONDS * 1000).toISOString() };
    },
    /** A code is good for this call in the window it was made in or the one after, and never for another call. */
    async codeMatches(given: unknown, b: Binding, at = now()): Promise<boolean> {
      if (typeof given !== "string" || !/^[0-9A-Fa-f]{8}$/.test(given)) return false;
      const window = Math.floor(at / (CONFIRM_TTL_SECONDS * 1000));
      for (const w of [window, window - 1]) {
        if ((await hmac(await keyFor(secret), `${w}|${bindingOf(b)}`)).slice(0, 8).toUpperCase() === given.toUpperCase()) return true;
      }
      return false;
    },
  };
}
export type Confirmations = ReturnType<typeof confirmations>;

// Assumed by Claude:
// - Five minutes is long enough to read a question and answer it, and short enough that an old yes is useless.
// - The fallback code is not one-time: the acts it guards are already idempotent at the door (one approval per
//   exact entry), so the same person confirming the same act twice in five minutes changes nothing more.
// - An eight-character code from a 256-bit HMAC, bound to person, firm, tool and arguments, is not guessable in the
//   ten minutes it lives; the door's own rate limit on tool calls is not relied on.
