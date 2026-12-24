// Step 39: the firm's skills and connect rule in Postgres. Every rule on writing is the database's (src/skills/schema.sql).
import type { FirmRole } from "../auth/roles";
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
    setConnectRule: (firmId: string, who: string, roles: FirmRole[]) => one(firmId, "SELECT connect_rule_set($1, $2::text[]) AS r", [who, roles]) as Promise<"set" | "not_owner">,
  } satisfies SkillReader & SkillApprovals & Record<string, unknown>;
}
export type SkillStore = ReturnType<typeof skillStore>;

// Assumed by Claude: a firm has tens of skills, not thousands, so its page reads them all at once.
