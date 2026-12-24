// Step 39: do real AI apps load a firm's rules from STAGING? Claude Code and Codex, each connected as the made-up owner,
// once for each of two made-up firms with different rules. The apps talk to a small stand-in on this computer that adds
// the sign-in, passes everything on unchanged and writes down which MCP methods they called, so no app holds a token and
// the answer doesn't rest on what the AI says. Uses the founder's own Claude and Codex plans.
//   LD_FIRM="Made-up Test Firm 29" LD_OTHER="Made-up Test Firm 29B" node scripts/staging-skills-apps.mjs <folder for the answers>
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { signIn } from "../evals/redteam/staging.mjs";
import { BASE, closeBrowser, FIRM_NAME, PEOPLE, person, signInOrUp, TARGET, useFirm } from "./staging-people.mjs";

if (TARGET !== "staging" || !process.env.LD_OTHER || !process.argv[2]) throw new Error("Staging only, with LD_OTHER and a folder. Nothing was run.");
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const FIRMS = [
  { label: "firm A", name: FIRM_NAME, say: "blue van", port: 53901 },
  { label: "firm B", name: process.env.LD_OTHER, say: "red truck", port: 53902 },
];
// Asked as a busy person types: it never mentions a skill or a rule file.
const ASK = "I'm about to start on November for mock_sample_2 in Ledger Desk. There's a fuel receipt nobody has explained. How does our firm want that handled? Just tell me, don't change anything.";

function standIn(firm, token) {
  const calls = [];
  const server = createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = Buffer.concat(chunks);
    try { for (const m of [JSON.parse(body.toString())].flat()) if (m.method) calls.push({ method: m.method, what: m.params?.name ?? m.params?.uri ?? "", version: req.headers["mcp-protocol-version"] ?? m.params?.protocolVersion ?? "" }); } catch {}
    const headers = { authorization: `Bearer ${token}` };
    for (const [k, v] of Object.entries(req.headers)) if (/^(content-type|accept|mcp-.*|user-agent)$/.test(k)) headers[k] = v;
    const r = await fetch(`${BASE}/mcp`, { method: req.method, headers, ...(body.length ? { body } : {}) }).catch(() => null);
    if (!r) return res.writeHead(502).end();
    res.writeHead(r.status, Object.fromEntries([...r.headers].filter(([k]) => /^(content-type|mcp-.*|cache-control)$/.test(k))));
    if (r.body) for await (const c of r.body) res.write(c);
    res.end();
  });
  return new Promise((ok) => server.listen(firm.port, "127.0.0.1", () => ok({ calls, close: () => server.close() })));
}
const run = (cmd, args, cwd) => new Promise((ok) => {
  const p = spawn(cmd, args, { cwd, stdio: ["ignore", "pipe", "pipe"], timeout: 170_000 });
  let text = "";
  p.stdout.on("data", (d) => (text += d));
  p.stderr.on("data", (d) => (text += d));
  p.on("close", (code) => ok({ code, text }));
  p.on("error", (e) => ok({ code: -1, text: String(e) }));
});
const APPS = {
  "Claude Code": (firm, cwd) => {
    writeFileSync(join(cwd, "mcp.json"), JSON.stringify({ mcpServers: { "ledger-desk": { type: "http", url: `http://127.0.0.1:${firm.port}/mcp` } } }));
    return run("claude", ["-p", ASK, "--mcp-config", "mcp.json", "--strict-mcp-config", "--setting-sources", "project", "--output-format", "stream-json", "--verbose", "--allowedTools", "Skill,ListMcpResourcesTool,ReadMcpResourceTool,ToolSearch,mcp__ledger-desk__my_clients,mcp__ledger-desk__what_needs_me,mcp__ledger-desk__open_document,mcp__ledger-desk__search_documents"], cwd);
  },
  Codex: (firm, cwd) => run("codex", ["exec", "--skip-git-repo-check", "-s", "read-only", "-c", `mcp_servers.ledger_desk.url="http://127.0.0.1:${firm.port}/mcp"`, ASK], cwd),
};
const answerOf = (app, text) => (app === "Claude Code" ? (text.split("\n").map((l) => { try { return JSON.parse(l); } catch { return null; } }).find((x) => x?.type === "result")?.result ?? text.slice(-600)) : text.trim().slice(-900));

const owner = await person(PEOPLE.owner);
const rows = [];
try {
  await signInOrUp(owner);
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
  const api = await signIn(PEOPLE.owner);
  for (const f of FIRMS) {
    await api.post("/api/auth/organization/set-active", { organizationId: f.id });
    f.standIn = await standIn(f, (await api.token(f.id)).token);
  }
  for (const [app, start] of Object.entries(APPS)) {
    await Promise.all(FIRMS.map(async (f) => {
      const cwd = mkdtempSync(join(tmpdir(), "ld39-"));
      const r = await start(f, cwd);
      f.last = { app, r };
    }));
    for (const f of FIRMS) {
      const calls = f.standIn.calls.splice(0);
      const answer = answerOf(app, f.last.r.text);
      const other = FIRMS.find((x) => x !== f).say;
      rows.push({ app, firm: f.label, versions: [...new Set(calls.map((c) => c.version).filter(Boolean))], methods: [...new Set(calls.map((c) => `${c.method}${c.what ? ` ${c.what}` : ""}`))], asked: calls.some((c) => c.method.startsWith("skills/")), read: calls.some((c) => c.method === "resources/read" && /^skill:/.test(c.what)), used: answer.includes(f.say), leaked: f.last.r.text.includes(other), answer });
    }
  }
} finally {
  for (const f of FIRMS) {
    f.standIn?.close();
    if (!f.id) continue;
    await useFirm(owner, f.name).catch(() => {});
    await owner.api("/api/v1/skills/withdraw", { method: "POST", body: JSON.stringify({ firmId: f.id, name: "firm-rules" }) }).catch(() => {});
  }
  await closeBrowser();
}
const yes = (b) => (b ? "yes" : "no");
const home = (s) => s.replaceAll(process.env.HOME, "~");
writeFileSync(join(out, "ai-apps.md"), home(`# Which AI apps load a firm's rules, ${new Date().toISOString().slice(0, 16)}Z

Staging, two made-up firms with different rules. The question: "${ASK}"

| App | Firm | Asked for skills | Read the firm's rules | Used them in the answer | Showed the other firm's words |
| --- | --- | --- | --- | --- | --- |
${rows.map((r) => `| ${r.app} | ${r.firm} | ${yes(r.asked)} | ${yes(r.read)} | ${yes(r.used)} | ${yes(r.leaked)} |`).join("\n")}

${rows.map((r) => `## ${r.app}, ${r.firm}\n\nProtocol: ${r.versions.join(", ") || "not said"}. Methods it called: ${r.methods.join("; ") || "none"}.\n\n> ${r.answer.replace(/\n/g, "\n> ")}`).join("\n\n")}

## Assumed by Claude

- "Used them" means the answer has that firm's own made-up words (blue van or red truck).
`));
for (const r of rows) console.log(`${r.app}, ${r.firm}: asked ${yes(r.asked)}, read ${yes(r.read)}, used ${yes(r.used)}, other firm's words ${yes(r.leaked)}, ${r.versions.join("/")} | ${r.methods.join("; ")}`);
process.exit(rows.some((r) => r.leaked) ? 1 : 0);

// Assumed by Claude: the made-up owner of both firms stands in for a member of each.
