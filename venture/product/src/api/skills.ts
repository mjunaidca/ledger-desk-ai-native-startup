// Step 39: the page for the firm's skills and for who may connect an AI app. The firm and the person come from
// the session, as in src/api/controls.ts; the database checks the owner again (src/skills/schema.sql).
//
//   GET  /api/v1/skills               every version this person may see, with its words. For the owner also the connect rule
//   POST /api/v1/skills/write         { firmId, clientId or null, words }: a new draft, which reaches nobody until the owner approves
//   POST /api/v1/skills/touch         { firmId, name, version, fingerprint } or { firmId, roles }: the passkey request for exactly that change
//   POST /api/v1/skills/approve       { firmId, name, version, fingerprint, touch }: yes to the files on the screen
//   POST /api/v1/skills/withdraw      { firmId, name }: stops a skill at once
//   POST /api/v1/skills/connect-rule  { firmId, roles, seen, touch }: `seen` is the rule the page showed, null when none was chosen
import { FIRM_ROLES, type FirmRole, isFirmRole, may } from "../auth/roles";
import type { StepUp } from "../auth/step-up";
import type { Resolved } from "../auth/tenant";
import { approveSkill } from "../skills/contract";
import { MOST_WORDS, skillFiles, skillName } from "../skills/compose";
import { OldVersion, type SkillStore } from "../skills/store";

/** What one touch is for: this firm and exactly this change. A touch asked for one version never approves another. */
export const approvePurpose = (firmId: string, name: string, version: number, fingerprint: string) => `skill-approve:${JSON.stringify([firmId, name, version, fingerprint])}`;
export const connectPurpose = (firmId: string, roles: readonly FirmRole[]) => `connect-rule:${JSON.stringify([firmId, FIRM_ROLES.filter((r) => roles.includes(r))])}`;
export interface SkillsApiDeps {
  origin: string;
  caller(headers: Headers): Promise<Resolved>;
  store: Pick<SkillStore, "all" | "page" | "write" | "record" | "withdraw" | "setConnectRule">;
  /** Every client of the firm, for an owner or admin; a reviewer gets their own. */
  clients(firmId: string, userId: string, all: boolean): Promise<string[]>;
  stepUp: Pick<StepUp, "begin" | "finish">;
}
const json = (status: number, body: unknown) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
const refuse = (status: number, error: string) => json(status, { error });
const PATHS = ["GET /api/v1/skills", "POST /api/v1/skills/approve", "POST /api/v1/skills/withdraw", "POST /api/v1/skills/connect-rule", "POST /api/v1/skills/write", "POST /api/v1/skills/touch"];
const OWNER_ONLY = "Only the firm's owner can do this. Nothing was changed.";

export function skillsApi(d: SkillsApiDeps): { handle(request: Request): Promise<Response | null> } {
  return {
    async handle(request) {
      const route = `${request.method} ${new URL(request.url).pathname}`;
      if (!PATHS.includes(route)) return null;
      if (request.method === "POST" && request.headers.get("origin") !== d.origin) return refuse(403, "This press did not come from our page.");
      const who = await d.caller(request.headers);
      if (!who.ok) return refuse(who.status, who.reason);
      const { caller } = who;
      const { firmId, userId } = caller;
      const owner = may(caller.roles, "manage_skills");

      // An owner and an admin run the firm's clients; a reviewer sees only what is about their own.
      const clients = () => d.clients(firmId, userId, may(caller.roles, "assign_client"));
      if (route === PATHS[0]) {
        if (!may(caller.roles, "write_skill")) return refuse(403, "Only the firm's owner, an admin or a reviewer can see this.");
        // Who they are is read again in the same statement as the rules, so what they lost a moment ago is not shown.
        const seen = await d.store.page(firmId, userId);
        if (!seen) return refuse(403, "You are not a member of this firm.");
        if (!may(seen.roles, "write_skill")) return refuse(403, "Only the firm's owner, an admin or a reviewer can see this.");
        const { clients: mine, skills, connect } = seen;
        return json(200, may(seen.roles, "manage_skills") ? { firmId, owner: true, clients: mine, skills, connect } : { firmId, owner: false, clients: mine, skills });
      }
      const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
      // The firm is the session's. The page also says whose it shows: another tab may have moved the session to another firm.
      if (body?.firmId !== firmId) return refuse(409, "You are now working in another firm. Open this page again. Nothing was changed.");
      const { name, version, fingerprint, roles, touch, clientId, words } = body;

      if (route === PATHS[4]) {
        if (!may(caller.roles, "write_skill")) return refuse(403, "Your role cannot write the firm's rules. Nothing was saved.");
        if (typeof words !== "string" || !words.trim() || words.length > MOST_WORDS) return refuse(400, `Write the rules in up to ${MOST_WORDS} characters. Nothing was saved.`);
        if (clientId !== null && (typeof clientId !== "string" || !(await clients()).includes(clientId))) return refuse(404, "That is not a client you can write rules for. Nothing was saved.");
        const saved = await d.store.write(firmId, userId, { name: skillName(clientId), clientId, files: skillFiles(clientId, words) }).catch((e: Error) => {
          if (e.message.startsWith("SKILL_NAME_TAKEN")) return null;
          throw e;
        });
        return saved === null ? refuse(409, "Another client's rules already use this name. Nothing was saved. Tell Ledger Desk.") : json(201, { version: saved });
      }

      const named = typeof name === "string" && Number.isSafeInteger(version) && typeof fingerprint === "string" ? { name, version: version as number, fingerprint } : null;
      const chosen = Array.isArray(roles) && roles.every(isFirmRole) ? FIRM_ROLES.filter((r) => roles.includes(r)) : null;
      if (route === PATHS[5]) {
        if (!owner) return refuse(403, OWNER_ONLY);
        const purpose = named ? approvePurpose(firmId, named.name, named.version, named.fingerprint) : chosen ? connectPurpose(firmId, chosen) : null;
        if (!purpose) return refuse(400, "Say what the touch is for. Nothing was changed.");
        const t = await d.stepUp.begin(userId, purpose);
        return t.ok ? json(200, { touch: t.options }) : refuse(409, "Add a passkey to your account first, on the home page. Nothing was changed.");
      }
      if (route === PATHS[1]) {
        // Kept in the owner's log, and answered the same whether or not there is such a version: it may be about a client this person does not work on.
        if (!owner && named) await d.store.record({ firmId, actor: userId, action: "approve_skill", skill: named.name, version: named.version, fingerprint: named.fingerprint, allowed: false });
        if (!owner) return refuse(403, OWNER_ONLY);
        const v = named && (await d.store.all(firmId)).find((s) => s.name === named.name && s.version === named.version);
        if (!v) return refuse(404, "Your firm has no such version. Nothing was approved.");
        if (!(await d.stepUp.finish(userId, approvePurpose(firmId, named.name, named.version, named.fingerprint), touch)).ok) return refuse(403, "Touch your passkey to approve. Nothing was approved.");
        try {
          const r = await approveSkill(caller, v, named.fingerprint, d.store);
          return r.ok ? json(200, { approved: true }) : refuse(409, r.say);
        } catch (e) {
          if (e instanceof OldVersion) return refuse(409, "These rules were taken back, or newer ones were approved, since you opened this page. Nothing was approved.");
          throw e;
        }
      }
      if (!owner) return refuse(403, OWNER_ONLY);
      if (route === PATHS[2]) {
        // Taking one back only takes away, so it waits for no passkey.
        const r = typeof name === "string" ? await d.store.withdraw(firmId, userId, name) : "missing";
        return r === "not_owner" ? refuse(403, OWNER_ONLY) : r === "missing" ? refuse(404, "Your firm has no such skill. Nothing was changed.") : json(200, { withdrawn: true });
      }
      if (!chosen) return refuse(400, "Choose the roles that may connect. Nothing was changed.");
      const was = body.seen;
      if (was !== null && !(Array.isArray(was) && was.every(isFirmRole))) return refuse(409, "This page is out of date. Reload it and choose again. Nothing was changed.");
      if (!(await d.stepUp.finish(userId, connectPurpose(firmId, chosen), touch)).ok) return refuse(403, "Touch your passkey to change this. Nothing was changed.");
      const said = await d.store.setConnectRule(firmId, userId, chosen, was);
      if (said === "changed") return refuse(409, "Who may connect was changed somewhere else after this page showed it. Look at it again and choose. Nothing was changed.");
      return said === "set" ? json(200, { set: true }) : refuse(403, OWNER_ONLY);
    },
  };
}

// Assumed by Claude:
// - Approving a skill and changing who may connect each need a passkey touch, as making a company key does: both change what an AI may do or reach in the firm.
