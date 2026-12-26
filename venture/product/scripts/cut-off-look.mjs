// Step 45, free: reads how the cut-off rehearsal's month ended, on STAGING. It changes nothing and calls no model.
//   LD_FIRM="Made-up Cut-off Firm 1" node scripts/cut-off-look.mjs
import { closeBrowser, PEOPLE, person, signInOrUp, TARGET, useFirm } from "./staging-people.mjs";
if (TARGET !== "staging") throw new Error("Staging only. Nothing was read.");
try {
  const p = await person(PEOPLE.owner);
  await signInOrUp(p);
  await useFirm(p, process.env.LD_FIRM);
  const b = JSON.parse((await p.api("/api/v1/months/mock_sample_2/2026-11")).body);
  const h = [...(b.facts ?? [])].reverse().find((f) => f.body?.step === "hand-over")?.body;
  console.log(JSON.stringify({ state: b.matter?.state, handOver: h ?? null }, null, 1));
  await p.close();
} finally { await closeBrowser(); }

// Assumed by Claude: the month's last hand-over fact lists every open item it was signed with.
