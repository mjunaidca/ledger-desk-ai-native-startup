// Test-only: choose the recorded model turn for a conversation from its transcript, so the
// choice is the same after a restart. Used by every foundation's recorded model.
export type RecordedTurn = { text?: string; toolCall?: { name: string; args: Record<string, unknown> } };
export type RecordedScript = Record<string, RecordedTurn[]>;

type AnyMessage = { role?: string; content?: unknown };

function textOf(content: unknown): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((c) => (c && typeof c === "object" && "text" in c ? String((c as { text: unknown }).text) : ""))
      .join("");
  }
  return "";
}

/**
 * The turn to give next: find the newest user message, count the model turns already given
 * since it, and return the next one from that message's script.
 */
export function pickRecordedTurn(script: RecordedScript, messages: readonly unknown[]): { turn: RecordedTurn; afterTool: boolean } {
  const msgs = messages as AnyMessage[];
  let lastUser = -1;
  for (let i = msgs.length - 1; i >= 0; i--) {
    if (msgs[i]?.role === "user") { lastUser = i; break; }
  }
  if (lastUser < 0) throw new Error("recorded model: no user message in the transcript");
  const question = textOf(msgs[lastUser]?.content).trim();
  const turns = script[question];
  if (!turns) throw new Error(`recorded model: no script for "${question}"`);
  const since = msgs.slice(lastUser + 1);
  const given = since.filter((m) => m.role === "assistant").length;
  const afterTool = since.length > 0 && since[since.length - 1]?.role !== "assistant" && since[since.length - 1]?.role !== "user";
  const turn = turns[given];
  if (!turn) throw new Error(`recorded model: script for "${question}" has no turn ${given + 1}`);
  return { turn, afterTool };
}

// Assumed by Claude:
// - This is a throwaway research spike for step 18, not product code; the real worker is built in venture/product/.
// - The local test runtime's "kill every object" stands in for a real eviction on Cloudflare.

// - recorded.ts is copied from step 16 (venture/product/src/recorded.ts) with its two types inlined.
