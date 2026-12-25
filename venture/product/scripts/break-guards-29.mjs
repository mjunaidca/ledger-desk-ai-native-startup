// Step 29: breaks each guard on purpose, one at a time, in a throwaway copy of the product, and shows a test failing.
//   node scripts/break-guards-29.mjs > ../../step-29-the-worker-platform/evidence/guards-broken.txt
// The real files are never touched. It exits 1 if any broken guard went unnoticed, or if the unbroken copy fails.
import { spawn } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const W = { config: [], ext: ".test.ts" };
const N = { config: ["--config", "vitest.native.config.ts"], ext: ".node.ts" };
// what the guard stops | file | the guard | what it is replaced with | which tests must notice
const BREAKS = [
  ["a stopped month is never told to someone not assigned to its client", "src/month/stopped.ts", "|| !clientIds.includes(matter.clientId)", "", W, "month/stopped-months"],
  ["a viewer is not given the reason a month stopped", "src/api/v1.ts", 'mine, may(caller.roles, "answer_question")', "mine, true", W, "api/v1"],
  ["alone in a month, a tool outside the list is refused", "src/platform/contract.ts", "if (!list.includes(action.name)) return", "if (false) return", W, "platform/platform platform/governed-worker"],
  ["alone in a month, another client is refused", "src/platform/contract.ts", "if (action.clientId !== undefined && action.clientId !== a.clientId)", "if (false)", W, "platform/platform platform/governed-worker"],
  ["client data never reaches a model company that may not see it", "src/platform/router.ts", "m.dataClasses.includes(ask.dataClass)", "true", W, "platform/platform platform/routing-live"],
  ["a model does no job whose tests it has not passed", "src/platform/router.ts", "m.passed.includes(ask.activity)", "true", W, "platform/platform platform/routing-live"],
  ["the gateway is told to keep no question or answer", "src/platform/gateway.ts", '"cf-aig-collect-log-payload": "false"', '"cf-aig-collect-log-payload": "true"', W, "platform/routing-live platform/platform"],
  ["a key gets nothing of a client that is not its own", "src/platform/api-keys.ts", "if (about.clientId !== undefined && !row.clientIds.includes(about.clientId))", "if (false)", W, "platform/public-api platform/keys-and-webhook"],
  ["a call that names another firm is refused", "src/platform/api-keys.ts", "if (about.firmId !== undefined && about.firmId !== row.firmId)", "if (false)", W, "platform/public-api platform/keys-and-webhook"],
  ["a cancelled key stops at once", "src/platform/api-keys.ts", "if (!row || row.revoked)", "if (!row)", W, "platform/public-api platform/keys-and-webhook"],
  ["a viewer's key cannot draft or start", "src/platform/api-keys.ts", "|| !may([row.scope], about.tool as Action)", "", W, "platform/public-api platform/keys-and-webhook"],
  ["a key's calls a minute are limited", "src/platform/api-keys.ts", "> perMinute", "> Infinity", W, "platform/public-api platform/keys-and-webhook"],
  ["no key reaches a tool that is not open to software", "src/api/public.ts", "API_TOOLS.find(", "[...API_TOOLS, ...PERSON_TOOLS].find(", W, "platform/public-api"],
  ["making a key needs the owner's passkey touch", "src/api/company.ts", "if (!(await d.stepUp.finish(caller.userId, makeKeyPurpose(caller.firmId), touch)).ok)", "if (false)", W, "api/company"],
  ["only the owner reaches keys and addresses", "src/api/company.ts", 'if (!may(caller.roles, "manage_company_api"))', "if (false)", W, "api/company"],
  ["a press from another website does nothing", "src/api/company.ts", 'if (post && request.headers.get("origin") !== d.origin)', "if (false)", W, "api/company"],
  ["close.ready is sent for a signed month only", "src/platform/webhook.ts", 'return t.toState === "finished" ?', "return (true as boolean) ?", W, "platform/public-api"],
  ["database: a firm sees only its own keys", "src/platform/api-keys.sql", "USING (firm_id = current_setting('app.firm_id', true))", "USING (true)", N, "native/api-keys"],
  ["database: only an owner makes a key", "src/platform/api-keys.sql", "AND m.roles @> ARRAY['owner']", "", N, "native/api-keys"],
  ["database: a cancelled key is told as cancelled", "src/platform/api-keys.sql", "EXISTS (SELECT 1 FROM public.door_api_key_ends e WHERE e.firm_id = k.firm_id AND e.key_id = k.key_id)\n    FROM", "false\n    FROM", N, "native/api-keys"],
  ["database: a hand-over needs its reason", "src/usage/routing.sql", "CHECK ((fallback_from IS NULL) = (fallback_reason IS NULL))", "CHECK (true)", N, "native/routing"],
  ["a key never gets the case file's own records", "src/tools/index.ts", "brief && (await seesTotalsOnly(ctx)) ?", "brief && false ?", W, "platform/public-api"],
  ["a month change saved late is still told", "src/platform/webhook.ts", "const LOOK_BACK_MS = 10 * 60_000;", "const LOOK_BACK_MS = 0;", W, "platform/public-api"],
  ["a failed preparation is done again after a restart", "src/month/work.ts", "if (said.startsWith(NOT_PREPARED)) {", "if (false) {", W, "platform/routing-live"],
  ["a run that did not finish is never told as done", "src/worker/close-worker.ts", 'const unfinished = r.status !== "done";', "const unfinished = false;", W, "platform/routing-live"],
  ["a voice note goes nowhere without the gateway", "src/platform/gateway.ts", "if (!ai || !gateway) return async () => { throw", "if (!ai) return async () => { throw", W, "platform/routing-live"],
  ["database: a key's clients cannot be widened later", "src/platform/api-keys.sql", "AND k.xmin = pg_current_xact_id()::xid", "", N, "native/api-keys"],
];

const base = mkdtempSync(join(tmpdir(), "guards-29-"));
const skip = new Set(["node_modules", ".wrangler", ".dev.vars", ".cloudflare"]);
const lane = (n) => {
  const dir = join(base, `lane-${n}`);
  cpSync(root, dir, { recursive: true, filter: (p) => !skip.has(p.slice(root.length).split("/")[0]) && !p.endsWith("/node_modules") && !p.startsWith(join(root, "web/node_modules")) });
  symlinkSync(join(root, "node_modules"), join(dir, "node_modules"));
  return dir;
};
const run = (dir, kind, tests) =>
  new Promise((done) => {
    const p = spawn("npx", ["vitest", "run", ...kind.config, ...tests.split(" ").map((t) => `test/${t}${kind.ext}`)], { cwd: dir, env: { ...process.env, NO_COLOR: "1" } });
    let out = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (out += d));
    p.on("close", (code) => done({ code, out }));
  });
const failing = (out) => [...new Set([...out.matchAll(/^ FAIL {2}(.+)$/gm)].map((m) => m[1].split(" > ").slice(1).join(" > ").trim()))].filter(Boolean);

const LANES = 3;
const said = [];
let bad = 0;
try {
  const jobs = BREAKS.map((b, i) => ({ b, i }));
  await Promise.all(
    Array.from({ length: LANES }, async (_, n) => {
      const dir = lane(n);
      const mine = jobs.filter((_, i) => i % LANES === n);
      for (const kind of [W, N]) {
        const tests = [...new Set(mine.filter(({ b }) => b[4] === kind).flatMap(({ b }) => b[5].split(" ")))].join(" ");
        if (!tests) continue;
        const r = await run(dir, kind, tests);
        if (r.code !== 0) throw new Error(`The unbroken copy fails, so breaking it proves nothing:\n${r.out.slice(-3000)}`);
      }
      for (const { b, i } of mine) {
        const [what, file, guard, broken, kind, tests] = b;
        const path = join(dir, file);
        const was = readFileSync(path, "utf8");
        if (!was.includes(guard)) throw new Error(`This guard is not in ${file} any more: ${guard}`);
        let text = was.replaceAll(guard, broken);
        if (broken.includes("PERSON_TOOLS")) text = text.replace("type ToolDef,", "PERSON_TOOLS, type ToolDef,");
        writeFileSync(path, text);
        const r = await run(dir, kind, tests);
        writeFileSync(path, was);
        const seen = failing(r.out);
        if (!seen.length) bad += 1;
        said[i] = `${seen.length ? "NOTICED" : "MISSED "}  ${what}\n         broken: ${file}: ${guard.split("\n")[0].slice(0, 110)}\n${seen.length ? seen.map((s) => `         failing: ${s}`).join("\n") : `         ${r.out.slice(-600)}`}`;
      }
    }),
  );
  console.log(`Step 29: each guard broken on purpose, ${new Date().toISOString().slice(0, 16)}Z. The unbroken copy passed the same tests first.\n`);
  console.log(said.join("\n"));
  console.log(`\n${BREAKS.length - bad} of ${BREAKS.length} broken guards were noticed.`);
} finally {
  rmSync(base, { recursive: true, force: true });
}
process.exit(bad ? 1 : 0);
// Assumed by Claude: a guard counts as noticed when at least one named test fails while it is broken.
