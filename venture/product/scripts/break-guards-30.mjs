// Step 30: breaks each guard on purpose, one at a time, in a throwaway copy of the product, and shows a test failing.
//   node scripts/break-guards-30.mjs > ../../step-30-tenant-walls-and-deletion/evidence/guards-broken.txt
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
  // Cloudflare: the firm's coordinator, files and conversations
  ["the firm's coordinator answers only its own firm", "src/month/coordinator.ts", [['if (firmId !== this.firmId()) throw new Error("This coordinator belongs to another firm.");', ""]], W, "cross-tenant/coordinator deletion/cloud"],
  ["a stored file's path names only a real firm and client", "src/platform/evidence-key.ts", [["const PART = /^[A-Za-z0-9_-]{1,64}$/;", "const PART = /^.{1,64}$/;"]], W, "cross-tenant/files-and-logs"],
  ["firm-a never owns firm-a-x's months", "src/month/ids.ts", [["&& Number(m[3]) === firmId.length", ""]], W, "deletion/cloud"],
  ["the firm's months are stopped before its files are cleared, and only its own", "src/deletion/cloud.ts", [["const mine = run.workflowIds.filter((id) => conversationOfFirm(`month:${id}`, run.firmId));", "const mine = run.workflowIds;"]], W, "deletion/cloud"],
  ["a Workflow whose state can't be read is not called stopped", "src/deletion/cloud.ts", [['if (now === "unknown") { unsure += 1; continue; }', 'if (now === "unknown") continue;']], W, "deletion/cloud"],
  ["a client's connection opens only for its own firm and client", "src/dsor/connections.ts", [["v1|${firmId}|${clientId}|${provider}", "v1|${provider}"], ["if (row.firmId !== a.firmId || row.clientId !== a.clientId || row.provider !== provider)", "if (false)"]], W, "cross-tenant/connections"],
  ["a document can't make the AI reach another firm (the store keeps to the caller's firm and assignment)", "src/dsor/store.ts", [["const c = firms.get(firmId)?.clients.find((x) => x.clientId === clientId);", "const c = [...firms.values()].flatMap((f) => f.clients).find((x) => x.clientId === clientId);"], ["return Boolean(firms.get(firmId)?.assignments.some((a) => a.userId === userId && a.clientId === clientId));", "return true;"], ["if (leaving.has(firmId) || !f?.assignments.some((a) => a.userId === userId && a.clientId === clientId)) return null;", "if (leaving.has(firmId) || !f) return null;"]], W, "cross-tenant/injected-invoice"],
  // Database: the walls and the eraser
  ["database: every firm table is walled by the firm set in the transaction", "src/dsor/records/schema.sql", [["USING (firm_id = current_setting('app.firm_id', true))", "USING (true)"]], N, "cross-tenant/every-table"],
  ["database: the eraser reaches only the firm it is erasing (the second wall, under the table rules)", "src/deletion/schema.sql", [["AND firm = current_setting('app.erasing', true)", ""]], N, "cross-tenant/every-table native/deletion"],
  ["database: the eraser's table rule needs the firm it is erasing and its open run", "src/deletion/schema.sql", [["USING (erasing_this(firm_id)) WITH CHECK (erasing_this(firm_id))", "USING (true) WITH CHECK (true)"]], N, "cross-tenant/every-table native/deletion"],
  ["database: a leaving firm is locked to the Worker from the moment its deletion is asked", "src/deletion/schema.sql", [["USING (NOT firm_leaving(firm_id)) WITH CHECK (NOT firm_leaving(firm_id))", "USING (true) WITH CHECK (true)"]], N, "cross-tenant/every-table"],
  ["database: sign-in is deleted only for a firm whose run is open", "src/auth/sso.sql", [["IF f IS NULL OR NOT firm_run_open(f) THEN", "IF f IS NULL THEN"]], N, "native/deletion"],
  ["database: a person of two firms keeps their session and their app's yes for the other firm", "src/deletion/schema.sql", [["WHEN 'auth:session' THEN\n      DELETE FROM \"session\" WHERE \"userId\" IN (SELECT user_id FROM pg_temp.leaving_alone);", "WHEN 'auth:session' THEN\n      DELETE FROM \"session\" WHERE \"userId\" IN (SELECT user_id FROM pg_temp.leaving_alone) OR \"activeOrganizationId\" = f;"], ["WHERE \"referenceId\" = f OR \"userId\" IN (SELECT user_id FROM pg_temp.leaving_alone);", "WHERE \"userId\" IN (SELECT \"userId\" FROM \"member\" WHERE \"organizationId\" = f);"]], N, "native/deletion"],
  ["database: the eraser stops once the firm's run is finished", "src/deletion/schema.sql", [["AND NOT EXISTS (SELECT 1 FROM deletion_steps s WHERE s.run_id = r.run_id AND s.store = 'finished'))", ")"]], N, "native/deletion"],
  ["database: the proof stage waits 30 days after the content stage finished", "src/deletion/schema.sql", [["AND s.done_at <= clock_timestamp() - interval '30 days'", "AND r.asked_at <= clock_timestamp() - interval '30 days'"]], N, "native/deletion"],
  ["database: the Worker records only Cloudflare's stores", "src/deletion/schema.sql", [["IF p_store NOT LIKE 'cloud%' THEN", "IF false THEN"]], N, "native/deletion"],
  // The deletion run
  ["a store already deleted is not done twice", "src/deletion/delete-firm.ts", [["if ((await stepsOf(c, runId)).has(store)) return false; // recorded by an earlier try: never done twice", ""]], N, "native/deletion"],
  ["a person who also works for another firm keeps their sign-in", "src/deletion/schema.sql", [['\n    AND NOT EXISTS (SELECT 1 FROM "member" o WHERE o."userId" = m."userId" AND o."organizationId" <> f)', ""]], N, "native/deletion"],
  // Sign-in: the message a person of two firms sees for the firm that left (founder's pick A, 22 December 2026)
  ["the web page says a firm that left has left, not that the membership is being updated", "src/auth/tenant.ts", [["if (!door && (await store.leaving(firmId)))", "if (false)"]], W, "tenant/tenant"],
  ["an AI app is told the firm left, not that the membership is being updated", "src/auth/connector.ts", [["if (!door && (await store.leaving(firmId)))", "if (false)"]], W, "mcp/sign-in"],
  // Our own backups (founder's pick 1a, 22 December 2026)
  ["our backups older than 30 days are deleted", "scripts/prune-backups.mjs", [["if (at < limit)", "if (at < 0)"]], N, "native/prune-backups"],
  ["only our own backup files are deleted, nothing else in the folder", "scripts/prune-backups.mjs", [["const OURS = /^(?:(?:dev|production|staging)-.*\\.dump|counts-.*\\.txt)$/;", "const OURS = /./;"]], N, "native/prune-backups"],
  ["a run is finished only when the Worker has cleared Cloudflare", "src/deletion/delete-firm.ts", [["if (!check.cloud) report.waiting.push(", "if (false) report.waiting.push("]], N, "native/deletion"],
];

const base = mkdtempSync(join(tmpdir(), "guards-30-"));
const skip = new Set(["node_modules", ".wrangler", ".dev.vars", ".cloudflare", "privacy-filter"]);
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
        const tests = [...new Set(mine.filter(({ b }) => b[3] === kind).flatMap(({ b }) => b[4].split(" ")))].join(" ");
        if (!tests) continue;
        const r = await run(dir, kind, tests);
        if (r.code !== 0) throw new Error(`The unbroken copy fails, so breaking it proves nothing:\n${r.out.slice(-3000)}`);
      }
      for (const { b, i } of mine) {
        const [what, file, pairs, kind, tests] = b;
        const guard = pairs[0][0];
        const path = join(dir, file);
        const was = readFileSync(path, "utf8");
        let text = was;
        for (const [g, broken] of pairs) {
          if (!text.includes(g)) throw new Error(`This guard is not in ${file} any more: ${g}`);
          text = text.replaceAll(g, broken);
        }
        writeFileSync(path, text);
        const r = await run(dir, kind, tests);
        writeFileSync(path, was);
        const seen = failing(r.out);
        if (!seen.length) bad += 1;
        said[i] = `${seen.length ? "NOTICED" : "MISSED "}  ${what}\n         broken: ${file}: ${guard.split("\n")[0].slice(0, 110)}\n${seen.length ? seen.map((s) => `         failing: ${s}`).join("\n") : `         ${r.out.slice(-600)}`}`;
      }
    }),
  );
  console.log(`Step 30: each guard broken on purpose, ${new Date().toISOString().slice(0, 16)}Z. The unbroken copy passed the same tests first.\n`);
  console.log(said.join("\n"));
  console.log(`\n${BREAKS.length - bad} of ${BREAKS.length} broken guards were noticed.`);
} finally {
  rmSync(base, { recursive: true, force: true });
}
process.exit(bad ? 1 : 0);
// Assumed by Claude: a guard counts as noticed when at least one named test fails while it is broken.
// Assumed by Claude (after step 47): sign-in's deletion has two checks, one behind the other. The outer one, in src/auth/sso.sql, is the one broken here.
// - Since 26 December 2026 the store reads role and client in one look (memberFor), so the wall round a client stands in three places: all three are broken together.
