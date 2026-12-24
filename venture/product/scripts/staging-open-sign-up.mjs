// Step 40 on STAGING: what a stranger's firm may not do. Made-up person and firm only; asks no model, brings in nothing.
//   LD_OWNER=<made-up owner> LD_FIRM=<their firm> node scripts/staging-open-sign-up.mjs
import { closeBrowser, FIRM_NAME, PEOPLE, person, signInOrUp, TARGET, useFirm } from "./staging-people.mjs";
if (TARGET !== "staging") throw new Error("Staging only. Nothing was run.");
let failed = 0;
const check = (what, r, code) => { const ok = r.status === 403 && r.body.includes(code); if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"} ${what} (${r.status} ${r.body.slice(0, 180)})`); };
try {
  const p = await person(PEOPLE.owner);
  await signInOrUp(p);
  const id = await useFirm(p, FIRM_NAME);
  const post = (path, body) => p.api(path, { method: "POST", body: JSON.stringify(body) });
  check("a second firm is refused", await post("/api/auth/organization/create", { name: "Second", slug: `second-${Date.now()}` }), "already own a firm");
  check("real books are refused", await post("/api/v1/imports", { firmId: id }), "trying Ledger Desk on the made-up client");
} finally { await closeBrowser(); }
process.exit(failed ? 1 : 0);
// Assumed by Claude: None.
