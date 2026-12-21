// Breaks each boundary on purpose in a throwaway copy and shows the check catches it.
// Drafted by Claude on 10 December 2026.
// node --test scripts/check-architecture-breaks.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";

const CHECK = new URL("./check-architecture.mjs", import.meta.url).pathname;
function run(files, { baseLock } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "arch-"));
  // B8 (step 28): every SQL file under src/ must be in the lock. A test that brings its own lock keeps it; otherwise
  // the files it writes are locked as they are, so each test checks only its own rule.
  if (!("src/db/sql-parts.lock.json" in files)) {
    const sql = Object.entries(files).filter(([p]) => p.startsWith("src/") && p.endsWith(".sql"));
    files = { ...files, "src/db/sql-parts.lock.json": JSON.stringify({ files: Object.fromEntries(sql.map(([p, b]) => [p, createHash("sha256").update(b).digest("hex")])) }) };
  }
  for (const [p, body] of Object.entries(files)) {
    mkdirSync(join(dir, p, ".."), { recursive: true });
    writeFileSync(join(dir, p), body);
  }
  const args = [CHECK, dir];
  if (baseLock !== undefined) { writeFileSync(join(dir, "base-lock.json"), baseLock); args.push("--base-lock", join(dir, "base-lock.json")); }
  const r = spawnSync(process.execPath, args, { encoding: "utf8" });
  rmSync(dir, { recursive: true, force: true });
  return { code: r.status, out: r.stdout };
}
const goodTool = `import { z } from "zod";\nimport { door } from "../dsor/port";\nexport const In = z.object({ month: z.string() });\n`;

test("a clean layout passes", () => {
  const r = run({ "src/tools/close-month.ts": goodTool, "src/dsor/adapters/native-postgres.ts": `import { neon } from "@neondatabase/serverless";\n`, "src/db/tx.ts": `import { neon } from "@neondatabase/serverless";\n` });
  assert.equal(r.code, 0, r.out);
});
test("B1: a tool that queries the database directly fails", () => {
  const r = run({ "src/tools/post-entries.ts": `import { neon } from "@neondatabase/serverless";\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B1/);
});
test("B1: a tool that skips the door and imports an adapter fails", () => {
  const r = run({ "src/tools/post-entries.ts": `import { nativeNeon } from "../dsor/adapters/native-postgres";\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B1/);
});
test("B2: a tool input that takes a company id fails", () => {
  const r = run({ "src/tools/ask-books.ts": `import { z } from "zod";\nexport const In = z.object({\n  companyId: z.string(),\n  question: z.string(),\n});\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B2/);
});
test("B2: a connector input that takes an organization id fails", () => {
  const r = run({ "src/mcp/server.ts": `const schema = {\n  organization_id: z.string(),\n};\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B2/);
});
test("B2: a tool input that takes a firm id fails (step 19, step 18 leftover 4)", () => {
  const r = run({ "src/tools/ask-books.ts": `import { z } from "zod";\nexport const In = z.object({\n  firmId: z.string(),\n  question: z.string(),\n});\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B2/);
});
test("B2: a connector input that takes a firm_id fails (step 19, step 18 leftover 4)", () => {
  const r = run({ "src/mcp/server.ts": `const schema = {\n  firm_id: z.string(),\n};\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B2/);
});
test("B3: a face that opens the database fails", () => {
  const r = run({ "src/worker/chat.ts": `import { Pool } from "@neondatabase/serverless";\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B3/);
});
test("B3: calling QuickBooks outside an adapter fails", () => {
  const r = run({ "src/tools/sync.ts": `await fetch("https://quickbooks.api.intuit.com/v3/company/1/query");\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B3/);
});
test("B4: a key in source fails", () => {
  const fakeKey = ["sk", "ant", "api03", "abcdefghijklmnop"].join("-"); // built in parts so no key-shaped text sits in this file
  const r = run({ "src/prices.ts": `const k = "${fakeKey}";\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B4/);
});
test("a comment that mentions companyId does not fail", () => {
  const r = run({ "src/tools/ask-books.ts": `// never take companyId: from input\nexport const x = 1;\n` });
  assert.equal(r.code, 0, r.out);
});

// Step 24 (founder's decision, 18 December 2026): roles are a list, and exactly one function reads a stored role value
// (rolesOf in src/auth/roles.ts). B5 fails anything else that reads a role field directly.
test("B5: a file that reads member.role directly fails", () => {
  const r = run({ "src/auth/tenant.ts": `export const roleOf = (member) => member.role;\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B5 src\/auth\/tenant\.ts/);
});
// Codex's review of the solo change, 18 December 2026, finding 5.
test("B5: an MCP App screen that reads a role directly fails", () => {
  const r = run({ "web/screens/month/main.tsx": `export const reviews = (m) => m.role === "reviewer";\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B5 web\/screens\/month\/main\.tsx/);
});
test("B5: reading role with ?., with brackets or by destructuring fails", () => {
  for (const body of ["export const r = (m) => m?.role;\n", 'export const r = (m) => m["role"];\n', "export function f(member) {\n  const { kind, role } = member;\n  return role;\n}\n"]) {
    const r = run({ "src/tools/firm.ts": body });
    assert.equal(r.code, 1, body); assert.match(r.out, /B5/, body);
  }
});
test("B5: filtering Better Auth's members on the role field fails", () => {
  const r = run({ "src/auth/reviewer-check.ts": `await db.findMany({ model: "member", where: [{ field: "role", value: "reviewer" }] });\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B5/);
});
test("B5: the web app reading me.role fails", () => {
  const r = run({ "web/src/pages/home.tsx": `export const Who = ({ me }) => <p>Working as {me.role}</p>;\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B5 web\/src\/pages\/home\.tsx/);
});
test("B5: the one reader may read it, and so may the argument of a rolesOf call", () => {
  const r = run({
    "src/auth/roles.ts": `export function rolesOf(stored) { return stored; }\nexport const raw = (m) => m.role;\n`,
    "src/auth/tenant.ts": `import { rolesOf } from "./roles";\nexport const roles = (member, ctx) => [rolesOf(member.role), rolesOf((ctx.body as { role?: unknown } | undefined)?.role)];\n`,
  });
  assert.equal(r.code, 0, r.out);
});
test("B5: close-worker's three reads of a model message's role pass, and nothing else there does", () => {
  const messages = `export const a = (o, role) => o.role === role;\nexport const b = (msgs, i) => msgs[i]?.role === "user";\nexport const c = (msgs) => msgs.filter((m) => m.role === "assistant");\n`;
  assert.equal(run({ "src/worker/close-worker.ts": messages }).code, 0);
  const r = run({ "src/worker/close-worker.ts": `${messages}export const d = (member) => member.role === "reviewer";\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B5 src\/worker\/close-worker\.ts/);
  // The same model-message read in any other file is a role read like any other.
  assert.equal(run({ "src/mcp/server.ts": `export const b = (msgs, i) => msgs[i]?.role === "user";\n` }).code, 1);
});
test("B5: SQL that reads Better Auth's member role outside auth_copy_member fails", () => {
  for (const body of [
    `CREATE FUNCTION who(p text) RETURNS text LANGUAGE sql AS $$ SELECT role FROM "member" WHERE "userId" = p $$;\n`,
    `CREATE FUNCTION f() RETURNS trigger LANGUAGE plpgsql AS $$\nBEGIN\n  PERFORM set_config('x', NEW.role, true);\n  RETURN NULL;\nEND $$;\n`,
    `SELECT m."userId" FROM public.member m WHERE m.role = 'reviewer';\n`,
  ]) {
    const r = run({ "src/auth/extra.sql": body });
    assert.equal(r.code, 1, body); assert.match(r.out, /B5 src\/auth\/extra\.sql/, body);
  }
});
test("B5: auth_copy_member may read NEW.role, and Better Auth's own table definition passes", () => {
  const r = run({
    "src/auth/postgres.sql": `-- the role is read here only\nCREATE FUNCTION auth_copy_member() RETURNS trigger\n  LANGUAGE plpgsql AS $$\nBEGIN\n  PERFORM string_to_array(NEW.role, ',');\n  RETURN NULL;\nEND $$;\nCREATE ROLE ledger_auth NOLOGIN;\nSELECT 1 FROM pg_roles WHERE rolname = 'x';\n`,
    "src/auth/schema.generated.sql": `create table "member" ("id" text not null primary key, "role" text not null);\n`,
  });
  assert.equal(r.code, 0, r.out);
});

// Step 28 (debt audit A5, A6, A10, A11; the founder's "all 12 now", 20 December 2026).
test("B6: a new SQL file that renames, drops or retypes a column fails", () => {
  for (const body of ["ALTER TABLE door_firms RENAME COLUMN name TO title;\n", "ALTER TABLE door_firms DROP COLUMN name;\n", "ALTER TABLE door_firms ALTER COLUMN name TYPE varchar(40);\n", "DROP TABLE door_firms;\n"]) {
    const r = run({ "src/dsor/records/later.sql": body });
    assert.equal(r.code, 1, body); assert.match(r.out, /B6 src\/dsor\/records\/later\.sql/, body);
  }
});
test("B6: adding a column with a default passes, and so does a comment that names RENAME COLUMN", () => {
  const r = run({ "src/dsor/records/later.sql": "-- never RENAME COLUMN here\nALTER TABLE door_firms ADD COLUMN title text;\n" });
  assert.equal(r.code, 0, r.out);
});
test("B7: AGENTS.md with two Never lists fails", () => {
  const r = run({ "AGENTS.md": "# Rules\n\n## Never\n\n- one\n\n## Never\n\n- two\n", "package.json": "{\"scripts\":{}}" });
  assert.equal(r.code, 1); assert.match(r.out, /B7 AGENTS\.md/);
});
test("B7: AGENTS.md naming an npm script that package.json lacks fails", () => {
  const r = run({ "AGENTS.md": "# Rules\n\n## Never\n\n- one\n\nRun `npm run eval` first.\n", "package.json": "{\"scripts\":{\"test\":\"vitest\"}}" });
  assert.equal(r.code, 1); assert.match(r.out, /B7 AGENTS\.md: names `npm run eval`/);
});
test("B7: one Never list and only scripts that exist passes", () => {
  const r = run({ "AGENTS.md": "# Rules\n\n## Never\n\n- one\n\nRun `npm test` and `npm run check:architecture`.\n", "package.json": "{\"scripts\":{\"test\":\"x\",\"check:architecture\":\"y\"}}" });
  assert.equal(r.code, 0, r.out);
});
test("B8: editing an SQL file after it was locked fails, and so does an SQL file that is not locked", () => {
  const lock = (body) => JSON.stringify({ files: { "src/ssor/schema.sql": createHash("sha256").update(body).digest("hex") } });
  const ok = run({ "src/ssor/schema.sql": "CREATE TABLE a (x int);\n", "src/db/sql-parts.lock.json": lock("CREATE TABLE a (x int);\n") });
  assert.equal(ok.code, 0, ok.out);
  const edited = run({ "src/ssor/schema.sql": "CREATE TABLE a (x int, y int);\n", "src/db/sql-parts.lock.json": lock("CREATE TABLE a (x int);\n") });
  assert.equal(edited.code, 1); assert.match(edited.out, /B8 src\/ssor\/schema\.sql: changed after it was locked/);
  const unlocked = run({ "src/ssor/schema.sql": "CREATE TABLE a (x int);\n", "src/ssor/later.sql": "CREATE TABLE b (x int);\n", "src/db/sql-parts.lock.json": lock("CREATE TABLE a (x int);\n") });
  assert.equal(unlocked.code, 1); assert.match(unlocked.out, /B8 src\/ssor\/later\.sql: not in the lock/);
});
// Codex review, 21 December 2026: a change to an applied SQL file passed when its lock line changed with it.
const sha = (body) => createHash("sha256").update(body).digest("hex");
const OLD_SQL = "CREATE TABLE a (x int);\n";
const NEW_SQL = "CREATE TABLE a (x int, y int);\n";
const lockOf = (files) => JSON.stringify({ files: Object.fromEntries(Object.entries(files).map(([p, b]) => [p, sha(b)])) });
test("B8: editing an SQL file together with its lock line fails against the base branch's lock", () => {
  const r = run({ "src/ssor/schema.sql": NEW_SQL, "src/db/sql-parts.lock.json": lockOf({ "src/ssor/schema.sql": NEW_SQL }) }, { baseLock: lockOf({ "src/ssor/schema.sql": OLD_SQL }) });
  assert.equal(r.code, 1, r.out); assert.match(r.out, /B8 src\/ssor\/schema\.sql: its lock line differs from the base/);
});
test("B8: taking an SQL file and its lock line out together fails against the base branch's lock", () => {
  const r = run({ "src/ssor/later.sql": NEW_SQL, "src/db/sql-parts.lock.json": lockOf({ "src/ssor/later.sql": NEW_SQL }) }, { baseLock: lockOf({ "src/ssor/schema.sql": OLD_SQL, "src/ssor/later.sql": NEW_SQL }) });
  assert.equal(r.code, 1, r.out); assert.match(r.out, /B8 src\/ssor\/schema\.sql: its lock line is gone/);
});
test("B8: a new SQL file with its own new lock line passes against the base branch's lock", () => {
  const r = run({ "src/ssor/schema.sql": OLD_SQL, "src/ssor/later.sql": NEW_SQL, "src/db/sql-parts.lock.json": lockOf({ "src/ssor/schema.sql": OLD_SQL, "src/ssor/later.sql": NEW_SQL }) }, { baseLock: lockOf({ "src/ssor/schema.sql": OLD_SQL }) });
  assert.equal(r.code, 0, r.out); assert.match(r.out, /B8 compared the lock with/);
});
test("B8: with no base to read, it says so and checks this copy only", () => {
  const r = run({ "src/ssor/schema.sql": OLD_SQL });
  assert.equal(r.code, 0, r.out); assert.match(r.out, /B8 could not read a base lock/);
});

// Assumed by Claude:
// - (21 December 2026) These tests hand the base lock over as a file (--base-lock); reading it from Git was tried on a clone of this repository (step 28's evidence/red-first/codex-fixes/).
// - (13 December 2026, step 19) An input schema puts each key on its own line, as zod objects here do; the two firm-id tests rely on that.
