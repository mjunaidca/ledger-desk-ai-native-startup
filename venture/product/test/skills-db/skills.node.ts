// Step 39: the skill tables' own walls, on a throwaway Postgres with every part a deploy adds. Made-up firms only.
// Client IDs repeat in both firms on purpose, so only the firm wall can tell them apart.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { connectRuleFrom, mayConnect } from "../../src/auth/connect-rule";
import { activityLog } from "../../src/controls/records";
import { setUpDatabase } from "../../src/db/dev-setup";
import { recordsOver, WORKER_ROLE_SQL } from "../../src/db/records-connection";
import type { Caller } from "../../src/dsor/types";
import { mayStillHear } from "../../src/mcp/deliver-in";
import { skillFiles, skillName } from "../../src/skills/compose";
import { skillStore } from "../../src/skills/store";
import { SHARED } from "../../src/skills/shared.generated";
import { generated } from "../../scripts/sync-skills.mjs";
import { freshLedger } from "../native/harness.mjs";

type Row = Record<string, unknown>;
const read = (p: string) => readFileSync(decodeURIComponent(new URL(`../../${p}`, import.meta.url).pathname), "utf8");
const LOGIN = `t_sk_${process.pid}`;
let d: Awaited<ReturnType<typeof freshLedger>>;
let records: ReturnType<typeof recordsOver>;
let store: ReturnType<typeof skillStore>;
const q = (t: string, p?: unknown[]): Promise<Row[]> => d.ownerPool.query(t, p).then((r: { rows: Row[] }) => r.rows);
const person = (userId: string, firmId = "firm-a"): Caller => ({ userId, firmId, roles: ["preparer"], kind: "human" });
const files = (words: string) => ({ "SKILL.md": words });
const names = async (p: Caller) => (await store.versions(p)).filter((v) => v.for.scope !== "shared").map((v) => `${v.name} v${v.version}`).sort();
const approve = async (firmId: string, who: string, name: string, version: number, allowed = true) => {
  const v = (await store.all(firmId)).find((s) => s.name === name && s.version === version)!;
  await store.record({ firmId, actor: who, action: "approve_skill", skill: name, version, fingerprint: v.fingerprint, allowed });
};
const logged = async (firmId: string, who: string) => (await activityLog(records).page(firmId, who, { everything: true }))!.rows.filter((r) => /skill|connect_rule/.test(r.what));

beforeAll(async () => {
  d = await freshLedger();
  await setUpDatabase(q, read, {}, { worker: `t_sw_${process.pid}`, auth: `t_sa_${process.pid}` });
  await q(`DROP ROLE IF EXISTS ${LOGIN}`);
  for (const s of WORKER_ROLE_SQL) await q(s.replaceAll("ledger_worker", LOGIN).replace("$PASSWORD", "'test-only-not-a-real-password'"));
  records = recordsOver(d.connectionStringFor(LOGIN));
  store = skillStore(records);
  for (const f of ["firm-a", "firm-b", "firm-c"]) {
    await q("INSERT INTO door_firms (firm_id, exception_limit) VALUES ($1, '100.00') ON CONFLICT DO NOTHING", [f]);
    let n = 0;
    for (const [u, r] of [["own", "owner"], ["rev", "reviewer"], ["prep", "preparer"]]) await q("INSERT INTO door_members (firm_id, user_id, roles, kind, position) VALUES ($1, $2, $3::text[], 'human', $4)", [f, `${u}-${f}`, [r], ++n]);
    for (const c of ["client-1", "client-2"]) await q("INSERT INTO door_clients (firm_id, client_id, settings) VALUES ($1, $2, '{\"adapter\":\"fake\"}')", [f, c]);
    for (const u of ["rev", "prep"]) await q("INSERT INTO door_assignments (firm_id, user_id, client_id) VALUES ($1, $2, 'client-1')", [f, `${u}-${f}`]);
  }
});
afterAll(async () => { await records?.close(); await d?.close(); });

describe("who an AI app that already listens may still hear for", () => {
  const F = "firm-h";
  const choose = (roles: string[]) => q("INSERT INTO firm_connect_rules (firm_id, roles, set_by) VALUES ($1, $2::text[], 'own-firm-h')", [F, roles]);
  beforeAll(async () => {
    await q("INSERT INTO door_firms (firm_id, exception_limit) VALUES ($1, '100.00')", [F]);
    for (const [i, [u, r, kind]] of [["own", "owner", "human"], ["rev", "reviewer", "human"], ["prep", "preparer", "human"], ["ai", "preparer", "ai"]].entries()) await q("INSERT INTO door_members (firm_id, user_id, roles, kind, position) VALUES ($1, $2, $3::text[], $4, $5)", [F, `${u}-${F}`, [r], kind, i + 1]);
    for (const c of ["client-1", "client-2"]) await q("INSERT INTO door_clients (firm_id, client_id, settings) VALUES ($1, $2, '{\"adapter\":\"fake\"}')", [F, c]);
    for (const u of ["rev", "ai"]) await q("INSERT INTO door_assignments (firm_id, user_id, client_id) VALUES ($1, $2, 'client-1')", [F, `${u}-${F}`]);
  });
  it("their own role and clients, until the owner takes their role out; the AI itself, another firm's person and a stranger never", async () => {
    expect(await mayStillHear(records, F, "rev-firm-h")).toEqual({ roles: ["reviewer"], clients: ["client-1"] });
    expect(await mayStillHear(records, F, "ai-firm-h")).toBeNull();
    expect(await mayStillHear(records, F, "rev-firm-a")).toBeNull();
    expect(await mayStillHear(records, F, "nobody")).toBeNull();
    await choose(["reviewer"]);
    expect(await mayStillHear(records, F, "prep-firm-h")).toBeNull();
    expect(await mayStillHear(records, F, "rev-firm-h")).not.toBeNull();
    await choose(["preparer"]);
    expect(await mayStillHear(records, F, "rev-firm-h")).toBeNull();
    // Only the newest choice counts.
    await choose(["reviewer", "preparer"]);
    expect(await mayStillHear(records, F, "rev-firm-h")).not.toBeNull();
  });
  it("it asks once, so a demotion can't land between who they are and what they may hear (Codex)", async () => {
    const asked: string[] = [];
    await mayStillHear({ tx: (firm, fn) => records.tx(firm, (x) => fn((t, p) => { asked.push(t); return x(t, p); })) }, F, "rev-firm-h");
    expect(asked).toHaveLength(1);
  });
});

describe("the firm's skills in the database", () => {
  it("a draft is served to nobody; the approved version is, to its firm and its client's people only", async () => {
    expect(await store.write("firm-a", "own-firm-a", { name: "our-way", clientId: null, files: files("one") })).toBe(1);
    await store.write("firm-a", "rev-firm-a", { name: "client-one", clientId: "client-1", files: files("c1") });
    await store.write("firm-a", "own-firm-a", { name: "client-two", clientId: "client-2", files: files("c2") });
    await store.write("firm-b", "own-firm-b", { name: "their-way", clientId: "client-1", files: files("b") });
    expect(await names(person("prep-firm-a"))).toEqual([]);
    for (const n of ["our-way", "client-one", "client-two"]) await approve("firm-a", "own-firm-a", n, 1);
    await approve("firm-b", "own-firm-b", "their-way", 1);
    expect(await names(person("prep-firm-a"))).toEqual(["client-one v1", "our-way v1"]);
    expect(await names(person("prep-firm-b", "firm-b"))).toEqual(["their-way v1"]);
    // Someone of firm A who also names firm B gets firm B's only as its member, and they are none.
    expect(await names(person("prep-firm-a", "firm-b"))).toEqual([]);
  });
  it("a new version waits for its own approval, and the older one goes on until then", async () => {
    expect(await store.write("firm-a", "own-firm-a", { name: "our-way", clientId: null, files: files("two") })).toBe(2);
    expect(await names(person("prep-firm-a"))).toContain("our-way v1");
    expect(await names(person("prep-firm-a"))).not.toContain("our-way v2");
  });
  it("what the page writes fits the database's rules, and two clients whose names come out the same are kept apart", async () => {
    const write = (c: string | null) => store.write("firm-c", "own-firm-c", { name: skillName(c), clientId: c, files: skillFiles(c, "Fuel is the van.") });
    for (const c of ["Joe's Cafe", "joe-s-cafe", "???"]) await q("INSERT INTO door_clients (firm_id, client_id, settings) VALUES ('firm-c', $1, '{\"adapter\":\"fake\"}')", [c]);
    expect([await write(null), await write("client-1"), await write("Joe's Cafe"), await write("???")]).toEqual([1, 1, 1, 1]);
    // src/api/skills.ts looks for these words to say so on the page.
    await expect(write("joe-s-cafe")).rejects.toThrow(/^SKILL_NAME_TAKEN/);
  });
  it("only the owner approves, a refusal is kept, and pressing twice approves once", async () => {
    await approve("firm-a", "rev-firm-a", "our-way", 2, false);
    // The code said yes but the database does not: nothing is approved and it is not reported as done.
    await expect(approve("firm-a", "rev-firm-a", "our-way", 2, true)).rejects.toThrow(/not kept: not_owner/);
    await store.record({ firmId: "firm-a", actor: "own-firm-a", action: "approve_skill", skill: "our-way", version: 2, fingerprint: "0".repeat(64), allowed: false });
    expect(await names(person("prep-firm-a"))).not.toContain("our-way v2");
    await approve("firm-a", "own-firm-a", "our-way", 2);
    await approve("firm-a", "own-firm-a", "our-way", 2);
    const rows = (await logged("firm-a", "own-firm-a")).filter((r) => r.about === "our-way v2");
    expect(rows.map((r) => [r.what, r.who, r.what === "skill_refused" ? r.detail : null]).reverse()).toEqual([["skill_written", "own-firm-a", null], ["skill_refused", "rev-firm-a", "not_owner"], ["skill_refused", "rev-firm-a", "not_owner"], ["skill_refused", "own-firm-a", "changed"], ["skill_approved", "own-firm-a", null]]);
    // A stranger can't fill the firm's log.
    await store.record({ firmId: "firm-a", actor: "own-firm-b", action: "approve_skill", skill: "our-way", version: 1, fingerprint: "0".repeat(64), allowed: false });
    expect((await logged("firm-a", "own-firm-a")).some((r) => r.who === "own-firm-b")).toBe(false);
  });
  it("a skill taken back stops at once, and no older version returns in its place", async () => {
    expect(await store.withdraw("firm-a", "rev-firm-a", "our-way")).toBe("not_owner");
    expect(await store.withdraw("firm-a", "own-firm-a", "our-way")).toBe("withdrawn");
    expect(await names(person("prep-firm-a"))).toEqual(["client-one v1"]);
  });
  it("a stale yes does nothing: not to a version taken back, nor to one older than the approved one", async () => {
    await expect(approve("firm-a", "own-firm-a", "our-way", 2)).rejects.toThrow(/not kept: old/);
    const w = (words: string) => store.write("firm-b", "own-firm-b", { name: "stale", clientId: null, files: files(words) });
    expect([await w("one"), await w("two")]).toEqual([1, 2]);
    await approve("firm-b", "own-firm-b", "stale", 2);
    await expect(approve("firm-b", "own-firm-b", "stale", 1)).rejects.toThrow(/not kept: old/);
    expect(await names(person("prep-firm-b", "firm-b"))).toContain("stale v2");
  });
  it("the same words sent twice are one draft, but words taken back may be written again", async () => {
    const w = (words: string) => store.write("firm-b", "own-firm-b", { name: "twice", clientId: null, files: files(words) });
    expect([await w("same"), await w("same"), await w("other")]).toEqual([1, 1, 2]);
    expect((await logged("firm-b", "own-firm-b")).filter((r) => r.what === "skill_written" && String(r.about).startsWith("twice"))).toHaveLength(2);
    await store.withdraw("firm-b", "own-firm-b", "twice");
    expect(await w("other")).toBe(3);
  });
  it("a writer who waited is checked again after the wait, so one who lost the role meanwhile writes nothing", async () => {
    const c = await d.ownerPool.connect();
    try {
      await c.query("BEGIN");
      await c.query("SELECT pg_advisory_xact_lock(hashtextextended('firm_skills:firm-c:late', 0))");
      const late = store.write("firm-c", "own-firm-c", { name: "late", clientId: null, files: files("x") }).then(() => "written", (e: Error) => e.message);
      await new Promise((ok) => setTimeout(ok, 400));
      await q("UPDATE door_members SET roles = '{preparer}' WHERE firm_id = 'firm-c' AND user_id = 'own-firm-c'");
      await c.query("COMMIT");
      expect(await late).toMatch(/SKILL_NOT_ALLOWED/);
    } finally { c.release(); await q("UPDATE door_members SET roles = '{owner}' WHERE firm_id = 'firm-c' AND user_id = 'own-firm-c'"); }
  });
  it("someone taken off a client loses its skill on the next request", async () => {
    await q("DELETE FROM door_assignments WHERE firm_id = 'firm-a' AND user_id = 'prep-firm-a'");
    expect(await names(person("prep-firm-a"))).toEqual([]);
  });
  it("a preparer writes none, a reviewer only for their clients, a name keeps its client, and ours can't be taken", async () => {
    const w = (who: string, name: string, clientId: string | null) => store.write("firm-a", who, { name, clientId, files: files("x") });
    await expect(w("prep-firm-a", "mine", null)).rejects.toThrow(/SKILL_NOT_ALLOWED/);
    await expect(w("rev-firm-a", "mine", "client-2")).rejects.toThrow(/SKILL_NOT_ALLOWED/);
    await expect(w("own-firm-a", "client-one", null)).rejects.toThrow(/SKILL_NAME_TAKEN/);
    await expect(w("own-firm-a", "ledger-desk-month-close", null)).rejects.toThrow(/check constraint/);
  });
  it("two versions written at the same moment are both kept", async () => {
    const other = recordsOver(d.connectionStringFor(LOGIN));
    try {
      let second: Promise<number | Error> | undefined;
      // The second is asked for while the first is still open, so it must wait and then take the next number.
      const first = await records.tx<Row[]>("firm-b", async (x) => {
        const r = await x("SELECT skill_write('own-firm-b', 'race', NULL, $1::jsonb) AS v", [JSON.stringify(files("a"))]);
        second = skillStore(other).write("firm-b", "own-firm-b", { name: "race", clientId: null, files: files("b") }).catch((e: Error) => e);
        await new Promise((ok) => setTimeout(ok, 400));
        return r;
      });
      expect([first[0]!.v, await second]).toEqual([1, 2]);
    } finally { await other.close(); }
  });
  it("the Worker's own role can't write, change or delete a row behind the functions' back", async () => {
    for (const t of ["INSERT INTO firm_skill_approvals (firm_id, name, version, fingerprint, approved_by) SELECT firm_id, name, version, fingerprint, 'x' FROM firm_skills", "UPDATE firm_skills SET files = files", "DELETE FROM firm_skill_withdrawals", "INSERT INTO firm_connect_rules (firm_id, roles, set_by) VALUES ('firm-a', '{}', 'x')"]) {
      await expect(records.tx("firm-a", (x) => x(t))).rejects.toThrow(/permission denied/);
    }
    await expect(q("UPDATE firm_skills SET written_by = 'x'")).rejects.toThrow(/IMMUTABLE/);
  });
});

describe("the skills page is read in one look", () => {
  const seen = async (who: string, firm = "firm-c") => { const p = await store.page(firm, who); return p && { roles: p.roles, clients: p.clients, about: [...new Set(p.skills.map((v) => (v.for.scope === "client" ? v.for.clientId : v.for.scope)))].sort() }; };
  it("an owner gets every client and the rules about them, a reviewer only their own, someone else nothing", async () => {
    expect(await seen("own-firm-c")).toEqual({ roles: ["owner"], clients: ["???", "Joe's Cafe", "client-1", "client-2", "joe-s-cafe"].sort(), about: ["???", "Joe's Cafe", "client-1", "firm"].sort() });
    expect(await seen("rev-firm-c")).toEqual({ roles: ["reviewer"], clients: ["client-1"], about: ["client-1", "firm"] });
    expect(await seen("own-firm-a")).toBeNull();
    expect(await seen("own-firm-c", "firm-b")).toBeNull();
  });
  it("it asks once, so nothing can change between who they are and what they see", async () => {
    const asked: string[] = [];
    const counting = skillStore({ tx: (firm, fn) => records.tx(firm, (x) => fn((t, p) => { asked.push(t); return x(t, p); })) });
    await counting.page("firm-c", "own-firm-c");
    expect(asked).toHaveLength(1);
  });
  it("one page's skills are the same as the whole list's, newest first, with their approval", async () => {
    const [one, all] = [(await store.page("firm-a", "own-firm-a"))!.skills, await store.all("firm-a")];
    const plain = (l: typeof all) => l.map((v) => ({ ...v, approved: v.approved && { ...v.approved, at: new Date(v.approved.at).getTime() } }));
    expect(one.length).toBeGreaterThan(2);
    // The list's time is kept to the second only.
    const seconds = (l: ReturnType<typeof plain>) => l.map((v) => ({ ...v, approved: v.approved && { ...v.approved, at: Math.floor(v.approved.at / 1000) } }));
    expect(seconds(plain(one))).toEqual(seconds(plain(all)));
  });
});

describe("who may connect", () => {
  const rule = async (firm: string) => connectRuleFrom((await records.tx<Row[]>(firm, (x) => x("SELECT connect_rule_of($1) AS r", [firm])))[0]?.r);
  it("nothing chosen lets every member; the owner's newest choice counts, for their firm only", async () => {
    expect(mayConnect(await rule("firm-a"), ["preparer"])).toBe(true);
    expect(await store.setConnectRule("firm-a", "rev-firm-a", ["reviewer"], null)).toBe("not_owner");
    expect(await store.setConnectRule("firm-a", "own-firm-a", ["preparer", "client"], null)).toBe("set");
    for (const _ of [1, 2]) expect(await store.setConnectRule("firm-a", "own-firm-a", ["reviewer"], ["client", "preparer"])).toBe("set");
    expect(await rule("firm-a")).toEqual({ roles: ["reviewer"] });
    expect(mayConnect(await rule("firm-a"), ["preparer"])).toBe(false);
    expect(await rule("firm-b")).toBeNull();
    await store.setConnectRule("firm-c", "own-firm-c", [], null);
    expect(mayConnect(await rule("firm-c"), ["owner"])).toBe(false);
    expect((await logged("firm-a", "own-firm-a")).filter((r) => r.what === "connect_rule_set").map((r) => r.detail)).toEqual(["reviewer", "preparer, client"]);
  });
  it("a choice made while looking at an older rule changes nothing; one made on the rule there is now counts", async () => {
    // Now ["reviewer"], from the test above. This owner's page still shows that everyone may.
    expect(await store.setConnectRule("firm-a", "own-firm-a", ["owner", "reviewer"], null)).toBe("changed");
    expect(await rule("firm-a")).toEqual({ roles: ["reviewer"] });
  });
  it("of two owners' pages saving at the same moment from the same rule, one counts and the other is told", async () => {
    const other = recordsOver(d.connectionStringFor(LOGIN));
    try {
      let second: Promise<string> | undefined;
      // The second save arrives after the first has looked at the rule and before it writes. It must wait its turn.
      const first = skillStore({ tx: (firm, fn) => records.tx(firm, (x) => fn(async (t, p) => {
        const rows = await x(t, p);
        if (t.includes("connect_rule_of")) { second = skillStore(other).setConnectRule("firm-b", "own-firm-b", ["owner", "admin"], null); await new Promise((r) => setTimeout(r, 300)); }
        return rows;
      })) });
      expect(await first.setConnectRule("firm-b", "own-firm-b", ["owner"], null)).toBe("set");
      expect(await second).toBe("changed");
      expect(await rule("firm-b")).toEqual({ roles: ["owner"] });
    } finally { await other.close(); }
  });
  it("sign-in's role may ask for one firm's rule, and can't read the tables", async () => {
    const c = await d.ownerPool.connect();
    try {
      await c.query("BEGIN; SET LOCAL ROLE ledger_auth");
      expect((await c.query("SELECT connect_rule_of('firm-a') AS r")).rows[0].r).toEqual(["reviewer"]);
      await expect(c.query("SELECT * FROM firm_skills")).rejects.toThrow(/permission denied/);
    } finally { await c.query("ROLLBACK"); c.release(); }
  });
});

it("the shared skills in the code are the ones in venture/skills, word for word", () => {
  expect(read("src/skills/shared.generated.ts")).toBe(generated());
  expect(SHARED.map((s) => s.name)).toContain("ledger-desk-month-close");
});

// Assumed by Claude: None.
