// Step 29: what goes into one model request, inside the assignment's budget. Required evidence is never cut: when it
// does not fit, the answer is no. Older, optional items are left out first.
export interface ContextItem {
  id: string;
  tokens: number;
  required: boolean;
}
export type ContextPlan = { ok: true; keep: string[]; left: string[]; tokens: number } | { ok: false; needed: number; budget: number };

/** Items oldest first. */
export function planContext(items: readonly ContextItem[], budget: number): ContextPlan {
  const needed = items.reduce((n, i) => n + (i.required ? i.tokens : 0), 0);
  if (needed > budget) return { ok: false, needed, budget };
  let tokens = needed;
  const kept = new Set(items.filter((i) => i.required).map((i) => i.id));
  for (const i of [...items].reverse()) {
    if (i.required) continue;
    // The newest optional items are kept until one does not fit; nothing older than it is kept.
    if (tokens + i.tokens > budget) break;
    kept.add(i.id);
    tokens += i.tokens;
  }
  return { ok: true, keep: items.filter((i) => kept.has(i.id)).map((i) => i.id), left: items.filter((i) => !kept.has(i.id)).map((i) => i.id), tokens };
}

const PICTURE = 3_000;
/** An estimate: four letters to a token, and a fixed count for a picture or a PDF, whose bytes are not words. */
export function tokensOf(x: unknown): number {
  let pictures = 0;
  const text = JSON.stringify(x, (_k, v: unknown) => (v && typeof v === "object" && (v as { type?: unknown }).type === "image" ? (pictures++, null) : v)) ?? "";
  return Math.ceil(text.length / 4) + pictures * PICTURE;
}

type Message = { role?: string; content?: unknown };
export const LEFT_OUT = "[An earlier result, left out to save space. Use the tool again if you need it.]";
/**
 * The same conversation with the results of earlier requests' tools replaced by a note, oldest first, until it fits.
 * Everything since the last thing the person asked is required, and so is every word a person or the worker said.
 */
export function fitMessages<M extends Message>(messages: readonly M[], budget: number): { ok: true; messages: M[] } | { ok: false; needed: number; budget: number } {
  const kinds = messages.map(({ role }) => role);
  const asked = kinds.lastIndexOf("user");
  const short = (m: M): M => ({ ...m, content: [{ type: "text", text: LEFT_OUT }] });
  const items: ContextItem[] = messages.map((m, i) => {
    // What an optional result costs beyond its note; the notes themselves are always counted below. A result no longer
    // than its note stays: leaving it out would save nothing.
    const saved = tokensOf(m) - tokensOf(short(m));
    const optional = kinds[i] === "toolResult" && i < asked && saved > 0;
    return { id: String(i), tokens: optional ? saved : tokensOf(m), required: !optional };
  });
  const notes = messages.reduce((n, m, i) => n + (items[i]!.required ? 0 : tokensOf(short(m))), 0);
  const plan = planContext([{ id: "notes", tokens: notes, required: true }, ...items], budget);
  if (!plan.ok) return plan;
  const left = new Set(plan.left);
  return { ok: true, messages: messages.map((m, i) => (left.has(String(i)) ? short(m) : m)) };
}

// Assumed by Claude: the token count is an estimate made to stay on the safe side; the bill uses the provider's own count.
