// Step 46: a made-up customer's owner on PRODUCTION asks for our own workers' page, and must get nothing (404).
// It signs in as a rehearsal firm's owner, reads one address and changes nothing. No model is asked. From venture/product:
//   LD_TARGET=production LD_PEOPLE=ld-rehearsal-firm1 node ../../step-46-the-company-runs-on-workers/evidence/production-shut.mjs
import { closeBrowser, PEOPLE, person, signInOrUp, TARGET, useFirm } from "../../venture/product/scripts/staging-people.mjs";

if (TARGET !== "production") throw new Error("Set LD_TARGET=production. Nothing was run.");
try {
  const owner = await person(PEOPLE.owner);
  await signInOrUp(owner);
  await useFirm(owner, "Rehearsal Firm 1 (CA & CPA practice, AI-played)");
  const mine = await owner.api("/api/v1/me");
  const ours = await owner.api("/api/v1/operations");
  // Their own firm must answer first, or the 404 would prove nothing.
  const pass = mine.status === 200 && ours.status === 404;
  console.log(`${new Date().toISOString()} ${pass ? "PASS" : "FAIL"} a customer's owner: their own firm ${mine.status}, our workers' page ${ours.status}`);
  if (!pass) process.exitCode = 1;
} finally {
  await closeBrowser();
}
// Assumed by Claude: the rehearsal firm keeps the name that scripts/prod-cross-tenant.mjs uses.
