// Step 40: the contact form on the public support page. Made-up messages.
import { describe, expect, it, vi } from "vitest";
import { contactKey, PLACES_A_DAY, receiveContact } from "../src/support/contact";

const NOW = Date.parse("2026-12-24T10:00:00Z");
/** Keeps R2's one promise we lean on: with "if-none-match: *", a place that is taken is not written again. */
function bucket() {
  const kept = new Map<string, string>();
  const put = vi.fn(async (key: string, text: string, how: { onlyIf?: Headers }) => {
    await Promise.resolve();
    if (how.onlyIf?.get("if-none-match") === "*" && kept.has(key)) return null;
    kept.set(key, text);
    return { key };
  });
  return { kept, put, store: { put } as unknown as R2Bucket };
}
const send = (body: Record<string, string>, origin = "https://desk.test") =>
  new Request("https://desk.test/contact", { method: "POST", headers: { origin, "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(body).toString() });
const good = { reply: "owner@example.test", firm: "Made-up Firm", message: "I can't sign." };

describe("the contact form", () => {
  it("keeps the message where the founder's script looks", async () => {
    const b = bucket();
    const r = await receiveContact(send(good), b.store, NOW);
    expect([r.status, [...b.kept.keys()]]).toEqual([200, ["support/2026-12-24/01.json"]]);
    expect(JSON.parse(b.kept.get(contactKey("2026-12-24", 1))!)).toEqual({ at: "2026-12-24T10:00:00.000Z", ...good });
  });
  it("two at the same moment are both kept", async () => {
    const b = bucket();
    await Promise.all([receiveContact(send({ ...good, message: "one" }), b.store, NOW), receiveContact(send({ ...good, message: "two" }), b.store, NOW)]);
    expect([...b.kept.values()].map((t) => JSON.parse(t).message).sort()).toEqual(["one", "two"]);
  });
  it("a full day keeps nothing more and says so", async () => {
    const b = bucket();
    for (let n = 1; n <= PLACES_A_DAY; n++) b.kept.set(contactKey("2026-12-24", n), "{}");
    const r = await receiveContact(send(good), b.store, NOW);
    expect([r.status, b.kept.size]).toEqual([429, PLACES_A_DAY]);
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
    const r = await receiveContact(send(good), { put: async () => { throw new Error("down"); } } as unknown as R2Bucket, NOW);
    expect([r.status, (await r.text()).includes("not sure it arrived")]).toEqual([503, true]);
  });
  it("shows none of what was typed on the page", async () => {
    const r = await receiveContact(send({ ...good, message: "<script>x</script>" }), bucket().store, NOW);
    expect(await r.text()).not.toContain("<script>");
  });
});

// Assumed by Claude: None.
