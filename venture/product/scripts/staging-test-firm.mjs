// Makes, or brings back, the made-up test firm on STAGING through the normal pages (step 24, item 1): the owner
// signs up and opens the firm, adds a passkey, invites a reviewer, a preparer and a client contact; each signs up
// from their invitation; the reviewer adds a passkey and the owner confirms them; then the owner adds the
// sample client, so everyone already in the firm is assigned to it. Run again, it changes nothing it finds done.
//   node scripts/staging-test-firm.mjs
// No database writes of its own and no model calls. Needs the owner's address in staging's FIRM_OWNERS.
import { addPasskey, BASE, closeBrowser, FIRM_NAME, PEOPLE, person, signInOrUp } from "./staging-people.mjs";

const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const fail = (why) => { throw new Error(why); };
/** Since the design of 26 December 2026 the home page shows the clients; people and invitations are one page further. */
const SETTINGS = `${BASE}/?view=settings`;

try {
  const owner = await person(PEOPLE.owner);
  log("owner:", await signInOrUp(owner));
  const firms = JSON.parse((await owner.api("/api/auth/organization/list")).body);
  let firm = firms.find((f) => f.name === FIRM_NAME);
  if (!firm && firms.length) {
    // The home page offers "Create firm" only to someone in no firm yet; a second firm goes by the same call it makes.
    const slug = `${FIRM_NAME.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Math.random().toString(36).slice(2, 8)}`;
    const r = await owner.api("/api/auth/organization/create", { method: "POST", body: JSON.stringify({ name: FIRM_NAME, slug }) });
    if (r.status !== 200) fail(`The firm was not made: ${r.status} ${r.body.slice(0, 200)}`);
    firm = JSON.parse(r.body);
    log("firm: made (a further firm, by the page's own call)");
  } else if (!firm) {
    await owner.page.goto(`${BASE}/`);
    await owner.page.getByPlaceholder("Firm name (made up while we test)").fill(FIRM_NAME);
    await owner.page.getByRole("button", { name: "Create firm (you become its owner)" }).click();
    // The page reloads as the new firm's daily view, and only then is the firm there.
    if (await owner.sees("Settings and account", 20000)) await owner.page.goto(SETTINGS);
    if (!(await owner.sees("Invite someone to this firm", 20000))) fail(`The firm was not made. Is ${PEOPLE.owner} in staging's FIRM_OWNERS? The page says: ${(await owner.page.locator("main").innerText()).slice(0, 300)}`);
    firm = JSON.parse((await owner.api("/api/auth/organization/list")).body).find((f) => f.name === FIRM_NAME) ?? fail("The firm is not listed after making it.");
    log("firm: made");
  } else log("firm: there");
  await owner.api("/api/auth/organization/set-active", { method: "POST", body: JSON.stringify({ organizationId: firm.id }) });
  log("owner passkey:", await addPasskey(owner));

  const members = async () => JSON.parse((await owner.api(`/api/auth/organization/get-full-organization?organizationId=${firm.id}`)).body).members?.map((m) => m.user.email) ?? [];
  for (const role of ["reviewer", "preparer", "client"]) {
    const email = PEOPLE[role];
    if ((await members()).includes(email)) { log(`${role}: already in the firm`); continue; }
    // An invitation a stopped run already sent is used again, as its link still works.
    const pending = JSON.parse((await owner.api(`/api/auth/organization/list-invitations?organizationId=${firm.id}`)).body);
    let id = Array.isArray(pending) ? pending.find((i) => i.email === email && i.status === "pending" && i.role === role)?.id : undefined;
    if (!id) {
      await owner.page.goto(SETTINGS);
      await owner.page.getByLabel("Invite someone to this firm").fill(email);
      await owner.page.getByRole("radio", { name: role, exact: true }).click();
      await owner.page.getByRole("button", { name: `Invite as ${role} (touch your passkey)` }).click();
      const link = owner.page.getByLabel("Invitation link");
      await link.waitFor({ timeout: 20000 }).catch(async () => fail(`No invitation link for the ${role}. The page says: ${(await owner.page.locator("main").innerText()).slice(0, 300)}`));
      id = new URL(await link.inputValue()).searchParams.get("id") ?? fail("The invitation link has no ID.");
    }
    const them = await person(email);
    log(`${role}:`, await signInOrUp(them, { invitation: id }));
    if (!new URL(them.page.url()).pathname.startsWith("/accept-invitation")) await them.page.goto(`${BASE}/accept-invitation?id=${encodeURIComponent(id)}`);
    await them.page.getByRole("button", { name: "Accept invitation" }).click();
    await them.page.waitForURL((u) => u.pathname === (role === "reviewer" ? "/start" : "/"), { timeout: 20000 }).catch(() => fail(`The ${role} could not accept.`));
    log(`${role}: joined`);
    await them.close();
  }

  const reviewer = await person(PEOPLE.reviewer);
  await signInOrUp(reviewer);
  log("reviewer passkey:", await addPasskey(reviewer));
  await reviewer.close();

  await owner.page.goto(SETTINGS);
  await owner.page.getByText("Your reviewers").waitFor({ timeout: 20000 });
  // The list loads after the heading: wait for either the button or the word "confirmed".
  await owner.page.getByText(/: (not )?confirmed/).first().waitFor({ timeout: 20000 }).catch(() => fail("The owner's page lists no reviewer."));
  const confirm = owner.page.getByRole("button", { name: "They said yes: confirm (touch your passkey)" });
  if (await confirm.count()) {
    await confirm.first().click();
    if (!(await owner.sees(/: confirmed/))) fail("The reviewer was not confirmed.");
    log("reviewer: confirmed by the owner");
  } else log(`reviewer: ${(await owner.sees(/: confirmed/, 3000)) ? "already confirmed" : "NOT confirmed, and no button to confirm"}`);

  // The sample client, through the AI-app door the owner uses, so everyone already in the firm is assigned to it.
  const { signIn } = await import("../evals/redteam/staging.mjs");
  // The owner's open browser session, so no second password try is spent.
  const mcp = await (await signIn(PEOPLE.owner, { cookies: await owner.context.cookies(BASE) })).connector();
  // Both samples: the first proves and signs; the second (step 24) has a question and an entry to approve.
  for (const which of ["first", "second"]) {
    const r = await mcp("tools/call", { name: "try_sample_client", arguments: { which } });
    const said = r.body.result?.structuredContent?.returned ?? JSON.stringify(r.body).slice(0, 200);
    log(`sample client (${which}):`, said.trim());
  }
  await owner.close();
  log(`done: the firm "${FIRM_NAME}" on ${BASE}`);
} finally {
  await closeBrowser();
}

// Assumed by Claude:
// - The client contact is invited but not assigned: the product has no page for assigning one yet, and the sample client assigns only staff.
// - The owner adds the sample client through the connector, as an owner in Claude or ChatGPT would; no page offers it.
