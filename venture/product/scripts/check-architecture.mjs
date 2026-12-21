// Architecture boundary check (step 17). Fails any change that crosses a boundary
// written in docs/architecture.md, section "Boundaries the code must keep". B5 added in step 24.
// Plain Node, no dependencies: node scripts/check-architecture.mjs [rootDir]
// Drafted by Claude on 10 December 2026; see the "Assumed by Claude" note at the end.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const at = args.indexOf("--base-lock"); // only the break-on-purpose tests hand over a base lock as a file
const baseLockFile = at === -1 ? null : args.splice(at, 2)[1];
const root = args[0] ?? new URL("..", import.meta.url).pathname;
const src = join(root, "src");

// Known exceptions, each with the step that removes it. Keep this list short.
const EXCEPTIONS = [
];

const DB_DRIVERS = /from\s+["'](@neondatabase\/serverless|pg|postgres|drizzle-orm[^"']*|kysely)["']/;
const VENDOR_HOSTS = /(quickbooks\.api\.intuit\.com|sandbox-quickbooks\.api\.intuit\.com|api\.xero\.com|graph\.facebook\.com)/;
const COMPANY_KEY = /^\s*["']?(companyId|company_id|firmId|firm_id|tenantId|tenant_id|organizationId|organization_id|orgId|org_id)["']?\s*:/m;
const SECRET = /(sk-ant-[A-Za-z0-9_-]{8,}|sk-[A-Za-z0-9]{20,}|postgres(ql)?:\/\/[^\s"'`:]+:[^\s"'`@]+@)/;

function walk(dir, kinds = /\.(ts|tsx|mjs|js)$/) {
  let out = [];
  let names = [];
  try { names = readdirSync(dir); } catch { return out; }
  for (const n of names) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) out = out.concat(walk(p, kinds));
    else if (kinds.test(n)) out.push(p);
  }
  return out;
}
const rel = (p) => relative(root, p).split(sep).join("/");
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

const findings = [];
const allowed = [];
function report(rule, file, message) {
  const ex = EXCEPTIONS.find((e) => e.rule === rule && e.file === file);
  (ex ? allowed : findings).push({ rule, file, message: ex ? `${message} (allowed until ${ex.until}: ${ex.why})` : message });
}

for (const f of walk(src)) {
  const file = rel(f);
  const code = stripComments(readFileSync(f, "utf8"));
  const inTools = file.startsWith("src/tools/");
  const inMcp = file.startsWith("src/mcp/");
  const inAdapters = file.startsWith("src/dsor/adapters/");
  const inDb = file.startsWith("src/db/");

  // B1. Tools reach a customer's records only through the DSoR door (src/dsor/), never a store directly.
  if (inTools) {
    for (const m of code.matchAll(/from\s+["']([^"']+)["']/g)) {
      const spec = m[1];
      if (DB_DRIVERS.test(`from "${spec}"`) || /dsor\/adapters\//.test(spec) || /(^|\/)data\//.test(spec) || /(^|\/)db\//.test(spec))
        report("B1", file, `a tool imports "${spec}"; tools may reach records only through src/dsor/ (the door)`);
    }
  }
  // B2. The company always comes from the signed-in user, never from tool or connector input.
  if ((inTools || inMcp) && COMPANY_KEY.test(code))
    report("B2", file, "a tool or connector input names a company, tenant or organization id; the company comes from the sign-in only");
  // B3. Only src/db/ (our own stores) and src/dsor/adapters/ open a database; only adapters call a vendor's books API.
  if (!inDb && !inAdapters && DB_DRIVERS.test(code))
    report("B3", file, "opens a database outside src/db/ and src/dsor/adapters/");
  if (!inAdapters && VENDOR_HOSTS.test(code))
    report("B3", file, "calls a vendor's API outside src/dsor/adapters/");
  // B4. No key or password in source.
  if (SECRET.test(readFileSync(f, "utf8")))
    report("B4", file, "looks like a key or a connection string with a password");
}

// B5. Step 24 (founder's decision, 18 December 2026): roles are a list, and exactly one function reads a stored role
// value: rolesOf in src/auth/roles.ts, which turns Better Auth's text ("owner,reviewer") or our own list into the
// list every check takes. Anything else that reads a role field directly could treat "owner,reviewer" as no role, or
// as one role, and so decide differently from the rest.
// - TypeScript under src/ and web/src/: no `.role`, `?.role`, `["role"]`, destructured `role`, or a database filter
//   on the field "role", outside src/auth/roles.ts. Allowed: the argument of a rolesOf(...) call, and in
//   src/worker/close-worker.ts exactly the three reads of a model message's role in MODEL_MESSAGE_READS.
// - SQL under src/: Better Auth's member role (`NEW.role`, `OLD.role`, or `role` in a statement that reads the
//   member table) only inside the function auth_copy_member, which copies it into door_members as a list.
const ONE_READER = "src/auth/roles.ts";
const MODEL_MESSAGE_READS = { file: "src/worker/close-worker.ts", reads: ["o.role === role", 'msgs[i]?.role === "user"', 'm.role === "assistant"'] };
const ROLE_READS = [
  { what: "reads a .role property", re: /\??\.\s*role\b/g },
  { what: 'reads ["role"]', re: /\[\s*["'`]role["'`]\s*\]/g },
  { what: "destructures role", re: /\b(const|let|var)\s*\{[^}]*\brole\b[^}]*\}\s*=/g },
  { what: 'filters records on the field "role"', re: /\bfield\s*:\s*["'`]role["'`]/g },
];
/** True when position `at` sits inside the parentheses of a rolesOf(...) call, at any depth. */
function insideRolesOf(code, at) {
  let depth = 0;
  for (let i = at - 1; i >= 0; i--) {
    const ch = code[i];
    if (ch === ")") depth++;
    else if (ch === "(") {
      if (depth > 0) depth--;
      else if (/\brolesOf\s*$/.test(code.slice(Math.max(0, i - 40), i))) return true;
    }
  }
  return false;
}
// Codex's review of the solo change, 18 December 2026, finding 5: the MCP App screens (web/screens) are read too.
const TS_FILES = [...walk(src), ...walk(join(root, "web", "src")), ...walk(join(root, "web", "screens"))];
for (const f of TS_FILES) {
  const file = rel(f);
  if (file === ONE_READER) continue;
  // Comments are blanked rather than removed, so a finding's line number is the file's own.
  let code = readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " ")).replace(/(^|[^:])\/\/.*$/gm, "$1");
  if (file === MODEL_MESSAGE_READS.file) for (const read of MODEL_MESSAGE_READS.reads) code = code.split(read).join("");
  for (const { what, re } of ROLE_READS) {
    for (const m of code.matchAll(re)) {
      if (insideRolesOf(code, m.index)) continue;
      const line = code.slice(0, m.index).split("\n").length;
      report("B5", file, `${what} (line ${line}); read a stored role only with rolesOf in ${ONE_READER}`);
    }
  }
}
const stripSqlComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/--.*$/gm, "");
// The trigger function that copies Better Auth's member into door_members, from its name to the end of its body.
const COPY_FUNCTION = /CREATE\s+(OR\s+REPLACE\s+)?FUNCTION\s+(public\.)?auth_copy_member\s*\(\s*\)[\s\S]*?\$\$[\s\S]*?\$\$/gi;
const READS_MEMBER = /\b(FROM|JOIN|UPDATE)\s+(public\s*\.\s*)?"?member"?(?![A-Za-z0-9_"])/i;
for (const f of walk(src, /\.sql$/)) {
  const file = rel(f);
  const sql = stripSqlComments(readFileSync(f, "utf8")).replace(COPY_FUNCTION, "");
  for (const statement of sql.split(";")) {
    const trigger = /\b(NEW|OLD)\s*\.\s*"?role"?(?![A-Za-z0-9_])/i.test(statement);
    const fromMember = READS_MEMBER.test(statement) && /(?<![A-Za-z0-9_])"?role"?(?![A-Za-z0-9_])/i.test(statement);
    if (trigger || fromMember) report("B5", file, `reads Better Auth's member role outside auth_copy_member: "${statement.trim().replace(/\s+/g, " ").slice(0, 80)}"`);
  }
}

// Step 28 (debt audit, the founder's "all 12 now", 20 December 2026).
// B6 (A5). Book lesson 19.6: a table in use is changed by expand, move, contract, never in place. A new SQL file
// under src/ may not rename, drop or retype a column, or drop a table. The one file that did, before this rule,
// is named in OLD_IN_PLACE with its reason.
const OLD_IN_PLACE = { "src/dsor/records/roles-list.sql": "step 24, written before this rule (one firm, nothing else reading the column); kept as history" };
const IN_PLACE = [/\bRENAME\s+COLUMN\b/i, /\bDROP\s+COLUMN\b/i, /\bALTER\s+COLUMN\s+\S+\s+(SET\s+DATA\s+)?TYPE\b/i, /\bDROP\s+TABLE\b/i];
for (const f of walk(src, /\.sql$/)) {
  const file = rel(f);
  if (file in OLD_IN_PLACE) { allowed.push({ rule: "B6", file, message: OLD_IN_PLACE[file] }); continue; }
  const sql = stripSqlComments(readFileSync(f, "utf8"));
  for (const re of IN_PLACE) {
    const m = re.exec(sql);
    if (m) report("B6", file, `changes a table in place ("${m[0]}"); add a new column, copy, then drop in a later release (book lesson 19.6)`);
  }
}

// B7 (A10, A11). AGENTS.md is what every session reads: one Never list, and every \`npm run\` it names exists.
let agents = null;
try { agents = readFileSync(join(root, "AGENTS.md"), "utf8"); } catch {}
if (agents !== null) {
  const nevers = agents.match(/^## Never\b.*$/gm) ?? [];
  if (nevers.length !== 1) report("B7", "AGENTS.md", `has ${nevers.length} "## Never" sections; keep exactly one`);
  let scripts = {};
  try { scripts = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).scripts ?? {}; } catch {}
  for (const m of new Set([...agents.matchAll(/`npm run ([a-z0-9:_-]+)`/gi)].map((x) => x[1])))
    if (!(m in scripts)) report("B7", "AGENTS.md", `names \`npm run ${m}\`, which package.json does not have`);
}

// B8 (A6). An SQL file that production already ran is never edited: production finds a part by a marker query
// (src/db/dev-setup.ts), so an edited file would never reach it, and tests and production would drift apart.
// Each SQL file's fingerprint is in src/db/sql-parts.lock.json. A change is a new file, added to the lock.
const LOCK = "src/db/sql-parts.lock.json";
let locked = null;
try { locked = JSON.parse(readFileSync(join(root, LOCK), "utf8")).files ?? {}; } catch {}
const sqlFiles = walk(src, /\.sql$/).map((f) => [rel(f), f]);
if (locked === null) { if (sqlFiles.length) report("B8", LOCK, "is missing or unreadable; run node scripts/lock-sql.mjs to add the SQL files"); }
else {
  for (const [file, f] of sqlFiles) {
    const hash = createHash("sha256").update(readFileSync(f)).digest("hex");
    if (!(file in locked)) report("B8", file, "not in the lock; if it is a new part, run node scripts/lock-sql.mjs");
    else if (locked[file] !== hash) report("B8", file, "changed after it was locked; put the change in a new SQL file instead");
  }
  for (const file of Object.keys(locked)) if (!sqlFiles.some(([x]) => x === file)) report("B8", file, "is in the lock but the file is gone");
}

// The lock alone cannot show that a file changed when its lock line changed with it (Codex review, 21 December 2026).
// So each line on the base must still be here, unchanged. The base is the branch a pull request goes into, or else
// where this branch left origin/main. When that is this very commit (a push to main), the commit before it is read too.
function baseLocks() {
  if (baseLockFile) return [["the base lock given", readFileSync(baseLockFile, "utf8")]];
  const git = (...a) => { const r = spawnSync("git", a, { cwd: root, encoding: "utf8" }); return r.status === 0 ? r.stdout.trim() : null; };
  const bases = [];
  if (process.env.GITHUB_BASE_REF) bases.push(`origin/${process.env.GITHUB_BASE_REF}`);
  else {
    const left = git("merge-base", "HEAD", "origin/main");
    if (left) bases.push(left);
    if (left && left === git("rev-parse", "HEAD")) bases.push("HEAD^1");
  }
  return bases.map((b) => [b, git("show", `${b}:./${LOCK}`)]).filter(([, text]) => text !== null);
}
if (locked !== null) {
  const bases = baseLocks();
  if (bases.length === 0) console.log("note     B8 could not read a base lock; only this copy's files and lock were compared");
  for (const [base, text] of bases) {
    console.log(`note     B8 compared the lock with ${base}`);
    for (const [file, hash] of Object.entries(JSON.parse(text).files ?? {})) {
      if (!(file in locked)) report("B8", file, `its lock line is gone, but ${base} has it; an applied SQL file stays`);
      else if (locked[file] !== hash) report("B8", file, `its lock line differs from the base (${base}); put the change in a new SQL file instead`);
    }
  }
}

for (const a of allowed) console.log(`allowed  ${a.rule} ${a.file}: ${a.message}`);
for (const x of findings) console.log(`BROKEN   ${x.rule} ${x.file}: ${x.message}`);
console.log(findings.length === 0 ? `architecture check passed (${allowed.length} known exception(s))` : `architecture check FAILED: ${findings.length} finding(s)`);
process.exitCode = findings.length === 0 ? 0 : 1;

// Assumed by Claude:
// - The folder names src/tools/, src/mcp/, src/db/ and src/dsor/adapters/ are the layout step 18 will build; if step 18 names them differently, this check moves with it.
// - Matching imports and key names by pattern catches the common mistakes, not every one (a company ID passed under another name passes); the review rows B6 to B10 in docs/architecture.md cover the rest.
// - (13 December 2026, step 19) A firm is the tenant since step 17, so firmId and firm_id are company keys too. A key that sits mid-line, such as `{ firmId: ctx.caller.firmId }` in a tool's code, is not flagged; only a key at the start of a line, as in an input schema, is.
// - (21 December 2026) B8 treats every line in the base's lock as applied to production. It does not ask production, and a push of several commits straight to main is compared only with the commit before the last; the pull request rule on main covers that case.
