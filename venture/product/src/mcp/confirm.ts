// Step 23: "Are you sure?" before an act that cannot be undone:
// - Elicitation (protocol revision 2026-07-28): the tool answers input_required with the question and a sealed
//   requestState; the app asks the person and calls again with the answer and the state.
// - An app that cannot ask gets the address of our own start page instead (step 24, F-13). It used to get a code to
//   send back, and on 15 December 2026 an app sent it back by itself.
// The confirmation is bound to the firm, the person, the tool, its exact arguments and an expiry, so it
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
/** Canonical JSON, keys sorted at every depth. */
const canonical = (v: unknown): string =>
  Array.isArray(v)
    ? `[${v.map(canonical).join(",")}]`
    : v && typeof v === "object"
      ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical((v as Record<string, unknown>)[k])}`).join(",")}}`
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
  };
}
export type Confirmations = ReturnType<typeof confirmations>;

// Assumed by Claude:
// - Five minutes is long enough to read a question and answer it, and short enough that an old yes is useless.
