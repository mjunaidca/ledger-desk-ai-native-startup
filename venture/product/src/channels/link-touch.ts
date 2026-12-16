// Step 24, F-28 (Codex, 16 December 2026): linking a phone also asks for the person's own passkey, when they have one.
// A linked phone reads the books and sends documents as them long after a stolen session has ended. The touch is for
// one code, so for one number. Someone with no passkey yet has none to touch, as in src/auth/passkey-guard.ts.
import type { Began, PasskeyStore, StepUp } from "../auth/step-up";
import type { Caller } from "../dsor/types";
import type { Channel } from "./inbound";
import { type ChannelStore, codeHash, linkAndTell, previewLink } from "./links";

export type TouchOptions = Extract<Began, { ok: true }>["options"];
export interface TouchedLinkingDeps {
  store: ChannelStore;
  stepUp: StepUp;
  passkeys: Pick<PasskeyStore, "forUser">;
  send(channel: Channel, to: string, text: string): Promise<void>;
  appOrigin: string;
  now(): number;
}

export function touchedLinking(d: TouchedLinkingDeps) {
  const purpose = async (channel: Channel, code: string) => `link-channel:${channel}:${await codeHash(code)}`;
  return {
    /** Which number the code is for, and the passkey request for linking that very one. */
    async preview(caller: Caller, channel: Channel, code: string): Promise<{ ok: true; number: string; touch?: TouchOptions } | Extract<Awaited<ReturnType<typeof previewLink>>, { ok: false }>> {
      const seen = await previewLink(d.store, caller, channel, code, d.now());
      if (!seen.ok) return seen;
      const began = await d.stepUp.begin(caller.userId, await purpose(channel, code));
      return began.ok ? { ...seen, touch: began.options } : seen;
    },
    /** The touch is checked before the code is used up, so a refused touch leaves the code working. */
    async confirm(caller: Caller, channel: Channel, code: string, number: string, touch: unknown) {
      if ((await d.passkeys.forUser(caller.userId)).length > 0 && !(await d.stepUp.finish(caller.userId, await purpose(channel, code), touch)).ok) return { ok: false as const, reason: "touch_needed" as const };
      return linkAndTell({ store: d.store, send: d.send, appOrigin: d.appOrigin }, caller, channel, code, number, d.now());
    },
  };
}
