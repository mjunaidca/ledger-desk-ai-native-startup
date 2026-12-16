// The channel store over Postgres (step 20, stage 8): the same suite as the in-memory stand-in, as the
// app's role, plus the walls only a database has. A fresh database per test, made as a deploy makes it.
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { postgresChannelStore } from "../../src/channels/postgres-store";
import { recordsOver, WORKER_ROLE_SQL } from "../../src/db/records-connection";
import { channelRoutes } from "../../src/channels/routes";
import { codeHash } from "../../src/channels/links";
import { channelStoreSuite } from "../channels/store-contract";
import { freshLedger } from "./harness.mjs";

const SQL = readFileSync(decodeURIComponent(new URL("../../src/channels/schema.sql", import.meta.url).pathname), "utf8") + readFileSync(decodeURIComponent(new URL("../../src/channels/linking.sql", import.meta.url).pathname), "utf8");
type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
afterEach(async () => {
  for (const d of open.splice(0)) await d.close();
});
async function db() {
  const d = await freshLedger();
  open.push(d);
  await d.ownerPool.query(SQL);
  return d;
}
/** The harness's pool (several connections, so "at the same moment" really overlaps), as the app's role. */
const overPool = (d: Db) => postgresChannelStore({ tx: d.records.tx, noFirm: (fn) => d.records.tx("", fn) });

channelStoreSuite("Postgres, as the app's role", async () => overPool(await db()));

describe("the walls around links and codes", () => {
  it("the app sees only its own firm's links, and no code or message ID at all", async () => {
    const d = await db();
    const s = overPool(d);
    await s.link("whatsapp", "1555", { firmId: "firm-a", userId: "u-pat" });
    await s.link("whatsapp", "1666", { firmId: "firm-b", userId: "u-bo" });
    await s.putCode("telegram", "tg-1", await codeHash("AAAA-AAAA"), 1, 0);
    await s.claimMessage("whatsapp", "m1");
    expect((await d.asAppOfFirm("SELECT address FROM channel_links", [], "firm-a")).rows).toEqual([{ address: "1555" }]);
    expect((await d.asAppOfFirm("SELECT address FROM channel_links", [], undefined)).rows).toEqual([]);
    expect((await d.asAppOfFirm("SELECT * FROM channel_codes", [], "firm-a")).ok).toBe(false);
    expect((await d.asAppOfFirm("SELECT * FROM channel_messages", [], "firm-a")).ok).toBe(false);
  });

  it("the app cannot link a number into another firm, or move a link", async () => {
    const d = await db();
    const s = overPool(d);
    await s.link("whatsapp", "1555", { firmId: "firm-b", userId: "u-bo" });
    const into = await d.asAppOfFirm("INSERT INTO channel_links (channel, address, firm_id, user_id) VALUES ('whatsapp', '1777', 'firm-b', 'u-x')", [], "firm-a");
    expect(into.ok).toBe(false);
    const move = await d.asAppOfFirm("UPDATE channel_links SET user_id = 'u-x' WHERE address = '1555'", [], "firm-b");
    expect(move.ok).toBe(false);
    expect(await s.linkOf("whatsapp", "1555")).toEqual({ firmId: "firm-b", userId: "u-bo" });
  });

  it("step 24, F-03: the app cannot remove another firm's link", async () => {
    const d = await db();
    const s = overPool(d);
    await s.link("whatsapp", "1555", { firmId: "firm-b", userId: "u-bo" });
    expect((await d.asAppOfFirm("DELETE FROM channel_links RETURNING address", [], "firm-a")).rows).toEqual([]);
    expect((await d.asAppOfFirm("DELETE FROM channel_links RETURNING address", [], undefined)).rows).toEqual([]);
    expect(await s.linkOf("whatsapp", "1555")).toEqual({ firmId: "firm-b", userId: "u-bo" });
  });

  it("step 24, F-05: the same signed WhatsApp body sent twice, and six times at once, is handled once", async () => {
    const store = overPool(await db());
    const secret = "test-only-whatsapp-app-secret";
    const handled: string[] = [];
    const routes = channelRoutes({
      whatsappAppSecret: secret, whatsappVerifyToken: "", telegramSecret: "",
      handle: async (m) => { if (await store.claimMessage(m.channel, m.id)) handled.push(m.id); },
    });
    const body = JSON.stringify({ entry: [{ changes: [{ value: { messages: [{ from: "15550001111", id: "wamid.replayed", type: "text", text: { body: "hi" } }] } }] }] });
    const signature = `sha256=${createHmac("sha256", secret).update(body).digest("hex")}`;
    const post = () => routes.handle(new Request("https://ledger.test/channels/whatsapp", { method: "POST", headers: { "x-hub-signature-256": signature }, body }));
    expect((await post())?.status).toBe(200);
    expect((await post())?.status).toBe(200);
    await Promise.all(Array.from({ length: 6 }, post));
    expect(handled).toEqual(["wamid.replayed"]);
  });

  it("over the Worker's own login: it works, and that login cannot become the router or touch codes", async () => {
    const d = await db();
    // On a Neon branch no login with a test password is made.
    if (!d.local) return;
    // A login of its own: logins belong to the whole cluster, which other test files use at the same moment.
    const login = `t_chan_worker_${process.pid}_${Date.now() % 100000}`;
    for (const statement of WORKER_ROLE_SQL) await d.asOwner(statement.replace("ledger_worker", login).replace("$PASSWORD", "'test-only-not-a-real-password'"));
    const conn = recordsOver(d.connectionStringFor(login));
    try {
      const s = postgresChannelStore(conn);
      expect(await s.claimMessage("telegram", "u-1")).toBe(true);
      expect(await s.claimMessage("telegram", "u-1")).toBe(false);
      expect(await s.link("telegram", "tg-9", { firmId: "firm-a", userId: "u-pat" })).toBe("linked");
      expect(await s.linkOf("telegram", "tg-9")).toEqual({ firmId: "firm-a", userId: "u-pat" });
      const pg = (await import("pg")).default;
      const raw = new pg.Client({ connectionString: d.connectionStringFor(login) });
      await raw.connect();
      const tryIt = (text: string) => raw.query(text).then(() => "allowed", (e: unknown) => String((e as Error).message));
      expect(await tryIt("SET ROLE channel_router")).toContain("permission denied");
      expect(await tryIt("SET ROLE ledger_app; SELECT * FROM channel_codes")).toContain("permission denied");
      await raw.end();
    } finally {
      await conn.close();
    }
  });
});

// Assumed by Claude:
// - The harness's owner is a superuser locally; on Neon the owner is not, which is why schema.sql grants channel_router to the owner before handing the functions over.
