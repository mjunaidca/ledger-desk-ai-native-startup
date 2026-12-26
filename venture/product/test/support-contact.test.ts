// Step 40: the contact form on the public support page. Made-up messages.
import { describe, expect, it, vi } from "vitest";
import { env } from "cloudflare:test";
import { lookAtSupport, supportSort } from "../src/operations/support";
import { contactKey, messagesIn, PLACES_A_DAY, receiveContact } from "../src/support/contact";
import script from "../scripts/support-inbox.mjs?raw";
import { world } from "./operations/world";

const NOW = Date.parse("2026-12-24T10:00:00Z");
/** Keeps the two promises of R2 we lean on: with "if-none-match: *" a place that is taken is not written again, and what was written is seen by the next read. */
function bucket(kept = new Map<string, string>()) {
  const put = vi.fn(async (key: string, text: string, how: { onlyIf?: Headers }) => {
    await Promise.resolve();
    if (how.onlyIf?.get("if-none-match") === "*" && kept.has(key)) return null;
    kept.set(key, text);
    return { key };
  });
  const get = vi.fn(async (key: string) => {
    await Promise.resolve();
    const text = kept.get(key);
    return text === undefined ? null : { text: async () => text, json: async () => JSON.parse(text) as unknown };
  });
  /** The messages, without the mark that closes a day. */
  const messages = () => [...kept].map(([key, text]) => ({ key, ...(JSON.parse(text) as { reply?: string; message?: string }) })).filter((m) => m.message !== undefined);
  return { kept, put, get, messages, store: { put, get } as unknown as R2Bucket };
}
const send = (body: Record<string, string>, origin = "https://desk.test") =>
  new Request("https://desk.test/contact", { method: "POST", headers: { origin, "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(body).toString() });
const good = { reply: "owner@example.test", firm: "Made-up Firm", message: "I can't sign." };

describe("the contact form", () => {
  it("keeps the message where the founder's script looks", async () => {
    const b = bucket();
    const r = await receiveContact(send(good), b.store, NOW);
    expect([r.status, b.messages().map((m) => m.key)]).toEqual([200, ["support/2026-12-24/01.json"]]);
    expect(JSON.parse(b.kept.get(contactKey("2026-12-24", 1))!)).toEqual({ at: "2026-12-24T10:00:00.000Z", ...good });
  });
  it("two at the same moment are both kept", async () => {
    const b = bucket();
    await Promise.all([receiveContact(send({ ...good, message: "one" }), b.store, NOW), receiveContact(send({ ...good, message: "two" }), b.store, NOW)]);
    expect(b.messages().map((m) => m.message).sort()).toEqual(["one", "two"]);
  });
  it("a full day keeps nothing more and says so", async () => {
    const b = bucket();
    for (let n = 1; n <= PLACES_A_DAY; n++) b.kept.set(contactKey("2026-12-24", n), "{}");
    const r = await receiveContact(send(good), b.store, NOW);
    expect([r.status, [...b.kept.keys()].filter((k) => k.startsWith("support/2026-12-24/")).length]).toEqual([429, PLACES_A_DAY]);
    expect(await r.text()).toContain("Nothing was kept");
  });
  it.each([
    ["from another website", send(good, "https://other.test"), 403],
    ["with the hidden field filled", send({ ...good, website: "x" }), 400],
    ["with no way to reply", send({ ...good, reply: " " }), 400],
    ["with no message", send({ ...good, message: "" }), 400],
    ["with a message that is too long", send({ ...good, message: "a".repeat(4001) }), 413],
    ["with a body that is far too long", send({ ...good, message: "a".repeat(50_000) }), 413],
  ])("refuses one %s, and keeps nothing", async (_what, request, status) => {
    const b = bucket();
    expect((await receiveContact(request, b.store, NOW)).status).toBe(status);
    expect(b.put).not.toHaveBeenCalled();
  });
  it("stops reading a body that is far too long", async () => {
    let read = 0;
    const body = new ReadableStream({ pull(c) { if (++read > 200) c.close(); else c.enqueue(new Uint8Array(1000)); } });
    const r = await receiveContact(new Request("https://desk.test/contact", { method: "POST", headers: { origin: "https://desk.test" }, body, duplex: "half" } as RequestInit), bucket().store, NOW);
    expect(r.status).toBe(413);
    expect(read).toBeLessThan(40);
  });
  it("never says a message arrived when the store failed", async () => {
    const r = await receiveContact(send(good), { ...bucket().store, put: async () => { throw new Error("down"); } } as unknown as R2Bucket, NOW);
    expect([r.status, (await r.text()).includes("not sure it arrived")]).toEqual([503, true]);
  });
  it("shows none of what was typed on the page", async () => {
    const r = await receiveContact(send({ ...good, message: "<script>x</script>" }), bucket().store, NOW);
    expect(await r.text()).not.toContain("<script>");
  });
});

const MIDNIGHT = Date.parse("2026-12-25T00:00:00Z");
const DAY = 24 * 60 * 60_000;
const SERIOUS = { ...good, message: "I can see another firm's books." };
describe("the same message sent again", () => {
  /** The store keeps the message, but its answer never reaches us. */
  const answerLost = (b: ReturnType<typeof bucket>, on: string) => ({ ...b.store, put: async (key: string, text: string, how: { onlyIf?: Headers }) => { const r = await b.put(key, text, how); if (key.startsWith(on)) throw new Error("the answer was lost"); return r; } }) as unknown as R2Bucket;

  it("after an answer that was lost, is kept once, and the sender hears that we have it", async () => {
    const b = bucket();
    const first = await receiveContact(send(good), answerLost(b, "support/2026-12-24/"), NOW);
    expect([first.status, (await first.text()).includes("send the same message again")]).toEqual([503, true]);
    expect((await receiveContact(send(good), b.store, NOW + 5 * 60_000)).status).toBe(200);
    expect(b.messages()).toHaveLength(1);
  });
  it("by a double press, is kept once", async () => {
    const b = bucket();
    for (let i = 0; i < 3; i++) expect((await receiveContact(send(good), b.store, NOW + i)).status).toBe(200);
    expect(b.messages()).toHaveLength(1);
  });
  it("twice at the same moment, is kept once, also behind other messages", async () => {
    const b = bucket();
    await receiveContact(send({ ...good, message: "an earlier one" }), b.store, NOW);
    const all = await Promise.all([good, good, { ...good, message: "a different one" }, good].map((m) => receiveContact(send(m), b.store, NOW)));
    expect(all.map((r) => r.status)).toEqual([200, 200, 200, 200]);
    expect(b.messages().map((m) => m.message).sort()).toEqual(["I can't sign.", "a different one", "an earlier one"]);
  });
  /** Both senders are told that this place is free before either of them writes. */
  const bothSeeFree = (b: ReturnType<typeof bucket>, key: string) => {
    let here = 0;
    let go = () => {};
    const both = new Promise<void>((done) => { go = done; });
    return { put: b.put, get: async (k: string) => { const r = await b.get(k); if (k !== key || r || here >= 2) return r; if (++here === 2) go(); await both; return r; } } as unknown as R2Bucket;
  };
  it("when both senders saw the same free place, one message is kept if they are the same, and both if they are not", async () => {
    for (const [second, kept] of [[good, 1], [{ ...good, message: "a different one" }, 2]] as const) {
      const b = bucket();
      const store = bothSeeFree(b, "support/2026-12-24/01.json");
      const all = await Promise.all([good, second].map((m) => receiveContact(send(m), store, NOW)));
      expect([all.map((r) => r.status), b.messages().length]).toEqual([[200, 200], kept]);
    }
  });
  it("just after midnight, is kept once", async () => {
    const b = bucket();
    await receiveContact(send(good), answerLost(b, "support/2026-12-24/"), MIDNIGHT - 1);
    expect((await receiveContact(send(good), b.store, MIDNIGHT + 60_000)).status).toBe(200);
    expect(b.messages()).toMatchObject([{ key: "support/2026-12-24/01.json" }]);
  });
  it("one just before midnight and one just after, at the same moment, is kept once, whichever is faster", async () => {
    // Every step of the store can take its turn first: each of these runs holds one of the two back a little longer.
    for (let wait = 0; wait < 12; wait++) for (const slow of [0, 1]) {
      const b = bucket();
      const late = (ms: number) => async () => { for (let i = 0; i < ms; i++) await Promise.resolve(); };
      const one = async (i: number, at: number) => { await late(i === slow ? wait : 0)(); return receiveContact(send(good), held(b, i === slow ? wait : 0), at); };
      const both = await Promise.all([one(0, MIDNIGHT - 1), one(1, MIDNIGHT + 1)]);
      expect([both.map((r) => r.status), b.messages().length], `${wait} ${slow}`).toEqual([[200, 200], 1]);
    }
  });
  /** A store that answers this sender a little later, after the work itself was done or before it. */
  const held = (b: ReturnType<typeof bucket>, turns: number) => {
    const wait = async () => { for (let i = 0; i < turns; i++) await Promise.resolve(); };
    return { put: async (...a: Parameters<typeof b.put>) => { await wait(); return b.put(...a); }, get: async (k: string) => { const r = await b.get(k); await wait(); return r; } } as unknown as R2Bucket;
  };
  it("a message that comes for a day that was closed meanwhile is not lost: it goes to the next day", async () => {
    const b = bucket();
    await receiveContact(send({ ...good, message: "the first of the new day" }), b.store, MIDNIGHT + 1);
    expect((await receiveContact(send(good), b.store, MIDNIGHT - 1)).status).toBe(200);
    expect(b.messages().map((m) => m.key)).toEqual(["support/2026-12-25/01.json", "support/2026-12-25/02.json"]);
  });
  /** The place is found, but the connection breaks while what it holds is read, `times` times. */
  const readBreaks = (b: ReturnType<typeof bucket>, key: string, times = 1) => {
    const breaks = async () => { throw new TypeError("the connection broke"); };
    return { put: b.put, get: async (k: string) => { const r = await b.get(k); return r && k === key && times-- > 0 ? { text: breaks, json: breaks } : r; } } as unknown as R2Bucket;
  };
  it("when the first one can't be read just then, is not kept again: the sender hears that we are not sure, and the next try meets it", async () => {
    const b = bucket();
    await receiveContact(send(good), b.store, NOW);
    const store = readBreaks(b, "support/2026-12-24/01.json");
    const unsure = await receiveContact(send(good), store, NOW);
    expect([unsure.status, (await unsure.text()).includes("not sure it arrived"), b.messages().length]).toEqual([503, true, 1]);
    expect([(await receiveContact(send(good), store, NOW)).status, b.messages().length]).toEqual([200, 1]);
  });
  it("when the mark of a closed day can't be read just then, nothing is kept behind it, where nobody would look", async () => {
    const b = bucket();
    await receiveContact(send({ ...good, message: "the first of the new day" }), b.store, MIDNIGHT + 1);
    const store = readBreaks(b, "support/2026-12-24/01.json");
    expect([(await receiveContact(send(good), store, MIDNIGHT - 1)).status, b.messages().length]).toEqual([503, 1]);
    expect((await receiveContact(send(good), store, MIDNIGHT - 1)).status).toBe(200);
    expect(b.messages().map((m) => m.key)).toEqual(["support/2026-12-25/01.json", "support/2026-12-25/02.json"]);
  });
  it("a place that was read and holds no JSON is another message, and stops nobody", async () => {
    const b = bucket();
    b.kept.set(contactKey("2026-12-24", 1), "not json");
    expect((await receiveContact(send(good), b.store, NOW)).status).toBe(200);
    expect(b.kept.has(contactKey("2026-12-24", 2))).toBe(true);
    expect(await messagesIn(b.store)("2026-12-24", 1)).toBe("unreadable");
  });
  it("our worker doesn't take a mark it couldn't read for a message: that look doesn't count, and the next one alerts nobody", () => world(async (w) => {
    const b = bucket();
    await receiveContact(send(good), b.store, NOW + DAY);
    const store = readBreaks(b, "support/2026-12-24/01.json");
    const look = () => lookAtSupport({ now: () => NOW + 1, read: messagesIn(store), clean: async (_u, text) => ({ ok: true, text }) }, w.desk);
    await expect(look()).rejects.toThrow("the connection broke");
    await look();
    expect(w.desk.cases()).toEqual([]);
  }, [supportSort], NOW, ["founder"]));
  it("the page says how to tell us that the trouble is back, the first time and the second alike", async () => {
    const b = bucket();
    const [first, second] = [await receiveContact(send(good), b.store, NOW), await receiveContact(send(good), b.store, NOW)];
    const words = await first.text();
    expect(words).toContain("If you wrote before and the same trouble is back, please say so in new words");
    expect(await second.text()).toBe(words);
  });
  it("when no day can take it, the page doesn't say why: a day may be over and not full", async () => {
    const b = bucket();
    for (const day of ["2026-12-24", "2026-12-25"]) b.kept.set(contactKey(day, 1), JSON.stringify({ closed: true }));
    const r = await receiveContact(send(good), b.store, NOW);
    const words = await r.text();
    expect([r.status, words.includes("Nothing was kept"), /as many messages|[Ff]ull/.test(words), b.messages().length]).toEqual([429, true, false, 0]);
  });
  it("the same words from another person, or for another firm, still arrive", async () => {
    const b = bucket();
    for (const m of [good, { ...good, reply: "partner@example.test" }, { ...good, firm: "Another Made-up Firm" }, { ...good, message: "I can't sign!" }]) expect((await receiveContact(send(m), b.store, NOW)).status).toBe(200);
    expect(b.messages()).toHaveLength(4);
  });
  it("two days later it is a new message: the trouble may be back", async () => {
    const b = bucket();
    await receiveContact(send(good), b.store, NOW);
    await receiveContact(send(good), b.store, NOW + 2 * DAY);
    expect(b.messages()).toHaveLength(2);
  });
  it("a day that was full closes nothing, and the next day takes messages", async () => {
    const b = bucket();
    for (let n = 1; n <= PLACES_A_DAY; n++) b.kept.set(contactKey("2026-12-24", n), "{}");
    expect((await receiveContact(send(good), b.store, MIDNIGHT + 1)).status).toBe(200);
    expect(b.messages()).toMatchObject([{ key: "support/2026-12-25/01.json" }]);
  });
  it("in Cloudflare's own store as it runs on this computer: twenty at once are one message", async () => {
    const R2 = (env as unknown as { R2_FOR_TESTS: R2Bucket }).R2_FOR_TESTS;
    const all = await Promise.all(Array.from({ length: 20 }, (_, i) => receiveContact(send(good), R2, MIDNIGHT + (i % 2 ? 1 : -1))));
    expect(new Set(all.map((r) => r.status))).toEqual(new Set([200]));
    const kept = await Promise.all((await R2.list({ prefix: "support/" })).objects.map(async (o) => (await (await R2.get(o.key))!.json()) as { message?: string }));
    expect(kept.filter((m) => m.message !== undefined)).toHaveLength(1);
  });

  it("alerts the founder once, also when our worker stopped between the message and the alert, and nobody hears of a closed day", () => world(async (w) => {
    const b = bucket();
    const look = (at: number) => lookAtSupport({ now: () => at, read: messagesIn(b.store), clean: async (_u, text) => ({ ok: true, text }) }, w.desk);
    // Kept, the answer lost, and no look yet.
    await receiveContact(send(SERIOUS), answerLost(b, "support/2026-12-24/"), MIDNIGHT - 1);
    await receiveContact(send(SERIOUS), b.store, MIDNIGHT + 1);
    // Two looks at the same moment, then one more after another sending and one more day.
    await Promise.all([look(MIDNIGHT + 2), look(MIDNIGHT + 2)]);
    await receiveContact(send(SERIOUS), b.store, MIDNIGHT + 3);
    await receiveContact(send({ ...good, message: "I can see another firm's books, from another person." }), b.store, MIDNIGHT + DAY + 1);
    await look(MIDNIGHT + DAY + 2);
    expect(w.desk.cases().map((c) => [c.item, c.reason])).toEqual(expect.arrayContaining([["2026-12-24/01", "severity_1"], ["2026-12-26/01", "severity_1"]]));
    expect(w.desk.cases()).toHaveLength(2);
    expect(w.sent.filter((s) => s.includes("case 1 "))).toHaveLength(1);
  }, [supportSort], MIDNIGHT, ["founder"]));
  it("the founder's script stops at the mark that closes a day, and shows no empty message", () => {
    expect(script).toContain("if (kept.closed) break;");
  });
});

// Assumed by Claude: the store on this computer keeps the same two promises as Cloudflare's own (it says so in its documentation).
