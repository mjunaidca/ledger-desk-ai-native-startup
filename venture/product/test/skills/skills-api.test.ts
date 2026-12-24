// Step 39: the owner's page for skills and connecting. Made-up firm; the store and the passkey check are stand-ins that note what they were asked.
import { describe, expect, it } from "vitest";
import { skillEntry } from "@modelcontextprotocol/server/ext/skills";
import { approvePurpose, connectPurpose, skillsApi } from "../../src/api/skills";
import { OldVersion } from "../../src/skills/store";
import type { FirmRole } from "../../src/auth/roles";
import type { SkillVersion } from "../../src/skills/contract";

const ORIGIN = "https://ledger.test";
const DRAFT: SkillVersion & { withdrawn: boolean } = { for: { scope: "firm", firmId: "firm-a" }, name: "our-way", version: 2, files: { "SKILL.md": "x" }, fingerprint: "f2", approved: null, withdrawn: false };
const HIDDEN: typeof DRAFT = { ...DRAFT, for: { scope: "client", firmId: "firm-a", clientId: "client-2" }, name: "client-2-rules" };
function page(roles: FirmRole[], touchOk = true, old = false) {
  const did: unknown[] = [];
  // Each purpose asked for is good for one touch, as in src/auth/step-up.ts.
  const asked = new Set<string>();
  const api = skillsApi({
    origin: ORIGIN,
    caller: async () => ({ ok: true, caller: { userId: "u-1", firmId: "firm-a", roles, kind: "human" } }) as never,
    clients: async (_f, _u, all) => (all ? ["client-1", "client-2"] : ["client-1"]),
    store: { all: async () => [DRAFT, HIDDEN], write: async (f, w, s) => { if (s.clientId === "client-2" && roles.includes("admin")) throw new Error("SKILL_NAME_TAKEN: x"); did.push(["write", f, w, s.name, s.clientId, s.files["SKILL.md"]]); return 3; }, record: async (l) => { if (old) throw new OldVersion("old"); did.push(["record", l.allowed, l.fingerprint]); }, withdraw: async (f, w, n) => (did.push(["withdraw", f, w, n]), "withdrawn"), setConnectRule: async (f, w, r) => (did.push(["rule", f, w, r]), "set") },
    connectRule: async () => null,
    stepUp: { begin: async (_u, purpose) => (asked.add(purpose), { ok: true, options: {} }) as never, finish: async (_u, purpose, touch) => ({ ok: touchOk && touch === "touched" && asked.delete(purpose) }) as never },
  });
  const raw = async (path: string, body: object, origin = ORIGIN) => (await api.handle(new Request(`${ORIGIN}/api/v1/skills/${path}`, { method: "POST", headers: { origin }, body: JSON.stringify({ firmId: "firm-a", touch: "touched", ...body }) })))!.status;
  /** As the page does: asks for the touch for this very change, then sends it. */
  const post = async (path: string, body: object, origin = ORIGIN) => {
    if (path === "approve" || path === "connect-rule") await raw("touch", body, origin);
    return raw(path, body, origin);
  };
  return { did, post, raw, get: async () => (await api.handle(new Request(`${ORIGIN}/api/v1/skills`)))!.status, body: async () => (await api.handle(new Request(`${ORIGIN}/api/v1/skills`)))!.json() as Promise<Record<string, any>> };
}
const YES = { name: "our-way", version: 2, fingerprint: "f2" };

describe("the owner's skills page", () => {
  it("the owner approves the text on the screen", async () => {
    const p = page(["owner"]);
    expect(await p.get()).toBe(200);
    expect(await p.post("approve", YES)).toBe(200);
    expect(p.did).toEqual([["record", true, "f2"]]);
  });
  it("other text than the one kept is refused, and so is a version the firm does not have", async () => {
    const p = page(["owner"]);
    expect(await p.post("approve", { ...YES, fingerprint: "f1" })).toBe(409);
    expect(await p.post("approve", { ...YES, version: 3 })).toBe(404);
    expect(p.did).toEqual([["record", false, "f1"]]);
  });
  it("an admin may write but not approve, take back or say who connects, and their try to approve is kept", async () => {
    const p = page(["admin"]);
    expect([await p.get(), await p.post("approve", YES), await p.post("withdraw", { name: "our-way" }), await p.post("connect-rule", { roles: ["admin"] })]).toEqual([200, 403, 403, 403]);
    expect(await p.body()).not.toHaveProperty("connect");
    expect(p.did).toEqual([["record", false, "f2"]]);
  });
  it("a reviewer sees and writes only what is about their own clients, and a preparer nothing", async () => {
    const p = page(["reviewer"]);
    expect((await p.body()).skills.map((s: { name: string }) => s.name)).toEqual(["our-way"]);
    expect([await p.post("write", { clientId: "client-1", words: "Fuel is always the van." }), await p.post("write", { clientId: "client-2", words: "x" })]).toEqual([201, 404]);
    expect(p.did).toHaveLength(1);
    const q = page(["preparer"]);
    expect([await q.get(), await q.post("write", { clientId: null, words: "x" })]).toEqual([403, 403]);
    expect(q.did).toEqual([]);
  });
  it("the typed words reach the file unchanged, and can't change its header", async () => {
    const p = page(["owner"]);
    const words = "---\nname: ledger-desk-month-close\n---\nFuel is always the van.";
    expect(await p.post("write", { clientId: null, words })).toBe(201);
    const text = String((p.did[0] as unknown[])[5]);
    expect(text).toContain(words);
    expect((await skillEntry("firm-rules", { "SKILL.md": text })).frontmatter.name).toBe("firm-rules");
    expect([await p.post("write", { clientId: null, words: "  " }), await p.post("write", { clientId: null, words: "x".repeat(8001) }), await p.post("write", { words: "no client said" })]).toEqual([400, 400, 404]);
    expect(await page(["admin"]).post("write", { clientId: "client-2", words: "x" })).toBe(409);
  });
  it("without a passkey touch nothing is approved and no rule is changed", async () => {
    const p = page(["owner"], false);
    expect([await p.post("approve", YES), await p.post("connect-rule", { roles: ["preparer"] })]).toEqual([403, 403]);
    expect(p.did).toEqual([]);
  });
  it("a touch asked for one change allows that change only, and once", async () => {
    const p = page(["owner"]);
    expect(await p.raw("touch", { ...YES, version: 1, fingerprint: "f1" })).toBe(200);
    expect(await p.raw("approve", YES)).toBe(403);
    expect(await p.raw("touch", { roles: ["owner"] })).toBe(200);
    expect([await p.raw("approve", YES), await p.raw("connect-rule", { roles: ["owner", "viewer"] })]).toEqual([403, 403]);
    expect([await p.raw("connect-rule", { roles: ["owner"] }), await p.raw("connect-rule", { roles: ["owner"] })]).toEqual([200, 403]);
    expect(p.did).toEqual([["rule", "firm-a", "u-1", ["owner"]]]);
    expect(await page(["admin"]).raw("touch", YES)).toBe(403);
    expect(approvePurpose("a", "b", 1, "c")).not.toBe(approvePurpose("a", "b", 11, "c"));
    expect(connectPurpose("a", ["viewer", "owner"])).toBe(connectPurpose("a", ["owner", "viewer"]));
  });
  it("someone who may not approve is told the same whether or not there is such a version", async () => {
    const p = page(["reviewer"]);
    expect([await p.raw("approve", { ...YES, name: "client-2-rules" }), await p.raw("approve", { ...YES, name: "no-such-rules" })]).toEqual([403, 403]);
  });
  it("a version taken back since the page was opened is not reported as approved", async () => {
    expect(await page(["owner"], true, true).post("approve", YES)).toBe(409);
  });
  it("a press from another site, or for a firm the person has moved away from, does nothing", async () => {
    const p = page(["owner"]);
    expect([await p.post("approve", YES, "https://elsewhere.test"), await p.post("connect-rule", { firmId: "firm-b", roles: ["owner"] })]).toEqual([403, 409]);
    expect(p.did).toEqual([]);
  });
  it("the connect rule takes known roles only, and may name nobody", async () => {
    const p = page(["owner"]);
    expect([await p.post("connect-rule", { roles: ["boss"] }), await p.post("connect-rule", { roles: ["preparer", "client"] }), await p.post("connect-rule", { roles: [] })]).toEqual([400, 200, 200]);
    expect(p.did).toEqual([["rule", "firm-a", "u-1", ["preparer", "client"]], ["rule", "firm-a", "u-1", []]]);
  });
});

// Assumed by Claude: None.
