// Step 26: the import's one database function (src/import/schema.sql), in a real PostgreSQL 17.
// The founder's risks (20 December 2026): (a) the same file imported twice; (b) one firm's file lands in another
// firm's client; (c) Copperleaf's chart is treated as approved too early; (e) a big file runs out of CPU partway
// through (all or nothing). Plus the founder's condition: never an edit to the database by hand.
import { readdirSync, readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { PARTS, setUpDatabase } from "../../src/db/dev-setup";
import { chooseAdapter, nativeLedgerAdapter } from "../../src/dsor/adapters";
import { createDoor } from "../../src/dsor/door";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import type { Caller } from "../../src/dsor/types";
import { proveMonth } from "../../src/prove/prove";
import { admittedRules } from "../../src/rules/admitted";
import { importSettings, loadImport, type ImportLoad } from "../../src/import/load";
import { checkImport, type CheckedImport, type ImportFile } from "../../src/import/package";
import { realFirmWorld } from "../../src/month/real-firm";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
afterEach(async () => {
  for (const d of open.splice(0)) await d.close();
});
const read = (path: string) => readFileSync(decodeURIComponent(new URL(`../../${path}`, import.meta.url).pathname), "utf8");
const DIR = decodeURIComponent(new URL("../../../evidence/rehearsals/copperleaf/october-2026/", import.meta.url).pathname);
const COPPERLEAF: ImportFile[] = readdirSync(DIR)
  .filter((n) => n.endsWith(".csv"))
  .map((name) => ({ name, text: readFileSync(`${DIR}${name}`, "utf8") }));
const texts = (files: ImportFile[]) => new Map(files.map((f) => [f.name, f.text]));
const FIRM = "org-import-a";
const OTHER = "org-import-b";

async function checked(files: ImportFile[] = COPPERLEAF): Promise<CheckedImport> {
  const r = await checkImport(files, "2026-10");
  if (!r.ok) throw new Error(r.problems.join(" / "));
  return r.checked;
}
const load = async (over: Partial<ImportLoad> = {}, files = COPPERLEAF): Promise<ImportLoad> => ({ clientId: "copperleaf", clientName: "Copperleaf Supply (synthetic)", reviewerUserId: "u-rev", checked: await checked(files), ...over });

async function twoFirms() {
  const d = await freshLedger();
  open.push(d);
  const q = (text: string, params?: unknown[]) => d.ownerPool.query(text, params).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
  await setUpDatabase(q, read, {}, { worker: `t_w_${process.pid}`, auth: `t_a_${process.pid}` });
  const now = new Date().toISOString();
  for (const [id, email] of [["u-owner", "o@example.test"], ["u-rev", "r@example.test"], ["u-prep", "p@example.test"], ["u-view", "v@example.test"], ["u-b-prep", "bp@example.test"], ["u-b-rev", "br@example.test"]]) {
    await q(`INSERT INTO "user" (id, name, email, "emailVerified", "createdAt", "updatedAt") VALUES ($1, $1, $2, false, $3, $3)`, [id, email, now]);
  }
  await q(`INSERT INTO organization (id, name, slug, "createdAt") VALUES ($1, 'Import Firm A', 'import-a', $3), ($2, 'Import Firm B', 'import-b', $3)`, [FIRM, OTHER, now]);
  const members: Array<[string, string, string, string]> = [["m1", FIRM, "u-owner", "owner"], ["m2", FIRM, "u-rev", "reviewer"], ["m3", FIRM, "u-prep", "preparer"], ["m4", FIRM, "u-view", "viewer"], ["m5", OTHER, "u-b-prep", "preparer"], ["m6", OTHER, "u-b-rev", "reviewer"]];
  for (const [id, org, user, role] of members) {
    await q(`INSERT INTO member (id, "organizationId", "userId", role, "createdAt") VALUES ($1, $2, $3, $4, $5)`, [id, org, user, role, now]);
  }
  const counts = async (firm: string) =>
    (await q(`SELECT (SELECT count(*) FROM door_clients WHERE firm_id = $1)::int AS clients, (SELECT count(*) FROM door_imports WHERE firm_id = $1)::int AS imports,
                     (SELECT count(*) FROM ledger_lines WHERE firm_id = $1)::int AS lines, (SELECT count(*) FROM door_assignments WHERE firm_id = $1)::int AS assignments`, [firm]))[0];
  return { d, q, counts };
}

describe("bringing Copperleaf's October in (synthetic)", () => {
  it("a preparer loads the whole package as a new client: who and when are the database's, and the month proves against the package's statements", async () => {
    const { d, q } = await twoFirms();
    const l = await load();
    expect(await loadImport(d.records, FIRM, "u-prep", l, texts(COPPERLEAF))).toEqual({ ok: true });
    expect(await q("SELECT month, status FROM ledger_periods WHERE firm_id = $1 AND client_id = 'copperleaf' ORDER BY month", [FIRM])).toEqual([
      { month: "2026-09", status: "closed" },
      { month: "2026-10", status: "open" },
    ]);
    expect((await q("SELECT count(*)::int AS n, sum(amount)::text AS total FROM ledger_lines WHERE firm_id = $1 AND client_id = 'copperleaf'", [FIRM]))[0]).toEqual({ n: 287 + l.checked.rows.entries[0]!.lines.length, total: "0.00" });
    const [imp] = await q("SELECT client_id, month, package_sha256, imported_by, jsonb_array_length(files) AS files FROM door_imports WHERE firm_id = $1", [FIRM]);
    expect(imp).toEqual({ client_id: "copperleaf", month: "2026-10", package_sha256: l.checked.packageSha256, imported_by: "u-prep", files: 17 });
    const settings = ((await q("SELECT settings FROM door_clients WHERE firm_id = $1 AND client_id = 'copperleaf'", [FIRM]))[0] as { settings: { import: { by: string; at: string; fingerprint: string } } }).settings;
    expect(settings.import).toEqual({ fingerprint: `sha256:${l.checked.packageSha256}`, month: "2026-10", by: "u-prep", at: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/), files: expect.any(Array), flags: l.checked.flags, totals: l.checked.totals });
    expect((await q("SELECT user_id FROM door_assignments WHERE firm_id = $1 AND client_id = 'copperleaf' ORDER BY user_id", [FIRM])).map((r: Record<string, unknown>) => r.user_id)).toEqual(["ai-copperleaf", "u-prep", "u-rev"]);
    const w = await realFirmWorld(d.records, { firmId: FIRM, clientId: "copperleaf", month: "2026-10" }, { linkSecret: "test-only-link-secret-0123456789abcdef", budgetUsd: "1.00", nowMs: Date.now() });
    expect(w.ok && w.world.reviewer.userId).toBe("u-rev");
    const r01 = w.ok ? w.world.documents.copperleaf?.find((x) => x.recon === "R01") : undefined;
    expect(r01 && { balance: r01.balance, fingerprint: r01.fingerprint, pulledAt: r01.pulledAt }).toEqual({ balance: "745092.88", fingerprint: `sha256:${l.checked.files.find((f) => f.name === "bank-statement.csv")!.sha256}`, pulledAt: settings.import.at });
  });

  it("who, when, the month and the fingerprint are the database's own, whatever the settings sent say", async () => {
    const { d, q } = await twoFirms();
    const l = await load();
    const pkg = { month: "2026-10", sha256: l.checked.packageSha256, files: l.checked.files.map((f) => ({ ...f, repeatable: f.kind === "chart" })) };
    const forged = { ...importSettings(l), import: { by: "u-someone-else", at: "2000-01-01T00:00:00.000Z", fingerprint: `sha256:${"0".repeat(64)}`, month: "1999-01", flags: ["kept"] } };
    await d.records.tx(FIRM, async (tq) => {
      await tq("SELECT set_config('app.user_id', 'u-prep', true)");
      await tq("SELECT import_client_month($1, $2, $3::jsonb, $4::jsonb, $5::jsonb)", ["copperleaf", "u-rev", JSON.stringify(pkg), JSON.stringify(l.checked.rows), JSON.stringify(forged)]);
    });
    const settings = ((await q("SELECT settings FROM door_clients WHERE firm_id = $1 AND client_id = 'copperleaf'", [FIRM]))[0] as { settings: { import: Record<string, unknown> } }).settings;
    expect(settings.import).toMatchObject({ by: "u-prep", fingerprint: `sha256:${l.checked.packageSha256}`, month: "2026-10", flags: ["kept"] });
    expect(Date.now() - Date.parse(String(settings.import.at))).toBeLessThan(60_000);
  });

  it("only a human owner, admin or preparer may: a reviewer alone or a viewer is refused, and nothing is kept", async () => {
    const { d, counts } = await twoFirms();
    const before = await counts(FIRM);
    expect((await loadImport(d.records, FIRM, "u-view", await load(), texts(COPPERLEAF))).ok && "loaded").toBe(false);
    expect(await loadImport(d.records, FIRM, "u-rev", await load(), texts(COPPERLEAF))).toMatchObject({ ok: false, code: "NOT_ALLOWED" });
    expect(await counts(FIRM)).toEqual(before);
  });

  it("the reviewer named must be a reviewer of this firm; a client ID must be new and not a sample's", async () => {
    const { d } = await twoFirms();
    expect(await loadImport(d.records, FIRM, "u-prep", await load({ reviewerUserId: "u-b-rev" }), texts(COPPERLEAF))).toMatchObject({ ok: false, code: "NO_REVIEWER" });
    expect(await loadImport(d.records, FIRM, "u-prep", await load({ reviewerUserId: "u-view" }), texts(COPPERLEAF))).toMatchObject({ ok: false, code: "NO_REVIEWER" });
    expect(await loadImport(d.records, FIRM, "u-prep", await load({ clientId: "mock_sample" }), texts(COPPERLEAF))).toMatchObject({ ok: false, code: "BAD_CLIENT" });
  });
});

describe("risk (a): the same file imported twice", () => {
  it("the same package is refused a second time, under any client ID, and nothing more is kept", async () => {
    const { d, counts } = await twoFirms();
    expect((await loadImport(d.records, FIRM, "u-prep", await load(), texts(COPPERLEAF))).ok).toBe(true);
    const after = await counts(FIRM);
    expect(await loadImport(d.records, FIRM, "u-prep", await load(), texts(COPPERLEAF))).toMatchObject({ ok: false, code: "PACKAGE_SEEN", message: expect.stringMatching(/^This package was already brought in \(\d{4}-\d{2}-\d{2}\)\. Nothing was changed\.$/) });
    expect(await loadImport(d.records, FIRM, "u-owner", await load({ clientId: "copperleaf_again" }), texts(COPPERLEAF))).toMatchObject({ ok: false, code: "PACKAGE_SEEN" });
    expect(await counts(FIRM)).toEqual(after);
  });

  it("one file already brought in, inside an otherwise new package, refuses the whole package and names the file", async () => {
    const { d, counts } = await twoFirms();
    expect((await loadImport(d.records, FIRM, "u-prep", await load(), texts(COPPERLEAF))).ok).toBe(true);
    const after = await counts(FIRM);
    // A new package: one list changed, the same bank statement as before.
    const files = COPPERLEAF.map((f) => (f.name === "pending-ask-owner.csv" ? { ...f, text: `${f.text}\n` } : f));
    expect(await loadImport(d.records, FIRM, "u-prep", await load({ clientId: "copperleaf_two" }, files), texts(files))).toMatchObject({ ok: false, code: "FILE_SEEN", message: expect.stringMatching(/\.csv was already brought in, in an earlier package/) });
    expect(await counts(FIRM)).toEqual(after);
  });

  it("a client already in the firm is never overwritten by a package", async () => {
    const { d, q } = await twoFirms();
    await q("INSERT INTO door_clients (firm_id, client_id, settings) VALUES ($1, 'copperleaf', '{\"adapter\":\"native-postgres\",\"knownVendors\":[]}')", [FIRM]);
    expect(await loadImport(d.records, FIRM, "u-prep", await load(), texts(COPPERLEAF))).toMatchObject({ ok: false, code: "CLIENT_EXISTS" });
    expect(await q("SELECT count(*)::int AS n FROM ledger_lines WHERE firm_id = $1", [FIRM])).toEqual([{ n: 0 }]);
    expect(await q("SELECT count(*)::int AS n FROM door_imports WHERE firm_id = $1", [FIRM])).toEqual([{ n: 0 }]);
  });
});

describe("risk (b): one firm's file lands in another firm's client", () => {
  it("the firm is the transaction's: firm B's own Copperleaf is its own, and firm A's rows are untouched and unseen", async () => {
    const { d, q, counts } = await twoFirms();
    expect((await loadImport(d.records, FIRM, "u-prep", await load(), texts(COPPERLEAF))).ok).toBe(true);
    const a = await counts(FIRM);
    // The same package, in firm B, by firm B's preparer naming firm B's reviewer: a separate client in firm B's wall.
    expect(await loadImport(d.records, OTHER, "u-b-prep", await load({ reviewerUserId: "u-b-rev" }), texts(COPPERLEAF))).toEqual({ ok: true });
    expect(await counts(FIRM)).toEqual(a);
    // Firm B, as the Worker's own role, sees only its own import.
    const seen = await d.records.tx(OTHER, (tq) => tq("SELECT firm_id, imported_by FROM door_imports"));
    expect(seen).toEqual([{ firm_id: OTHER, imported_by: "u-b-prep" }]);
    expect((await q("SELECT DISTINCT firm_id FROM ledger_lines WHERE client_id = 'copperleaf' ORDER BY firm_id")).map((r: Record<string, unknown>) => r.firm_id)).toEqual([FIRM, OTHER]);
  });

  it("a person of firm A cannot bring anything into firm B, even with firm B set on the transaction", async () => {
    const { d, counts } = await twoFirms();
    const before = await counts(OTHER);
    expect(await loadImport(d.records, OTHER, "u-prep", await load({ reviewerUserId: "u-b-rev" }), texts(COPPERLEAF))).toMatchObject({ ok: false, code: "NOT_ALLOWED" });
    expect(await counts(OTHER)).toEqual(before);
  });
});

describe("risk (c): Copperleaf's chart is treated as approved too early", () => {
  it("the package's statements are reported until the reviewer confirms that exact package, and confirmed only after", async () => {
    const { d, q } = await twoFirms();
    const l = await load();
    expect((await loadImport(d.records, FIRM, "u-prep", l, texts(COPPERLEAF))).ok).toBe(true);
    const origins = async () => {
      const w = await realFirmWorld(d.records, { firmId: FIRM, clientId: "copperleaf", month: "2026-10" }, { linkSecret: "test-only-link-secret-0123456789abcdef", budgetUsd: "1.00", nowMs: Date.now() });
      return [...new Set(w.ok ? (w.world.documents.copperleaf ?? []).map((x) => x.origin) : [])];
    };
    expect(await origins()).toEqual(["reported"]);
    // Another package's confirmation, or another month's, does not count.
    await q("INSERT INTO door_confirmations (firm_id, kind, client_id, month, fingerprint, confirmed_by) VALUES ($1, 'source', 'copperleaf', '2026-10', $2, 'u-rev')", [FIRM, `sha256:${"0".repeat(64)}`]);
    await q("INSERT INTO door_confirmations (firm_id, kind, client_id, month, fingerprint, confirmed_by) VALUES ($1, 'source', 'copperleaf', '2026-11', $2, 'u-rev')", [FIRM, `sha256:${l.checked.packageSha256}`]);
    expect(await origins()).toEqual(["reported"]);
    await q("INSERT INTO door_confirmations (firm_id, kind, client_id, month, fingerprint, confirmed_by) VALUES ($1, 'source', 'copperleaf', '2026-10', $2, 'u-rev')", [FIRM, `sha256:${l.checked.packageSha256}`]);
    expect(await origins()).toEqual(["confirmed"]);
  });
});

describe("risk (d): the made-up statements have our own mistakes", () => {
  it("on our own ledger, once the reviewer confirms the package, the month proves to exactly the three planted breaks", async () => {
    const { d, q } = await twoFirms();
    const l = await load();
    expect((await loadImport(d.records, FIRM, "u-prep", l, texts(COPPERLEAF))).ok).toBe(true);
    const rules = admittedRules();
    const now = () => new Date();
    const store = postgresStore(d.records);
    const door = createDoor({ store, adapterFor: chooseAdapter({ "native-postgres": () => nativeLedgerAdapter(d.sql) }), rules, linkSecret: "test-only-link-secret-0123456789abcdef", now });
    const ai: Caller = { userId: "ai-copperleaf", firmId: FIRM, roles: ["preparer"], kind: "ai" };
    const reviewer: Caller = { userId: "u-rev", firmId: FIRM, roles: ["reviewer"], kind: "human" };
    const prove = async () => {
      const w = await realFirmWorld(d.records, { firmId: FIRM, clientId: "copperleaf", month: "2026-10" }, { linkSecret: "test-only-link-secret-0123456789abcdef", budgetUsd: "1.00", nowMs: Date.now() });
      if (!w.ok) throw new Error("no world");
      return proveMonth({ door, store, rulebookVersion: rules.version, now }, ai, { clientId: "copperleaf", month: "2026-10", documents: w.world.documents.copperleaf ?? [] });
    };
    const before = await prove();
    expect(before.workpapers.every((w) => w.draft)).toBe(true);
    expect((await door.confirmSource(reviewer, { clientId: "copperleaf", month: "2026-10", fingerprint: `sha256:${l.checked.packageSha256}` })).ok).toBe(true);
    expect(await q("SELECT kind, confirmed_by FROM door_confirmations WHERE firm_id = $1 AND client_id = 'copperleaf'", [FIRM])).toEqual([{ kind: "source", confirmed_by: "u-rev" }]);
    const after = await prove();
    expect(after.workpapers).toHaveLength(12);
    expect(after.workpapers.some((w) => w.draft)).toBe(false);
    expect(after.workpapers.filter((w) => w.status === "break").map((w) => [w.recon, w.difference])).toEqual([
      ["R01", "45.00"],
      ["R03", "212.77"],
      ["R04", "311.27"],
    ]);
    expect(after.workpapers.filter((w) => w.status !== "break").every((w) => w.status === "proved")).toBe(true);
  });
});

describe("risk (e): a failure partway through leaves nothing behind", () => {
  it("an entry that does not balance, found by the ledger's own guard at commit, rolls the whole package back", async () => {
    const { d, counts } = await twoFirms();
    const before = await counts(FIRM);
    const l = await load();
    // Past the package check on purpose, as a fault halfway through the load would be: the last entry is off by 0.01.
    const last = l.checked.rows.entries.at(-1)!;
    last.lines[0] = { ...last.lines[0]!, amount: (Number(last.lines[0]!.amount) + 0.01).toFixed(2) };
    expect(await loadImport(d.records, FIRM, "u-prep", l, texts(COPPERLEAF))).toEqual({ ok: false, code: "FAILED", message: "The books could not be loaded, so nothing was kept: the whole package was rolled back." });
    expect(await counts(FIRM)).toEqual(before);
  });
});

describe("never an edit to the database by hand", () => {
  it("the Worker's role may read the import rows but never add, change or delete one; the table refuses changes from anyone", async () => {
    const { d, q } = await twoFirms();
    expect((await loadImport(d.records, FIRM, "u-prep", await load(), texts(COPPERLEAF))).ok).toBe(true);
    const asWorker = (sql: string) => d.records.tx(FIRM, (tq) => tq(sql)).then(() => "done", (e: Error) => e.message);
    expect(await asWorker("INSERT INTO door_imports (client_id, month, package_sha256, files) VALUES ('x_client', '2026-10', repeat('a', 64), '[]')")).toMatch(/permission denied/);
    expect(await asWorker("UPDATE door_imports SET month = '2026-11'")).toMatch(/permission denied/);
    expect(await asWorker("DELETE FROM door_import_files")).toMatch(/permission denied/);
    expect(await q("UPDATE door_imports SET month = '2026-11'").then(() => "done", (e: Error) => e.message)).toMatch(/IMMUTABLE/);
    expect(await q("DELETE FROM door_import_files").then(() => "done", (e: Error) => e.message)).toMatch(/IMMUTABLE/);
  });

  it("the same file is refused by the table itself, even past the function's own check (two imports at the same moment)", async () => {
    const { d, q } = await twoFirms();
    expect((await loadImport(d.records, FIRM, "u-prep", await load(), texts(COPPERLEAF))).ok).toBe(true);
    const [row] = await q("SELECT sha256 FROM door_import_files WHERE firm_id = $1 AND name = 'bank-statement.csv'", [FIRM]);
    const c = await d.ownerPool.connect();
    let said = "kept";
    try {
      await c.query("BEGIN");
      await c.query("SET LOCAL ROLE import_maker");
      await c.query("SELECT set_config('app.firm_id', $1, true), set_config('app.user_id', 'u-prep', true)", [FIRM]);
      const made = await c.query("INSERT INTO door_imports (client_id, month, package_sha256, files) VALUES ('other_client', '2026-11', repeat('b', 64), '[]') RETURNING import_id");
      await c.query("INSERT INTO door_import_files (import_id, sha256, name, kind, repeatable) VALUES ($1, $2, 'bank-statement.csv', 'document', false)", [made.rows[0].import_id, row?.sha256]);
      await c.query("COMMIT");
    } catch (e) {
      said = (e as Error).message;
      await c.query("ROLLBACK");
    } finally {
      c.release();
    }
    expect(said).toMatch(/door_import_files_once/);
  });

  it("is one part of the database set-up, after roles as a list", () => {
    const names = PARTS.map((p) => p.name);
    expect(names.indexOf("bringing a client's month in (step 26)")).toBeGreaterThan(names.indexOf("roles as a list (step 24)"));
  });
});
