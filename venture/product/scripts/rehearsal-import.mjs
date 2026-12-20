// Step 26, rehearsal cycle 1 (the founder's picks, 20 December 2026): Copperleaf Supply's October 2026 (synthetic,
// venture/evidence/rehearsals/copperleaf/) brought into rehearsal firm 1 through the normal pages and /api/v1/imports,
// with the founder as the client's reviewer on their own account and real passkey. Each move is its own command:
//
//   invite-me   firm 1's made-up owner invites the founder's address as a reviewer (owner's passkey touch, as on the
//               home page) and prints the invitation link for the founder to open in their own browser
//   confirm-me  after the founder has joined and added a passkey: the owner confirms them as reviewer (a script
//               confirming a reviewer is a rehearsal shortcut only, the founder's pick)
//   upload      firm 1's made-up preparer brings the package in, naming the founder as reviewer
//   status      what /api/v1/imports/copperleaf shows the preparer
//   start       after the founder has confirmed the package: the preparer starts October
//   confirm-package   STAGING ONLY: the made-up reviewer presses "Confirm this package" with their virtual passkey,
//               so the whole path is checked end to end before production (on production the founder presses it)
//
// Run with LD_TARGET=production LD_PEOPLE=ld-rehearsal-firm1 LD_FIRM="Rehearsal Firm 1 (CA & CPA practice, AI-played)".
// The founder's address comes from LD_ME or, with --clipboard, from the clipboard; it is never written to a file or
// printed. Made-up @example.test people only, apart from the founder. No database writes of its own, no model calls.
import { execSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { BASE, closeBrowser, FIRM_NAME, PEOPLE, person, signInOrUp, TARGET, useFirm } from "./staging-people.mjs";

const LABEL = "Rehearsal with an AI-played client, not a pilot";
const CLIENT = { clientId: "copperleaf", clientName: "Copperleaf Supply (synthetic)", month: "2026-10" };
const DIR = new URL("../../evidence/rehearsals/copperleaf/october-2026/", import.meta.url);
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const fail = (why) => { throw new Error(`${why} Nothing more was run.`); };

const args = process.argv.slice(2);
const move = args.find((a) => !a.startsWith("--"));
if (!["invite-me", "confirm-me", "upload", "status", "start", "confirm-package"].includes(move ?? "")) fail("Say which move: invite-me, confirm-me, upload, status, start or confirm-package.");
// Cycle 3 (the founder's pick a, 20 December 2026): rehearsal firm 2 brings in the same package. Its one made-up person
// (LD_OWNER) is owner, preparer and self-confirmed reviewer, and confirms with their virtual passkey (the founder's
// pick for firm 2). Firm 1's reviewer is the founder, who confirms in their own browser.
const SOLO = FIRM_NAME.startsWith("Rehearsal Firm 2") || (TARGET === "staging" && FIRM_NAME.startsWith("Made-up Solo Firm")); // the second: cycle 3's trial on staging
if (TARGET === "production" && !FIRM_NAME.startsWith("Rehearsal Firm 1") && !SOLO) fail(`On production LD_FIRM must be rehearsal firm 1 or 2, not "${FIRM_NAME}".`);
if (TARGET === "production" && move === "confirm-package" && !SOLO) fail("On production firm 1's package is confirmed by the founder in their own browser.");
if (SOLO && ["invite-me", "confirm-me"].includes(move)) fail("Firm 2 is a one-person practice: nobody is invited.");
const me = (() => {
  if (!["invite-me", "confirm-me"].includes(move)) return null;
  const a = (args.includes("--clipboard") ? execSync("pbpaste").toString() : process.env.LD_ME ?? "").trim();
  if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(a)) fail("Copy your own email address first (or set LD_ME).");
  if (a.toLowerCase().endsWith("@example.test")) fail("That is a made-up address; this move is for your own.");
  return a.toLowerCase();
})();
log(`${LABEL}. ${TARGET}: ${BASE}, firm "${FIRM_NAME}", move ${move}.`);

try {
  if (move === "invite-me" || move === "confirm-me") {
    const owner = await person(PEOPLE.owner);
    log("owner:", await signInOrUp(owner));
    const firmId = await useFirm(owner);
    const full = async () => JSON.parse((await owner.api(`/api/auth/organization/get-full-organization?organizationId=${firmId}`)).body);
    const mine = (await full()).members?.find((m) => m.user.email.toLowerCase() === me);

    if (move === "invite-me") {
      if (mine) {
        log(`you: already in the firm, as ${mine.role}`);
      } else {
        const pending = JSON.parse((await owner.api(`/api/auth/organization/list-invitations?organizationId=${firmId}`)).body);
        let id = Array.isArray(pending) ? pending.find((i) => i.email.toLowerCase() === me && i.status === "pending" && i.role === "reviewer")?.id : undefined;
        if (!id) {
          await owner.page.goto(`${BASE}/`);
          await owner.page.getByLabel("Invite someone to this firm").fill(me);
          await owner.page.getByRole("radio", { name: "reviewer", exact: true }).click();
          await owner.page.getByRole("button", { name: "Invite as reviewer (touch your passkey)" }).click();
          const link = owner.page.getByLabel("Invitation link");
          await link.waitFor({ timeout: 20000 }).catch(async () => fail(`No invitation link. The page says: ${(await owner.page.locator("main").innerText()).slice(0, 300).replaceAll(me, "your address")}`));
          id = new URL(await link.inputValue()).searchParams.get("id") ?? fail("The invitation link has no ID.");
          log("you: invited as reviewer, by the owner's passkey touch");
        } else log("you: an invitation is already waiting; here it is again");
        console.log(`\nOpen this in your own browser, create your account with your own address (a password of 12 or more\ncharacters), accept, then add your passkey on ${BASE}/passkey:\n\n  ${BASE}/accept-invitation?id=${encodeURIComponent(id)}\n`);
      }
    } else {
      if (!mine) fail("You are not in the firm yet: open the invitation link first.");
      await owner.page.goto(`${BASE}/`);
      await owner.page.getByText("Your reviewers").waitFor({ timeout: 20000 });
      const row = owner.page.locator("div.space-y-1").filter({ hasText: `(${me})` });
      await row.first().waitFor({ timeout: 20000 }).catch(() => fail("The owner's page does not list you as a reviewer."));
      if (/: confirmed/.test(await row.first().innerText())) {
        log("you: already confirmed by the owner");
      } else {
        const button = row.getByRole("button", { name: "They said yes: confirm (touch your passkey)" });
        if ((await button.count()) === 0) fail("There is no button to confirm you: add your passkey on /passkey first.");
        await button.first().click();
        await row.first().getByText(/: confirmed/).waitFor({ timeout: 20000 }).catch(() => fail("You were not confirmed."));
        log("you: confirmed as reviewer by the made-up owner (a rehearsal shortcut; a real firm's owner meets or calls you first)");
      }
    }
    await owner.close();
  } else if (move === "confirm-package") {
    const rev = await person(SOLO ? PEOPLE.owner : PEOPLE.reviewer);
    log(SOLO ? "the one-person practice (as reviewer):" : "reviewer:", await signInOrUp(rev));
    await useFirm(rev);
    await rev.page.goto(`${BASE}/`);
    const button = rev.page.getByRole("button", { name: `Confirm this package is ${CLIENT.clientId}'s books for ${CLIENT.month}` });
    await button.waitFor({ timeout: 20000 }).catch(async () => fail(`No package waits for this reviewer. The page says: ${(await rev.page.locator("main").innerText()).slice(0, 400)}`));
    await button.click();
    if (!(await rev.sees(/^Confirmed: /, 20000))) fail(`Not confirmed. The page says: ${(await rev.page.locator("main").innerText()).slice(0, 400)}`);
    log(`reviewer: confirmed the package with their passkey (made-up reviewer, ${TARGET})`);
    await rev.close();
  } else {
    const prep = await person(SOLO ? PEOPLE.owner : PEOPLE.preparer);
    log(SOLO ? "the one-person practice (as preparer):" : "preparer:", await signInOrUp(prep));
    const firmId = await useFirm(prep);

    if (move === "upload") {
      // On production the reviewer is the firm's one reviewer who is not a made-up person: the founder, after
      // confirm-me. On staging it is the made-up reviewer.
      const members = JSON.parse((await prep.api(`/api/auth/organization/get-full-organization?organizationId=${firmId}`)).body).members ?? [];
      const named = SOLO ? PEOPLE.owner : TARGET === "production" ? "you" : PEOPLE.reviewer;
      const founders = members.filter((m) => String(m.role).split(",").includes("reviewer") && (SOLO ? m.user.email === PEOPLE.owner : TARGET === "production" ? !m.user.email.endsWith("@example.test") : m.user.email === PEOPLE.reviewer));
      if (founders.length !== 1) fail(`Expected exactly one reviewer to name (${named}); found ${founders.length}.`);
      const files = readdirSync(DIR).filter((n) => n.endsWith(".csv")).sort().map((name) => ({ name, text: readFileSync(new URL(name, DIR), "utf8") }));
      log(`package: ${files.length} files, ${files.reduce((n, f) => n + Buffer.byteLength(f.text), 0)} bytes, reviewer: ${named} (${founders[0].userId})`);
      const t0 = Date.now();
      const r = await prep.api("/api/v1/imports", { method: "POST", headers: { origin: BASE }, body: JSON.stringify({ ...CLIENT, reviewerUserId: founders[0].userId, files }) });
      log(`upload: ${r.status} in ${Date.now() - t0} ms`);
      const body = JSON.parse(r.body || "{}");
      if (r.status !== 201) fail(`The package was not brought in: ${body.error ?? r.body.slice(0, 300)}`);
      log(`brought in: ${body.clientId} ${body.month}, ${body.fingerprint}; ${body.totals.entries} entries, ${body.totals.ledgerLines} ledger lines; ${body.flags.length} flags`);
      for (const f of body.flags) log(`  flag: ${f}`);
      if (TARGET === "production" && !SOLO) console.log(`\nReady for you to press: open ${BASE}/ signed in as yourself, in rehearsal firm 1. Under "Packages waiting for\nyou to confirm", check what it shows against the package, then confirm it with your passkey.\n`);
      else log(`next: confirm-package (the made-up reviewer presses the button, ${TARGET})`);
    }
    if (move === "status") {
      const r = await prep.api(`/api/v1/imports/${CLIENT.clientId}`);
      const b = JSON.parse(r.body || "{}");
      log(`status: ${r.status}`, r.status === 200 ? `${b.month}, ${b.fingerprint}, confirmed: ${b.confirmed}, brought in by ${b.by} at ${b.at}` : b.error);
    }
    if (move === "start") {
      const r = await prep.api(`/api/v1/months/${CLIENT.clientId}/${CLIENT.month}/start`, { method: "POST", headers: { origin: BASE } });
      log(`start: ${r.status}`, r.body.slice(0, 300));
      if (r.status === 202 && !SOLO) console.log(`\nStarted. When its approval and signing links are ready they show on ${BASE}/ under the month, for you only.\n`);
    }
    await prep.close();
  }
} finally {
  await closeBrowser();
}

// Assumed by Claude:
// - The founder is found among firm 1's members by being its one reviewer whose address is not @example.test, so the
//   upload needs no address. confirm-me finds the founder's row by the address given, which is never printed.
// - The preparer starts the month (a preparer may, rulebook 0.3.1 is about entries, not starts); the founder approves and signs.
