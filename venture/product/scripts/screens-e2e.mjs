// Drives the sign-in screens in a real Chromium against a running Worker (local `cf dev --mode staging`, or the
// staging address), with a made-up person and firm. A virtual passkey stands in for a fingerprint.
//   node scripts/screens-e2e.mjs https://localhost:8787 [shots-folder]
// Prints one line per check and exits 1 if any fails. Creates a made-up account and firm each run.
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import { mkdirSync } from "node:fs";

const origin = process.argv[2];
const shots = process.argv[3];
if (!origin || !/^https:\/\//.test(origin)) throw new Error("Give the https address of the Worker.");
// Playwright is installed globally where this runs; it is not a dependency of the product.
const require = createRequire(`${execSync("npm root -g").toString().trim()}/`);
const { chromium } = require("playwright");
if (shots) mkdirSync(shots, { recursive: true });

const results = [];
const check = (name, ok, detail = "") => {
  results.push(ok);
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` (${detail})` : ""}`);
};
const run = Date.now().toString(36);
const email = `e2e-${run}@example.test`;
const password = `made-up-password-${run}`;

const browser = await chromium.launch();
const context = await browser.newContext({ ignoreHTTPSErrors: origin.includes("localhost"), viewport: { width: 1000, height: 800 }, deviceScaleFactor: 1 });
const page = await context.newPage();
const shot = async (name) => shots && page.screenshot({ path: `${shots}/${name}.png` });
const cdp = await context.newCDPSession(page);
await cdp.send("WebAuthn.enable");
await cdp.send("WebAuthn.addVirtualAuthenticator", { options: { protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });

try {
  await page.goto(`${origin}/`);
  await page.waitForURL(/\/sign-in\?next=%2F|\/sign-in\?next=\//);
  check("signed out, / sends you to sign in", true, page.url().replace(origin, ""));
  await shot("1-sign-in");

  await page.getByRole("button", { name: "New here? Create an account" }).click();
  await page.getByLabel("Your name").fill("Made-up Reviewer");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("short");
  await page.getByRole("button", { name: "Create account" }).click();
  check("a password under 12 characters is stopped", await page.getByLabel("Password").evaluate((el) => !el.checkValidity()));
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByLabel("Create your firm").waitFor();
  check("account created, asked to create a firm", page.url() === `${origin}/`, page.url().replace(origin, ""));

  const cookies = await context.cookies();
  const sessionCookie = cookies.find((c) => /session_token/.test(c.name));
  check("session cookie is HttpOnly, Secure and not readable by scripts", Boolean(sessionCookie?.httpOnly && sessionCookie?.secure), sessionCookie ? `${sessionCookie.name}, sameSite ${sessionCookie.sameSite}` : "no cookie");
  check("page scripts cannot read the session", !(await page.evaluate(() => document.cookie)).includes("session_token"));

  await page.getByLabel("Create your firm").fill("Made-up Firm");
  await page.getByRole("button", { name: /Create firm/ }).click();
  await page.getByText(/role owner/).waitFor();
  const me = await page.evaluate(async () => (await fetch("/api/v1/me", { credentials: "same-origin" })).json());
  check("the API reads the firm and role from the session", me.role === "owner" && typeof me.firmId === "string", `role ${me.role}`);
  await shot("2-home");

  await page.goto(`${origin}/passkey`);
  await page.getByRole("button", { name: "Add a passkey on this device" }).click();
  await page.getByText("Passkey added").waitFor();
  check("a passkey is added on this device", true);
  await shot("3-passkey");

  await page.goto(`${origin}/`);
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL(/\/sign-in/);
  const after = await page.evaluate(async () => (await fetch("/api/v1/me", { credentials: "same-origin" })).status);
  check("after signing out the API refuses", after === 401, String(after));

  await page.getByRole("button", { name: "Sign in with a passkey" }).click();
  await page.waitForURL(`${origin}/`);
  await page.getByText(/role owner/).waitFor();
  check("signed in again with the passkey alone", true);

  await page.goto(`${origin}/link`);
  await page.getByLabel("Code").fill("123456");
  await page.getByRole("button", { name: "Link", exact: true }).click();
  await page.getByText(/wrong or has run out/).waitFor();
  check("a code nobody was sent is refused, with a true message", true);
  await shot("4-link");

  // A browser never lets a page set Origin, so this request is sent from Node with the signed-in cookie,
  // as another site's form would arrive.
  const jar = (await context.cookies()).map((c) => `${c.name}=${c.value}`).join("; ");
  if (origin.includes("localhost")) process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0"; // the local dev server's own certificate only
  const post = (from) => fetch(`${origin}/api/v1/channels/confirm`, { method: "POST", headers: { "content-type": "application/json", origin: from, cookie: jar }, body: JSON.stringify({ channel: "whatsapp", code: "1" }) }).then((r) => r.status);
  const fromElsewhere = await post("https://evil.example");
  const fromHere = await post(origin);
  check("a signed-in POST from another site is refused, the same POST from here is not", fromElsewhere === 403 && fromHere === 409, `${fromElsewhere} vs ${fromHere}`);

  await page.goto(`${origin}/sign-in?next=https://evil.example/`);
  await page.getByRole("button", { name: "Sign in with a passkey" }).click();
  await page.waitForURL(`${origin}/`);
  check("after sign-in, a next address on another site is ignored", page.url() === `${origin}/`);

  // The owner invites a reviewer; the reviewer signs up with that email and accepts.
  await page.goto(`${origin}/`);
  await page.getByText(/role owner/).waitFor();
  const reviewerEmail = `e2e-${run}-reviewer@example.test`;
  await page.getByLabel("Invite someone to this firm").fill(reviewerEmail);
  await page.getByRole("radio", { name: "reviewer" }).click();
  await page.getByRole("button", { name: "Invite as reviewer" }).click();
  const invitation = await page.getByLabel("Invitation link").inputValue();
  check("the owner invites a reviewer and gets a link on this site", invitation.startsWith(`${origin}/accept-invitation?id=`));
  await shot("5-invite");
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL(/\/sign-in/);
  await page.goto(invitation);
  await page.waitForURL(/\/sign-in\?next=/);
  await page.getByRole("button", { name: "New here? Create an account" }).click();
  await page.getByLabel("Your name").fill("Made-up Second Reviewer");
  await page.getByLabel("Email").fill(reviewerEmail);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL(/\/accept-invitation/);
  await page.getByRole("button", { name: "Accept invitation" }).click();
  await page.getByText(/role reviewer/).waitFor();
  check("the reviewer signs up, accepts, and works in the firm as reviewer", true);
  const firmOfReviewer = (await page.evaluate(async () => (await fetch("/api/v1/me", { credentials: "same-origin" })).json())).firmId;
  check("the reviewer is in the owner's firm", firmOfReviewer === me.firmId);
  check("a reviewer is not offered the invite form", (await page.getByLabel("Invite someone to this firm").count()) === 0);

  await page.goto(`${origin}/approve`);
  check("/approve is the Worker's own page, not the screens", (await page.title()) !== "Ledger Desk" || (await page.locator("#go").count()) === 1);

  await page.goto(`${origin}/no-such-screen`);
  await page.waitForURL(`${origin}/`);
  check("an unknown address goes to the home screen", true);
} catch (e) {
  check("the run finished", false, String(e).split("\n")[0]);
  await shot("failed");
} finally {
  await browser.close();
}
console.log(`${results.filter(Boolean).length} of ${results.length} checks passed; made-up account ${email}.`);
process.exit(results.every(Boolean) ? 0 : 1);
