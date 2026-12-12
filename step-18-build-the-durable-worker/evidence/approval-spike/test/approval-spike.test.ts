// Step 18 spike tests: recorded model answers only, no key, no network.
import { abortAllDurableObjects, env, runDurableObjectAlarm } from "cloudflare:test";
import { describe, expect, it } from "vitest";

const Q = "Post entry E-1 for $412.50 to account 50100";
const SCRIPT = {
  [Q]: [
    { toolCall: { name: "post_entries", args: { entryId: "E-1", amountCents: 41250, account: "50100" } } },
    { text: "Finished. The tool result above says what happened." },
  ],
};
const REVIEWER = "reviewer@example.test";

let n = 0;
function conv() {
  const name = `company:test-co:conversation:c${Date.now()}-${n++}`;
  const ns = env.SPIKE as DurableObjectNamespace;
  const id = ns.idFromName(name);
  return { name, stub: () => ns.get(id) as any };
}
const books = () => (env.OUTSIDE as DurableObjectNamespace).get((env.OUTSIDE as DurableObjectNamespace).idFromName("books")) as any;
async function postingsFor(entryId: string) {
  return (await books().all()).filter((r: any) => r.entry_id === entryId);
}
async function until<T>(read: () => Promise<T>, ok: (v: T) => boolean, ms = 5000): Promise<T> {
  const end = Date.now() + ms;
  for (;;) {
    const v = await read();
    if (ok(v)) return v;
    if (Date.now() > end) throw new Error(`timed out: ${JSON.stringify(v)}`);
    await new Promise((r) => setTimeout(r, 25));
  }
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("approval through a signed link", () => {
  it("A. while waiting for the reviewer: nothing posted, no Pi work active, alarm only at the deadline", async () => {
    const c = conv();
    await c.stub().useRecording(SCRIPT);
    await c.stub().send(Q, "r1");
    const w = await until(() => c.stub().waiting(), (w: any) => w.requests.length === 1);
    console.log("[A] state while waiting:", JSON.stringify({ wake: w.wake, alarm: w.alarm, request: { ...w.requests[0], task_id: "…" } }));
    expect(w.toolRuns).toEqual([]);
    expect(w.wake.active).toBe(false); // the call is parked: nothing running, nothing billed for CPU
    expect(w.wake.at).toBe(w.requests[0].until); // Pi only asks to be woken at the deadline
  });

  it("B. approve: posts once, then answers", async () => {
    const c = conv();
    await c.stub().useRecording({ ...SCRIPT });
    await c.stub().send(Q, "r1");
    const w = await until(() => c.stub().waiting(), (w: any) => w.requests.length === 1);
    const link = await c.stub().mintLink(w.requests[0].key, REVIEWER, c.name);
    expect(await c.stub().decide(link, true, REVIEWER)).toEqual({ signal: "delivered" });
    const r = await c.stub().result("r1");
    expect(r.status).toBe("done");
    const after = await c.stub().waiting();
    expect(after.toolRuns.map((t: any) => t.result)).toEqual(["posted"]);
  });

  it("C. reject: nothing posted, the conversation still answers", async () => {
    const c = conv();
    await c.stub().useRecording(SCRIPT);
    await c.stub().send(Q, "r1");
    const w = await until(() => c.stub().waiting(), (w: any) => w.requests.length === 1);
    const link = await c.stub().mintLink(w.requests[0].key, REVIEWER, c.name);
    expect(await c.stub().decide(link, false, REVIEWER)).toEqual({ signal: "delivered" });
    expect((await c.stub().result("r1")).status).toBe("done");
    expect((await c.stub().waiting()).toolRuns).toEqual([]);
    const said = await c.stub().toolResults();
    console.log("[C] what the model was told:", JSON.stringify(said));
    expect(said.join(" ")).toContain("Rejected by");
  });

  it("D. expiry: after the deadline the call is blocked and the old link is refused", async () => {
    const c = conv();
    await c.stub().useRecording(SCRIPT);
    await c.stub().setTtl(300);
    await c.stub().send(Q, "r1");
    const w = await until(() => c.stub().waiting(), (w: any) => w.requests.length === 1);
    const link = await c.stub().mintLink(w.requests[0].key, REVIEWER, c.name);
    await sleep(450);
    await runDurableObjectAlarm(c.stub()).catch(() => false);
    expect((await c.stub().result("r1")).status).toBe("done");
    expect(await c.stub().decide(link, true, REVIEWER)).toEqual({ refused: "expired" });
    const said = await c.stub().toolResults();
    console.log("[D] what the model was told:", JSON.stringify(said));
    expect(said.join(" ")).toContain("expired"); // the block says why, truthfully
    expect((await c.stub().waiting()).toolRuns).toEqual([]);
  });

  it("E. a changed link, the wrong reviewer, or the same link twice changes nothing", async () => {
    const c = conv();
    await c.stub().useRecording(SCRIPT);
    await c.stub().send(Q, "r1");
    const w = await until(() => c.stub().waiting(), (w: any) => w.requests.length === 1);
    const link: string = await c.stub().mintLink(w.requests[0].key, REVIEWER, c.name);
    const [body, sig] = link.split(".");
    const forged = `${body}.${sig.slice(0, -2)}${sig.endsWith("AA") ? "BB" : "AA"}`;
    expect(await c.stub().decide(forged, true, REVIEWER)).toEqual({ refused: "bad_signature" });
    expect(await c.stub().decide(link, true, "someone-else@example.test")).toEqual({ refused: "wrong_reviewer" });
    expect(await c.stub().decide(link, false, REVIEWER)).toEqual({ signal: "delivered" });
    const second = await c.stub().decide(link, true, REVIEWER); // the reviewer changes their mind by reopening the link
    console.log("[E] second use of the same link:", JSON.stringify(second));
    expect(["duplicate", "closed"]).toContain(second.signal);
    await c.stub().result("r1");
    expect((await c.stub().waiting()).toolRuns).toEqual([]); // the first answer (reject) stands
  });
});

describe("never twice", () => {
  it("F. a crash right after the posting, before the reply: one posting in the books after restart", async () => {
    const c = conv();
    await c.stub().useRecording({ ...SCRIPT, [Q]: SCRIPT[Q] });
    await c.stub().send(Q, "r1");
    const w = await until(() => c.stub().waiting(), (w: any) => w.requests.length === 1);
    await c.stub().setHoldAfterPost(true);
    const link = await c.stub().mintLink(w.requests[0].key, REVIEWER, c.name);
    await c.stub().decide(link, true, REVIEWER);
    await until(() => c.stub().waiting(), (w: any) => w.toolRuns.length === 1); // posted, then held

    await abortAllDurableObjects(); // the crash: memory gone, storage kept
    await c.stub().setHoldAfterPost(false);
    await runDurableObjectAlarm(c.stub()).catch(() => false);
    const r = await c.stub().result("r1");
    expect(r.status).toBe("done");

    const runs = (await c.stub().waiting()).toolRuns;
    console.log("[F] tool runs across the crash:", JSON.stringify(runs.map((t: any) => t.result)));
    expect(new Set(runs.map((t: any) => t.idem)).size).toBe(1); // the rerun reused the memoized key
    const entries = await postingsFor("E-1");
    // Other tests post E-1 too, each with its own key; this conversation's key appears once.
    const mine = entries.filter((e: any) => e.idem === runs[0].idem);
    expect(mine).toHaveLength(1);
    console.log("[F] books row for this key:", JSON.stringify({ ...mine[0], idem: "…" }));
  });
});

// Assumed by Claude:
// - This is a throwaway research spike for step 18, not product code; the real worker is built in venture/product/.
// - The local test runtime's "kill every object" stands in for a real eviction on Cloudflare.
