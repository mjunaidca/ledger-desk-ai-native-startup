// Step 45, the cross-tenant suite against the QuickBooks Online adapter. No database wall stands here: a client's books
// are reached only with the token sealed for that firm and client, and the company that answers is checked every time.
// OUR OWN FAKE of QuickBooks, made-up companies.
import { describe, expect, it } from "vitest";
import { type Kept, PROVIDER } from "../../src/dsor/adapters/quickbooks/connection";
import { connectionFor, sealConnection } from "../../src/dsor/connections";
import type { BooksRef } from "../../src/dsor/types";
import { booksSeed, CLIENT_1, CLIENT_2, FIRM_A, FIRM_B, MONTH, MONTH_END, routineEntry } from "../kit";
import { quickbooksWorld } from "../quickbooks/kit";

const A1: BooksRef = { firmId: FIRM_A, clientId: CLIENT_1 };
const A2: BooksRef = { firmId: FIRM_A, clientId: CLIENT_2 };
/** Firm B's client has the same ID as firm A's client one, on purpose. */
const B1: BooksRef = { firmId: FIRM_B, clientId: CLIENT_1 };
const ALL = [A1, A2, B1];
const world = () => quickbooksWorld(ALL.map(booksSeed));
type W = Awaited<ReturnType<typeof world>>;
/** Every way the port reaches the books. */
const every = (w: W, b: BooksRef): Array<[string, () => Promise<unknown>]> => [
  ["trialBalance", () => w.port.trialBalance(b, MONTH)],
  ["ledgerLines", () => w.port.ledgerLines(b, MONTH)],
  ["agingList", () => w.port.agingList(b, "payable", MONTH_END)],
  ["postEntry", () => w.port.postEntry(b, routineEntry(), "k")],
  ["findByKey", () => w.port.findByKey(b, "k")],
  ["attachDocument", () => w.port.attachDocument(b, { name: "r.pdf", mediaType: "application/pdf", sha256: "a".repeat(64) })],
];
const keptFor = async (w: W, b: BooksRef) => JSON.parse(((await connectionFor(w.turns.store, await w.deps.key, b, PROVIDER)) as { secret: string }).secret) as Kept;

describe("each client's token reaches its own company only", () => {
  it("every call for each client goes to its own company, with that company's own token", async () => {
    const w = await world();
    for (const b of ALL) {
      w.qb.calls.length = 0;
      for (const [, run] of every(w, b)) await run();
      expect(w.qb.calls.length).toBeGreaterThan(5);
      expect(new Set(w.qb.calls.map((c) => `${c.realmId}/${c.tokenOf}`))).toEqual(new Set([`${w.realmOf(b)}/${w.realmOf(b)}`]));
    }
    // Each post is in its own company, once.
    for (const b of ALL) expect(w.qb.entries(w.realmOf(b))).toHaveLength(1);
  });

  it("all at once, no call changes lanes", async () => {
    const w = await world();
    await Promise.all(ALL.flatMap((b) => every(w, b).map(([, run]) => run())));
    expect(w.qb.calls.every((c) => c.realmId === c.tokenOf)).toBe(true);
    for (const b of ALL) expect(w.qb.entries(w.realmOf(b))).toHaveLength(1);
  });

  it("the company that answers is asked who it is before anything else, on every call", async () => {
    const w = await world();
    for (const [name, run] of every(w, A1)) {
      w.qb.calls.length = 0;
      await run();
      expect(w.qb.calls[0]?.what, name).toBe(`companyinfo/${w.realmOf(A1)}`);
    }
  });

  it("firm B's sealed row copied over client one's opens nothing, and QuickBooks is never called", async () => {
    const w = await world();
    const stolen = w.turns.rows.get(`${FIRM_B}/${CLIENT_1}/${PROVIDER}`)!;
    w.turns.rows.set(`${FIRM_A}/${CLIENT_1}/${PROVIDER}`, { ...stolen, firmId: FIRM_A });
    for (const [name, run] of every(w, A1)) await expect(run(), name).rejects.toMatchObject({ code: "NOT_CONNECTED" });
    expect(w.qb.calls).toEqual([]);
  });

  it("a mix-up inside the seal (another company's number and tokens under this client's name) is caught by the company check", async () => {
    const w = await world();
    const [mine, theirs] = [await keptFor(w, A1), await keptFor(w, B1)];
    // The company the owner confirmed stays on record; the number and the tokens are another's.
    const mixed: Kept = { v: 1, company: { ...mine.company, realmId: theirs.company.realmId }, tokens: theirs.tokens };
    await w.turns.store.save(await sealConnection(await w.deps.key, FIRM_A, CLIENT_1, PROVIDER, JSON.stringify(mixed)), "test");
    for (const [name, run] of every(w, A1)) await expect(run(), name).rejects.toMatchObject({ code: "NOT_CONNECTED", message: expect.stringContaining("not the one connected for this client") });
    expect(w.qb.entries(w.realmOf(B1))).toEqual([]);
    expect(new Set(w.qb.calls.map((c) => c.what))).toEqual(new Set([`companyinfo/${w.realmOf(B1)}`]));
  });

  it("this client's number with another company's token: QuickBooks refuses it, and nothing is read or posted", async () => {
    const w = await world();
    const [mine, theirs] = [await keptFor(w, A1), await keptFor(w, B1)];
    await w.turns.store.save(await sealConnection(await w.deps.key, FIRM_A, CLIENT_1, PROVIDER, JSON.stringify({ ...mine, tokens: theirs.tokens })), "test");
    for (const [name, run] of every(w, A1)) await expect(run(), name).rejects.toMatchObject({ code: "ACCESS_REVOKED" });
    for (const b of ALL) expect(w.qb.entries(w.realmOf(b))).toEqual([]);
  });

  it("no error names a company, a client or a token", async () => {
    const w = await world();
    w.qb.revokeAll();
    for (const b of [A1, { firmId: FIRM_A, clientId: "nobody" }]) for (const [, run] of every(w, b)) {
      const said = await run().then(() => "no error", (e: Error) => e.message);
      expect(said).not.toMatch(/9000\d|client-|firm-|made-up/);
    }
  });
});

// Assumed by Claude:
// - A company's CreateTime stands for the company. Two companies made in the same second would pass the check; QuickBooks' own refusal of another company's token stands behind it.
