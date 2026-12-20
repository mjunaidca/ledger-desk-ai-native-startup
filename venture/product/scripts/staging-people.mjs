// Made-up test people on STAGING, each in their own headless Chromium with a virtual passkey (step 24, item 1).
// Only @example.test accounts. Their passwords and virtual passkeys live in the git-ignored
// .staging-test-accounts.json (0600), written here and never shown. The founder never pastes them anywhere.
// Step 26: LD_TARGET=production points the same helper at production, with its own git-ignored
// .prod-test-accounts.json, for the AI-played rehearsal firms only (Rehearsal with an AI-played client, not a pilot).
// LD_PEOPLE sets the people's prefix (default ld-test): LD_PEOPLE=ld-rehearsal-firm1 gives ld-rehearsal-firm1-owner@example.test.
import { execSync } from "node:child_process";
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { createRequire } from "node:module";

export const TARGET = process.env.LD_TARGET === "production" ? "production" : "staging";
if (process.env.LD_TARGET && process.env.LD_TARGET !== TARGET) throw new Error(`LD_TARGET must be production or unset, not ${process.env.LD_TARGET}. Nothing was run.`);
export const BASE = TARGET === "production" ? "https://ledger-desk-prod.mr-junaid-ca.workers.dev" : "https://ledger-desk-staging.mr-junaid-ca.workers.dev";
const RP = new URL(BASE).hostname;
export const ACCOUNTS_FILE = new URL(TARGET === "production" ? "../.prod-test-accounts.json" : "../.staging-test-accounts.json", import.meta.url);
const FILE = ACCOUNTS_FILE;
if (!execSync(`git check-ignore -q "${FILE.pathname}" && echo yes || echo no`).toString().includes("yes")) throw new Error(`${FILE.pathname.split("/").pop()} is not git-ignored. Nothing was run.`);

/** The test firm's people. The owner's address must be in the target's FIRM_OWNERS. */
const PREFIX = process.env.LD_PEOPLE ?? "ld-test";
if (!/^ld-[a-z0-9-]+$/.test(PREFIX)) throw new Error("LD_PEOPLE must look like ld-something. Nothing was run.");
// On production only the rehearsal firms' made-up people, never staging's test people.
if (TARGET === "production" && !PREFIX.startsWith("ld-rehearsal-")) throw new Error("On production only ld-rehearsal-* people. Nothing was run.");
export const PEOPLE = {
  owner: process.env.LD_OWNER ?? `${PREFIX}-owner@example.test`,
  reviewer: `${PREFIX}-reviewer@example.test`,
  preparer: `${PREFIX}-preparer@example.test`,
  client: `${PREFIX}-client@example.test`,
};
if (!PEOPLE.owner.endsWith("@example.test")) throw new Error("LD_OWNER must be a made-up @example.test address. Nothing was run.");
// A fresh firm for each end-to-end run (a month can be closed only once): LD_FIRM="Made-up Test Firm 2" node ...
export const FIRM_NAME = process.env.LD_FIRM ?? "Made-up Test Firm";

/** Makes the test firm this person's active firm, as choosing it on the home page does. */
export async function useFirm(p, name = FIRM_NAME) {
  const firm = JSON.parse((await p.api("/api/auth/organization/list")).body).find((f) => f.name === name);
  if (!firm) throw new Error(`${p.email} is not in the firm "${name}".`);
  const r = await p.api("/api/auth/organization/set-active", { method: "POST", body: JSON.stringify({ organizationId: firm.id }) });
  if (r.status !== 200) throw new Error(`Could not choose the firm "${name}": ${r.status}`);
  return firm.id;
}

const load = () => (existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : {});
const save = (all) => { writeFileSync(FILE, JSON.stringify(all, null, 1)); chmodSync(FILE, 0o600); };
export function account(email) {
  if (!email.endsWith("@example.test")) throw new Error("Only a made-up @example.test account.");
  const all = load();
  if (!all[email]) { all[email] = { password: randomBytes(24).toString("base64url") }; save(all); }
  return all[email];
}
const keep = (email, change) => { const all = load(); all[email] = { ...all[email], ...change }; save(all); };

const { chromium } = createRequire(`${execSync("npm root -g").toString().trim()}/`)("playwright");
let browser;
export async function openBrowser() { browser ??= await chromium.launch().catch(() => chromium.launch({ channel: "chrome" })); return browser; }
export async function closeBrowser() { await browser?.close(); browser = undefined; }

/** One person's own browser, with a virtual passkey device that holds their saved passkey, if any. */
export async function person(email) {
  const me = account(email);
  const context = await (await openBrowser()).newContext({ viewport: { width: 1000, height: 1000 } });
  // 20 December 2026: on the network of that day, Chrome to workers.dev was reset or stalled about half the time, while
  // Node reached it 15 times of 15 and Chrome loaded other sites. With LD_NODE_NET=1 the page, its address and its
  // passkey stay the browser's, and Node sends its requests (Playwright's route.fetch). Nothing is cached or changed.
  if (process.env.LD_NODE_NET === "1") {
    await context.route("**/*", async (route) => {
      try { await route.fulfill({ response: await route.fetch({ maxRedirects: 0, timeout: 60000 }) }); } catch { await route.abort().catch(() => {}); }
    });
  }
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("WebAuthn.enable");
  const { authenticatorId } = await cdp.send("WebAuthn.addVirtualAuthenticator", { options: { protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
  // A passkey's counter only goes up, and the server refuses one that went back. The saved count may be behind
  // (a run that stopped before saving), so the device starts from the clock in seconds, which only goes up; ahead is always allowed.
  if (me.credential) await cdp.send("WebAuthn.addCredential", { authenticatorId, credential: { ...me.credential, signCount: Math.max((me.credential.signCount ?? 0) + 50, Math.floor(Date.now() / 1000) - 1_700_000_000) } });
  const sees = (text, timeout = 15000) => page.getByText(text).first().waitFor({ timeout }).then(() => true, () => false);
  const call = () => (path, init) => page.evaluate(async ([p, i]) => { const r = await fetch(p, { credentials: "include", ...i, headers: { "content-type": "application/json", ...(i.headers ?? {}) } }); return { status: r.status, body: await r.text() }; }, [path, init]);
  // A page that is still moving (after sign-in it goes on to its next address) is waited for, and asked again once.
  const api = async (path, init = {}) => {
    await page.waitForLoadState("networkidle").catch(() => {});
    try { return await call()(path, init); } catch { await page.waitForLoadState("networkidle").catch(() => {}); return call()(path, init); }
  };
  return {
    email, page, context, sees, api,
    /** Saves the passkey the virtual device now holds, so the next run has it. */
    async keepPasskey() {
      const { credentials } = await cdp.send("WebAuthn.getCredentials", { authenticatorId });
      const c = credentials.find((x) => x.rpId === RP);
      if (!c) throw new Error(`${email}: no passkey on the device.`);
      keep(email, { credential: { credentialId: c.credentialId, isResidentCredential: c.isResidentCredential, rpId: c.rpId, userHandle: c.userHandle, privateKey: c.privateKey, signCount: c.signCount } });
    },
    hasPasskey: () => Boolean(account(email).credential),
    /** Keeps the passkey's counter as it now is, then closes this person's browser. */
    async close() {
      if (account(email).credential) await this.keepPasskey().catch(() => {});
      await context.close();
    },
  };
}

/** Signs in, or makes the account (with the invitation's ID when there is one). Lands on `next`. */
export async function signInOrUp(p, opts = {}, burst = 0, cpu = 0) {
  const { next = "/", invitation } = opts;
  const me = account(p.email);
  const to = invitation ? `/accept-invitation?id=${encodeURIComponent(invitation)}` : next;
  // Step 26: on the Workers Free plan about one call in four ends "Worker exceeded CPU time limit" (503), and the
  // sign-in page then says "Check the email and password" although they were right (seen on production, 19 December
  // 2026; staging is on the same account). The founder chose to stay on Free for now, so a 5xx is asked again, five
  // times at most, and each retry is printed, never hidden. A real refusal (a 4xx) is never retried.
  const again = async (what, status) => {
    if (cpu >= 5) throw new Error(`${p.email}: ${what} answered ${status} six times. Nothing more was tried.`);
    retried += 1;
    console.error(`        (retry: ${p.email} ${what} answered ${status}, the Free plan's CPU limit)`);
    await new Promise((r) => setTimeout(r, Math.min(2000 * 2 ** cpu, 8000)));
    return signInOrUp(p, opts, burst, cpu + 1);
  };
  // 20 December 2026: the Mac's own connection reset or stalled on both Workers' addresses. Opening a page only reads,
  // so a load that fails before any answer is tried again, four times at most, and each try is printed.
  let page;
  for (let i = 0; ; i += 1) {
    try { page = await p.page.goto(`${BASE}/sign-in?next=${encodeURIComponent(to)}`); break; } catch (e) {
      const why = String(e.message).split("\n")[0];
      if (i >= 4 || !/net::ERR_|Timeout/.test(why)) throw e;
      console.error(`        (retry: ${p.email} the sign-in page did not load: ${why.slice(0, 80)})`);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  if (page && page.status() >= 500) return again("the sign-in page", page.status());
  await p.page.getByLabel("Email").fill(p.email);
  await p.page.getByLabel("Password").fill(me.password);
  const answer = p.page.waitForResponse((r) => new URL(r.url()).pathname.startsWith("/api/auth/sign-in"), { timeout: 15000 }).catch(() => null);
  await p.page.getByRole("button", { name: "Sign in", exact: true }).click();
  const away = await p.page.waitForURL((u) => !u.pathname.startsWith("/sign-in"), { timeout: 15000 }).then(() => true, () => false);
  if (away) return "signed in";
  const said = await answer;
  if (said && said.status() >= 500) return again("signing in", said.status());
  // Only an account that does not exist yet is made; any other refusal (too many tries, say) is reported as it is.
  const why = (await p.page.locator("[role=alert], .text-destructive").allInnerTexts()).join(" ");
  // Several accounts signed in within seconds from one computer meet the sign-in page's short burst limit
  // (seen on staging, 18 December 2026): wait it out, twice at most. Our own 15-minute account limit is not waited for.
  if (me.made && /too many requests/i.test(why) && burst < 2) {
    await new Promise((r) => setTimeout(r, 20000));
    return signInOrUp(p, opts, burst + 1);
  }
  if (me.made && why) throw new Error(`${p.email}: sign-in refused. The page says: ${why}`);
  await p.page.getByRole("button", { name: "New here? Create an account" }).click();
  await p.page.getByLabel("Your name").fill(p.email.split("@")[0]);
  await p.page.getByLabel("Email").fill(p.email);
  await p.page.getByLabel("Password").fill(me.password);
  await p.page.getByRole("button", { name: "Create account" }).click();
  keep(p.email, { made: true });
  if (!(await p.page.waitForURL((u) => !u.pathname.startsWith("/sign-in"), { timeout: 20000 }).then(() => true, () => false))) {
    throw new Error(`${p.email}: could not sign in or make the account. The page says: ${(await p.page.locator("[role=alert], .text-destructive").allInnerTexts()).join(" ") || "nothing"}`);
  }
  return "made";
}

/** How many sign-ins were asked again after a 5xx in this run (step 26). */
let retried = 0;
export const signInRetries = () => retried;

/** Adds this person's first passkey through the passkeys page and keeps it. */
export async function addPasskey(p) {
  if (p.hasPasskey()) return "kept";
  await p.page.goto(`${BASE}/passkey`);
  await p.page.getByRole("button", { name: "Add a passkey on this device" }).click();
  await p.page.getByText(/added /).first().waitFor({ timeout: 20000 });
  await p.keepPasskey();
  return "added";
}

// Assumed by Claude:
// - The virtual passkey's private key is kept in the git-ignored file so the next run can touch the same passkey. It opens only made-up staging accounts.
// - A person whose saved passkey was lost (the file deleted) cannot add another one without the old one's touch (F-01): run with a fresh firm instead.

/**
 * Step 26: writes what happens to each open item on the signing page, as a made-up reviewer would. `words` gives one
 * text for each item's key, else one line for all. Says how many boxes there were and whether the button was off
 * until they were filled. A page with no boxes (nothing open, or a release before 20 December 2026) is left alone.
 */
export async function writeOutcomes(page, words = {}) {
  const boxes = page.locator('textarea[id^="outcome-"]');
  const n = await boxes.count();
  const offBefore = await page.locator("#go").isDisabled();
  for (let i = 0; i < n; i++) {
    const key = (await boxes.nth(i).getAttribute("id")).slice("outcome-".length);
    await boxes.nth(i).fill(words[key] ?? "Made-up outcome: the client sends the paper, and it is checked again next month.");
  }
  return { boxes: n, offBefore, offAfter: await page.locator("#go").isDisabled() };
}
