// The two presses a member makes to link a number (step 24, F-02): see which number the code is for, then say it is theirs.
import { type ChannelStore, confirmLink as confirm, previewLink } from "../../src/channels/links";
import type { Channel } from "../../src/channels/inbound";
import type { Caller } from "../../src/dsor/types";

export async function confirmLink(store: ChannelStore, caller: Caller, channel: Channel, code: string, now: number) {
  const seen = await previewLink(store, caller, channel, code, now);
  return seen.ok ? confirm(store, caller, channel, code, seen.number, now) : seen;
}
