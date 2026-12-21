// Step 29: company keys in Postgres (src/platform/api-keys.sql). Only the lookup by hash runs before a firm is known, in
// a function that answers for one exact hash; everything else is inside the firm's own transaction.
import type { RecordsConnection } from "../db/records-connection";
import { postgresStore, type RecordsSql } from "../dsor/records/postgres-store";
import { KEY_SCOPES, type KeyStore } from "./api-keys";
import { type FindKey, withCompanyKeys } from "./key-caller";

const scopeOf = (v: unknown) => {
  const s = KEY_SCOPES.find((x) => x === v);
  if (!s) throw new Error("A key on record has a scope we do not know.");
  return s;
};
const texts = (v: unknown) => (v as unknown[]).map(String);
/** What Postgres says when a client is not the firm's (a foreign key), or the maker is not an owner. */
const REFUSED = new Set(["23503", "42501"]);

/** `count` is the firm's coordinator's: a count for each minute has no place among records that are never changed. */
export function postgresKeyStore(sql: Pick<RecordsConnection, "tx" | "noFirm">, count: KeyStore["count"]): KeyStore {
  return {
    count,
    async add(r) {
      try {
        await sql.tx(r.firmId, async (q) => {
          await q("INSERT INTO door_api_keys (firm_id, key_id, name, key_hash, scope, made_by) VALUES ($1, $2, $3, $4, $5, $6)", [r.firmId, r.id, r.name, r.hash, r.scope, r.madeBy]);
          for (const c of r.clientIds) await q("INSERT INTO door_api_key_clients (firm_id, key_id, client_id) VALUES ($1, $2, $3)", [r.firmId, r.id, c]);
        });
        return true;
      } catch (e) {
        if (REFUSED.has(String((e as { code?: unknown }).code))) return false;
        throw e;
      }
    },
    async byHash(hash) {
      // No firm is set: the walls show this transaction no row, and the function answers for this hash alone.
      const [r] = await sql.noFirm<Array<Record<string, unknown>>>((q) => q("SELECT firm_id, key_id, name, scope, client_ids, ended FROM api_key_by_hash($1)", [hash]));
      return r ? { id: String(r.key_id), firmId: String(r.firm_id), name: String(r.name), hash, scope: scopeOf(r.scope), clientIds: texts(r.client_ids), madeBy: "", revoked: r.ended === true } : null;
    },
    async list(firmId) {
      const rows = await sql.tx(firmId, (q) =>
        q(
          `SELECT k.key_id, k.name, k.scope,
                  ARRAY(SELECT c.client_id FROM door_api_key_clients c WHERE c.firm_id = k.firm_id AND c.key_id = k.key_id ORDER BY 1) AS client_ids,
                  EXISTS (SELECT 1 FROM door_api_key_ends e WHERE e.firm_id = k.firm_id AND e.key_id = k.key_id) AS ended
             FROM door_api_keys k WHERE k.firm_id = $1 ORDER BY k.made_at DESC, k.key_id`,
          [firmId],
        ),
      );
      return rows.map((r) => ({ id: String(r.key_id), name: String(r.name), scope: scopeOf(r.scope), clientIds: texts(r.client_ids), cancelled: r.ended === true }));
    },
    async revoke(firmId, id, by) {
      if (!UUID.test(id)) return false;
      const rows = await sql.tx(firmId, (q) =>
        q("INSERT INTO door_api_key_ends (firm_id, key_id, made_by) SELECT k.firm_id, k.key_id, $3 FROM door_api_keys k WHERE k.firm_id = $1 AND k.key_id = $2::uuid ON CONFLICT DO NOTHING RETURNING key_id", [firmId, id, by]),
      );
      return rows.length === 1;
    },
  };
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
/** One of the firm's own keys that was not cancelled, by its ID, inside the firm's own transaction. */
const keyById = (sql: Pick<RecordsSql, "tx">): FindKey => async (firmId, keyId) => {
  if (!UUID.test(keyId)) return null;
  const [r] = await sql.tx(firmId, (q) =>
    q(
      `SELECT k.scope, ARRAY(SELECT c.client_id FROM door_api_key_clients c WHERE c.firm_id = k.firm_id AND c.key_id = k.key_id) AS client_ids
         FROM door_api_keys k
        WHERE k.firm_id = $1 AND k.key_id = $2::uuid AND NOT EXISTS (SELECT 1 FROM door_api_key_ends e WHERE e.firm_id = k.firm_id AND e.key_id = k.key_id)`,
      [firmId, keyId],
    ),
  );
  return r ? { scope: scopeOf(r.scope), clientIds: texts(r.client_ids) } : null;
};
/** The door's records, which also answer for the firm's company keys. */
export const recordsStore = (sql: RecordsSql) => withCompanyKeys(postgresStore(sql), keyById(sql));

// Assumed by Claude: a key lookup is one indexed read for each call, so nothing is cached and a cancelled key stops at once.
