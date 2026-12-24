// Step 39: keeps two made-up firms' rules approved on STAGING while a person tries them in a real AI app on this computer.
// The app talks to a small stand-in that adds the made-up owner's sign-in, passes everything on unchanged and notes which
// MCP methods were called. Ctrl+C, or 60 minutes, takes the rules back. Prints no token.
//   LD_FIRM="Made-up Test Firm 29" LD_OTHER="Made-up Test Firm 29B" node scripts/staging-skills-try.mjs <file for the calls>
import { appendFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { signIn } from "../evals/redteam/staging.mjs";
import { BASE, closeBrowser, FIRM_NAME, PEOPLE, person, signInOrUp, TARGET, useFirm } from "./staging-people.mjs";

if (TARGET !== "staging" || !process.env.LD_OTHER || !process.argv[2]) throw new Error("Staging only, with LD_OTHER and a file. Nothing was run.");
const out = process.argv[2];
const FIRMS = [
  { label: "firm A", name: FIRM_NAME, say: "blue van", port: 53901 },
  { label: "firm B", name: process.env.LD_OTHER, say: "red truck", port: 53902 },
];
writeFileSync(out, `# What the AI app asked for, ${new Date().toISOString().slice(0, 16)}Z. Staging, made-up firms.\n`);

function standIn(firm, api) {
  let kept = null;
  // A sign-in lasts 15 minutes, so a new one is asked for after ten.
  const token = async () => {
    if (!kept || Date.now() - kept.at > 600_000) {
      await api.post("/api/auth/organization/set-active", { organizationId: firm.id });
      kept = { at: Date.now(), value: (await api.token(firm.id)).token };
    }
    return kept.value;
  };
  const server = createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = Buffer.concat(chunks);
    try { for (const m of [JSON.parse(body.toString())].flat()) if (m.method) appendFileSync(out, `${new Date().toISOString().slice(11, 19)} ${firm.label} ${m.method} ${m.params?.name ?? m.params?.uri ?? ""} (${m.params?._meta?.["io.modelcontextprotocol/clientInfo"]?.name ?? m.params?.clientInfo?.name ?? req.headers["user-agent"] ?? "?"})\n`); } catch {}
    try {
      const headers = { authorization: `Bearer ${await token()}` };
      for (const [k, v] of Object.entries(req.headers)) if (/^(content-type|accept|mcp-.*|user-agent)$/.test(k)) headers[k] = v;
      const r = await fetch(`${BASE}/mcp`, { method: req.method, headers, ...(body.length ? { body } : {}) });
      res.writeHead(r.status, Object.fromEntries([...r.headers].filter(([k]) => /^(content-type|mcp-.*|cache-control)$/.test(k))));
      if (r.body) for await (const c of r.body) res.write(c);
      res.end();
    } catch { if (!res.headersSent) res.writeHead(502); res.end(); }
  });
  return new Promise((ok) => server.listen(firm.port, "127.0.0.1", () => ok(server)));
}

async function asOwner(act) {
  const owner = await person(PEOPLE.owner);
  try { await signInOrUp(owner); await act(owner); } finally { await closeBrowser(); }
}
const takeBack = () => asOwner(async (owner) => {
  for (const f of FIRMS) {
    const firmId = await useFirm(owner, f.name);
    const r = await owner.api("/api/v1/skills/withdraw", { method: "POST", body: JSON.stringify({ firmId, name: "firm-rules" }) });
    console.log(`${f.label}: rules taken back (${r.status})`);
  }
});
await asOwner(async (owner) => {
  const { page } = owner;
  const say = (t) => page.getByText(t).first().waitFor({ timeout: 25000 });
  for (const f of FIRMS) {
    f.id = await useFirm(owner, f.name);
    await page.goto(`${BASE}/skills?firm=${f.id}`);
    await page.getByLabel("Your rules, one on each line").fill(`A fuel receipt nobody has explained: ask the client "Was this the ${f.say}?" and leave the entry as a question until they answer.`);
    await page.getByRole("button", { name: "Save as a draft" }).click();
    await say(/Saved as a draft/);
    await page.getByRole("button", { name: /Approve these exact words/ }).click();
    await say(/^Approved\./);
  }
});
const servers = [];
for (const f of FIRMS) servers.push(await standIn(f, await signIn(PEOPLE.owner)));
console.log("Ready: firm A on 53901, firm B on 53902.");
let ending = false;
const end = async () => { if (ending) return; ending = true; servers.forEach((s) => s.close()); await takeBack().catch((e) => console.log(`NOT taken back: ${e.message}`)); process.exit(0); };
process.on("SIGINT", end);
process.on("SIGTERM", end);
setTimeout(end, 3_600_000);

// Assumed by Claude: one made-up owner of both firms stands in for a member of each. Only this computer can reach the stand-in, for at most an hour.
