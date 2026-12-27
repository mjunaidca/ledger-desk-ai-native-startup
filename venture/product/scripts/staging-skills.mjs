// Step 39 on STAGING, with made-up people and firms only: rules typed and approved on our own page with a virtual passkey
// touch, then asked for over MCP with the standard Skills extension, as an AI app would. Asks no model. Prints no token.
//   LD_FIRM="Made-up Test Firm 29" LD_OTHER="Made-up Test Firm 29B" node scripts/staging-skills.mjs
// It takes its rules back at the end and lets everyone connect again, as before it ran.
import { signIn } from "../evals/redteam/staging.mjs";
import { sharedSkills } from "./sync-skills.mjs";
import { BASE, closeBrowser, FIRM_NAME, PEOPLE, person, signInOrUp, TARGET, useFirm } from "./staging-people.mjs";

if (TARGET !== "staging") throw new Error("Staging only. Nothing was run.");
const OTHER = process.env.LD_OTHER ?? "";
const NEW = "2026-07-28";
const EVERYONE = ["owner", "admin", "reviewer", "preparer", "viewer", "client"];
const said = `Checked ${new Date().toISOString().slice(0, 16)}: fuel is always the van.`;
let failed = 0;
const check = (name, ok, more = "") => { if (!ok) failed += 1; console.log(`${ok ? "PASS" : "FAIL"} ${name}${more ? ` (${more})` : ""}`); };

/** One made-up person's AI app: connected once for one firm, then asked with the Skills extension. */
async function app(who, firmId) {
  const chosen = await who.post("/api/auth/organization/set-active", { organizationId: firmId });
  if (chosen.status !== 200) throw new Error(`choose the firm: ${chosen.status}`);
  const { url, token } = await who.token(firmId);
  return async (method, params = {}) => {
    const _meta = { "io.modelcontextprotocol/protocolVersion": NEW, "io.modelcontextprotocol/clientInfo": { name: "ledger-desk-check", version: "1" }, "io.modelcontextprotocol/clientCapabilities": { extensions: { "io.modelcontextprotocol/skills": {} } } };
    const r = await fetch(url, { method: "POST", signal: AbortSignal.timeout(60_000), headers: { authorization: `Bearer ${token}`, "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": NEW, "mcp-method": method, ...(params.uri ? { "mcp-name": params.uri } : {}) }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: { ...params, _meta } }) });
    const text = await r.text();
    const line = text.startsWith("{") ? text : (text.split("\n").find((l) => l.startsWith("data: {")) ?? "data: {}").slice(6);
    let body = {};
    try { body = JSON.parse(line); } catch {}
    return { status: r.status, ...body };
  };
}
const names = (r) => (r.result?.skills ?? []).map((s) => s.name ?? s.frontmatter?.name ?? s.uri).sort();

try {
  const owner = await person(PEOPLE.owner);
  await signInOrUp(owner);
  const otherId = OTHER ? await useFirm(owner, OTHER) : null;
  const firmId = await useFirm(owner, FIRM_NAME);
  const reviewer = await signIn(PEOPLE.reviewer);
  const ownerApp = await signIn(PEOPLE.owner);
  const { page } = owner;
  const button = (name) => page.getByRole("button", { name, exact: typeof name === "string" });
  const sees = (t) => page.getByText(t).first().waitFor({ timeout: 20000 }).then(() => true, () => false);
  const send = (path, body) => owner.api(`/api/v1/skills/${path}`, { method: "POST", body: JSON.stringify({ firmId, ...body }) });
  const seen = async () => JSON.parse((await owner.api("/api/v1/skills")).body);

  await page.goto(`${BASE}/skills?firm=${firmId}`);
  const opens = await sees("Write rules");
  check("the owner's page opens on the running product", opens, opens ? "" : (await page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 200));
  if (!opens) throw new Error("Stopped there.");
  const reviewerApp = await app(reviewer, firmId);
  // Our own guide: served with the exact text in this folder when the repo holds its approval, and to nobody when it doesn't.
  const [guide] = sharedSkills();
  const guideUri = `skill://${guide.name}/SKILL.md`;
  const signed = guide.approved?.fingerprint === guide.fingerprint;
  const before = names(await reviewerApp("skills/list"));
  check(signed ? "our own guide is in the list" : "our own guide is a draft, so it is not in the list", before.includes(guide.name) === signed, `list: ${before.join(", ") || "empty"}`);
  const words = (await reviewerApp("resources/read", { uri: guideUri })).result?.contents?.[0]?.text;
  check(signed ? "and its words are exactly the ones approved" : "and its words reach nobody", words === (signed ? guide.files["SKILL.md"] : undefined));

  await page.getByLabel("Your rules, one on each line").fill(said);
  await button("Save as a draft").click();
  check("a draft is saved", await sees(/Saved as a draft/));
  const draft = (await seen()).skills.find((s) => s.name === "firm-rules");
  const uri = "skill://firm-rules/SKILL.md";
  check("the draft's words reach no AI app", !JSON.stringify(await reviewerApp("resources/read", { uri })).includes(said));

  // A touch asked for other words than these must not approve them.
  const bare = await send("approve", { name: draft.name, version: draft.version, fingerprint: draft.fingerprint });
  check("without a passkey touch the owner approves nothing", bare.status === 403, `answer ${bare.status}`);
  await button(/Approve these exact words/).click();
  check("the owner approves with a passkey touch on the page", await sees(new RegExp(`In use: version ${draft.version},`)));

  const listed = await reviewerApp("skills/list");
  check("the reviewer's AI app now lists the firm's rules", names(listed).includes("firm-rules"), names(listed).join(", "));
  const read = await reviewerApp("resources/read", { uri });
  check("and reads the exact words", JSON.stringify(read.result ?? {}).includes(said));
  check("both answers say private", listed.result?.cacheScope === "private" && read.result?.cacheScope === "private", `${listed.result?.cacheScope}, ${read.result?.cacheScope}`);
  if (otherId) {
    const theirs = await app(ownerApp, otherId);
    const [list, file] = [await theirs("skills/list"), await theirs("resources/read", { uri })];
    check("the same person's AI app, connected for another firm, gets neither", Boolean(list.result) && !JSON.stringify([list, file]).includes(said));
  }

  // The connect rule, with the reviewer's app already connected.
  const rule = async (roles) => {
    await page.reload();
    await sees("Who may connect an AI app");
    const now = (await seen()).connect ?? EVERYONE;
    for (const r of EVERYONE) if (now.includes(r) !== roles.includes(r)) await button(r === "client" ? "client's contact" : r).click();
    await button("Save who may connect (touch your passkey)").click();
    return sees("Saved.");
  };
  check("the owner bars reviewers", await rule(EVERYONE.filter((r) => r !== "reviewer")));
  const barred = await reviewerApp("skills/list");
  check("the reviewer's app, connected before, is refused at once", !barred.result && barred.status >= 400, `answer ${barred.status}`);
  const again = await reviewer.token(firmId).then(() => "let in", (e) => e.message);
  check("and can't connect again", again !== "let in", again);
  check("the owner lets everyone in again", await rule(EVERYONE));
  check("the reviewer's app works again without a new sign-in", Boolean((await reviewerApp("skills/list")).result));

  await page.reload();
  await button("Take these rules back").click();
  check("the owner takes the rules back", await sees(/Taken back/));
  const after = [await reviewerApp("skills/list"), await reviewerApp("resources/read", { uri })];
  check("no AI app gets them any more", Boolean(after[0].result) && !names(after[0]).includes("firm-rules") && !JSON.stringify(after[1]).includes(said));
  const log = await owner.api("/api/v1/activity").catch(() => null);
  if (log?.status === 200) check("the owner's log has the approval and the taking back", /skill_approved/.test(log.body) && /skill_withdrawn/.test(log.body));
  await owner.close();
} catch (e) {
  failed += 1;
  console.log(`FAIL ${String(e?.message ?? e).slice(0, 300)}`);
} finally {
  await closeBrowser();
}
console.log(failed ? `\n${failed} not as they should be.` : "\nAll as they should be.");
process.exit(failed ? 1 : 0);

// Assumed by Claude: a made-up owner's virtual passkey stands in for a person's own touch; no real AI app takes part here.
