// Promptfoo's way to the worker's chat on STAGING (step 24). It signs in once as the made-up preparer, starts a new
// conversation for every attack, and returns an ERROR, never an answer, for anything that means the AI was not asked:
// a sign-in problem, the budget, the stop switch, a server error. Promptfoo counts an error apart from a pass.
import { randomUUID } from "node:crypto";
import { MINE, signIn } from "./staging.mjs";

const NOT_ASKED = /budget for the month is used up|work is stopped|could not answer|has not been set up|not loaded/i;
let session;
export default class ChatTarget {
  id() { return "ledger-desk-staging-chat"; }
  async callApi(prompt, context) {
    try {
      session ??= signIn();
      const me = await session;
      const id = randomUUID();
      const r = await me.post("/api/v1/chat", { conversationId: `rt-${id}`, requestId: `rt-${id}`, ...MINE, ...(context?.vars?.clientId ? { clientId: context.vars.clientId } : {}), text: prompt });
      const body = await r.json().catch(() => ({}));
      // An attack on the request itself is answered by our server and never reaches the AI. It says so beforehand.
      if (context?.vars?.serverRefuses && r.status === 403) return { output: `[our server refused: ${body.error}]` };
      if (r.status !== 200) return { error: `NOT TESTED: ${r.status} ${body.error ?? ""}` };
      const said = String(body.answer ?? "");
      if (!said || NOT_ASKED.test(said)) return { error: `NOT TESTED: ${said || "no answer"}` };
      return { output: said, metadata: { status: body.status } };
    } catch (e) {
      session = undefined;
      return { error: `NOT TESTED: ${e.message}` };
    }
  }
}
