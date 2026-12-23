// What a phone shows of an answer (step 21): plain words, because Telegram and WhatsApp print Markdown's marks
// as they are, and the pages the reviewer can act on. Each page asks for their sign-in and passkey.
import { approvalUrl } from "../approval/press-flow";
import type { CloseReply } from "../worker/contract";

/** The shorter of the two apps' limits for one message. */
const LIMIT = 4096;
const CUT = "\n(This answer was cut short. Ask about one part of it.)";

const plain = (s: string) =>
  s
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)/g, "$1: $2")
    .replace(/^(\s*)\*\s+/gm, "$1- ")
    .replace(/\*\*([^*\n]+)\*\*/g, "$1")
    .replace(/\*([^*\s][^*\n]*[^*\s]|[^*\s])\*/g, "$1")
    .replace(/`([^`\n]+)`/g, "$1");

export function forPhone(r: CloseReply, origin: string): string {
  const page = (link: string, decision: "approve" | "sign") => approvalUrl(origin, link, decision);
  const links = [
    ...(r.approvalLink ? [`Approve or reject the batch: ${page(r.approvalLink, "approve")}`] : []),
    ...(r.exceptionLinks ?? []).map((e) => `Decide entry ${e.proposalId}: ${page(e.link, "approve")}`),
    ...(r.signLink ? [`Sign the balances: ${page(r.signLink, "sign")}`] : []),
  ];
  // Many exceptions may not fit: those that do are whole, and the rest are named on the web.
  let end = "";
  for (const [i, l] of links.entries()) {
    const more = `\n\n${links.length - i} more wait at ${origin}`;
    if (end.length + l.length + 2 + more.length > LIMIT - 1000) { end += more; break; }
    end += `\n\n${l}`;
  }
  const words = plain(r.answer);
  return (words.length + end.length <= LIMIT ? words : words.slice(0, LIMIT - end.length - CUT.length) + CUT) + end;
}

// Assumed by Claude:
// - Both apps take 4,096 characters in one message (the limit step 20 uses in the adapters).
// - A signed link may be sent by phone: opening it still asks for the reviewer's own sign-in and passkey.
