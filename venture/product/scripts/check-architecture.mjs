// Architecture boundary check (step 17). Fails any change that crosses a boundary
// written in docs/architecture.md, section "Boundaries the code must keep".
// Plain Node, no dependencies: node scripts/check-architecture.mjs [rootDir]
// Drafted by Claude on 10 December 2026; see the "Assumed by Claude" note at the end.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const root = process.argv[2] ?? new URL("..", import.meta.url).pathname;
const src = join(root, "src");

// Known exceptions, each with the step that removes it. Keep this list short.
const EXCEPTIONS = [
  { rule: "B1", file: "src/tools/get-spend.ts", until: "step 18",
    why: "step 16's read-only tool adds up made-up books kept in code; step 18 moves it behind the DSoR door" },
];

const DB_DRIVERS = /from\s+["'](@neondatabase\/serverless|pg|postgres|drizzle-orm[^"']*|kysely)["']/;
const VENDOR_HOSTS = /(quickbooks\.api\.intuit\.com|sandbox-quickbooks\.api\.intuit\.com|api\.xero\.com|graph\.facebook\.com)/;
const COMPANY_KEY = /^\s*["']?(companyId|company_id|firmId|firm_id|tenantId|tenant_id|organizationId|organization_id|orgId|org_id)["']?\s*:/m;
const SECRET = /(sk-ant-[A-Za-z0-9_-]{8,}|sk-[A-Za-z0-9]{20,}|postgres(ql)?:\/\/[^\s"'`:]+:[^\s"'`@]+@)/;

function walk(dir) {
  let out = [];
  let names = [];
  try { names = readdirSync(dir); } catch { return out; }
  for (const n of names) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) out = out.concat(walk(p));
    else if (/\.(ts|tsx|mjs|js)$/.test(n)) out.push(p);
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

for (const a of allowed) console.log(`allowed  ${a.rule} ${a.file}: ${a.message}`);
for (const x of findings) console.log(`BROKEN   ${x.rule} ${x.file}: ${x.message}`);
console.log(findings.length === 0 ? `architecture check passed (${allowed.length} known exception(s))` : `architecture check FAILED: ${findings.length} finding(s)`);
process.exitCode = findings.length === 0 ? 0 : 1;

// Assumed by Claude:
// - The folder names src/tools/, src/mcp/, src/db/ and src/dsor/adapters/ are the layout step 18 will build; if step 18 names them differently, this check moves with it.
// - Matching imports and key names by pattern catches the common mistakes, not every one (a company ID passed under another name passes); the review rows B5 to B8 in docs/architecture.md cover the rest.
// - (13 December 2026, step 19) A firm is the tenant since step 17, so firmId and firm_id are company keys too. A key that sits mid-line, such as `{ firmId: ctx.caller.firmId }` in a tool's code, is not flagged; only a key at the start of a line, as in an input schema, is.
