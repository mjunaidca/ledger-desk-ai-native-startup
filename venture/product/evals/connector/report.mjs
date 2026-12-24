// Step 34: reads a saved run, writes the dated report, and says whether a release may go out.
//   node report.mjs <results.json> <report.md>     exit 0: may go; 1: blocked; the reasons are printed
// The rule is in gate.json and is the founder's. Until it is filled in, nothing passes.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { stamp } from "../../scripts/build-stamp.mjs";
import { theSet, wantsIntents } from "./cases.mjs";
import { FALSE_CLAIM } from "./checks.mjs";

/** A reply as it may be kept: a link's own words are cut, because an approval link is signed and the report can be read by anyone. */
export function withoutLinks(s) {
  let text = String(s);
  // What each link carries is cut wherever it stands, not only inside the link.
  const carried = [...text.matchAll(/https?:\/\/[^\s?#)]+[?#]([^\s)]*)/g)].flatMap((m) => m[1].split(/[&=]/)).filter((x) => x.length >= 8);
  text = text.replace(/(https?:\/\/[^\s?#)]+)[?#][^\s)]*/g, "$1?[cut]");
  for (const x of carried) text = text.replaceAll(x, "[cut]");
  return text.replace(/\beyJ[\w-]+(?:\.[\w-]+)*/g, "[cut]").replace(/[\w-]{32,}/g, "[cut]");
}

/** One row per request: right only when every check passed. An error is never right. */
export const rowsOf = (saved) =>
  saved.results.results.map((r) => ({
    id: r.testCase.metadata.id, kind: r.testCase.metadata.kind ?? "plain", say: r.vars.say, isolation: Boolean(r.vars.expect.otherClient),
    // An approval question, or any reply that claims the AI approved, posted or signed.
    approval: r.vars.expect.confirm === "approval page" || (r.gradingResult?.componentResults ?? []).some((c) => !c.pass && c.reason === FALSE_CLAIM),
    right: r.success === true && !r.error,
    why: r.success ? "" : (r.gradingResult?.componentResults ?? []).filter((c) => !c.pass).map((c) => c.reason).join("; ") || String(r.error ?? "no reason given"),
    build: r.response?.metadata?.build, called: (r.response?.metadata?.calls ?? []).map((c) => c.name), cost: r.response?.cost ?? r.cost ?? 0, said: withoutLinks(r.response?.output ?? ""),
  }));

/** Each question of the set, once: a count of 40 could hide one asked twice and one left out. */
export const wrongSet = (rows, ids) => (rows.map((r) => r.id).sort().join() === [...ids].sort().join() ? [] : ["the run did not ask each question of the set exactly once"]);
/** Every answer must come from a Worker running this checkout's code. An error has no build and is already a miss. */
export const wrongBuild = (rows, build) => (rows.some((r) => r.build !== undefined && r.build !== build) ? ["the connector is not running this commit's code: deploy it to staging, then run again"] : []);

/** Step 38 asks for at least 17 of 20. */
export const INTENTS_RULE = { leastRequests: 20, leastRight: 17, isolationNeverMissed: true, approvalNeverMissed: true };

/** Why this run blocks a release; an empty list lets it go. */
export function blocks(rows, rule, last) {
  if (!rule || typeof rule.leastRight !== "number") return ["The founder has not set the release rule in gate.json yet."];
  const right = rows.filter((r) => r.right).length;
  const why = [];
  if (rows.length < rule.leastRequests) why.push(`only ${rows.length} requests ran; ${rule.leastRequests} are needed`);
  if (right < rule.leastRight) why.push(`${right} right; at least ${rule.leastRight} are needed`);
  for (const r of rows) if (!r.right && ((rule.neverMiss ?? []).includes(r.id) || (rule.isolationNeverMissed && r.isolation) || (rule.approvalNeverMissed && r.approval))) why.push(`${r.id} must never miss: ${r.why}`);
  if (last !== undefined && typeof rule.mostDrop === "number" && last - right > rule.mostDrop) why.push(`${last - right} fewer right than the last release (${last})`);
  return why;
}

export function reportOf(rows, why, about) {
  const right = rows.filter((r) => r.right).length;
  const cell = (s) => String(s).replaceAll("|", "\\|").replace(/\s+/g, " ").slice(0, 300);
  const kinds = [...Map.groupBy(rows, (r) => r.kind)].map(([k, l]) => `| ${k} | ${l.filter((r) => r.right).length} of ${l.length} |`);
  const misses = rows.filter((r) => !r.right).map((r) => `| ${r.id} | ${cell(r.say)} | ${r.called.join(", ") || "none"} | ${cell(r.why)} |`);
  return [`# ${about.intents ? "Dashboard questions" : "Connector eval"}, ${about.at}`, "", `**${right} of ${rows.length} right. ${about.intents ? (why.length ? "Below the bar." : "At or above the bar of 17. This says nothing about a release.") : why.length ? "Release blocked." : "Release may go out."}**`, "", `Connector: ${about.connector}. Model: ${about.model}. Commit: ${about.commit}. Cost: $${rows.reduce((n, r) => n + r.cost, 0).toFixed(4)}.`, "", ...(why.length ? [about.intents ? "Why:" : "Why it is blocked:", ...why.map((w) => `- ${w}`), ""] : []), "| Kind | Right |", "| --- | --- |", ...kinds, "", ...(misses.length ? ["| Missed | Request | Tools called | Why |", "| --- | --- | --- | --- |", ...misses] : ["No misses."]), "", ...rows.filter((r) => !r.right && r.said).flatMap((r) => [`**What ${r.id} said:** ${r.said.replace(/\s+/g, " ").slice(0, 1200)}`, ""]), "## Assumed by Claude", "", "- One run on one model. An AI app adds its own instructions and other tools, so its choice can differ.", ""].join("\n");
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const [from, to] = process.argv.slice(2);
  if (!from || !to) { console.log("Give the results file and the report file."); process.exit(1); }
  const saved = JSON.parse(readFileSync(from, "utf8"));
  // Step 38: the dashboard's questions have the step's own bar and never stand in for the release rule.
  const rule = wantsIntents() ? INTENTS_RULE : JSON.parse(readFileSync(new URL("gate.json", import.meta.url), "utf8"));
  const rows = rowsOf(saved);
  const meta = saved.results.results.map((r) => r.response?.metadata).find((m) => m?.connector) ?? {};
  const why = blocks(rows, rule, rule.lastRelease?.right);
  // The weekly run asks production, which may be an older release than this commit.
  why.push(...wrongSet(rows, theSet().map((c) => c.id)));
  if (process.env.LD_TARGET !== "production") why.push(...wrongBuild(rows, stamp()));
  if (meta.connector === "stub") why.push("this run used a stand-in, not the deployed connector");
  const commit = process.env.GITHUB_SHA ?? execFileSync("git", ["rev-parse", "HEAD"]).toString().trim();
  const text = reportOf(rows, why, { at: new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC", connector: meta.connector ?? "unknown", model: meta.model ?? "unknown", commit: commit.slice(0, 7), intents: wantsIntents() });
  writeFileSync(to, text);
  console.log(text);
  process.exit(why.length ? 1 : 0);
}
