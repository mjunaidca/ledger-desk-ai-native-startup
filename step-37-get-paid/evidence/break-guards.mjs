// Step 37: breaks each billing guard on purpose, one at a time, in a throwaway copy of the product, and checks that a
// test fails. The real files are never touched. node break-guards.mjs <empty folder outside the repo>
import { execFile } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const product = new URL("../../venture/product/", import.meta.url).pathname;
const out = process.argv[2];
if (!out) throw new Error("Name an empty folder outside the repo.");
const DB = "vitest.native.config.ts", CHARGES = "test/billing/billing.node.ts", CHECK = "test/billing/paid-check.node.ts";
const BREAKS = [
  ["sample months are kept off bills", "src/billing/store.ts", "AND NOT s.sample AND s.signed_at", "AND s.signed_at", CHARGES],
  ["only the first signed month is free", "src/billing/store.ts", "const free = f?.free === true;", "const free = false;", CHARGES],
  ["nothing is charged before a price is agreed", "src/billing/store.ts", "AND s.signed_at >= $2", "AND $2::text IS NOT NULL", CHARGES],
  ["look for what an earlier try made before making it", "src/billing/run.ts", "(await find()) ?? (await make())", "await make()", CHARGES],
  ["each firm has its own customer at Stripe", "src/billing/stripe.ts", "x.metadata[name] === ref", "true", CHARGES],
  ["a draft must add up to our charges", "src/billing/run.ts", "v.total !== expected", "false", CHARGES],
  ["this month's charges wait for last month's bill", "src/billing/store.ts", "bill_month < $2 AND amount", "bill_month <= $2 AND amount", CHARGES],
  ["test keys only", "src/billing/stripe.ts", "!/^(sk|rk)_test_/.test(d.key)", "false", CHARGES],
  ["a late payer starts no new month", "src/billing/gate.ts", "if (s.late)", "if (false)", CHECK],
  ["a second client month needs an agreed price", "src/billing/gate.ts", "if (s.plan) return", "if (true) return", CHECK],
  ["of two free starts at once, one gets it", "src/billing/gate.ts", '(why === "ask" || (await d.store.takeFreeStart(key.firmId, key.clientId, key.month)))', "true", CHECK],
  ["asking alone takes no free start", "src/billing/gate.ts", 'why === "ask" || ', "", CHECK],
  ["a mistyped setting is an error", "src/billing/in-worker.ts", 'throw new Error(\'BILLING must be "on" or "off".\');', "return false;", CHECK],
  ["no key, no new month", "src/billing/in-worker.ts", "if (!env.STRIPE_SECRET_KEY) throw", "if (false) throw", CHECK],
  ["a credit is split between what is owed and what was paid", "src/billing/stripe.ts", "all > owed ? all - owed : 0n", "0n", CHECK],
  ["a line goes on its own month's bill", "src/billing/stripe.ts", "{ customer, invoice, \"pricing[price]\"", "{ customer, \"pricing[price]\"", CHARGES],
  ["every part of the offer is agreed to", "src/billing/rules.ts", "a.included === x.included && ", "", "test/api/billing.test.ts"],
  ["the bigger size has its own price", "src/billing/rules.ts", "t.bigger && n >= t.bigger.from", "false", CHARGES],
  ["the one start asks the paid check", "src/month/start.ts", "may.ok ? mayBill(env, sql, key) : may", "may", CHECK],
  ["only an upheld dispute is credited", "src/billing/run.ts", 'c.dispute !== "upheld"', "c.dispute === null", CHECK],
  ["a dispute has 30 days", "src/billing/store.ts", 'return "too_late"', 'void 0', CHECK],
  ["only the founder decides a dispute", "src/billing/schema.sql", "GRANT SELECT ON billing_dispute_decisions", "GRANT SELECT, INSERT ON billing_dispute_decisions", CHECK],
  ["a refusal always says why", "src/billing/decide.ts", "if (!upheld && !said) throw", "if (false) throw", "test/billing/dispute-script.node.ts"],
  ["only a message Stripe signed is read", "src/billing/webhook.ts", "if (!(await genuine(", "if (false && !(await genuine(", CHECK],
  ["an AI app is sent to our page, and no month starts", "src/mcp/server.ts", "if (!bill.ok) {", "if (false) {", "test/api/billing.test.ts"],
  ["only the owner agrees to a price", "src/api/billing.ts", '!may(roles, "manage_billing")', "false", "test/api/billing.test.ts"],
];
const one = ([guard, file, from, to, test], i) => new Promise((done) => {
  const dir = join(out, `b${i}`);
  mkdirSync(dir, { recursive: true });
  cpSync(product, dir, { recursive: true, filter: (p) => !/\/(node_modules|\.wrangler|\.cloudflare|dist|\.dev\.vars[^/]*|\.env[^/]*)$/.test(p) });
  symlinkSync(join(product, "node_modules"), join(dir, "node_modules"));
  const text = readFileSync(join(dir, file), "utf8");
  if (text.split(from).length !== 2) return done(`CANNOT BREAK  ${guard}: the line is not there once`);
  writeFileSync(join(dir, file), text.replace(from, () => to));
  const args = ["vitest", "run", ...(test.endsWith(".node.ts") ? ["--config", DB] : []), test];
  execFile("npx", args, { cwd: dir, maxBuffer: 1e8 }, (_e, so) => {
    const failed = [...new Set([...so.matchAll(/^\s+×\s+(.+?)\s+\d+ms$/gm)].map((m) => m[1]))];
    done(failed.length ? `caught      ${guard}\n${failed.map((f) => `              failed: ${f}`).join("\n")}` : `NOT CAUGHT  ${guard}\n${so.slice(-600)}`);
  });
});
const results = [];
let next = 0;
await Promise.all(Array.from({ length: 4 }, async () => { while (next < BREAKS.length) { const i = next++; results[i] = await one(BREAKS[i], i); } }));
console.log(results.join("\n"));
console.log(`${results.filter((r) => r.startsWith("caught")).length} of ${BREAKS.length} guards caught when broken.`);
// Assumed by Claude: None.
