// What a screen prints of the server's own sentences (the founder's look on staging, 26 December 2026). The server writes them
// for the AI, which needs a page's address to hand the person a link. A person reading a screen needs neither the address nor
// its token as text, so every sentence a screen prints goes through here. Nothing here adds, counts or decides.

const ADDRESS = /https?:\/\/\S+/g;

/** The sentence without any address in it, and without the words that only led up to one. */
export function noLinks(text: string): string {
  return text.replace(/\s*The page:\s*(?:https?:\/\/\S+\s*)+/g, " ").replace(ADDRESS, "").replace(/\s{2,}/g, " ").replace(/\s+([.,;:])/g, "$1").trim();
}

/**
 * For lines that can hold a person's own words (an item's text, a note): only an address that carries one of our links' tokens
 * is taken out, so a memo that names a website stays as it was written.
 */
export function noTokens(text: string): string {
  return text.replace(/\s*(?:The page:\s*)?https?:\/\/\S*[#?&]link=\S+/g, "").trim();
}

/** The month's job in one short sentence: "Waiting for your signature." and not how and where to sign, which the signing page says itself. */
export function jobWords(message: string): string {
  const plain = noLinks(message);
  const head = /^(Waiting for your (?:signature|decision)):/.exec(plain);
  return head ? `${head[1]}.` : plain;
}

/** Stages in an accountant's words. One that is not listed is shown as the server wrote it. */
const STAGES: Record<string, string> = {
  "proved with breaks": "checked, with some balances apart",
};
export function stageWords<T extends string | null | undefined>(stage: T): T | string {
  return typeof stage === "string" ? (STAGES[stage] ?? stage) : stage;
}

// Assumed by Claude:
// - "checked, with some balances apart" says what "proved with breaks" meant: every balance was checked, and at least one differs from its outside statement.
// - The card's sentence may be shorter than the server's: the signing page itself says how to sign, and the month screen has the button that opens it.
