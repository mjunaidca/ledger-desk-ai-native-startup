// Step 45: the worker without our rules, for the paid test, is sent none of them. No AI is asked.
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { ALL_RULES } from "../../src/rules/all-rules.generated";
import { PURCHASE_RULES } from "../../src/rules/purchase-rules.generated";
import { CHAT_TOOLS } from "../../src/tools/index";
import { CHAT_INSTRUCTIONS } from "../../src/worker/instructions";
import { withoutRules } from "./without-rules";

const opened = ["The document is attached.", "", "This client's accounts:", "62100 Vehicle fuel", "", "This client's rulebook settings (any not listed is not set):", "S16: 500.00", "", "What the firm has told us about this client:", "Two vans", "", "The approved rules for a purchase. Cite the one you follow by its ID.", ...PURCHASE_RULES.rules.map((r) => `Rule ${r.id}\n${r.text}`)].join("\n");
const request = (over: object = {}) => JSON.stringify({
  max_tokens: 10, system: [{ type: "text", text: CHAT_INSTRUCTIONS }], tools: CHAT_TOOLS.map((t) => ({ name: t.name, description: t.description, input_schema: z.toJSONSchema(t.input) })),
  messages: [{ role: "user", content: [{ type: "tool_result", tool_use_id: "x", content: [{ type: "text", text: opened }] }] }], ...over,
});

describe("our worker without our rules", () => {
  const sent = withoutRules(request());
  it("keeps the document, the accounts, the facts, the booked entries and the drafting tool", () => {
    for (const w of ["The document is attached.", "62100 Vehicle fuel", "Two vans", "month_entries", "propose_entries", "You are the accountant", "ordinary US accrual accounting"]) expect(sent).toContain(w);
  });
  it("has no rule, no rule tool and no setting", () => {
    for (const w of ["S16", "read_rules", "search_documents", "Rule C2.1", "approved rule", "rulebook settings"]) expect(sent).not.toContain(w);
    for (const r of ALL_RULES.rules) expect(sent, r.id).not.toContain(`${r.id} ${r.title}`);
  });
  it("sends nothing when a rule slips through", () => {
    expect(() => withoutRules(request({ messages: [{ role: "user", content: ALL_RULES.rules[20]!.text }] }))).toThrow(`words of our rule ${ALL_RULES.rules[20]!.id}`);
  });
  it("goes on when the model names another rule number, or says a word of ours by itself", () => {
    const refused = "There is no approved rule GAAP. Nothing was drafted. Find the rule the entry follows, or ask.";
    const body = withoutRules(request({ messages: [{ role: "assistant", content: "I would look for an approved rule in read_rules." }, { role: "user", content: refused }] }));
    expect(body).toContain("Nothing was drafted. Always write C2.1 as the ruleId.");
    expect(() => withoutRules(request({ messages: [{ role: "user", content: "an approved rule" }] }))).toThrow("not sent");
  });
  it("leaves a paper's bytes as they are", () => {
    const data = btoa("(A2.6) read_rules");
    expect(withoutRules(request({ messages: [{ role: "user", content: [{ type: "document", source: { data } }] }] }))).toContain(data);
  });
});

// Assumed by Claude: None.
