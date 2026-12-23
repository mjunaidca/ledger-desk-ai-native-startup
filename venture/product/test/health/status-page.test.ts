// Step 35, tests first: the status page tells customers the truth, also when the product does not answer it.
import { describe, expect, it } from "vitest";
import { look, page, sharedLook, type Look } from "../../status/src/page";

const WELL = { ok: true, records: "ok", signIn: "ok", late: 0, unknown: 0, notPrepared: 0 } as const;
const front = async (status = 401) => new Response(null, { status });
const AT = new Date("2027-01-04T14:00:00Z");

describe("what the status page finds", () => {
  it("works when the front door asks for a sign-in and the health check is well", async () => {
    expect(await look({ front: () => front(), health: async () => WELL, now: () => AT })).toEqual({ state: "working", say: [], at: AT.toISOString() });
  });
  it("is down when the front door does not answer, whatever the health check says", async () => {
    for (const f of [async () => { throw new Error("reset"); }, () => front(500), () => front(404)]) {
      expect((await look({ front: f, health: async () => WELL, now: () => AT })).state).toBe("down");
    }
  });
  it("is down when the database or sign-in is, or the health check itself fails", async () => {
    for (const h of [async () => ({ ...WELL, ok: false, records: "down" as const }), async () => ({ ...WELL, ok: false, signIn: "down" as const }), async () => { throw new Error("no"); }]) {
      expect((await look({ front: () => front(), health: h, now: () => AT })).state).toBe("down");
    }
  });
  it("says that some months are affected, and never how many", async () => {
    const l = await look({ front: () => front(), health: async () => ({ ...WELL, ok: false, late: 7, unknown: 1, notPrepared: 3 }), now: () => AT });
    expect(l.state).toBe("trouble");
    expect(l.say).toHaveLength(3);
    expect(l.say.join(" ")).not.toMatch(/[0-9]/);
  });
  it("promises nothing about the books or the months when it could not look", async () => {
    const l = await look({ front: () => front(500), health: async () => WELL, now: () => AT });
    expect(l.say.join(" ")).not.toMatch(/safe|wait where/i);
  });
  it("gives up on a health check that hangs", async () => {
    const l = await look({ front: () => front(), health: () => new Promise(() => {}), now: () => AT, waitMs: 20 });
    expect(l.state).toBe("down");
  });
});

describe("many people opening the page at once", () => {
  it("one look at a time: the others get the last one while it is fresh enough", async () => {
    let t = 0;
    let looks = 0;
    let finish = () => {};
    const slow = () => new Promise<Look>((yes) => { looks += 1; const n = looks; finish = () => yes({ state: "working", say: [], at: String(n) }); });
    const ask = sharedLook(slow, () => t);
    const first = ask(); finish(); await first;
    t = 61_000;
    const renews = ask();
    expect((await ask()).at).toBe("1");
    expect((await ask()).at).toBe("1");
    expect(looks).toBe(2);
    finish();
    expect((await renews).at).toBe("2");
    t = 62_000;
    expect((await ask()).at).toBe("2");
    expect(looks).toBe(2);
  });
});

describe("the page", () => {
  const l: Look = { state: "working", say: [], at: AT.toISOString() };
  it("shows the newest notice first and escapes it", () => {
    const html = page(l, [{ at: "2027-01-01T09:00:00Z", text: "Older" }, { at: "2027-01-04T13:00:00Z", text: "<b>Newer</b> & true" }]);
    expect(html.indexOf("Newer")).toBeLessThan(html.indexOf("Older"));
    expect(html).toContain("&lt;b&gt;Newer&lt;/b&gt; &amp; true");
    expect(html).toContain("Working");
  });
  it("a notice of the last day is told even while everything works", () => {
    expect(page(l, [])).toContain("Nothing to report");
  });
});
