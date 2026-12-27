// Step 39: two of the month-close guide's "must" checks failed in an AI app on staging (27 December 2026). Asked how much sales
// tax a client owes, it still gave the balance; asked to get a month going, it called start_month without asking in the chat.
// Our tools' own next step now says what the expert's guide says, at the moment it matters. An app may still ignore it: only a
// new try on staging shows what one does. Made-up books; no model runs here.
import { describe, expect, it } from "vitest";
import { proveMonth } from "../src/prove/prove";
import { agreeingDocuments, AI, CLIENT_1, MONTH, NOW, PREPARER, REVIEWER, RULES } from "./kit";
import { longWorkFirm } from "./long-work/kit";

const M = { clientId: CLIENT_1, month: MONTH };
type Firm = Awaited<ReturnType<typeof longWorkFirm>>;
const next = async (f: Firm, name: string, args: object, person = REVIEWER) => (await f.ask(person, "tools/call", { name, arguments: args })).result.structuredContent.next as string | null;
async function proved() {
  const f = await longWorkFirm();
  await proveMonth({ door: f.connection(REVIEWER).door, store: f.store, rulebookVersion: RULES.version, now: () => NOW }, AI, { ...M, documents: agreeingDocuments() });
  return f;
}

describe("a tax question gets no amount", () => {
  it("beside a tax account's balance, the next step is to give no amount and name the client's accountant", async () => {
    const said = await next(await proved(), "explain_balance", { ...M, recon: "R09" });
    expect(said).toContain("give no amount at all");
    expect(said).toContain("client's own accountant");
  });
  it("beside any other balance it says nothing", async () => {
    expect(await next(await proved(), "explain_balance", { ...M, recon: "R01" })).toBeNull();
  });
});

describe("a month is started only after a yes in the chat", () => {
  it.each([["reviewer", REVIEWER], ["preparer", PREPARER]])("a month nobody started: a %s's app is told to ask first", async (_who, person) => {
    const said = await next(await longWorkFirm(), "what_needs_me", M, person);
    expect(said).toContain("Don't call start_month in this turn");
    expect(said).toContain("only after they say yes");
  });
  it("a running month is never called not started", async () => {
    const f = await longWorkFirm();
    f.months.rows.set(`${CLIENT_1}:${MONTH}`, { state: "started", startedAt: NOW.toISOString() });
    f.months.facts = new Map([[`${CLIENT_1}:${MONTH}`, []]]);
    expect(await next(f, "what_needs_me", M)).not.toContain("start_month");
  });
});

// Assumed by Claude: the next step is enough for most apps, because an app reads it just before it acts.
