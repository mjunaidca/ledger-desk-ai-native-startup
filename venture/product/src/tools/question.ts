// One question for a person about a document: its shape, and how it is kept (moved out of draft_entry in step 45, words
// unchanged, so both drafting tools ask in the same way).
import { z } from "zod";
import { REFUSE_ALL } from "../privacy/clean";
import type { ToolContext, ToolResult } from "./index";

export const Question = z
  .object({
    seen: z.string().trim().min(1).max(300).describe("What you could read: the shop, the date, the amount, or what the file is"),
    ask: z.string().trim().min(1).max(300).describe("The one thing a person must answer"),
    suggestion: z.string().trim().max(300).nullable().describe("The answer you think is right, and why"),
  });

export async function keepQuestion(ctx: ToolContext, args: { clientId: string; month: string; sha256: string }, asked: z.infer<typeof Question>, notDrafted: (why: string) => ToolResult): Promise<ToolResult> {
  // Step 31: a question can quote a photo or a PDF, which no text check could read. It is kept and read again by the AI later.
  const question = { ...asked };
  for (const part of ["ask", "seen", "suggestion"] as const) {
    const words = question[part];
    if (words === null) continue;
    const checked = await (ctx.clean ?? REFUSE_ALL)("typed", words);
    if (!checked.ok) return { text: checked.say, facts: [{ kind: "refused", say: checked.say }] };
    Object.assign(question, { [part]: checked.text });
  }
  const say = [question.ask, `What I read: ${question.seen}`, ...(question.suggestion ? [`My suggestion: ${question.suggestion}`] : []), "Nothing was drafted."].join("\n");
  // Kept, so it can be listed and answered later. The door and the document are checked first, as for an entry.
  const view = await ctx.door.month(ctx.caller, { clientId: args.clientId, month: args.month });
  if (!view.ok) return notDrafted(view.message);
  if (!(await ctx.store.receivedDocument(ctx.caller.firmId, args.clientId, args.sha256))) return notDrafted("No document with that fingerprint was received for this client.");
  const kept = await ctx.store.saveQuestion(ctx.caller.firmId, { clientId: args.clientId, month: args.month, sha256: args.sha256, ...question, askedBy: ctx.caller.userId, at: ctx.now().toISOString() });
  return { text: `${say}\nKept as question ${kept.id}.`, facts: [{ kind: "question", say }] };
}
