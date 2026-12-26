// What a screen in Claude or ChatGPT prints of the server's own sentences (the founder's look on staging, 26 December 2026):
// never a link's address or its token as text, the month's job as one short sentence, and a stage in an accountant's words.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { taskView } from "../../src/mcp/long-work";
import { jobWords, noLinks, noTokens, stageWords } from "../../web/screens/shared/words";

const KEY = { firmId: "firm-a", clientId: "client-1", month: "2026-11" };
// Put together here, so no file holds a string shaped like a real token.
const TOKEN = ["eyJ", "made", "up", "token"].join("") + "." + "x".repeat(40);
const PAGE = `https://ledger.test/approve?decision=sign#link=${TOKEN}`;
const say = (state: "waiting_signature" | "waiting_approval", decision: "sign" | "approve") =>
  taskView(KEY as never, { state, startedAt: "2026-12-01T00:00:00.000Z" }, [{ for: "u1", decision, url: PAGE }] as never, null, false, "u1").statusMessage;

describe("what a screen prints of the server's sentences", () => {
  it("the test's own example is the real one: the job's sentence does carry the page's address", () => {
    expect(say("waiting_signature", "sign")).toContain(PAGE);
  });
  it("the month's job is one short sentence, with no address and no token", () => {
    expect(jobWords(say("waiting_signature", "sign"))).toBe("Waiting for your signature.");
    expect(jobWords(say("waiting_approval", "approve"))).toBe("Waiting for your decision.");
    expect(jobWords("The worker is reading the books, proving the balances and preparing entries.")).toBe("The worker is reading the books, proving the balances and preparing entries.");
    expect(jobWords("")).toBe("");
  });
  it("no sentence keeps an address, wherever it stands in it", () => {
    for (const text of [`Open ${PAGE} now.`, `The page: ${PAGE}`, `${PAGE}`, `Two: ${PAGE} ${PAGE}`, `http://plain.test/a?b=c#d and more`]) {
      const shown = noLinks(text);
      expect(shown).not.toMatch(/https?:|eyJ|#link=/);
    }
    expect(noLinks("R01, account 10100. No line explains the difference.")).toBe("R01, account 10100. No line explains the difference.");
  });
  it("a line with a person's own words loses only an address that carries a link's token", () => {
    expect(noTokens(`Sign here: ${PAGE}`)).not.toMatch(/https?:|eyJ|#link=/);
    expect(noTokens("Invoice from https://supplier.example.test/billing, paid late")).toBe("Invoice from https://supplier.example.test/billing, paid late");
  });
  it("a stage is said in plain words, and one it does not know is left as it is", () => {
    expect(stageWords("proved with breaks")).toBe("checked, with some balances apart");
    expect(stageWords("ready to sign")).toBe("ready to sign");
    expect(stageWords(null)).toBeNull();
  });
  it("every screen file that prints a stage, a next step, a problem or the job's sentence passes it through these", () => {
    const dir = join(import.meta.dirname, "../../web/screens");
    const files = readdirSync(dir, { recursive: true }).map(String).filter((f) => f.endsWith(".tsx"));
    const raw = files.flatMap((f) => (readFileSync(join(dir, f), "utf8").match(/(?<!say=)\{(?:r|m)\.(?:stage|next|problem)\}|\{r\.job\.message\}|\$\{m\.stage\}/g) ?? []).map((hit) => `${f}: ${hit}`));
    // `say={r.problem}` hands it to the Problem part, which takes the addresses out itself.
    expect(raw).toEqual([]);
    expect(readFileSync(join(dir, "shared/Parts.tsx"), "utf8")).toContain("{noLinks(say)}");
  });
});

// Assumed by Claude:
// - The server's sentences for the AI keep the page's address, because the AI needs it to give the person a link. Only what a screen prints is changed.
