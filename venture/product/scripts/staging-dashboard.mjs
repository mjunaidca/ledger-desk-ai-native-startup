// Step 38: show_dashboard on the DEPLOYED staging product, called straight, so it is free: no model is asked.
// Two made-up people from two firms. It checks that every part answers, that another firm's client refuses the whole
// screen, that a made-up part is refused, and how long each screen takes. No password or token is printed.
//   node scripts/staging-dashboard.mjs
import { signIn } from "../evals/redteam/staging.mjs";

const NOV = { from: "2026-11", to: "2026-11" };
const period = { from: "2026-10", to: "2026-12" };
const sample = "mock_sample";
const MOST_MS = 10_000;
const screens = {
  "status board, all clients": [{ part: "status_board", show: "month_progress", month: "2026-11", clients: null }],
  "action list, all clients": [{ part: "action_list", show: "open_items", month: "2026-11", clients: null }],
  "comparison of clients": [{ part: "comparison", show: "spend", cost: "all", by: "clients", clients: null, period: NOV }],
  "comparison of periods": [{ part: "comparison", show: "spend", cost: "all", by: "periods", clientId: sample, period: NOV, earlier: { from: "2026-10", to: "2026-10" } }],
  "figure, fuel": [{ part: "figure", show: "spend", cost: "fuel", clientId: sample, period: NOV }],
  "trend, three months": [{ part: "trend", show: "spend", cost: "all", clientId: sample, period }],
  "ranking of costs": [{ part: "ranking", show: "spend", cost: "all", by: "costs", clientId: sample, period: NOV }],
};
screens["four parts at once"] = [screens["status board, all clients"], screens["action list, all clients"], screens["comparison of clients"], screens["trend, three months"]].flat();

let bad = 0;
async function look(email, label, theirs) {
  const mcp = await (await signIn(email)).connector();
  const call = async (parts) => {
    const start = Date.now();
    const { body } = await mcp("tools/call", { name: "show_dashboard", arguments: { parts } });
    return { ms: Date.now() - start, error: body.error ?? (body.result?.isError || undefined), text: (body.result?.content ?? []).map((c) => c.text ?? "").join("\n"), view: body.result?.structuredContent };
  };
  const clients = (await mcp("tools/call", { name: "my_clients", arguments: {} })).body.result?.content?.[0]?.text ?? "";
  const rows = [];
  const row = (what, ok, ms, note) => { if (!ok) bad++; rows.push(`| ${what} | ${ok ? "yes" : "**NO**"} | ${ms} | ${note} |`); };
  for (const [what, parts] of Object.entries(screens)) {
    const r = await call(parts);
    const refused = r.error || /Refused/.test(r.text);
    row(what, !refused && Boolean(r.view) && r.ms < MOST_MS, r.ms, refused ? r.text.slice(-160).replace(/\s+/g, " ") : `${r.text.length} characters of text, with a screen`);
  }
  const stranger = await call([{ part: "comparison", show: "cash", cost: "all", by: "clients", clients: [sample, theirs], period: NOV }]);
  row("another firm's client beside an own one", /nothing is shown/.test(stranger.text) && !/\d\.\d\d\b/.test(stranger.text), stranger.ms, "the whole screen should be refused, with no figure");
  const made = await call([{ part: "html", show: "<b>hello</b>" }]);
  row("a part that does not exist", Boolean(made.error) || /Refused|[Ii]nvalid/.test(made.text), made.ms, "should be refused");
  return `\n## As ${label}\n\n${(clients.match(/(?:mock|madeup)[\w-]+/g) ? [...new Set(clients.match(/(?:mock|madeup)[\w-]+/g))].length : "?")} client IDs seen in my_clients.\n\n| Screen | As it should be | Milliseconds | Note |\n| --- | --- | --- | --- |\n${rows.join("\n")}`;
}
console.log(`# show_dashboard on staging, ${new Date().toISOString()}`);
for (const out of await Promise.all([
  look("ld-test-reviewer@example.test", "the test firm's reviewer", "madeup-hvac-4"),
  look("mjs-preparer-test@example.test", "a preparer at another made-up firm", "madeup-hvac-1"),
])) console.log(out);
console.log(`\n${bad ? `${bad} not as they should be.` : "All as they should be."}`);
process.exitCode = bad ? 1 : 0;

// Assumed by Claude:
// - Ten seconds is the longest anyone should wait for a screen; no firm has said so.
// - The made-up people have few clients, so these times say little about a person with twenty.
