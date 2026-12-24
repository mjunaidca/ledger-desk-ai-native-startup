// Step 39: takes each guard out, one at a time, and checks that a test fails. Every file is put back, also on an error.
// Run from venture/product:  node ../../step-39-skills-over-mcp/evidence/break-guards.mjs
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const W = ["vitest", "run", "test/skills"];
const D = ["vitest", "run", "--config", "vitest.native.config.ts", "test/skills-db"];
const GUARDS = [
  ["another firm's skill, checked again in the server", "src/skills/serve.ts", ' && v.for.firmId !== person.firmId) continue;', " && false) continue;", W],
  ["a client's skill only for its people, in the server", "src/skills/serve.ts", "!mine.includes(v.for.clientId)", "false", W],
  ["only an approval of these exact files", "src/skills/serve.ts", "!v.approved || v.approved.fingerprint !== v.fingerprint", "false", W],
  ["the client's contact gets no skill", "src/skills/serve.ts", '!may(person.roles, "load_skills")', "false", W],
  ["private caching", "src/skills/serve.ts", 'cacheScope: "private"', 'cacheScope: "public"', W],
  ["the firm's name can't stand in for ours", "src/skills/serve.ts", 'if (had && had.for.scope === "shared" && v.for.scope !== "shared") continue;', "", W],
  ["only the owner approves, in the code", "src/skills/contract.ts", '!may(who.roles, "manage_skills")', "false", W],
  ["the text on the screen is the text approved", "src/skills/contract.ts", "shown !== v.fingerprint", "false", W],
  ["the connect rule at sign-in", "src/auth/auth.ts", "if (!mayConnect(await o.connectRule(firm), rolesOf(member?.role)))", "if (false)", W],
  ["the connect rule on every call", "src/auth/connector.ts", "if (!mayConnect(await store.connectRule(firmId), roles))", "if (false)", W],
  ["a passkey touch to approve", "src/api/skills.ts", "if (!(await d.stepUp.finish(userId, approvePurpose(firmId, named.name, named.version, named.fingerprint), touch)).ok)", "if (false)", W],
  ["the page's firm is the session's firm", "src/api/skills.ts", "body?.firmId !== firmId", "false", W],
  ["a reviewer writes only for their own clients", "src/api/skills.ts", "!(await clients()).includes(clientId)", "false", W],
  ["a reviewer sees only their own clients' rules", "src/api/skills.ts", 's.for.scope !== "client" || mine.includes(s.for.clientId)', "true", W],
  ["typed words can't change the file's header", "src/skills/compose.ts", '"---",\n      `name: ${name}`,', 'words, "---",\n      `name: ${name}`,', W],
  ["a touch is for one change only", "src/api/skills.ts", "`skill-approve:${JSON.stringify([firmId, name, version, fingerprint])}`", "`skill-approve:${firmId}`", W],
  ["no hint that another client's draft exists", "src/api/skills.ts", 'if (!owner) return refuse(403, OWNER_ONLY);\n        const v', "const v", W],
  ["the connect rule for apps that already listen", "src/mcp/deliver-in.ts", "mayConnect(await store.connectRule(firmId), m.roles)", "true", W],
  ["a stale yes to rules taken back", "src/skills/schema.sql", "w.up_to_version >= p_version)", "false)", D],
  ["the client wall in the query", "src/skills/store.ts", "AND g.user_id = $2 AND g.client_id = s.client_id", "AND $2::text IS NOT NULL", D],
  ["a skill taken back", "src/skills/store.ts", " AND NOT withdrawn", "", D],
  ["only the owner approves, in the database", "src/skills/schema.sql", "WHEN NOT skill_person(p_who, ARRAY['owner']) THEN 'not_owner' WHEN s IS NULL", "WHEN s IS NULL", D],
  ["a name keeps its client", "src/skills/schema.sql", "v IS NOT NULL AND was IS DISTINCT FROM p_client", "false", D],
  ["one version at a time", "src/skills/schema.sql", "or lost their role, writes nothing.\n  PERFORM pg_advisory_xact_lock(hashtextextended('firm_skills:' || f || ':' || p_name, 0));", "", D],
  ["the owner's newest choice counts", "src/skills/schema.sql", "WHERE x.firm_id = p_firm ORDER BY x.seq DESC", "WHERE x.firm_id = p_firm ORDER BY x.seq", D],
];
let missed = 0;
// Words after the script's name run only the guards whose title has them.
const only = process.argv.slice(2).join(" ");
const run = GUARDS.filter(([what]) => what.includes(only));
for (const [what, file, from, to, cmd] of run) {
  const was = readFileSync(file, "utf8");
  if (was.split(from).length !== 2) { console.log(`NOT FOUND ONCE  ${what}`); missed += 1; continue; }
  let r;
  try {
    writeFileSync(file, was.replace(from, () => to));
    r = spawnSync("npx", cmd, { encoding: "utf8" });
  } finally {
    writeFileSync(file, was);
  }
  const failed = [...`${r.stdout}${r.stderr}`.matchAll(/FAIL\s+\S+ > (.*)/g)].map((m) => m[1].split(" > ").at(-1));
  if (r.status === 0 || failed.length === 0) missed += 1;
  console.log(`${r.status === 0 ? "NO TEST FAILED " : failed.length ? "caught" : "BROKE, NOT CAUGHT"}  ${what}${failed[0] ? `\n        by: ${failed[0]}` : ""}`);
}
console.log(`\n${run.length - missed} of ${run.length} guards caught when taken out.`);
process.exit(missed ? 1 : 0);

// Assumed by Claude: a failing test of any name counts as catching the guard; the name is printed so a person can judge it.
