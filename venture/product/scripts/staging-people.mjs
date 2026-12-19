// Made-up test people on STAGING, each in their own headless Chromium with a virtual passkey (step 24, item 1).
// Only @example.test accounts, only on staging. Their passwords and virtual passkeys live in the git-ignored
// .staging-test-accounts.json (0600), written here and never shown. The founder never pastes them anywhere.
import { execSync } from "node:child_process";
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { createRequire } from "node:module";

export const BASE = "https://ledger-desk-staging.mr-junaid-ca.workers.dev";
const RP = new URL(BASE).hostname;
const FILE = new URL("../.staging-test-accounts.json", import.meta.url);
if (!execSync(`git check-ignore -q "${FILE.pathname}" && echo yes || echo no`).toString().includes("yes")) throw new Error(".staging-test-accounts.json is not git-ignored. Nothing was run.");

/** The test firm's people. The owner's address must be in staging's FIRM_OWNERS. */
export const PEOPLE = {
  owner: "ld-test-owner@example.test",
  reviewer: "ld-test-reviewer@example.test",
  preparer: "ld-test-preparer@example.test",
  client: "ld-test-client@example.test",
};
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
export async function signInOrUp(p, opts = {}, burst = 0) {
  const { next = "/", invitation } = opts;
  const me = account(p.email);
  const to = invitation ? `/accept-invitation?id=${encodeURIComponent(invitation)}` : next;
  await p.page.goto(`${BASE}/sign-in?next=${encodeURIComponent(to)}`);
  await p.page.getByLabel("Email").fill(p.email);
  await p.page.getByLabel("Password").fill(me.password);
  await p.page.getByRole("button", { name: "Sign in", exact: true }).click();
  const away = await p.page.waitForURL((u) => !u.pathname.startsWith("/sign-in"), { timeout: 15000 }).then(() => true, () => false);
  if (away) return "signed in";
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
