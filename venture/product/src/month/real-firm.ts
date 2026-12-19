// A real firm's month, set up from its own records (step 20, stage 8b). Until now the month's coordinator
// and worker ran only for a made-up firm a test loaded (MonthWorld). For a firm that signed up, the same
// shape is read here from the door's tables, inside the firm's wall, as the app's role:
// - the firm, its members in the order it listed them, its clients' settings and its assignments;
// - the client's one AI preparer (an AI member assigned to it). None, or two, is refused, not guessed;
// - the client's reviewer: the first reviewer the firm listed who is assigned to the client;
// - the link secret and the budget from the Worker's own settings; the clock from now.
// Nothing made up is added here: no seeded books, prepared entries or recorded model answers. A dev client's
// made-up statements are read only if the database's owner wrote them into its settings.
// The books are read through the client's own adapter (our ledger in Postgres for step 20).
// A web event can never be proved for a real firm yet: its secret is random and kept nowhere (a leftover).
import { hasRole, rolesOf } from "../auth/roles";
import type { RecordsSql } from "../dsor/records/postgres-store";
import type { FirmSeed } from "../dsor/store";
import type { MonthKey, MonthWorld } from "./contract";
import type { SourceDocument } from "../prove/types";
import type { ImportedStatement } from "../import/package";

export type RealFirm = { ok: true; world: MonthWorld } | { ok: false; reason: "no_firm" | "no_client" | "no_reviewer" | "no_ai_preparer" };

const nobodys = () => `${crypto.randomUUID()}${crypto.randomUUID()}`;

export async function realFirmWorld(sql: Pick<RecordsSql, "tx">, key: MonthKey, s: { linkSecret: string; budgetUsd: string; nowMs: number }): Promise<RealFirm> {
  return sql.tx(key.firmId, async (q): Promise<RealFirm> => {
    // Each read names the firm as well as relying on the wall, so a missing wall would show here as nothing new.
    const [firm] = await q("SELECT exception_limit FROM door_firms WHERE firm_id = $1", [key.firmId]);
    if (!firm) return { ok: false, reason: "no_firm" };
    // Step 24 (founder's decision, 18 December 2026): roles are a list, read through the one reader.
    const members = (await q("SELECT user_id, roles, kind FROM door_members WHERE firm_id = $1 ORDER BY position, user_id", [key.firmId])).map((r) => ({
      userId: String(r.user_id),
      roles: rolesOf(r.roles),
      kind: r.kind as "human" | "ai",
    }));
    const rows = await q("SELECT client_id, settings FROM door_clients WHERE firm_id = $1 ORDER BY client_id", [key.firmId]);
    const documents: MonthWorld["documents"] = {};
    const clients = [];
    for (const r of rows) {
      // A dev client's made-up statements (scripts/dev-add-client.ts, written by the database's owner) stand in for
      // document intake, which is not built yet. They are the month's documents, not a client setting.
      const { madeUpStatements, importedStatements, ...settings } = r.settings as Omit<FirmSeed["clients"][number], "clientId"> & { madeUpStatements?: unknown; importedStatements?: ImportedStatement[] };
      if (Array.isArray(madeUpStatements)) documents[String(r.client_id)] = madeUpStatements as SourceDocument[];
      // Step 26: a client brought in by a package proves against the package's statements. They are what the firm
      // sent, so they are reported until the reviewer confirms the package as the client's books (door_confirmations).
      const from = settings.import;
      if (Array.isArray(importedStatements) && from && String(r.client_id) === key.clientId) {
        const [confirmed] = await q("SELECT 1 FROM door_confirmations WHERE firm_id = $1 AND kind = 'source' AND client_id = $2 AND month = $3 AND fingerprint = $4", [key.firmId, key.clientId, from.month, from.fingerprint]);
        const origin = confirmed ? ("confirmed" as const) : ("reported" as const);
        documents[key.clientId] = importedStatements.map((d) => ({ ...d, origin, pulledAt: from.at }));
      }
      clients.push({ ...settings, clientId: String(r.client_id) });
    }
    const assignments = (await q("SELECT user_id, client_id FROM door_assignments WHERE firm_id = $1 ORDER BY client_id, user_id", [key.firmId])).map((r) => ({ userId: String(r.user_id), clientId: String(r.client_id) }));
    if (!clients.some((c) => c.clientId === key.clientId)) return { ok: false, reason: "no_client" };

    const onClient = new Set(assignments.filter((a) => a.clientId === key.clientId).map((a) => a.userId));
    const reviewer = members.find((m) => m.kind === "human" && hasRole(m.roles, "reviewer") && onClient.has(m.userId));
    if (!reviewer) return { ok: false, reason: "no_reviewer" };
    const ais = members.filter((m) => m.kind === "ai" && onClient.has(m.userId));
    if (ais.length !== 1) return { ok: false, reason: "no_ai_preparer" };

    return {
      ok: true,
      world: {
        firm: { firmId: key.firmId, exceptionLimit: String(firm.exception_limit), members, clients, assignments },
        books: [],
        documents,
        prepared: {},
        linkSecret: s.linkSecret,
        webhookSecret: nobodys(),
        ai: { userId: ais[0]!.userId, firmId: key.firmId, roles: ["preparer"], kind: "ai" },
        reviewer: { userId: reviewer.userId, firmId: key.firmId, roles: reviewer.roles, kind: "human" },
        script: {},
        budgetUsd: s.budgetUsd,
        nowMs: s.nowMs,
      },
    };
  });
}

// Assumed by Claude
// - The first reviewer the firm listed who is assigned to the client is the one the month asks; the firm orders its people in sign-in.
// - A client's settings in door_clients hold the same fields as FirmSeed's clients, as the owner's seed writes them.
