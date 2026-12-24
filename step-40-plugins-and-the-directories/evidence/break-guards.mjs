// Step 40: takes each guard out, one at a time, and checks that a test fails. It works on copies in a temporary
// folder, three at a time, so the project's own files are never changed. macOS only (it uses quick file clones).
// Run from venture/product:  node ../../step-40-plugins-and-the-directories/evidence/break-guards.mjs
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const T = (...files) => ["vitest", "run", ...files];
const SIGN = T("test/tenant/open-sign-up.test.ts");
const PLUGIN = T("--config", "vitest.native.config.ts", "test/billing/plugin.node.ts");
const O = "src/auth/open-sign-up.ts", V = "src/api/v1.ts";
const TOOLS = T("--config", "vitest.native.config.ts", "test/billing/every-tool.node.ts");
const C = "src/support/contact.ts", CONTACT = T("test/support-contact.test.ts");
const GUARDS = [
  ["only the exact word on opens sign-up", O, 'env.OPEN_SIGN_UP === "on"', "Boolean(env.OPEN_SIGN_UP)", SIGN],
  ["closed sign-up needs an invitation", "src/auth/invite-only.ts", "if (named.has(email) || open?.on) return;", "if (true) return;", T("test/tenant/invite-only.test.ts")],
  ["one person opens one firm", O, "const owns = async () => (", "const owns = async () => false && (", SIGN],
  ["a day's limit on new firms", O, "  return FULL_TODAY;", "  return null;", SIGN],
  ["two tries at the same moment get one place", O, "if (await db.findOne({ model: \"verification\", where: [{ field: \"id\", value: id }] })) return false;", "return true;", T("--config", "vitest.native.config.ts", "test/native/auth-postgres.node.ts", "-t", "step 40")],
  ["a typed owner's email approves no firm once sign-up is open", O, "  if (open.on) return false;\n", "", SIGN],
  ["the free month is not spent by drafting", "src/billing/gate.ts", 'why !== "draft" && ', "", T("--config", "vitest.native.config.ts", "test/billing/paid-check.node.ts")],
  ["the coordinator passes the check's no on", "src/month/coordinator.ts", "return paidEntries(await this.draftBill(sql, key));", "await this.draftBill(sql, key); return { ok: true };", T("test/month/paid-entries.test.ts")],
  ["a firm not approved brings in no real books", O, "  return false;\n}", "  return true;\n}", SIGN],
  ["another firm's approval doesn't count", O, "open.approvedFirms.includes(firmId)", "open.approvedFirms.length > 0", SIGN],
  ["books are refused at the API", V, "if (!(await deps.mayBring(caller.firmId))) return refuse(403, NOT_APPROVED);", "", T("test/api/imports.test.ts")],
  ["a phone is refused at the API", V, "if (!(await deps.mayBring(caller.firmId))) return refuse(403, NO_REAL_PAPERS);\n        const r:", "const r:", T("test/api/imports.test.ts")],
  ["a document is refused at the API", V, 'const no = await allowed(caller, "add_document", clientId);\n        if (no) return no;\n        if (!(await deps.mayBring(caller.firmId))) return refuse(403, NO_REAL_PAPERS);', 'const no = await allowed(caller, "add_document", clientId);\n        if (no) return no;', T("test/document-upload.test.ts")],
  ["ChatGPT gets no billing page when asked to start", "src/mcp/server.ts", "if (!bill.ok && c.noPayPage) {", "if (false) {", T("test/api/billing.test.ts")],
  ["nor when the bill turns late at the start", "src/mcp/server.ts", "startMonth: c.noPayPage ?", "startMonth: false ?", T("test/api/billing.test.ts")],
  ["the connector itself says which app is ChatGPT", "src/mcp/route.ts", "isChatGpt(who.app)", "false", T("test/mcp")],
  ["the plugin points only at our production connector", "../plugin/.mcp.json", "ledger-desk-prod", "ledger-desk-staging", PLUGIN],
  ["no free drafting for a month that may not start", "src/billing/gate.ts", "(bill.ok ? { ok: true } : { ok: false, say: NOT_RECORDED })", "({ ok: true })", TOOLS],
  ["the firm's coordinator asks the paid check before a draft", "src/month/coordinator.ts", "if (!r.ok || !billingOn(this.env)) return r;", "return r;", T("test/month/paid-entries.test.ts")],
  ["a late firm starts no month", "src/billing/gate.ts", 'if (s.late) return { ok: false, reason: "unpaid" };', "", TOOLS],
  ["the setup skill waits for a yes", "../plugin/skills/get-started/SKILL.md", "Wait for their yes, then call `try_sample_client`", "Call `try_sample_client`", PLUGIN],
  ["a contact message from another website is refused", C, 'if (request.headers.get("origin") !== url.origin)', "if (false)", CONTACT],
  ["two contact messages never take one place", C, 'new Headers({ "if-none-match": "*" })', "new Headers()", CONTACT],
  ["a day's limit on contact messages", C, "n <= PLACES_A_DAY", "n <= PLACES_A_DAY + 1", CONTACT],
  ["a far too long contact message is not read whole", C, "if ((size += part.byteLength) > most) return null;", "size += part.byteLength;", CONTACT],
  ["the hidden field stops a program", C, 'if (field("website"))', "if (false)", CONTACT],
  ["the plugin holds no price", "../plugin/README.md", "# ", "# $25 ", PLUGIN],
];
const only = process.argv.slice(2).join(" ");
const queue = GUARDS.filter(([what]) => what.includes(only)).map((g, i) => [i, g]);
const count = queue.length, said = [];
const root = mkdtempSync(join(tmpdir(), "break-guards-"));
let missed = 0;
async function worker(n) {
  const copy = join(root, String(n));
  execFileSync("cp", ["-cR", resolve(".."), copy]);
  const cwd = join(copy, "product");
  for (let next; (next = queue.shift()); ) {
    const [i, [what, file, from, to, cmd]] = next;
    const path = join(cwd, file), was = readFileSync(path, "utf8");
    const at = was.indexOf(from);
    if (at < 0 || (!file.endsWith("README.md") && was.split(from).length !== 2)) { missed++; said[i] = `NOT FOUND ONCE  ${what}`; continue; }
    writeFileSync(path, was.slice(0, at) + to + was.slice(at + from.length));
    const [status, out] = await new Promise((done) => {
      const p = spawn("npx", cmd, { cwd });
      let o = "";
      p.stdout.on("data", (d) => (o += d));
      p.stderr.on("data", (d) => (o += d));
      p.on("close", (c) => done([c, o]));
    });
    writeFileSync(path, was);
    const by = [...out.matchAll(/FAIL\s+\S+ > (.*)/g)].map((m) => m[1].split(" > ").at(-1))[0];
    if (status === 0 || !by) missed++;
    said[i] = `${status === 0 ? "NO TEST FAILED" : by ? "caught" : "BROKE, NOT CAUGHT"}  ${what}${by ? `\n        by: ${by}` : ""}`;
  }
}
try {
  await Promise.all([0, 1, 2].map(worker));
} finally {
  rmSync(root, { recursive: true, force: true });
}
console.log(`${said.join("\n")}\n\n${count - missed} of ${count} guards caught when taken out.`);
process.exit(missed ? 1 : 0);

// Assumed by Claude: a failing test of any name counts as catching the guard; the name is printed so a person can judge it.
