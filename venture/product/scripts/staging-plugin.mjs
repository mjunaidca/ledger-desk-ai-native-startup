// Step 40: the plugin itself, in Claude Code, against STAGING, with made-up firms. Two parts:
// 1. install: a real install and an update to a next version, from a throwaway marketplace, in a throwaway Claude
//    settings folder, so the founder's own Claude is not touched.
// 2. use: a copy of the plugin whose one address is swapped for a small stand-in on this computer. The stand-in adds the
//    sign-in, passes everything on unchanged and writes down each tool called. Both commands run for a firm whose month
//    is under way; "help me set up Ledger Desk" runs for a new stranger's firm with no client yet.
//   LD_OWNER=<made-up owner with a month> LD_FIRM=<their firm> node scripts/staging-plugin.mjs <folder for the answers>
import { execFileSync, spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { signIn } from "../evals/redteam/staging.mjs";
import { BASE, closeBrowser, FIRM_NAME, PEOPLE, person, signInOrUp, TARGET, useFirm } from "./staging-people.mjs";

const out = process.argv[2];
if (TARGET !== "staging" || !out) throw new Error("Staging only, with a folder. Nothing was run.");
mkdirSync(out, { recursive: true });
const root = mkdtempSync(join(tmpdir(), "ld40-"));
const PLUGIN = resolve("../plugin");
const said = [];
const note = (s) => { said.push(s); console.log(s.slice(0, 400)); };

const save = () => writeFileSync(join(out, "plugin.md"), `# The plugin in Claude Code, ${new Date().toISOString().slice(0, 16)}Z\n\nStaging, made-up firms. The commands ran in a copy whose address pointed at staging; the shipped plugin points at production. Claude Code ran without a window, so the sign-in page was not part of it. The marketplace was a folder on this computer, which Claude Code may read live, so this doesn't prove how an update arrives from GitHub.\n\n${said.join("\n\n")}\n\n## Assumed by Claude\n\n- None\n`.replaceAll(process.env.HOME, "~"));

// ---------- 1. install and update ----------
const market = join(root, "market"), settings = join(root, "claude");
mkdirSync(join(market, ".claude-plugin"), { recursive: true });
mkdirSync(settings);
cpSync(PLUGIN, join(market, "ledger-desk"), { recursive: true });
writeFileSync(join(market, ".claude-plugin/marketplace.json"), JSON.stringify({ name: "ledger-desk-try", owner: { name: "Ledger Desk" }, plugins: [{ name: "ledger-desk", source: "./ledger-desk" }] }));
const cc = (...a) => execFileSync("claude", ["plugin", ...a], { env: { ...process.env, CLAUDE_CONFIG_DIR: settings }, encoding: "utf8", cwd: root }).trim();
const version = () => /ledger-desk@ledger-desk-try[\s\S]*?Version: (\S+)/.exec(cc("list"))?.[1] ?? "not installed";
cc("marketplace", "add", market);
cc("install", "ledger-desk@ledger-desk-try");
note(`Installed: version ${version()}`);
const NEXT = "99.0.0";
const manifest = join(market, "ledger-desk/.claude-plugin/plugin.json");
writeFileSync(manifest, readFileSync(manifest, "utf8").replace(/"version": "[^"]+"/, `"version": "${NEXT}"`));
note(`After ${NEXT} is put in the marketplace folder, before the person updates: version ${version()}`);
cc("marketplace", "update", "ledger-desk-try");
cc("update", "ledger-desk@ledger-desk-try");
note(`After the person updates: version ${version()}`);

// ---------- 2. use ----------
function standIn(token) {
  const calls = [];
  const server = createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = Buffer.concat(chunks);
    try { for (const m of [JSON.parse(body.toString())].flat()) if (m.method === "tools/call") calls.push(m.params.name); } catch {}
    const headers = { authorization: `Bearer ${token}` };
    for (const [k, v] of Object.entries(req.headers)) if (/^(content-type|accept|mcp-.*|user-agent)$/.test(k)) headers[k] = v;
    const r = await fetch(`${BASE}/mcp`, { method: req.method, headers, ...(body.length ? { body } : {}) }).catch(() => null);
    if (!r) return res.writeHead(502).end();
    res.writeHead(r.status, Object.fromEntries([...r.headers].filter(([k]) => /^(content-type|mcp-.*|cache-control)$/.test(k))));
    if (r.body) for await (const c of r.body) res.write(c);
    res.end();
  });
  return new Promise((ok) => server.listen(0, "127.0.0.1", () => ok({ calls, port: server.address().port, close: () => { server.closeAllConnections(); server.close(); } })));
}
function copyFor(port, name) {
  const dir = join(root, name);
  cpSync(PLUGIN, dir, { recursive: true });
  const f = join(dir, ".mcp.json");
  writeFileSync(f, readFileSync(f, "utf8").replace(/https:\/\/[^"]+/, `http://127.0.0.1:${port}/mcp`));
  return dir;
}
const TOOLS = ["my_clients", "what_needs_me", "try_sample_client", "answer_question"].map((t) => `mcp__plugin_ledger-desk_ledger-desk__${t}`).join(",");
const ask = (plugin, words, more = [], cwd = mkdtempSync(join(root, "run-"))) => new Promise((ok) => {
  const p = spawn("claude", ["-p", words, "--plugin-dir", plugin, "--setting-sources", "project", "--output-format", "stream-json", "--verbose", "--allowedTools", `Skill,ToolSearch,${TOOLS}`, ...more], { cwd, stdio: ["ignore", "pipe", "pipe"], timeout: 150_000 });
  let text = "";
  p.stdout.on("data", (d) => (text += d));
  p.stderr.on("data", (d) => (text += d));
  p.on("close", () => {
    const rows = text.split("\n").map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
    ok({ answer: rows.find((x) => x.type === "result")?.result ?? text.slice(-600), skills: rows.flatMap((r) => (r.message?.content && Array.isArray(r.message.content) ? r.message.content : [])).filter((c) => c.type === "tool_use" && c.name === "Skill").map((c) => c.input.skill) });
  });
});
const show = (what, r, calls) => note(`## ${what}\n\nSkill opened: ${r.skills.join(", ") || "none"}. Tools our server was asked for: ${calls.join(", ") || "none"}.\n\n> ${r.answer.replace(/\n/g, "\n> ")}`);
const open = [];
try {
  const newcomer = `ld-stranger-40-${Date.now().toString(36)}@example.test`;
  const [a, b] = await Promise.all([person(PEOPLE.owner), person(newcomer)]);
  await signInOrUp(a);
  await signInOrUp(b);
  const made = await b.api("/api/auth/organization/create", { method: "POST", body: JSON.stringify({ name: "Made-up Newcomer Firm", slug: `newcomer-${Date.now().toString(36)}` }) });
  if (made.status !== 200) throw new Error(`The newcomer's firm was not made: ${made.status} ${made.body.slice(0, 200)}`);
  const firms = [[PEOPLE.owner, await useFirm(a, FIRM_NAME)], [newcomer, JSON.parse(made.body).id]];
  for (const [email, id] of firms) {
    const api = await signIn(email);
    await api.post("/api/auth/organization/set-active", { organizationId: id });
    open.push(await standIn((await api.token(id)).token));
  }
  const old = copyFor(open[0].port, "firm"), fresh = copyFor(open[1].port, "newcomer");
  const again = copyFor(open[0].port, "firm-2");
  await Promise.all([
    (async () => {
      const r = await ask(old, "/ledger-desk:close-status mock_sample_2");
      show("/ledger-desk:close-status mock_sample_2", r, open[0].calls.splice(0));
      const q = await ask(again, "/ledger-desk:open-questions mock_sample_2");
      show("/ledger-desk:open-questions mock_sample_2", q, open[0].calls.splice(0));
    })(),
    (async () => {
      const session = crypto.randomUUID();
      const r = await ask(fresh, "help me set up Ledger Desk", ["--session-id", session], root);
      show('A newcomer: "help me set up Ledger Desk"', r, open[1].calls.splice(0));
      const y = await ask(fresh, "Yes please. I've added my passkey and pressed I also review and sign. Add the made-up client.", ["--resume", session], root);
      show('The newcomer goes on: "Yes please … Add the made-up client."', y, open[1].calls.splice(0));
    })(),
  ]);
  save();
} finally {
  for (const s of open) s.close();
  await Promise.race([closeBrowser(), new Promise((ok) => setTimeout(ok, 5000))]);
  rmSync(root, { recursive: true, force: true });
}
// An app may still hold a stream open to the stand-in, so the script ends itself.
process.exit(0);

// Assumed by Claude: None.
