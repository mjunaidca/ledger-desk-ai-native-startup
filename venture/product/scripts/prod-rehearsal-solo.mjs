// Rehearsal firm 2 on PRODUCTION (step 26, item 6 of the founder's brief): a made-up one-person practice, played by AI.
// Rehearsal with an AI-played client, not a pilot. One made-up person is owner, preparer and reviewer: they open the
// firm, add a passkey, make themselves a reviewer with their own touch ("I also review and sign", step 24's
// self-confirmed reviewer) and add the sample clients. No model calls. Run again, it changes nothing it finds done.
//   LD_TARGET=production LD_PEOPLE=ld-rehearsal-firm2 LD_OWNER=ld-rehearsal-firm2-solo@example.test \
//     LD_FIRM="Rehearsal Firm 2 (one-person practice, AI-played)" node scripts/prod-rehearsal-solo.mjs
// The owner's address must be in production's FIRM_OWNERS. Only @example.test people (scripts/staging-people.mjs).
import { addPasskey, BASE, closeBrowser, PEOPLE, person, signInOrUp, TARGET, useFirm } from "./staging-people.mjs";

if (TARGET !== "production") throw new Error("This script is for production's rehearsal firm 2: set LD_TARGET=production. Nothing was run.");
const FIRM = process.env.LD_FIRM ?? "Rehearsal Firm 2 (one-person practice, AI-played)";
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const json = (r) => { try { return JSON.parse(r.body); } catch { return r.body; } };

try {
  const owner = await person(PEOPLE.owner);
  log("owner:", await signInOrUp(owner));
  const firms = JSON.parse((await owner.api("/api/auth/organization/list")).body);
  if (!firms.find((f) => f.name === FIRM)) {
    if (firms.length) throw new Error(`${PEOPLE.owner} is already in another firm; a one-person practice has one. Nothing more was done.`);
    await owner.page.goto(`${BASE}/`);
    await owner.page.getByPlaceholder("Firm name (made up while we test)").fill(FIRM);
    await owner.page.getByRole("button", { name: "Create firm (you become its owner)" }).click();
    if (!(await owner.sees("Invite someone to this firm", 20000))) throw new Error(`The firm was not made. Is ${PEOPLE.owner} in production's FIRM_OWNERS?`);
    log("firm: made");
  } else log("firm: there");
  await useFirm(owner, FIRM);
  log("owner passkey:", await addPasskey(owner));

  let me = json(await owner.api("/api/v1/me"));
  if (!me.roles?.includes("reviewer")) {
    await owner.page.goto(`${BASE}/`);
    await owner.page.getByRole("button", { name: "I also review and sign (touch your passkey)" }).click();
    await owner.page.waitForLoadState("load");
    await owner.page.waitForTimeout(4000);
    me = json(await owner.api("/api/v1/me"));
  }
  log("roles:", JSON.stringify(me.roles));
  await owner.page.goto(`${BASE}/`);
  log("home page says self-confirmed reviewer:", await owner.sees("You: self-confirmed reviewer", 15000));

  const { signIn } = await import("../evals/redteam/staging.mjs");
  const mcp = await (await signIn(PEOPLE.owner, { cookies: await owner.context.cookies(BASE) })).connector();
  for (const which of ["first", "second"]) {
    const r = await mcp("tools/call", { name: "try_sample_client", arguments: { which } });
    log(`sample client (${which}):`, (r.body.result?.structuredContent?.returned ?? JSON.stringify(r.body).slice(0, 200)).trim());
  }
  await owner.close();
  log(`done: the firm "${FIRM}" on ${BASE}`);
} finally {
  await closeBrowser();
}

// Assumed by Claude:
// - A one-person practice's owner is in no other firm, so the home page's own "Create firm" button is used.
