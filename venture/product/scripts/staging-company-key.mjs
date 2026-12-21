// Step 29's demo on STAGING: a made-up firm's own software reads its finished month with a company key, and the same key
// gets nothing of another firm or client. The owner makes the key on our page with a virtual passkey touch.
//   LD_FIRM="Made-up Test Firm 29" LD_OTHER="Made-up Test Firm 29B" node scripts/staging-company-key.mjs [YYYY-MM]
// Both firms have a client called mock_sample_2, so only the key can tell them apart. The key is never printed, and is
// cancelled at the end. No model call.
import { BASE, closeBrowser, FIRM_NAME, PEOPLE, person, signInOrUp, TARGET, useFirm } from "./staging-people.mjs";
if (TARGET !== "staging") throw new Error("Staging only. Nothing was run.");
const OTHER = process.env.LD_OTHER ?? "";
const MONTH = process.argv[2] ?? "2026-11";
const CLIENT = "mock_sample_2";
const NOT_MINE = "mock_sample";
let failed = 0;
const check = (name, ok) => { if (!ok) failed += 1; console.log(`${ok ? "PASS" : "FAIL"} ${name}\n`); };
let key = "";
const call = async (method, path, body, as = "$KEY") => {
  const r = await fetch(`${BASE}${path}`, { method, headers: { authorization: `Bearer ${key}`, ...(body ? { "content-type": "application/json" } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const text = await r.text();
  console.log(`$ curl ${method === "POST" ? "-X POST " : ""}-H "Authorization: Bearer ${as}" ${BASE}${path}${body ? ` -d '${JSON.stringify(body)}'` : ""}\n${r.status} ${text.slice(0, 900)}`);
  return { status: r.status, text };
};
async function makeKey(owner, name) {
  await owner.page.goto(`${BASE}/`);
  await owner.page.getByLabel("Make a key for a program").fill(name);
  await owner.page.getByRole("group", { name: "Clients the key is for" }).getByRole("button", { name: CLIENT, exact: true }).click();
  await owner.page.getByRole("button", { name: "Make the key (touch your passkey)" }).click();
  const shown = owner.page.getByLabel("the new key");
  await shown.waitFor({ timeout: 20000 });
  return shown.inputValue();
}
async function cancelKey(owner, name) {
  await owner.page.goto(`${BASE}/`);
  await owner.page.getByRole("button", { name: `Cancel ${name}`, exact: true }).click();
  await owner.page.getByText(`${name}: cancelled`).first().waitFor({ timeout: 20000 });
}
try {
  const owner = await person(PEOPLE.owner);
  await signInOrUp(owner);
  const otherFirm = await useFirm(owner, OTHER);
  const name = `demo ${new Date().toISOString().slice(0, 16)}`;
  const otherKey = await makeKey(owner, name);
  await useFirm(owner, FIRM_NAME);
  const mine = await makeKey(owner, name);
  console.log(`${new Date().toISOString().slice(0, 16)}Z. ${FIRM_NAME}'s key (read only, for ${CLIENT}) was made on the owner's page. It is written here as $KEY.\n`);
  try {
    key = mine;
    const month = `/api/v1/months/${CLIENT}/${MONTH}`;
    const got = await call("GET", month);
    check("the firm's own software gets its finished month", got.status === 200 && JSON.parse(got.text).state === "finished");
    check("the answer holds none of the case file's own records", !/"facts"|From the case file/.test(got.text));
    check("the same key, naming the other firm: refused", (await call("POST", "/api/v1/tools/month_status", { firmId: otherFirm, clientId: CLIENT, month: MONTH })).status === 403);
    check("the same key, another client of its own firm: refused", (await call("GET", `/api/v1/months/${NOT_MINE}/${MONTH}`)).status === 403);
    check("the same key cannot approve or sign: no such route", (await call("POST", "/api/v1/tools/approval_links", { clientId: CLIENT, month: MONTH })).status === 404);
    key = otherKey;
    const theirs = await call("GET", month, undefined, "$OTHER_FIRMS_KEY");
    check("the other firm's key, the very same address: not this firm's finished month", theirs.status === 404);
    key = "ldk_made_up_key_that_does_not_exist";
    check("a made-up key: refused", (await call("GET", month, undefined, "$MADE_UP")).status === 401);
  } finally {
    await cancelKey(owner, name);
    key = mine;
    check("once the owner cancels it, the key is refused", (await call("GET", `/api/v1/months/${CLIENT}/${MONTH}`)).status === 401);
    await useFirm(owner, OTHER);
    await cancelKey(owner, name);
  }
  await owner.close();
} catch (e) {
  failed += 1;
  console.log(`FAIL ${String(e?.message ?? e).slice(0, 300)}`);
} finally {
  await closeBrowser();
}
process.exit(failed ? 1 : 0);

// Assumed by Claude: the made-up people of scripts/staging-people.mjs stand in for a firm's owner; no real firm has used a key.
