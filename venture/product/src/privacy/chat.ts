import type { Clean } from "./clean";

/** What goes to the chat's worker. `typed` is set only when the text is exactly what the person typed, with nothing of ours or a file's in it. */
export interface Asked { text: string; requestId: string; typed?: string }

/** A chat that only ever gets checked words. When they can't be checked, the chat is not called and the reason is the answer. */
export function checkedChat<P, D, R>(clean: Clean, chat: (person: P, desk: D, conversation: string, input: Asked) => Promise<R>) {
  return async (person: P, desk: D, conversation: string, input: Asked): Promise<R | { status: "stopped"; answer: string }> => {
    const words = await clean("typed", input.text);
    return words.ok ? chat(person, desk, conversation, { requestId: input.requestId, text: words.text, ...(input.typed === undefined ? {} : { typed: words.text }) }) : { status: "stopped", answer: words.say };
  };
}
