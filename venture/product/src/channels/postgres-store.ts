// Links, codes and message IDs in Postgres (step 20, stage 8). The tables and their guards are in
// schema.sql. The caller supplies `tx`, as for the door's records: one transaction, as the app's role.
// Before a message's firm is known, `noFirm` opens one with no firm set, so the firm wall shows
// nothing and only the four lookup functions answer.
import type { Query } from "../dsor/records/postgres-store";
import type { Channel } from "./inbound";
import type { ChannelStore } from "./links";

export interface ChannelSql {
  tx<T>(firmId: string, fn: (q: Query) => Promise<T>): Promise<T>;
  /** One transaction as the app's role with no firm set (RecordsConnection.noFirm). */
  noFirm<T>(fn: (q: Query) => Promise<T>): Promise<T>;
}

export function postgresChannelStore(sql: ChannelSql): ChannelStore {
  const linkOf = async (q: Query, channel: string, address: string) => {
    const [r] = await q("SELECT firm_id, user_id FROM channel_link_of($1, $2)", [channel, address]);
    return r ? { firmId: String(r.firm_id), userId: String(r.user_id) } : null;
  };
  return {
    claimMessage: (channel, id) => sql.noFirm(async (q) => (await q("SELECT channel_claim_message($1, $2) AS first", [channel, id]))[0]?.first === true),
    linkOf: (channel, address) => sql.noFirm((q) => linkOf(q, channel, address)),
    putCode: (channel, address, hash, expiresAt, now) => sql.noFirm(async (q) => (await q("SELECT channel_offer_code($1, $2, $3, $4, $5) AS kept", [channel, address, hash, expiresAt, now]))[0]?.kept === true),
    peekCode: (channel, hash) =>
      sql.noFirm(async (q) => {
        const [r] = await q("SELECT address, expires_at FROM channel_peek_code($1, $2)", [channel, hash]);
        return r ? { address: String(r.address), expiresAt: Number(r.expires_at) } : null;
      }),
    takeCode: (channel, hash) =>
      sql.noFirm(async (q) => {
        const [r] = await q("SELECT address, expires_at FROM channel_take_code($1, $2)", [channel, hash]);
        return r ? { address: String(r.address), expiresAt: Number(r.expires_at) } : null;
      }),
    link: (channel, address, member) =>
      sql.tx(member.firmId, async (q) => {
        await q("INSERT INTO channel_links (channel, address, firm_id, user_id) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING", [channel, address, member.firmId, member.userId]);
        // Whoever holds it now, in any firm: the first one stands.
        const holder = await linkOf(q, channel, address);
        return holder?.firmId === member.firmId && holder.userId === member.userId ? "linked" : "taken";
      }),
    linksOf: (firmId, userId) =>
      sql.tx(firmId, async (q) => (await q("SELECT channel, address FROM channel_links WHERE firm_id = $1 AND user_id = $2 ORDER BY at, channel, address", [firmId, userId])).map((r) => ({ channel: String(r.channel) as Channel, address: String(r.address) }))),
    unlink: (channel, address, member) =>
      sql.tx(member.firmId, async (q) => (await q("DELETE FROM channel_links WHERE channel = $1 AND address = $2 AND firm_id = $3 AND user_id = $4 RETURNING address", [channel, address, member.firmId, member.userId])).length === 1),
    missed: (firmId, userId, at) => sql.tx(firmId, async (q) => void (await q("INSERT INTO channel_misses (firm_id, user_id, at) VALUES ($1, $2, $3)", [firmId, userId, at]))),
    missesSince: (firmId, userId, since) => sql.tx(firmId, async (q) => Number((await q("SELECT count(*)::int AS n FROM channel_misses WHERE firm_id = $1 AND user_id = $2 AND at > $3", [firmId, userId, since]))[0]?.n ?? 0)),
  };
}

// Assumed by Claude:
// - The Worker's connection runs as ledger_app, as for the door's records (Hyperdrive, stage 8).
