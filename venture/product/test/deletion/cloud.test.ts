// Step 30: the Worker's part of deleting a firm (src/deletion/cloud.ts), with the real objects of the Workers runtime
// and a stand-in for the evidence bucket. Firm A leaves; firm B, and firm A-B whose ID starts like A's, keep everything.
import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { clearCloud, type CloudStores, type WaitingRun } from "../../src/deletion/cloud";
import { conversationOfFirm, workflowIdFor } from "../../src/month/ids";

const A = "xt-firm-a";
const AB = "xt-firm-a-b";
const B = "xt-firm-b";
type Ns = DurableObjectNamespace;
const e = env as unknown as { COORDINATOR: Ns; CLOSE_WORKER: Ns };
type Co = { noteConversation(f: string, n: string): Promise<void>; dropConversation(f: string, n: string): Promise<void>; conversations(f: string): Promise<string[]>; forget(f: string): Promise<{ left: number }>; readyPut(f: string, h: unknown): Promise<void>; readyList(f: string): Promise<Array<{ id: string }>> };
type Conv = { forget(f: string): Promise<{ left: number }>; keepFile(k: string, b: Uint8Array): Promise<void> };
let n = 0;
/** No save is open: what most of these tests are about. */
const oldSavesEnd = async () => 0;
/** No file was sent in the conversation (those tests: test/native/conversation-files.node.ts). */
const filesOf = async () => ({ sent: 0, kept: 0 });

function bucket(keys: string[], failDelete = false) {
  const held = new Set(keys);
  return {
    held,
    list: async ({ prefix = "", cursor, limit = 1000 }: R2ListOptions = {}) => {
      const all = [...held].filter((k) => k.startsWith(prefix)).sort();
      const from = cursor ? Number(cursor) : 0;
      const page = all.slice(from, from + limit);
      return { objects: page.map((key) => ({ key })), truncated: from + limit < all.length, cursor: String(from + limit), delimitedPrefixes: [] } as unknown as R2Objects;
    },
    delete: async (k: string | string[]) => { if (failDelete) throw new Error("R2 is not answering"); for (const x of [k].flat()) held.delete(x); },
  };
}

async function firmsWithData(tag: string) {
  const firms = [A, AB, B].map((f) => `${f}-${tag}`);
  const [fa, fab, fb] = firms as [string, string, string];
  const co = (f: string) => e.COORDINATOR.get(e.COORDINATOR.idFromName(`firm:${f}`)) as unknown as Co;
  const conv = (name: string) => e.CLOSE_WORKER.get(e.CLOSE_WORKER.idFromName(name)) as unknown as Conv;
  const wf = (f: string) => workflowIdFor({ firmId: f, clientId: "c1", month: "2026-11" });
  for (const f of firms) {
    await co(f).noteConversation(f, `chat:${f}:u1:c1:2026-11:web`);
    await co(f).readyPut(f, { id: `hook-${f}`, url: "https://example.test/hook", secret: "x" });
    await conv(`chat:${f}:u1:c1:2026-11:web`).keepFile("note", new TextEncoder().encode("Bluefin Marine owes 4471.18"));
    await conv(`month:${wf(f)}`).keepFile("note", new TextEncoder().encode("month"));
  }
  const files = firms.flatMap((f) => [`evidence/${f}/c1/${"a".repeat(64)}`, `evidence/${f}/c1/imports/${"b".repeat(64)}`]);
  return { fa, fab, fb, co, conv, wf, files };
}

function stepsFor(runs: WaitingRun[]) {
  const lines: Array<{ store: string; action: string; before: number; after: number }> = [];
  return {
    lines,
    steps: {
      waiting: async () => (lines.some((l) => l.store === "cloud") ? [] : runs),
      done: async (_run: string, store: string, action: string, before: number, after: number) => {
        if (!lines.some((l) => l.store === store)) lines.push({ store, action, before, after });
      },
    },
  };
}

describe("clearing a leaving firm's Cloudflare stores", () => {
  it("a file still on its way in when the clearing begins is waited for, then deleted (Codex)", async () => {
    const w = await firmsWithData(`t${n++}`);
    const b = bucket(w.files);
    const late = `evidence/${w.fa}/c1/documents/${"d".repeat(64)}`;
    const s = stepsFor([{ runId: "r1", firmId: w.fa, stage: "content", workflowIds: [] }]);
    await clearCloud(s.steps, { oldSavesEnd: async () => { b.held.add(late); return 0; }, evidence: b, filesOf, coordinator: (f) => w.co(f), conversation: (x) => w.conv(x) });
    expect([...b.held].filter((k) => k.startsWith(`evidence/${w.fa}/`))).toEqual([]);
    expect(s.lines.at(-1)).toMatchObject({ store: "cloud", action: "deleted" });
  });
  it("one that does not end in time: no file is called cleared, and the run stays waiting", async () => {
    const w = await firmsWithData(`t${n++}`);
    const b = bucket(w.files);
    const s = stepsFor([{ runId: "r1", firmId: w.fa, stage: "content", workflowIds: [] }]);
    await clearCloud(s.steps, { oldSavesEnd: async () => 2, evidence: b, filesOf, coordinator: (f) => w.co(f), conversation: (x) => w.conv(x) });
    expect(s.lines.map((l) => [l.store.replace(/\d+$/, ""), l.action, l.after])).toEqual([["cloud:workflows", "deleted", 0], ["cloud:open-saves:failed-", "could_not", 2]]);
    expect(b.held.size).toBe(w.files.length);
  });
  it("deletes firm A's files, conversations and coordinator, and nothing of firm B or of firm A-B", async () => {
    const t = `t${n++}`;
    const w = await firmsWithData(t);
    const b = bucket(w.files);
    const asked: string[] = [];
    const stores: CloudStores = {
      oldSavesEnd,
      evidence: b,
      workflow: workflows({}).binding,
      filesOf, coordinator: (f) => w.co(f),
      conversation: (name) => { asked.push(name); return w.conv(name); },
    };
    const s = stepsFor([{ runId: "r1", firmId: w.fa, stage: "content", workflowIds: [w.wf(w.fa)] }]);
    await clearCloud(s.steps, stores);
    expect(s.lines.map((l) => [l.store, l.action, l.after])).toEqual([
      ["cloud:workflows", "deleted", 0], ["cloud:r2", "deleted", 0], ["cloud:conversations", "deleted", 0], ["cloud:coordinator", "deleted", 0], ["cloud", "deleted", 0],
    ]);
    expect(s.lines.find((l) => l.store === "cloud:r2")!.before).toBe(2);
    expect([...b.held].filter((k) => k.startsWith(`evidence/${w.fa}/`))).toEqual([]);
    expect([...b.held].filter((k) => k.startsWith(`evidence/${w.fab}/`) || k.startsWith(`evidence/${w.fb}/`))).toHaveLength(4);
    expect(asked.sort()).toEqual([`chat:${w.fa}:u1:c1:2026-11:web`, `month:${w.wf(w.fa)}`].sort());
    expect(await w.co(w.fa).conversations(w.fa)).toEqual([]);
    for (const f of [w.fab, w.fb]) {
      expect(await w.co(f).conversations(f)).toEqual([`chat:${f}:u1:c1:2026-11:web`]);
      expect((await w.co(f).readyList(f)).map((h) => h.id)).toEqual([`hook-${f}`]);
    }
  });

  it("asked again, it does nothing twice", async () => {
    const t = `t${n++}`;
    const w = await firmsWithData(t);
    const s = stepsFor([{ runId: "r1", firmId: w.fa, stage: "content", workflowIds: [] }]);
    const stores: CloudStores = {
      oldSavesEnd, evidence: bucket(w.files), filesOf, coordinator: (f) => w.co(f), conversation: (x) => w.conv(x) };
    await clearCloud(s.steps, stores);
    expect(await clearCloud(s.steps, stores)).toEqual([]);
    expect(s.lines).toHaveLength(5);
  });

  it("when the files can't be deleted, it records that and never says the run is cleared", async () => {
    const t = `t${n++}`;
    const w = await firmsWithData(t);
    const s = stepsFor([{ runId: "r1", firmId: w.fa, stage: "content", workflowIds: [] }]);
    await clearCloud(s.steps, { oldSavesEnd, evidence: bucket(w.files, true), filesOf, coordinator: (f) => w.co(f), conversation: (x) => w.conv(x) });
    expect(s.lines.map((l) => l.store)).not.toContain("cloud");
    // The firm's coordinator still has its list, so a later run can still find every conversation.
    expect(await w.co(w.fa).conversations(w.fa)).toHaveLength(1);
  });

  it("a conversation or coordinator of another firm can't be told to forget", async () => {
    const t = `t${n++}`;
    const w = await firmsWithData(t);
    const refusal = (p: Promise<unknown>) => p.then(() => "no error", (x) => String((x as Error).message));
    expect(await refusal(w.conv(`chat:${w.fb}:u1:c1:2026-11:web`).forget(w.fa))).toContain("another firm");
    expect(await refusal(w.conv(`month:${w.wf(w.fab)}`).forget(w.fa))).toContain("another firm");
    expect(await refusal(w.co(w.fb).forget(w.fa))).toContain("another firm");
    expect(await refusal(w.co(w.fa).noteConversation(w.fa, `chat:${w.fb}:u1:c1:2026-11:web`))).toContain("its own firm");
  });
});

function workflows(states: Record<string, string>, opts: { getFails?: boolean; statusFails?: boolean; stuck?: boolean } = {}) {
  const terminated: string[] = [];
  return {
    terminated,
    binding: {
      get: async (id: string) => {
        if (opts.getFails) throw new Error("Workflows is not answering");
        if (!(id in states)) throw new Error("instance.not_found");
        return {
          status: async () => { if (opts.statusFails) throw new Error("no answer"); return { status: states[id]! }; },
          terminate: async () => { terminated.push(id); if (!opts.stuck) states[id] = "terminated"; },
        };
      },
    },
  };
}

describe("the firm's months still running", () => {
  const run = (firmId: string, ids: string[]): WaitingRun => ({ runId: "r1", firmId, stage: "content", workflowIds: ids });
  it("are stopped before anything else is cleared, and only the firm's own", async () => {
    const t = `t${n++}`;
    const w = await firmsWithData(t);
    const own = w.wf(w.fa);
    const other = w.wf(w.fab);
    const wf = workflows({ [own]: "running", [other]: "running" });
    const s = stepsFor([run(w.fa, [own, other])]);
    await clearCloud(s.steps, { oldSavesEnd, evidence: bucket(w.files), workflow: wf.binding, filesOf, coordinator: (f) => w.co(f), conversation: (x) => w.conv(x) });
    expect(wf.terminated).toEqual([own]);
    expect(s.lines.map((l) => l.store.replace(/-\d+$/, ""))).toEqual(["cloud:workflows:not-this-firm:failed", "cloud:workflows", "cloud:r2", "cloud:conversations", "cloud:coordinator", "cloud"]);
  });
  it("when Workflows can't be asked, or a month won't stop, nothing else is cleared and the run waits", async () => {
    for (const [binding, why] of [
      [undefined, "missing"],
      [workflows({}, { getFails: true }).binding, "get"],
      [workflows({ x: "running" }, { statusFails: true }).binding, "status"],
      [workflows({ x: "running" }, { stuck: true }).binding, "stuck"],
    ] as const) {
      const t = `t${n++}`;
      const w = await firmsWithData(t);
      const id = w.wf(w.fa);
      const bound = binding && why !== "get" ? workflows({ [id]: "running" }, { statusFails: why === "status", stuck: why === "stuck" }).binding : binding;
      const b = bucket(w.files);
      const s = stepsFor([run(w.fa, [id])]);
      await clearCloud(s.steps, { oldSavesEnd, evidence: b, workflow: bound, filesOf, coordinator: (f) => w.co(f), conversation: (x) => w.conv(x) });
      expect(s.lines.map((l) => l.store.replace(/-\d+$/, "")), why).toEqual(["cloud:workflows:failed"]);
      expect(b.held.size, why).toBe(w.files.length);
    }
  });
  it("a month already gone is not a failure", async () => {
    const t = `t${n++}`;
    const w = await firmsWithData(t);
    const s = stepsFor([run(w.fa, [w.wf(w.fa)])]);
    await clearCloud(s.steps, { oldSavesEnd, evidence: bucket(w.files), workflow: workflows({}).binding, filesOf, coordinator: (f) => w.co(f), conversation: (x) => w.conv(x) });
    expect(s.lines.at(-1)!.store).toBe("cloud");
  });
});

describe("deleting one conversation", () => {
  it("deletes that conversation's object and its line in the firm's list, and nothing else", async () => {
    const t = `t${n++}`;
    const w = await firmsWithData(t);
    const name = `chat:${w.fa}:u1:c1:2026-11:web`;
    await w.co(w.fa).noteConversation(w.fa, `chat:${w.fa}:u2:c1:2026-11:web`);
    const asked: string[] = [];
    const s = stepsFor([{ runId: "r1", firmId: w.fa, stage: "conversation", conversation: name, workflowIds: [] }]);
    const b = bucket(w.files);
    await clearCloud(s.steps, { oldSavesEnd, evidence: b, filesOf, coordinator: (f) => w.co(f), conversation: (x) => { asked.push(x); return w.conv(x); } });
    expect(asked).toEqual([name]);
    expect(s.lines.map((l) => l.store)).toEqual(["cloud:conversation-files", "cloud"]);
    expect(await w.co(w.fa).conversations(w.fa)).toEqual([`chat:${w.fa}:u2:c1:2026-11:web`]);
    expect(b.held.size).toBe(w.files.length);
  });
  it("a conversation run that names another firm's conversation deletes nothing", async () => {
    const t = `t${n++}`;
    const w = await firmsWithData(t);
    const asked: string[] = [];
    const s = stepsFor([{ runId: "r1", firmId: w.fa, stage: "conversation", conversation: `chat:${w.fb}:u1:c1:2026-11:web`, workflowIds: [] }]);
    await clearCloud(s.steps, { oldSavesEnd, evidence: bucket(w.files), filesOf, coordinator: (f) => w.co(f), conversation: (x) => { asked.push(x); return w.conv(x); } });
    expect(asked).toEqual([]);
    expect(s.lines).toEqual([{ store: "cloud", action: "could_not", before: 0, after: 0 }]);
  });
});

describe("whose conversation is it", () => {
  it("a month's conversation belongs to the firm whose ID and length its Workflow ID carries", () => {
    const wf = (f: string, c = "c1") => `month:${workflowIdFor({ firmId: f, clientId: c, month: "2026-11" })}`;
    expect(conversationOfFirm(wf("firm-a"), "firm-a")).toBe(true);
    expect(conversationOfFirm(wf("firm-a-x"), "firm-a")).toBe(false);
    // firm-a with client x-c1 and firm-a-x with client c1 read alike but for the length at the end.
    expect(conversationOfFirm(wf("firm-a", "x-c1"), "firm-a-x")).toBe(false);
    expect(conversationOfFirm("chat:firm-a:u:c1:2026-11:web", "firm-a")).toBe(true);
    expect(conversationOfFirm("chat:firm-a-x:u:c1:2026-11:web", "firm-a")).toBe(false);
    expect(conversationOfFirm("hidden-123", "firm-a")).toBe(false);
  });
});

// Assumed by Claude:
// - The stand-in bucket lists and deletes by key as R2 does; the real bucket is cleared on staging (deletion evidence).
