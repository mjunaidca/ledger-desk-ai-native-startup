// A signature is for the balance in the books it was proved on. If the client's settings name other books by the time
// the reviewer presses, the same figure there proves nothing: nothing is signed, and the balance is proved again first.
// Written before the guard. Everything is made up.
import { describe, expect, it } from "vitest";
import { signLink } from "../../src/approval/link";
import { chooseAdapter, exportFileFrom, fakeAdapter, spreadsheetExportAdapter } from "../../src/dsor/adapters";
import { createDoor } from "../../src/dsor/door";
import { fingerprintOf } from "../../src/dsor/money";
import { memoryStore } from "../../src/dsor/store";
import type { AdapterName } from "../../src/dsor/types";
import { proveMonth, recheckWorkpaper } from "../../src/prove/prove";
import { AI, agreeingDocuments, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, REVIEWER, RULES } from "../kit";

const M = { clientId: CLIENT_1, month: MONTH };
const seedWith = (adapter: AdapterName) => {
  const seed = firmSeed(FIRM_A);
  return { ...seed, clients: seed.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, adapter } : c)) };
};
/** One client whose ledger and export show the very same balances, with one balance proved on the ledger. */
async function desk() {
  const store = memoryStore();
  await store.seed(seedWith("fake"));
  const seed = booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 });
  const [ledger, sheet] = [fakeAdapter([seed]), spreadsheetExportAdapter([exportFileFrom(seed)])];
  const now = () => NOW;
  const door = createDoor({ store, adapterFor: chooseAdapter({ fake: () => ledger, "spreadsheet-export": () => sheet }), rules: RULES, linkSecret: LINK_SECRET, now });
  const deps = { door, store, rulebookVersion: RULES.version, now };
  const paper = (await proveMonth(deps, AI, { ...M, documents: agreeingDocuments() })).workpapers.find((p) => p.status === "proved")!;
  const payloadHashes = { [paper.id]: await fingerprintOf({ recon: paper.recon, account: paper.account, bookBalance: paper.bookBalance, document: paper.document?.fingerprint ?? "", difference: paper.difference }) };
  const token = await signLink({ reviewerId: REVIEWER.userId, firmId: FIRM_A, ...M, target: { kind: "workpapers" }, payloadHash: await fingerprintOf(payloadHashes), expiresAt: NOW.getTime() + 60_000 }, LINK_SECRET);
  return {
    paper,
    moveTo: (adapter: AdapterName) => store.seed(seedWith(adapter)),
    sign: () => door.signWorkpaper(REVIEWER, { workpaperId: paper.id, channel: { kind: "signed_link", token }, payloadHashes }),
    recheck: () => recheckWorkpaper(deps, AI, { workpaperId: paper.id }),
    kept: async () => (await store.workpaper(FIRM_A, paper.id))!,
  };
}

describe("a balance is signed on the books it was proved on", () => {
  it("the client moved to other books that show the same figure: nothing is signed", async () => {
    const d = await desk();
    await d.moveTo("spreadsheet-export");
    expect(await d.sign()).toMatchObject({ ok: false, code: "STALE_STATE" });
    expect((await d.kept()).signedBy).toBeUndefined();
  });
  it("the month's own check marks it, so the balance is proved again on the new books", async () => {
    const d = await desk();
    await d.moveTo("spreadsheet-export");
    expect((await d.recheck()).booksMoved).toBe(true);
  });
  it("on the same books it is signed, and the check marks nothing", async () => {
    const d = await desk();
    expect((await d.recheck()).booksMoved).toBe(false);
    expect((await d.sign()).ok).toBe(true);
    expect((await d.kept()).signedBy).toBe(REVIEWER.userId);
  });
});

// Assumed by Claude:
// - No screen changes a client's books yet; the setting is changed here as a later connect page would change it.
