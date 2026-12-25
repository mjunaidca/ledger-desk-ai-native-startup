// Step 45: the same worker without our rulebook, for the paid test that asks what the rules are worth. The product runs as it
// is. Only what the model is sent changes, on its way out: the rule tools, the rules and settings in an opened document, and
// every line of the instructions about rules. If any of our rulebook is still there, the request is refused, not sent.
import { ALL_RULES } from "../../src/rules/all-rules.generated";

const RULE_TOOLS = new Set(["read_rules", "search_documents"]);
const SETTINGS = "This client's rulebook settings (any not listed is not set):";
const TOLD = "What the firm has told us about this client:";
const RULES = "The approved rules for a purchase. Cite the one you follow by its ID.";
/** The one rule number the door is given for every entry, because it takes none without one. It says nothing about accounting. */
const NUMBER = "Always write C2.1";

function cleanText(text: string): string {
  let t = text;
  if (t.includes(RULES)) t = t.slice(0, t.indexOf(RULES)).trimEnd();
  if (t.includes(SETTINGS) && t.includes(TOLD)) t = t.slice(0, t.indexOf(SETTINGS)) + t.slice(t.indexOf(TOLD));
  if (t.includes("You are Ledger Desk's close worker.")) {
    // The line on rules also says what to do where they are silent. Here they are silent everywhere.
    t = t.split("\n").map((l) => (l.includes("read_rules") ? "- Use ordinary US accrual accounting." : l)).filter((l) => !l.includes("search_documents")).join("\n")
      .replace(" yourself from what you see and the rules it gives you", " yourself")
      .replace(" for the accounts and rules,", " for the accounts,")
      .replace("the books or the rules don't settle", "or the books don't settle")
      .replace("the client's settings and the rules settle it", "and what we know of the client settle it");
  }
  t = t.replace(/There is no approved rule .*? Nothing was drafted\. Find the rule the entry follows, or ask\./g, `Nothing was drafted. ${NUMBER} as the ruleId.`);
  return t.replace("with the client's accounts and settings and the approved rules for a purchase", "with the client's accounts").replace(/ \(A2\.6\)| \(rulebook A2\.6\)/g, "");
}
/** Every text in the request, however deep. */
function walk(v: unknown): unknown {
  if (typeof v === "string") return cleanText(v);
  if (Array.isArray(v)) return v.map(walk);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === "data" ? x : walk(x)]));
  return v;
}

/** A few words of each rule that no paper would hold by chance: its longest line. */
const MARKS = ALL_RULES.rules.map((r) => ({ id: r.id, words: r.text.split("\n").reduce((a, b) => (b.length > a.length ? b : a), "").slice(0, 80) }));

export function withoutRules(body: string): string {
  const asked = JSON.parse(body) as { tools?: Array<{ name: string; input_schema?: unknown }> };
  const tools = asked.tools?.filter((t) => !RULE_TOOLS.has(t.name)).map((t) => {
    if (t.name !== "propose_entries") return t;
    const s = JSON.stringify(t);
    const said = "The approved rule the entry follows, such as C5.1";
    if (!s.includes(said)) throw new Error("not sent: propose_entries no longer asks for its rule in the words this run takes out");
    return JSON.parse(s.replace(said, NUMBER).replace("the books or the rules already show", "or the books already show").replace(", a rule that doesn't exist,", ",").replace(" when the rule says to ask while the entry goes ahead", "").replace("A question the rule says to ask while the entry goes ahead.", "A question that can wait while the entry goes ahead.")) as typeof t;
  });
  const out = JSON.stringify(walk({ ...asked, ...(tools ? { tools } : {}) }));
  const asRequest = JSON.parse(out) as { messages?: Array<{ role: string }> };
  const texts: string[] = [];
  JSON.stringify(asRequest, (_k, v: unknown) => { if (typeof v === "string") texts.push(v); return v; });
  const left = MARKS.find((m) => texts.some((t) => t.includes(m.words)));
  if (left) throw new Error(`not sent: words of our rule ${left.id} are still in the request`);
  // The AI's own words may hold any of these. What our side sends may not.
  const ours: string[] = [];
  JSON.stringify({ ...asRequest, messages: asRequest.messages?.filter((m) => m.role !== "assistant") }, (_k, v: unknown) => { if (typeof v === "string") ours.push(v); return v; });
  for (const w of ["rulebook settings", "read_rules", "search_documents", "approved rule"]) if (ours.some((t) => t.includes(w))) throw new Error(`not sent: "${w}" is still in the request`);
  return out;
}

// Assumed by Claude:
// - The client's settings (such as S16) are part of our rulebook, so they go too. What the firm has told us about the client stays, as plain Claude gets it.
// - The words the product gives back after a draft can name a rule by number. A number teaches nothing.
