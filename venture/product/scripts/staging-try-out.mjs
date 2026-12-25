// Step 44: the founder's own try-out on STAGING, in a made-up firm that they join as its reviewer with their own account and passkey.
// Their own firm can't show it: its number falls outside the trial, and the home page offers "Create firm" only to someone in no firm.
// Copy into venture/product/scripts/ and run from venture/product. The founder's address is read from LD_FOUNDER, and is never printed or written.
//   node scripts/staging-try-out.mjs make                          makes firms until one is in the first trial; adds the made-up preparer; prints the firm's name and ID
//   LD_FIRM="..." LD_FOUNDER=<address> node scripts/staging-try-out.mjs invite    invites the founder as reviewer; prints the link they open
//   LD_FIRM="..." LD_FOUNDER=<address> node scripts/staging-try-out.mjs finish    after they accepted: confirms them, then adds the second sample client
// The sample client comes last on purpose: it is assigned to whoever is in the firm at that moment. No model is called and no month is opened.
import { createHash } from "node:crypto";
import { addPasskey, BASE, closeBrowser, PEOPLE, person, signInOrUp, TARGET, useFirm } from "./staging-people.mjs";

const part = process.argv[2];
const NAME = process.env.LD_FIRM;
const FOUNDER = process.env.LD_FOUNDER ?? "";
if (TARGET !== "staging" || !["make", "invite", "finish"].includes(part) || (part !== "make" && (!NAME || !FOUNDER.includes("@")))) throw new Error("Usage: make, or LD_FIRM and LD_FOUNDER with invite or finish. Staging only. Nothing was run.");
const stop = (why) => { throw new Error(why); };
// The same sum as release_bucket() in src/learning/releases.sql, for release 1 and the sample's open month.
const numberOf = (firm) => Number.parseInt(createHash("sha256").update(`${firm}|1|close:${firm}:mock_sample_2:2026-11`).digest("hex").slice(0, 8), 16) % 10_000;

async function invite(owner, firmId, email, role) {
  const pending = JSON.parse((await owner.api(`/api/auth/organization/list-invitations?organizationId=${firmId}`)).body);
  const there = Array.isArray(pending) ? pending.find((i) => i.email.toLowerCase() === email.toLowerCase() && i.status === "pending" && i.role === role) : undefined;
  if (there) return there.id;
  await owner.page.goto(`${BASE}/`);
  await owner.page.getByLabel("Invite someone to this firm").fill(email);
  await owner.page.getByRole("radio", { name: role, exact: true }).click();
  await owner.page.getByRole("button", { name: `Invite as ${role} (touch your passkey)` }).click();
  const link = owner.page.getByLabel("Invitation link");
  await link.waitFor({ timeout: 20000 }).catch(() => stop(`No invitation link for the ${role}.`));
  return new URL(await link.inputValue()).searchParams.get("id") ?? stop("The invitation link has no ID.");
}

try {
  const owner = await person(PEOPLE.owner);
  await signInOrUp(owner);
  await addPasskey(owner);
  if (part === "make") {
    let firm;
    for (let i = 1; i <= 8 && !firm; i += 1) {
      const name = `Made-up Try-out Firm ${new Date().toISOString().slice(11, 19).replace(/:/g, "")}`;
      const r = await owner.api("/api/auth/organization/create", { method: "POST", body: JSON.stringify({ name, slug: `made-up-try-out-${Math.random().toString(36).slice(2, 10)}` }) });
      if (r.status !== 200) stop(`The firm was not made: ${r.status}`);
      const made = JSON.parse(r.body);
      const n = numberOf(made.id);
      console.log(`${name} ${made.id} number ${n}: ${n < 5000 ? "in the trial, used" : "outside the trial, left as it is"}`);
      if (n < 5000) firm = made;
      else await new Promise((done) => setTimeout(done, 1100));
    }
    if (!firm) stop("Eight firms, and none in the trial. Nothing more was made.");
    await useFirm(owner, firm.name);
    const id = await invite(owner, firm.id, PEOPLE.preparer, "preparer");
    const p = await person(PEOPLE.preparer);
    await signInOrUp(p, { invitation: id });
    if (!new URL(p.page.url()).pathname.startsWith("/accept-invitation")) await p.page.goto(`${BASE}/accept-invitation?id=${encodeURIComponent(id)}`);
    await p.page.getByRole("button", { name: "Accept invitation" }).click();
    await p.page.waitForURL((u) => u.pathname === "/", { timeout: 20000 });
    await p.close();
    console.log(`Next: LD_FIRM="${firm.name}" with invite`);
  } else {
    const firmId = await useFirm(owner, NAME);
    if (numberOf(firmId) >= 5000) stop("This firm is outside the trial. Nothing was changed.");
    if (part === "invite") console.log(`${BASE}/accept-invitation?id=${encodeURIComponent(await invite(owner, firmId, FOUNDER, "reviewer"))}`);
    else {
      const members = JSON.parse((await owner.api(`/api/auth/organization/get-full-organization?organizationId=${firmId}`)).body).members ?? [];
      if (!members.some((m) => m.user.email.toLowerCase() === FOUNDER.toLowerCase())) stop("The founder has not accepted yet. Nothing was changed.");
      await owner.page.goto(`${BASE}/`);
      await owner.page.getByText(/: (not )?confirmed/).first().waitFor({ timeout: 20000 }).catch(() => stop("The owner's page lists no reviewer."));
      const confirm = owner.page.getByRole("button", { name: "They said yes: confirm (touch your passkey)" });
      if (await confirm.count()) await confirm.first().click();
      if (!(await owner.sees(/: confirmed/, 20000))) stop("The reviewer was not confirmed. If the page says they have no passkey, they add one first.");
      console.log("reviewer: confirmed by the made-up owner");
      const { signIn } = await import("../evals/redteam/staging.mjs");
      const mcp = await (await signIn(PEOPLE.owner, { cookies: await owner.context.cookies(BASE) })).connector();
      const r = await mcp("tools/call", { name: "try_sample_client", arguments: { which: "second" } });
      console.log("sample client:", (r.body.result?.structuredContent?.returned ?? "no answer").slice(0, 200));
      console.log(`Next: zsh scripts/staging-lesson.sh ${firmId}`);
    }
  }
  await owner.close();
} finally {
  await closeBrowser();
}

// Assumed by Claude:
// - The presses are those of scripts/staging-test-firm.mjs, which has run on staging. `make` and `invite` ran on staging on 25 December 2026; `finish` has not run yet.
// - The founder has a passkey on staging since 19 December 2026 (step 24's notes), so the owner can confirm them.
