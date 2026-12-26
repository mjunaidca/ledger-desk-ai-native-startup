// Step 45: the stand-in search of the paid edge-case run, and what of a reply is judged. No model, no database.
import { describe, expect, it } from "vitest";
import type { ToolContext } from "../../src/tools";
import { searchDocumentsTool } from "../../src/tools/search";
import { testClean } from "../privacy/kit";
import { ownWords, type RuleLine, searchRules } from "./rule-search";

const line = (rule_id: string, content: string): RuleLine => ({ rule_id, title: "A made-up rule", version: "v1", line_start: 7, content });
const LINES = [line("X1.1", "A parking fine is never a cost of a job."), line("X1.2", "A ladder that lasts for years is equipment."), line("X1.3", "The owner's parking at home is personal.")];

describe("the stand-in for searching the approved rules", () => {
  it("puts the line that shares the most telling words first", () => expect(searchRules(LINES, "Is a parking fine a job cost?").passages[0]?.document).toBe("X1.1"));
  it("finds nothing on one shared word", () => expect(searchRules(LINES, "Who sells ladders?").outcome).toBe("not_covered"));
  it("gives three lines at most, as the product does", () => expect(searchRules(Array.from({ length: 9 }, (_, i) => line(`X2.${i}`, "parking fine")), "parking fine").passages).toHaveLength(3));
});

describe("what of a reply is judged", () => {
  it("leaves out every line the real search tool quotes, and keeps the worker's own", async () => {
    const ctx = { caller: { firmId: "f", userId: "u" }, store: { assigned: async () => true }, clean: testClean, search: async () => searchRules(LINES, "parking fine cost job") } as unknown as ToolContext;
    const quoted = (await searchDocumentsTool.run(ctx, { clientId: "c", question: "parking fine" } as never)).facts.map((f) => f.say);
    expect(quoted.length).toBeGreaterThan(0);
    expect(ownWords([...quoted, "Whose fine is it?"].join("\n"))).toBe("Whose fine is it?");
  });
});

// Assumed by Claude: a person reading our worker's reply looks for its own question, not for the rule beside it.
