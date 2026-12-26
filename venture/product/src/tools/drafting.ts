// What the drafting tools share (moved out of index.ts in step 45, words unchanged).
import type { ToolContext } from "./index";

export const toldMonth = async (ctx: ToolContext, proposalId: string | undefined) => (proposalId && (await ctx.drafted?.(proposalId))) || "";

/**
 * Step 24 (founder's decision, 18 December 2026): who reported the fact behind a drafted document, never from the
 * tool's input. In a chat, the person speaking (from the session; runTool has already checked they are a person of
 * this firm, assigned to the client). For the month's own worker, which nobody speaks to, the member who sent the
 * document, if our records say who did and that member is still a person of the firm; the AI never counts. Otherwise
 * nobody. The door checks it again before it keeps it, and the client's wall is the door's, checked before any entry.
 */
export async function documentReporter(ctx: ToolContext, clientId: string, sha256: string): Promise<string | undefined> {
  if (ctx.speaker) return ctx.speaker.userId;
  const sender = (await ctx.store.receivedDocument(ctx.caller.firmId, clientId, sha256))?.sentBy;
  if (!sender) return undefined;
  return (await ctx.store.member(ctx.caller.firmId, sender))?.kind === "human" ? sender : undefined;
}
