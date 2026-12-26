// Step 39: the firm's skills and connect rule in Postgres. Every rule on writing is the database's (src/skills/schema.sql).
import { connectRuleFrom } from "../auth/connect-rule";
import { FIRM_ROLES, type FirmRole, may, rolesOf } from "../auth/roles";
import type { RecordsConnection } from "../db/records-connection";
import type { Caller } from "../dsor/types";
import type { SkillApprovals, SkillReader, SkillVersion } from "./contract";
import { SHARED } from "./shared.generated";

type Row = Record<string, unknown>;
/** The version was taken back, or a newer one approved, after the owner opened the page. */
export class OldVersion extends Error {}
const version = (firmId: string, r: Row): SkillVersion => ({
  for: r.client_id === null ? { scope: "firm", firmId } : { scope: "client", firmId, clientId: String(r.client_id) },
  name: String(r.name),
  version: Number(r.version),
  files: r.files as Record<string, string>,
  fingerprint: String(r.fingerprint),
  approved: r.approved_by ? { by: String(r.approved_by), at: String(r.approved_at), fingerprint: String(r.approved_fingerprint) } : null,
});
const ALL = `SELECT s.name, s.version, s.client_id, s.files, s.fingerprint, a.approved_by, a.at AS approved_at, a.fingerprint AS approved_fingerprint,
    EXISTS (SELECT 1 FROM firm_skill_withdrawals w WHERE w.firm_id = s.firm_id AND w.name = s.name AND w.up_to_version >= s.version) AS withdrawn
  FROM firm_skills s LEFT JOIN firm_skill_approvals a ON a.firm_id = s.firm_id AND a.name = s.name AND a.version = s.version
  WHERE s.firm_id = $1`;

/** The roles that run every client of the firm; the others see only the clients they are assigned to. */
const EVERY_CLIENT = FIRM_ROLES.filter((r) => may([r], "assign_client"));
/** Whether two rules let the same people in. A firm that has not chosen lets everyone. */
export const sameRule = (a: readonly FirmRole[] | null, b: readonly FirmRole[] | null): boolean => FIRM_ROLES.every((r) => (!a || a.includes(r)) === (!b || b.includes(r)));

export function skillStore(sql: Pick<RecordsConnection, "tx">) {
  const one = async (firmId: string, text: string, params: unknown[]) => String((await sql.tx<Row[]>(firmId, (q) => q(text, params)))[0]?.r);
  return {
    /** What may be served to this person: approved, not taken back, and for a client only if they work on it now. */
    async versions(person: Caller): Promise<SkillVersion[]> {
      const rows = await sql.tx<Row[]>(person.firmId, (q) =>
        q(`SELECT * FROM (${ALL} AND (s.client_id IS NULL OR EXISTS (SELECT 1 FROM door_assignments g WHERE g.firm_id = s.firm_id AND g.user_id = $2 AND g.client_id = s.client_id))) x WHERE approved_by IS NOT NULL AND NOT withdrawn`, [person.firmId, person.userId]));
      return [...SHARED, ...rows.map((r) => version(person.firmId, r))];
    },
    /** Every version of the firm's own skills, newest first, for its owner's page. */
    async all(firmId: string): Promise<Array<SkillVersion & { withdrawn: boolean }>> {
      const rows = await sql.tx<Row[]>(firmId, (q) => q(`${ALL} ORDER BY s.name, s.version DESC`, [firmId]));
      return rows.map((r) => ({ ...version(firmId, r), withdrawn: r.withdrawn === true }));
    },
    /**
     * What this person's page shows: who they are in the firm now, their clients, and the rules about those. One statement,
     * so it is one moment: someone who loses a role or a client is shown either all as before or all as after. Null: not in the firm.
     */
    async page(firmId: string, userId: string): Promise<{ roles: FirmRole[]; clients: string[]; skills: Array<SkillVersion & { withdrawn: boolean }>; connect: FirmRole[] | null } | null> {
      const [r] = await sql.tx<Row[]>(firmId, (q) =>
        q(`WITH me AS (SELECT m.roles FROM door_members m WHERE m.firm_id = $1 AND m.user_id = $2 AND m.kind = 'human'),
          mine AS (SELECT c.client_id FROM door_clients c, me WHERE c.firm_id = $1
            AND (me.roles && $3::text[] OR EXISTS (SELECT 1 FROM door_assignments g WHERE g.firm_id = $1 AND g.user_id = $2 AND g.client_id = c.client_id)))
          SELECT me.roles, ARRAY(SELECT client_id FROM mine ORDER BY client_id) AS clients,
            (SELECT c.roles FROM firm_connect_rules c WHERE c.firm_id = $1 ORDER BY c.seq DESC LIMIT 1) AS connect,
            (SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.name, x.version DESC), '[]') FROM (${ALL} AND (s.client_id IS NULL OR s.client_id IN (SELECT client_id FROM mine))) x) AS skills
          FROM me`, [firmId, userId, EVERY_CLIENT]));
      if (!r) return null;
      return { roles: rolesOf(r.roles), clients: r.clients as string[], skills: (r.skills as Row[]).map((s) => ({ ...version(firmId, s), withdrawn: s.withdrawn === true })), connect: connectRuleFrom(r.connect)?.roles ?? null };
    },
    /** A new draft. Answers its version number. */
    write: async (firmId: string, who: string, d: { name: string; clientId: string | null; files: Record<string, string> }): Promise<number> =>
      Number(await one(firmId, "SELECT skill_write($1, $2, $3, $4::jsonb) AS r", [who, d.name, d.clientId, JSON.stringify(d.files)])),
    /** The database decides again and keeps the approval with its log line. If it disagrees with a yes, nothing was approved, so this throws. */
    record: async (l: Parameters<SkillApprovals["record"]>[0]): Promise<void> => {
      const said = await one(l.firmId, "SELECT skill_approve($1, $2, $3, $4) AS r", [l.actor, l.skill, l.version, l.fingerprint]);
      if (l.allowed && said === "old") throw new OldVersion("The approval was not kept: old.");
      if (l.allowed && said !== "approved" && said !== "already") throw new Error(`The approval was not kept: ${said}.`);
    },
    withdraw: (firmId: string, who: string, name: string) => one(firmId, "SELECT skill_withdraw($1, $2) AS r", [who, name]) as Promise<"withdrawn" | "already" | "missing" | "not_owner">,
    /**
     * `seen` is the rule the owner was looking at when they chose. If another one was saved since, nothing changes: this choice
     * would undo it unread. The lock is the one connect_rule_set takes, so no other choice lands between the look and the save.
     */
    setConnectRule: (firmId: string, who: string, roles: FirmRole[], seen: readonly FirmRole[] | null): Promise<"set" | "not_owner" | "changed"> =>
      sql.tx(firmId, async (q) => {
        await q("SELECT pg_advisory_xact_lock(hashtextextended('firm_connect_rules:' || $1, 0))", [firmId]);
        const now = connectRuleFrom((await q("SELECT connect_rule_of($1) AS r", [firmId]))[0]?.r)?.roles ?? null;
        // The same save sent twice finds its own rule there, which is no clash.
        const own = now !== null && sameRule(now, roles);
        const [said] = own || sameRule(now, seen) ? await q("SELECT connect_rule_set($1, $2::text[]) AS r", [who, roles]) : [{ r: "changed" }];
        return String(said?.r) as "set" | "not_owner" | "changed";
      }),
  } satisfies SkillReader & SkillApprovals & Record<string, unknown>;
}
export type SkillStore = ReturnType<typeof skillStore>;

// Assumed by Claude: a firm has tens of skills, not thousands, so its page reads them all at once.
