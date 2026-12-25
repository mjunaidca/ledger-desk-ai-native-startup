// Step 45: breaks one thing at a time and checks that the rehearsal of the whole contract sees it, on the check that should.
// It works on a copy in a temporary folder and only on our own fake: nothing is sent to Intuit.
// Run from venture/product:  node ../../step-45-your-moat/evidence/sandbox/break-whole.mjs
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";

const QB = "src/dsor/adapters/quickbooks-online.ts", API = "src/dsor/adapters/quickbooks/api.ts", CON = "src/dsor/adapters/quickbooks/connection.ts";
const KIT = "test/quickbooks/kit.ts", SKIT = "test/quickbooks/sandbox-kit.ts", WHOLE = "test/quickbooks/sandbox.whole.ts", SHARED = "test/contract/contract.shared.ts";
const LOSE = ['  const file = join(tmpdir()', '  qb.failNextPost("lands-then-silence");\n  const file = join(tmpdir()'];
/** What is broken, where, from, to, the check that must fail (part of its title), and a word that must be in the output. */
const BREAKS = [
  ["a new check in the shared contract with no answer here", SHARED, '    it("a key that was never used finds nothing"', '    it("a new check", async () => {\n    });\n    it("a key that was never used finds nothing"', "answers every check"],
  ["another company answers: nothing is posted", SKIT, '"9000001", COMPANY)', '"9000001", "Another company")', "a balanced entry posts", '"notShown":4}', '"entry"'],
  ["an account left out of the trial balance", QB, "a.Active !== false || balances.has", "balances.has", "the trial balance returns"],
  ["two accounts' balances swapped in the trial balance", QB, "balance: fromCents(balances.get(a.AcctNum!) ?? 0n)", 'balance: fromCents(balances.get(({ "10100": "11000", "11000": "10100" })[a.AcctNum!] ?? a.AcctNum!) ?? 0n)', "the trial balance returns"],
  ["a fingerprint that moves by itself: nothing is posted", QB, "await fingerprintOf(data)", "await fingerprintOf([data, Math.random()])", "read twice", '"notShown":4}', '"entry"'],
  ["one account asked for, all given", QB, "!account || l.account === account", "true", "narrowed to one account"],
  ["debit and credit turned round in the month's lines", QB, '|| account.Classification === "Expense" ? natural : -natural', '|| account.Classification === "Expense" ? -natural : natural', "narrowed to one account"],
  ["an age one day out", QB, "/ DAY_MS) };", "/ DAY_MS) + 1 };", "the aging lists"],
  ["the client's name in a refusal", CON, '"This client has no QuickBooks connection."', "`${books.clientId} client-sandbox has no QuickBooks connection.`", "never loaded"],
  ["one firm's connection found by another firm", KIT, "const id = (f: string, c: string, p: string) => `${f}/${c}/${p}`;", "const id = (_f: string, c: string, p: string) => `${c}/${p}`;", "under another firm"],
  ["the same key makes a second entry", QB, "if (earlier) return earlier;", "", "the same key again", '"takenBackBy"', undefined, [QB, "await requestIdFor(idempotencyKey), notAfter", "crypto.randomUUID(), notAfter"]],
  ["an entry that does not balance is let through to QuickBooks", QB, "sumCents(entry.lines.map((l) => l.amount)) !== 0n", "false", "do not sum to zero"],
  ["an answer is lost after the entry landed: it is still taken back", SKIT, ...LOSE, "a balanced entry posts", '"takenBackBy":"1004"'],
  ["the entry is not taken back but posted again", WHOLE, "await entryOf(opposite(e.lines), e.entryId)", "await entryOf(e.lines, e.entryId)", "afterwards"],
];

const env = { ...process.env, QUICKBOOKS_SANDBOX_STEP: "whole", QUICKBOOKS_REHEARSAL: "1", QUICKBOOKS_VARS: "" };
let caught = 0;
for (const [name, file, from, to, check, must, mustNot, also] of BREAKS) {
  const dir = mkdtempSync(join(tmpdir(), "break-whole-"));
  cpSync(".", dir, { recursive: true, filter: (p) => !["node_modules", ".dev.vars", ".wrangler", "dist"].includes(basename(p)) });
  symlinkSync(resolve("node_modules"), join(dir, "node_modules"));
  for (const [f, a, b] of [[file, from, to], ...(also ? [also] : [])]) {
    const text = readFileSync(join(dir, f), "utf8");
    if (text.split(a).length !== 2) throw new Error(`"${name}": the text to break is not there exactly once in ${f}`);
    writeFileSync(join(dir, f), text.replace(a, () => b));
  }
  const r = spawnSync("npx", ["vitest", "run", "--config", "vitest.sandbox.config.ts", "--reporter=verbose"], { cwd: dir, env, encoding: "utf8" });
  const failed = r.stdout.split("\n").filter((l) => /^\s*×/.test(l));
  const ok = r.status !== 0 && failed.some((l) => l.includes(check)) && (!must || r.stdout.includes(must)) && (!mustNot || !r.stdout.includes(mustNot));
  caught += ok ? 1 : 0;
  console.log(`${ok ? "caught" : "MISSED"}  ${name} (${failed.length} failed)`);
  rmSync(dir, { recursive: true, force: true });
}
console.log(`${caught} of ${BREAKS.length} caught`);
process.exit(caught === BREAKS.length ? 0 : 1);

// Assumed by Claude: None.
