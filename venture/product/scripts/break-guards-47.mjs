// Step 47: breaks each guard of single sign-on and the sandbox on purpose, one at a time, and checks that a test fails
// for it. Each break is made in a throwaway copy, never in this folder. node scripts/break-guards-47.mjs, or with a word
// to break only the guards named with it. It needs the local Postgres programs the native tests use.
import { spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const S = "src/auth/sso.ts";
const Q = "src/auth/sso.sql";
const X = "src/sandbox/schema.sql";
const E = "src/sandbox/enter.ts";
const SSO = "test/native/sso.node.ts";
const BOX = "test/native/sandbox.node.ts";
/** The board's own: these run in the Workers runtime, not over Postgres. */
const ONCE = "test/dashboard/desk-once.test.ts";
const READ = "test/dashboard/one-read.test.ts";
const C = "src/support/contact.ts";
const SENT = "test/support-contact.test.ts";
const BREAKS = [
  ["contact: a message that is here already", SENT, C, 'was.message === sent.message) return "here";', 'was.message === sent.message && n < 0) return "here";'],
  ["contact: a place lost to another is read", SENT, C, '      taken = await store.get(key);\n      if (!taken) throw new Error("A place that is taken could not be read.");\n', "      continue;\n"],
  ["contact: a place is written only when free", SENT, C, '{ onlyIf: new Headers({ "if-none-match": "*" }), httpMetadata', "{ httpMetadata"],
  ["contact: yesterday is looked through too", SENT, C, 'let how = await putOnce(store, now - DAY, CLOSED, message);', 'let how: Awaited<ReturnType<typeof putOnce>> = "full";'],
  ["contact: a closed day takes no more", SENT, C, '    if (was?.closed) return "closed";\n', ""],
  ["contact: a message for a closed day goes on", SENT, C, 'if (how === "closed") how = await putOnce(store, now + DAY, text, message);', ""],
  ["contact: another person's same words are another message", SENT, C, "was?.reply === sent.reply && ", "was && "],
  ["contact: another firm's same words are another message", SENT, C, "was.firm === sent.firm && ", ""],
  ["contact: a place that can't be read is never a new message", SENT, C, "await held(taken)", "await held(taken).catch(() => null)"],
  ["contact: a mark that can't be read is no message for our worker", SENT, C, "await held(found)", "await held(found).catch(() => null)"],
  ["contact: what was read and is no JSON stops nobody", SENT, C, "try { return JSON.parse(text) as unknown; } catch { return null; }", "return JSON.parse(text) as unknown;"],
  ["contact: the closing mark alerts nobody", SENT, C, "  if (kept?.closed) return null;\n", ""],
  ["contact: the founder's script stops at the closing mark", SENT, "scripts/support-inbox.mjs", "      if (kept.closed) break;\n", ""],
  ["sso: another firm's domain", SSO, S, " || domainOf(email) !== provider.domain", ""],
  ["sso: a person of two firms", SSO, S, '  if (firms.some((m) => m.organizationId !== firmId)) return reject("IN_ANOTHER_FIRM");\n', ""],
  ["sso: a stranger's account", SSO, S, '    if (!here) return reject("ACCOUNT_THERE");\n', ""],
  ["sso: an address given to a new person", SSO, S, ').length > 0) return reject("OTHER_PERSON");', ').length > 99) return reject("OTHER_PERSON");'],
  ["sso: a removed member", SSO, S, 'if (!(await waiting(db, firmId, email))) return reject("NOT_IN_FIRM");', ""],
  ["sso: a former member's account is closed, not given back", SSO, S, "    await closeOld(db, String(user.id));\n    return (await all(db, \"user\", { email })).length > 0 ? reject(\"ACCOUNT_THERE\") : { action: \"continue\" };\n", '    return { action: "link", userId: String(user.id), profile: "preserve" };\n'],
  ["sso: the tie outlasts the link, in the database", SSO, Q, 'EXISTS (SELECT 1 FROM "ssoTie" t WHERE t."userId" = NEW."userId" AND t."organizationId" <> NEW."organizationId")', `EXISTS (SELECT 1 FROM "account" a WHERE a."userId" = NEW."userId" AND a."providerId" LIKE 'sso-%' AND a."providerId" <> 'sso-' || NEW."organizationId")`],
  ["sso: the tie holds on the account side too", SSO, Q, `EXISTS (SELECT 1 FROM "ssoTie" t WHERE t."userId" = NEW."userId" AND 'sso-' || t."organizationId" <> NEW."providerId")`, "false"],
  ["sso: nobody writes the tie but the database", SSO, Q, 'GRANT SELECT ON "ssoTie" TO ledger_auth;', 'GRANT SELECT, INSERT, UPDATE, DELETE ON "ssoTie" TO ledger_auth;'],
  ["sso: the link can't be unlinked", SSO, S, 'ctx.path === "/unlink-account"', "false"],
  ["sso: a removed provider ends its sessions", SSO, Q, "ARRAY['session', 'oauthConsent'", "ARRAY['oauthConsent'"],
  ["sso: a removed provider's AI apps are cut off", SSO, Q, "ARRAY['session', 'oauthConsent', ", "ARRAY['session', "],
  ["sso: a SAML answer in another browser", SSO, S, "relay !== asked", "false"],
  ["sso: the way back is a page of ours", SSO, "src/auth/own-path.ts", "/^\\/(?![/\\\\])[^\\u0000-\\u001f\\u007f]*$/", "/^/"],
  ["sso: no hidden tab in the way back", SSO, "src/auth/own-path.ts", "[^\\u0000-\\u001f\\u007f]*$", ""],
  ["sso: the secret isn't sent back", SSO, S, "return ctx.json({ ...made, oidcConfig });", "return;"],
  ["sso: a touch is for one firm", SSO, "src/auth/passkey-guard.ts", 'if (ctx.body.for === "firm-sign-in" && ctx.body.firmId !== firm)', "if (false)"],
  ["sso: a touch is for the firm it named", SSO, "src/auth/passkey-guard.ts", "`firm-sign-in:${what}:${firmId}`", "`firm-sign-in:${what}`"],
  ["sso: a touch is for one change", SSO, "src/auth/passkey-guard.ts", "`firm-sign-in:${what}:${firmId}`", "`firm-sign-in:${firmId}`"],
  ["sso: a leaving firm sets up no provider", SSO, Q, 'CREATE TRIGGER sso_not_leaving BEFORE INSERT OR UPDATE OF issuer, "oidcConfig", "samlConfig", "providerId", "organizationId", "domain", "domainVerified" ON "ssoProvider" FOR EACH ROW EXECUTE FUNCTION sso_not_leaving();', ""],
  ["sso: a leaving firm's former members go too", SSO, Q, "  IF p_store = ANY (ways) OR p_store = 'auth:user' THEN", "  IF false THEN"],
  ["sso: a domain already proved is said so", SSO, S, "if (others.some((p) => p.providerId !== providerId))", "if (false)"],
  ["sso: no invitation", SSO, S, '(await waiting(db, firmId, email)) ? { action: "continue" } : reject("NOT_IN_FIRM")', '({ action: "continue" })'],
  ["sso: only the owner", SSO, S, '!firmId || !hasRole(rolesOf(me?.role), "owner")', "!firmId"],
  ["sso: the request names no firm", SSO, S, "  z.strictObject({\n    domain,\n    issuer", "  z.object({\n    domain,\n    issuer"],
  ["sso: a passkey touch to set up", SSO, "src/auth/passkey-guard.ts", '  ["/sso/register", "firm-sign-in"],\n', ""],
  ["sso: a SAML answer nobody asked for", SSO, S, "enableInResponseToValidation: true, allowIdpInitiated: false", "enableInResponseToValidation: false, allowIdpInitiated: true"],
  ["sso: an unproven domain", SSO, S, 'value: at }, { field: "domainVerified", value: true }', "value: at }"],
  ["sso: joining another firm, in code", SSO, S, "if (inv?.organizationId !== tied)", "if (false)"],
  ["sso: joining another firm, account side", SSO, Q, 'CREATE TRIGGER sso_one_firm BEFORE INSERT OR UPDATE OF "userId", "providerId" ON "account" FOR EACH ROW EXECUTE FUNCTION sso_one_firm();', ""],
  ["sso: joining another firm, member side", SSO, Q, 'CREATE TRIGGER sso_one_firm BEFORE INSERT OR UPDATE OF "userId", "organizationId" ON "member" FOR EACH ROW EXECUTE FUNCTION sso_one_firm();', ""],
  ["sso: two changes at the same moment", SSO, Q, `UPDATE "user" SET "updatedAt" = "updatedAt" WHERE id = NEW."userId";`, "", "all"],
  ["sso: two changes at the same moment, each with a fixed view", SSO, Q, `UPDATE "user" SET "updatedAt" = "updatedAt" WHERE id = NEW."userId";`, `PERFORM 1 FROM "user" WHERE id = NEW."userId" FOR NO KEY UPDATE;`, "all"],
  ["sso: the provider is the firm's, not its setter's", SSO, Q, `ADD CONSTRAINT "ssoProvider_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user" (id) ON DELETE SET NULL`, `ADD CONSTRAINT "ssoProvider_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user" (id) ON DELETE CASCADE`],
  ["sso: an invitation is the firm's, not its sender's", SSO, Q, `ADD CONSTRAINT "invitation_inviterId_fkey" FOREIGN KEY ("inviterId") REFERENCES "user" (id) ON DELETE SET NULL`, `ADD CONSTRAINT "invitation_inviterId_fkey" FOREIGN KEY ("inviterId") REFERENCES "user" (id) ON DELETE CASCADE`],
  ["sso: a leaving firm doesn't stop another's deletion", SSO, Q, 'BEFORE INSERT OR UPDATE OF issuer, "oidcConfig", "samlConfig", "providerId", "organizationId", "domain", "domainVerified" ON', "BEFORE INSERT OR UPDATE ON"],
  ["sso: one domain, one firm", SSO, Q, "CREATE UNIQUE INDEX", "CREATE INDEX"],
  ["sso: a leaving firm's secret", SSO, "src/deletion/delete-firm.ts", '"auth:ssoProvider", ', ""],
  ["passwords: off is asked at each sign-in", SSO, S, 'ctx?.path === "/sign-in/email" && ', "false && "],
  ["sso: an address alone links no account that is already here", SSO, S, '    if (signedInAs !== user.id) return reject("SIGN_IN_FIRST");\n', ""],
  ["sso: being signed in as somebody else is no proof", SSO, S, "if (signedInAs !== user.id)", "if (signedInAs === null)"],
  ["sso: a session that ran out is no proof", SSO, S, "return session && new Date(session.expiresAt as string | Date).getTime() > Date.now() ?", "return session ?"],
  ["sso: only a cookie we signed says who was signed in", SSO, S, "await ctx?.getSignedCookie?.(WAS_HERE, ctx.context.secret)", 'ctx?.getCookie?.(WAS_HERE)?.split(".")[0]'],
  ["sso: a SAML answer brings the proof along", SSO, S, 'secure: true, sameSite: "none" as const };', 'secure: true, sameSite: "lax" as const };'],
  ["passwords: only whoever has come in through the firm", SSO, S, "if (!link || (await all", "if (link && (await all"],
  ["passwords: the owner sees who keeps one", SSO, S, "!linked.has(String(m.userId)) && ", ""],
  ["passwords: everybody in a large firm is on that list", SSO, S, "model, limit: EVERY, where: Object", "model, where: Object"],
  ["passwords: the owner's way back", SSO, S, '!hasRole(rolesOf(here.role), "owner");', "true;"],
  ["passwords: not before the domain is proved", SSO, S, "if ((await all(db, \"ssoProvider\", { providerId }))[0]?.domainVerified !== true)", "if (false)"],
  ["passwords: not before one person came in through the firm", SSO, S, 'if ((await all(db, "account", { providerId })).length === 0) throw no("TRY_IT_FIRST"', 'if (false) throw no("TRY_IT_FIRST"'],
  ["passwords: only the owner may switch them", SSO, S, ', "/sso/passwords", "/sso/passwords-off", "/sso/passwords-on"]);', "]);"],
  ["passwords: a touch to switch them off", SSO, "src/auth/passkey-guard.ts", '  ["/sso/passwords-off", "firm-sign-in"],\n', ""],
  ["passwords: a touch to switch them on", SSO, "src/auth/passkey-guard.ts", '  ["/sso/passwords-on", "firm-sign-in"],\n', ""],
  ["passwords: back when the provider goes", SSO, Q, 'ALTER TABLE "ssoOnly" ADD CONSTRAINT sso_only_with_provider FOREIGN KEY ("providerId") REFERENCES "ssoProvider" ("providerId") ON DELETE CASCADE;', ""],
  ["board: balances that were not read are said", READ, "src/needs/needs.ts", "holding.notChecked && !mayNotSee ? [`${holding.notChecked}.`] : []", "[]"],
  ["board: a lost database is not hidden", READ, "src/prepare/reclassify.ts", 'refusals.find((r) => r.code === "EVIDENCE_STORE_UNAVAILABLE") ?? refusals[0]', "refusals[0]"],
  ["board: a month that waits is told from pages asked after it", ONCE, "src/mcp/server.ts", "const now = waits ? await c.pagesNow?.(clientId, month) : null;", "const now = null as MonthPages | null;"],
  ["board: asked now is not a kept answer", ONCE, "src/mcp/desk-once.ts", "if (kept && kept !== after) return kept;", "if (kept) return kept;"],
  ["board: a tool that writes keeps no answers", ONCE, "src/mcp/server.ts", "const c = def.readOnly ? deskOnce(own) : own;", "const c = deskOnce(own);"],
  ["sandbox: off by default", BOX, X, "open boolean NOT NULL DEFAULT false", "open boolean NOT NULL DEFAULT true"],
  ["sandbox: turned off ends the visits", BOX, X, `    DELETE FROM "user" WHERE id LIKE 'visitor-%';\n`, ""],
  ["sandbox: yesterday's visitors go", BOX, X, `  DELETE FROM "user" WHERE id LIKE 'visitor-%' AND id NOT LIKE 'visitor-' || right(today, 10) || '-%';\n`, ""],
  ["sandbox: two runs at once", BOX, X, "  PERFORM pg_advisory_xact_lock(hashtext('sandbox_reset'));\n", ""],
  ["sandbox: scheduled jobs leave it", BOX, X, " WHERE firm_id NOT LIKE ''sandbox-%''", ""],
  ["sandbox: made by the reset only", BOX, X, `CREATE TRIGGER sandbox_firm_wall BEFORE INSERT OR UPDATE OF id, slug ON "organization" FOR EACH ROW EXECUTE FUNCTION sandbox_firm_wall();`, ""],
  ["sandbox: the wall around its members", BOX, X, `CREATE TRIGGER sandbox_member_wall BEFORE INSERT OR UPDATE ON door_members FOR EACH ROW EXECUTE FUNCTION sandbox_member_wall();`, ""],
  ["sandbox: a visitor stays a viewer", BOX, X, " AND NEW.kind = 'human' AND NEW.roles = ARRAY['viewer']", ""],
  ["sandbox: no password for a visitor", BOX, X, `CREATE TRIGGER sandbox_no_way_in BEFORE INSERT OR UPDATE ON "account" FOR EACH ROW EXECUTE FUNCTION sandbox_no_way_in();`, ""],
  ["sandbox: no passkey for a visitor", BOX, X, `CREATE TRIGGER sandbox_no_way_in BEFORE INSERT OR UPDATE ON "passkey" FOR EACH ROW EXECUTE FUNCTION sandbox_no_way_in();`, ""],
  ["sandbox: no invitations", BOX, X, `CREATE TRIGGER sandbox_no_way_in BEFORE INSERT OR UPDATE ON "invitation" FOR EACH ROW EXECUTE FUNCTION sandbox_no_way_in();`, ""],
  ["sandbox: no typed words", BOX, X, `CREATE TRIGGER sandbox_same_name BEFORE UPDATE ON "user" FOR EACH ROW EXECUTE FUNCTION sandbox_same_name();`, ""],
  ["sandbox: a visitor changes nothing in sign-in", BOX, E, "if (session && isVisitor(session.user.id))", "if (false)"],
  ["sandbox: the day's limit", BOX, E, "n <= VISITORS_A_DAY; n++", "n <= 9999; n++"],
  ["sandbox: one address's burst", BOX, E, "max: VISITS_AN_ADDRESS", "max: 500"],
  ["sandbox: off lets nobody in", BOX, X, "IF NOT sandbox_welcomes(NEW.user_id) OR NOT", "IF NOT"],
  ["sandbox: nobody in before the balances are checked", BOX, X, " OR NOT sandbox_is_ready(NEW.firm_id)", ""],
  ["sandbox: on again starts empty", BOX, X, "CREATE TRIGGER sandbox_starts_empty AFTER UPDATE ON sandbox_switch FOR EACH ROW WHEN (NEW.open AND NOT OLD.open) EXECUTE FUNCTION sandbox_starts_empty();", ""],
  ["sandbox: one run checks at a time", BOX, X, "      AND (s.checking_since IS NULL OR s.checking_since < now() - interval '10 minutes')\n", ""],
  ["sandbox: a failed check doesn't open it", BOX, "src/sandbox/reset.ts", "let done = false;", "let done = true;"],
  ["sandbox: a failed check can be tried at once", BOX, X, "SET checking_since = NULL, ready", "SET ready"],
  ["sandbox: a look keeps no release", BOX, "src/mcp/server.ts", "c.suggest && !isVisitor(c.person.userId)", "c.suggest"],
  ["sandbox: only the newest one lets people in", BOX, X, ` OR EXISTS (SELECT 1 FROM "organization" o WHERE o.id LIKE 'sandbox-%' AND o.id > NEW.firm_id) THEN`, " THEN"],
  ["sandbox: off ends the visits at once", BOX, X, "CREATE POLICY sandbox_visit_over ON door_members AS RESTRICTIVE FOR SELECT TO ledger_app USING (user_id NOT LIKE 'visitor-%' OR sandbox_welcomes(user_id));", ""],
  ["sandbox: a visit ends when its sandbox shuts", BOX, X, ` AND o."createdAt" > now() - interval '27 hours'`, ""],
  ["sandbox: nobody else holds its slug", BOX, X, " OR lower(NEW.slug) ~ '^sandbox-[0-9]'", ""],
  ["sandbox: nobody else holds its host's email", BOX, X, 'CREATE TRIGGER sandbox_own_mail BEFORE INSERT OR UPDATE OF email ON "user" FOR EACH ROW EXECUTE FUNCTION sandbox_own_mail();', ""],
  ["sandbox: a visitor's tools", BOX, "src/tools/index.ts", "if (!visitorMay(who.userId, def.name)) return no(VISITOR_ONLY_LOOKS);", ""],
  ["sandbox: a visitor leaves no address", BOX, "src/mcp/server.ts", " || isVisitor(c.person.userId)) return;", ") return;"],
  ["sandbox: a visitor's list of tools", BOX, "src/mcp/server.ts", " && visitorMay(c.person.userId, tool)", ""],
  ["sandbox: a half-checked night is finished", BOX, "src/sandbox/reset.ts", "if (!recons.length) return;", "if (recons.length < SLICE_RECONS.length) return;"],
  ["sandbox: the balances are checked", BOX, "src/sandbox/reset.ts", 'if (typeof firmId === "string") {', "if (false) {"],
  ["sandbox: no paid chat for a visitor", BOX, "src/api/v1.ts", "if (isVisitor(caller.userId) && !visitorMayOpen(route)) return refuse(403, VISITOR_ONLY_LOOKS);", ""],
  ["sandbox: checked once a night", BOX, "src/sandbox/reset.ts", "SLICE_RECONS.filter((r) => !there.has(r))", "[...SLICE_RECONS]"],
];

function run(dir, file) {
  return new Promise((done) => {
    const p = spawn("npx", ["vitest", "run", "--config", file.endsWith(".node.ts") ? "vitest.native.config.ts" : "vitest.config.ts", file], { cwd: dir, env: { ...process.env, CI: "1", NO_COLOR: "1", ANTHROPIC_API_KEY: "" } });
    let out = "";
    p.stdout.on("data", (x) => (out += x));
    p.stderr.on("data", (x) => (out += x));
    p.on("close", (code) => done({ code, out }));
  });
}
async function one([name, test, file, from, to, all]) {
  const dir = join(mkdtempSync(join(tmpdir(), "break-47-")), "venture", "product");
  mkdirSync(dir, { recursive: true });
  for (const x of ["src", "test", "package.json", "tsconfig.json", "vitest.native.config.ts", "vitest.config.ts", "cloudflare.config.ts", "docs", "scripts"]) cpSync(join(root, x), join(dir, x), { recursive: true });
  symlinkSync(join(root, "node_modules"), join(dir, "node_modules"));
  symlinkSync(join(root, "..", "ksor"), join(dir, "..", "ksor"));
  if (file) {
    const text = readFileSync(join(dir, file), "utf8");
    const times = text.split(from).length - 1;
    if (all ? times < 1 : times !== 1) return { name, noticed: false, why: `the text to break is in ${file} ${times} times` };
    writeFileSync(join(dir, file), all ? text.replaceAll(from, () => to) : text.replace(from, () => to));
  }
  const { code, out } = await run(dir, test);
  const failed = [...new Set([...out.matchAll(/FAIL\s+test\/\S+ > (.*)/g)].map((m) => m[1].trim()))];
  // Some tests must still pass: a file that fails whole proves nothing about one guard.
  return { name, noticed: file ? failed.length > 0 && /Tests\s+.*passed/.test(out) : code === 0, why: failed.join(" | ") || out.slice(-400) };
}
const waiting = [["(nothing broken)", SSO], ["(nothing broken)", BOX], ["(nothing broken)", ONCE], ["(nothing broken)", READ], ...BREAKS.filter((b) => b[0].includes(process.argv[2] ?? ""))];
const results = [];
await Promise.all(Array.from({ length: 3 }, async () => { for (let b; (b = waiting.shift()); ) results.push(await one(b)); }));
for (const r of results) console.log(`${r.noticed ? "ok    " : "MISSED"} ${r.name}: ${r.name === "(nothing broken)" && r.noticed ? "all tests pass" : r.why}`);
const missed = results.filter((r) => !r.noticed).length;
console.log(`\n${results.length - missed} of ${results.length} as they should be (4 of them with nothing broken).`);
process.exit(missed ? 1 : 0);

// Assumed by Claude:
// - Not in the list: organizationProvisioning.disabled in src/auth/sso.ts. Breaking it fails no test, because whoComesIn and
//   takePlace decide before the plugin would add anyone. It stays off as a second lock. Nor is the 27 hours in
//   src/sandbox/enter.ts: since 25 December 2026 the database keeps the same limit, and that one is in the list.
// - Any failing test in the guard's own file counts, as long as others in it pass; the list printed says which.
