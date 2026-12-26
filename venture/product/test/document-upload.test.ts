// Step 32: giving a client's document to the search. Written before src/search/upload.ts. The press answers at once; the
// work runs in a Workflow that is safe to run again. The database part is tested in test/search/search.node.ts.
import { describe, expect, it } from "vitest";
import { type ApiDeps, apiV1 } from "../src/api/v1";
import { may, type FirmRole } from "../src/auth/roles";
import { evidenceKey } from "../src/platform/evidence-key";
import { searchIn } from "../src/search/in-worker";
import { maskingFor } from "../src/search/masking";
import { memoryStore } from "../src/dsor/store";
import { ingestUploaded, isWorkOf, mayStillAdd, newUploadId, olderWork, receiveDocument, startIngest, type DocumentKey, type UploadDeps } from "../src/search/upload";
import { CLIENT_1, CLIENT_2, FIRM_A, firmSeed, PREPARER, REVIEWER, REVIEWER_2 } from "./kit";

const WHERE = { firmId: "firm-a", clientId: "client-1", by: "u-reviewer" };
/** An uploadId as we give it: the time it was asked for, then letters that make it one of a kind. */
const idAt = (time: string, end = "0") => `${Date.parse(time)}-${end.repeat(12)}`;
const FIRST = "2026-12-22T08:59:58.000Z";
const DOC = { pressId: idAt(FIRST), key: "expense-policy", title: "Expense policy", text: "Van fuel is a business cost.\n" };

/** An upload under an ID its sender made up, as they did before we gave the IDs. */
const OLD = { ...DOC, pressId: "press-1" };

function setUp(over: Partial<UploadDeps> = {}) {
  const kept = new Map<string, { text: string; meta: Record<string, string> }>();
  const started = new Map<string, DocumentKey>();
  const order: string[] = [];
  const deps: UploadDeps = {
    privacy: async (t) => t.replace("zelda", "[PRIVATE_PERSON]"),
    mayStart: async () => ({ ok: true }),
    now: () => new Date("2026-12-22T09:00:00.000Z"),
    keep: async (name, text, meta) => { order.push("keep"); kept.set(name, { text, meta }); },
    olderWork: async () => "none",
    start: async (id, params) => { order.push("start"); if (started.has(id)) return; started.set(id, params); },
    ...over,
  };
  return { deps, kept, started, order };
}

describe("taking a document", () => {
  it("keeps the file in the client's own folder first, then starts the work, and says it is not searchable yet", async () => {
    const s = setUp();
    const r = await receiveDocument(s.deps, WHERE, DOC);
    expect(r).toMatchObject({ ok: true, say: expect.stringMatching(/not searchable yet/i) });
    expect(s.order).toEqual(["keep", "start"]);
    expect([...s.kept.keys()][0]).toMatch(/^evidence\/firm-a\/client-1\/documents\/[0-9a-f]{64}$/);
  });
  it("the Workflow is given IDs only: none of the document's words or its title (Cloudflare keeps them for days)", async () => {
    const s = setUp();
    await receiveDocument(s.deps, WHERE, DOC);
    expect(JSON.stringify([...s.started])).not.toMatch(/fuel|Expense policy/);
  });
  it("the same press twice is one piece of work; another press of the same text is another; other text under the same press is not lost", async () => {
    const s = setUp();
    await receiveDocument(s.deps, WHERE, DOC);
    await receiveDocument(s.deps, WHERE, DOC);
    expect(s.started.size).toBe(1);
    await receiveDocument(s.deps, WHERE, { ...DOC, pressId: idAt(FIRST, "1") });
    await receiveDocument(s.deps, WHERE, { ...DOC, text: "Van fuel is personal.\n" });
    expect(s.started.size).toBe(3);
  });
  it("two firms or two clients with the same document and press are two pieces of work", async () => {
    const s = setUp();
    for (const w of [WHERE, { ...WHERE, firmId: "firm-b" }, { ...WHERE, clientId: "client-2" }]) await receiveDocument(s.deps, w, DOC);
    expect(s.started.size).toBe(3);
  });
  it("an upload has the ID it had before 25 December 2026, so one sent again after that release is still the same upload", async () => {
    const s = setUp({ olderWork: async () => "done" });
    // Worked out apart from this code, as main at a8e3c32 did it: the firm, the client, the press and the document, never the sender.
    expect(await receiveDocument(s.deps, WHERE, OLD)).toMatchObject({ ok: true, uploadId: "876b9f60c86fb891b4e2bd989e9467d8a9fca43c78e4983f3d67006b169f70db" });
  });
  it("two people sending the same document keep a file each, with their own name on it", async () => {
    const s = setUp();
    await receiveDocument(s.deps, WHERE, DOC);
    await receiveDocument(s.deps, { ...WHERE, by: "u-reviewer-2" }, DOC);
    expect([...s.kept.values()].map((f) => f.meta.by)).toEqual(["u-reviewer", "u-reviewer-2"]);
  });
  it("it counts from when its ID was asked for, however long the checks and the file store take (Codex)", async () => {
    let now = "2026-12-22T09:00:00.000Z";
    const slow = async () => { now = "2026-12-22T09:30:00.000Z"; };
    const s = setUp({ now: () => new Date(now), privacy: async (t) => { await slow(); return t; } });
    await receiveDocument(s.deps, WHERE, DOC);
    expect([...s.started.values()].map((w) => w.receivedAt)).toEqual([FIRST]);
  });
  it.each(["the check", "the file store", "the start"])("an upload that stalls at %s, before anything of it is kept, and is sent again after a newer policy: it still counts as the older one (Codex)", async (at) => {
    const clock = { now: "2026-12-22T09:00:00.000Z" };
    const stall = async (here: string) => { if (here === at && clock.now < "2026-12-22T09:01") throw new Error("made-up stall"); };
    const s = setUp({ now: () => new Date(clock.now) });
    const deps: UploadDeps = { ...s.deps, privacy: async (t) => { await stall("the check"); return t; }, keep: async (...a) => { await stall("the file store"); await s.deps.keep(...a); }, start: async (...a) => { await stall("the start"); await s.deps.start(...a); } };
    const older = { ...DOC, pressId: newUploadId(new Date(clock.now)) };
    await receiveDocument(deps, WHERE, older).catch(() => undefined);
    expect(s.started.size).toBe(0);
    clock.now = "2026-12-22T09:05:00.000Z";
    await receiveDocument(deps, WHERE, { ...DOC, text: "Van fuel is personal.\n", pressId: newUploadId(new Date(clock.now)) });
    clock.now = "2026-12-22T09:10:00.000Z";
    await receiveDocument(deps, WHERE, older);
    expect([...s.started.values()].map((w) => w.receivedAt)).toEqual(["2026-12-22T09:05:00.000Z", "2026-12-22T09:00:00.000Z"]);
  });
  it.each([["made up by its sender, so it can't show when the upload was first sent", "press-1"], ["from the future", idAt("2026-12-22T09:02:00.000Z")], ["almost like ours", `${idAt(FIRST)}0`]])("an ID %s: refused, nothing is kept, and the sender is told to ask for one", async (_n, pressId) => {
    const s = setUp();
    expect(await receiveDocument(s.deps, WHERE, { ...DOC, pressId })).toMatchObject({ ok: false, status: 400, say: expect.stringMatching(/Ask for an uploadId.*Nothing was kept/) });
    expect(s.order).toEqual([]);
  });
  it("an ID we give holds its time and is one of a kind", async () => {
    const at = new Date("2026-12-22T09:00:00.000Z");
    const [a, b] = [newUploadId(at), newUploadId(at)];
    expect(a).toMatch(new RegExp(`^${at.getTime()}-[0-9a-f]{12}$`));
    expect(a).not.toBe(b);
  });
  it("while masking is not set up, nothing is kept and nothing starts", async () => {
    const s = setUp({ privacy: undefined });
    expect(await receiveDocument(s.deps, WHERE, DOC)).toMatchObject({ ok: false, status: 503, say: expect.stringMatching(/is not set up/) });
    expect(s.order).toEqual([]);
  });
  it("when the check for personal details does not answer, nothing is kept and the person is told", async () => {
    const s = setUp({ privacy: async () => { throw new Error("down"); } });
    expect(await receiveDocument(s.deps, WHERE, DOC)).toMatchObject({ ok: false, status: 503, say: expect.stringMatching(/not answering.*Nothing was kept/) });
    expect(s.order).toEqual([]);
  });
  it("a document's name that holds a person's name is refused: the name is kept as it is", async () => {
    const s = setUp();
    expect(await receiveDocument(s.deps, WHERE, { ...DOC, key: "zelda-loan" })).toMatchObject({ ok: false, status: 400, say: expect.stringMatching(/personal detail/) });
    expect(s.order).toEqual([]);
  });
  it.each(["stopped" as const, "over_budget" as const])("a firm that is %s: refused, and nothing is kept", async (reason) => {
    const s = setUp({ mayStart: async () => ({ ok: false, reason }) });
    expect(await receiveDocument(s.deps, WHERE, DOC)).toMatchObject({ ok: false, status: 503 });
    expect(s.order).toEqual([]);
  });
  it.each([["no text", { text: "  \n" }], ["too much text", { text: "a".repeat(60_001) }], ["a bad key", { key: "../x" }], ["no title", { title: " " }], ["a bad press ID", { pressId: "a b" }]])("%s is refused, and nothing is kept", async (_n, over) => {
    const s = setUp();
    expect(await receiveDocument(s.deps, WHERE, { ...DOC, ...over })).toMatchObject({ ok: false, status: 400 });
    expect(s.order).toEqual([]);
  });
});

describe("the work", () => {
  const sha = "a".repeat(64);
  const params: DocumentKey = { firmId: "firm-a", clientId: "client-1", uploadId: "u1", sha256: sha, receivedAt: "2026-12-22T09:00:00.000Z" };
  const ID = `doc-u1-${sha.slice(0, 16)}`;
  it("work begun before the release of 25 December 2026 is not done: two people shared its file, so it can't show who sent it", async () => {
    let looked = 0;
    const r = await ingestUploaded({ file: async () => ({ text: DOC.text, meta: { key: DOC.key, title: DOC.title, by: "u-reviewer-2" } }), ingest: async () => { looked++; return { documentId: "d", version: 1, added: true }; }, mayStill: async () => { looked++; return true; } }, "doc-u1", params);
    expect(r).toEqual({ notAllowed: true });
    expect(looked).toBe(0);
  });
  it("reads the client's own file and hands it on with its name and title", async () => {
    const got: unknown[] = [];
    const r = await ingestUploaded({ file: async (k) => (k === evidenceKey("firm-a", "client-1", `documents/${sha}`) ? { text: DOC.text, meta: { key: DOC.key, title: DOC.title, by: "u-reviewer" } } : null), ingest: async (...a) => { got.push(a); return { documentId: "d", version: 1, added: true }; }, mayStill: async () => true }, ID, params);
    expect(got).toEqual([[{ firmId: "firm-a", clientId: "client-1" }, { uploadId: "u1", receivedAt: "2026-12-22T09:00:00.000Z", key: DOC.key, title: DOC.title, text: DOC.text }, "u-reviewer"]]);
    // What the step returns is kept by Cloudflare for days: numbers and IDs only.
    expect(r).toEqual({ documentId: "d", version: 1, added: true });
  });
  it("a file that is gone (the firm left) ends the work without an error to retry", async () => {
    expect(await ingestUploaded({ file: async () => null, ingest: async () => { throw new Error("never"); }, mayStill: async () => true }, ID, params)).toEqual({ gone: true });
  });
  it.each([["removed or demoted since the press", { by: "u-reviewer" }], ["not named on the file", {}]])("the person who sent it is %s: it does not become searchable", async (_n, who) => {
    const asked: string[] = [];
    let ingested = 0;
    const r = await ingestUploaded({ file: async () => ({ text: DOC.text, meta: { key: DOC.key, title: DOC.title, ...who } }), ingest: async () => { ingested++; return { documentId: "d", version: 1, added: true }; }, mayStill: async (by) => { asked.push(by); return false; } }, ID, params);
    expect(r).toEqual({ notAllowed: true });
    expect(ingested).toBe(0);
    expect(asked).toEqual("by" in who ? ["u-reviewer"] : []);
  });
  it("whether they still may is read from the firm's records: their role now, and their assignment to this client", async () => {
    const store = memoryStore();
    const base = firmSeed(FIRM_A);
    const may = (by: string, clientId = CLIENT_1) => mayStillAdd(store, { firmId: FIRM_A, clientId }, by);
    await store.seed(base);
    expect(await may(REVIEWER.userId)).toBe(true);
    expect(await may(PREPARER.userId)).toBe(false);
    expect(await may(REVIEWER_2.userId, CLIENT_2)).toBe(false);
    expect(await may("u-left-the-firm")).toBe(false);
    // A reviewer without this client becomes a viewer with it: at no moment may they, whatever two looks would add up to (Codex).
    const without = { ...base, assignments: base.assignments.filter((a) => a.userId !== REVIEWER.userId) };
    const viewer = { ...base, members: base.members.map((m) => (m.userId === REVIEWER.userId ? { ...m, roles: ["viewer" as const] } : m)) };
    await store.seed(without);
    const between = new Proxy(store, { get: (t, k) => { const f = Reflect.get(t, k); return typeof f !== "function" ? f : async (...a: unknown[]) => { const out = await f(...a); await store.seed(viewer); return out; }; } });
    expect(await mayStillAdd(between, { firmId: FIRM_A, clientId: CLIENT_1 }, REVIEWER.userId)).toBe(false);
    await store.seed({ ...base, members: base.members.map((m) => (m.userId === REVIEWER.userId ? { ...m, roles: ["preparer"] } : m)) });
    expect(await may(REVIEWER.userId)).toBe(false);
  });
});

it("who may add a document: owner, admin and reviewer", () => {
  expect((["owner", "admin", "reviewer", "preparer", "viewer", "client"] as FirmRole[]).filter((r) => may([r], "add_document" as never))).toEqual(["owner", "admin", "reviewer"]);
});

describe("POST /api/v1/clients/:clientId/documents", () => {
  const press = async (roles: FirmRole[], over: { clientId?: string; origin?: string; body?: object; approved?: boolean; to?: string } = {}) => {
    const taken: unknown[] = [];
    const api = apiV1({
      origin: "https://desk.test",
      mayBring: async () => over.approved ?? true,
      caller: async () => ({ ok: true, caller: { userId: "u1", firmId: "firm-a", roles, kind: "human" } }),
      memberFor: async (firm: string, _user: string, client: string) => (firm === "firm-a" && client === "client-1" ? { roles, kind: "human" as const } : null),
      addDocument: async (caller: { firmId: string }, clientId: string, upload: unknown) => { taken.push([caller.firmId, clientId, upload]); return { ok: true, uploadId: "x", say: "received" }; },
    } as unknown as ApiDeps);
    const r = await api.handle(new Request(`https://desk.test/api/v1/clients/${over.clientId ?? "client-1"}/documents${over.to ?? ""}`, { method: "POST", headers: { origin: over.origin ?? "https://desk.test" }, body: JSON.stringify(over.body ?? { uploadId: "press-1", name: "expense-policy", title: "Expense policy", text: "Words.", firmId: "firm-b" }) }));
    return { status: r!.status, taken, body: (await r!.json()) as { uploadId?: string } };
  };
  it("a reviewer of the client: received, for the session's own firm whatever the body names", async () => {
    const r = await press(["reviewer"]);
    expect(r.status).toBe(202);
    expect(r.taken).toEqual([["firm-a", "client-1", { pressId: "press-1", key: "expense-policy", title: "Expense policy", text: "Words." }]]);
  });
  it.each([
    ["a preparer", ["preparer"] as FirmRole[], {}, 403],
    ["a client the person is not assigned to", ["reviewer"] as FirmRole[], { clientId: "client-2" }, 403],
    ["a press from another website", ["reviewer"] as FirmRole[], { origin: "https://evil.test" }, 403],
    ["step 40: a firm we have not approved", ["reviewer"] as FirmRole[], { approved: false }, 403],
    ["a body with no text", ["reviewer"] as FirmRole[], { body: { uploadId: "p" } }, 400],
  ])("%s: refused, and nothing is taken", async (_n, roles, over, status) => {
    const r = await press(roles, over);
    expect(r.status).toBe(status);
    expect(r.taken).toEqual([]);
  });
  it("gives an uploadId to the people who may add a document, and to nobody else", async () => {
    const before = Date.now();
    const r = await press(["reviewer"], { to: "/upload-id" });
    expect([r.status, r.taken]).toEqual([200, []]);
    expect(Number(r.body.uploadId?.split("-")[0])).toBeGreaterThanOrEqual(before);
    for (const over of [{ clientId: "client-2" }, { origin: "https://evil.test" }, { approved: false }]) expect((await press(["reviewer"], { ...over, to: "/upload-id" })).status).toBe(403);
    expect((await press(["preparer"], { to: "/upload-id" })).status).toBe(403);
  });
});

it("masking is ready only where a filter is set up", async () => {
  expect(maskingFor({})).toBeUndefined();
  const asked: string[] = [];
  const filter = { fetch: async (_u: string, init: RequestInit) => { asked.push((JSON.parse(String(init.body)) as { text: string }).text); return Response.json({ spans: [{ label: "private_person", start: 0, end: 3, score: 1 }] }); } };
  expect(await maskingFor({ PRIVACY_FILTER_CONTAINER: { getByName: () => filter } } as unknown as Env)!("Zed pays.\n")).not.toContain("Zed");
  expect(asked).toEqual(["Zed pays.\n"]);
});
it("search is off where the gateway, the key or the live setting is missing", () => {
  const env = { AI: {}, AI_GATEWAY: "g", ANTHROPIC_API_KEY: "k", MONTH_MODEL: "live" } as unknown as Env;
  const on = (e: Env) => Boolean(searchIn(e, { ledger: {} as never, tx: {} as never }, () => ({}) as never));
  expect(on(env)).toBe(true);
  for (const missing of ["AI", "AI_GATEWAY", "ANTHROPIC_API_KEY", "MONTH_MODEL"]) expect(on({ ...env, [missing]: undefined } as unknown as Env), missing).toBe(false);
});

it("a search is kept in the firm's log before anything is looked at, and is not made when it can't be (step 33)", async () => {
  const env = { AI: {}, AI_GATEWAY: "g", ANTHROPIC_API_KEY: "k", MONTH_MODEL: "live" } as unknown as Env;
  const did: string[] = [];
  const records = {
    tx: async (firmId: string, fn: (q: (t: string, p?: unknown[]) => Promise<never[]>) => Promise<unknown>) => fn(async (_t, p) => { did.push(`${firmId}: ${JSON.stringify(p)}`); throw new Error("the log is down"); }),
    ledger: { tx: async () => void did.push("looked") },
  };
  const search = searchIn(env, records as never, () => { did.push("spend"); return {} as never; })!;
  await expect(search("firm-a", "client-1", "lunch", { correlationId: "c", jobKind: "mcp_call" }, "u-1")).rejects.toThrow(/log is down/);
  expect(did).toEqual(['firm-a: ["u-1","searched","client-1",null]']);
});

describe("starting the work", () => {
  const params: DocumentKey = { firmId: "f", clientId: "c", uploadId: "u", sha256: "a".repeat(64), receivedAt: "2026-12-22T09:00:00.000Z" };
  const workflow = (status: string, output?: unknown) => {
    const did: string[] = [];
    return { did, w: {
      create: async () => { did.push("create"); throw new Error("(instance.already_exists) taken"); },
      get: async () => ({ status: async () => ({ status, output }), restart: async () => { did.push("restart"); } }),
    } as unknown as Workflow<DocumentKey> };
  };
  it.each(["errored", "terminated"])("work that %s is started again when the same upload is sent again", async (status) => {
    const { w, did } = workflow(status);
    await startIngest(w, "doc-u", params);
    expect(did).toEqual(["create", "restart"]);
  });
  it("work that made the document searchable is left alone", async () => {
    const { w, did } = workflow("complete", { documentId: "d", version: 1, added: true });
    await startIngest(w, "doc-u", params);
    expect(did).toEqual(["create"]);
  });
  it.each(["running", "queued", "complete"])("work that is %s is left alone", async (status) => {
    const { w, did } = workflow(status);
    await startIngest(w, "doc-u", params);
    expect(did).toEqual(["create"]);
  });

  /** Cloudflare's side made small: an ID is taken once, and starting again uses the values first given. Work waits until `work()`. */
  function desk() {
    const s = setUp();
    const allowed = new Set<string>();
    const searchable: Array<{ uploadId: string; receivedAt: string }> = [];
    const runs = new Map<string, { params: DocumentKey; status: string; output?: unknown }>();
    const clock = { now: "2026-12-22T09:00:00.000Z" };
    const w = {
      create: async ({ id, params }: { id: string; params: DocumentKey }) => { if (runs.has(id)) throw new Error("(instance.already_exists) taken"); runs.set(id, { params, status: "queued" }); },
      get: async (id: string) => {
        const run = runs.get(id);
        if (!run) throw new Error("(instance.not_found) no such instance");
        return { status: async () => ({ status: run.status, output: run.output }), restart: async () => { run.status = "queued"; } };
      },
    } as unknown as Workflow<DocumentKey>;
    const work = async () => {
      for (const [id, run] of runs) {
        if (run.status !== "queued") continue;
        run.output = await ingestUploaded({ file: async (k) => s.kept.get(k) ?? null, ingest: async (_b, d) => { searchable.push({ uploadId: d.uploadId, receivedAt: d.receivedAt }); return { documentId: "d", version: 1, added: true }; }, mayStill: async (by) => allowed.has(by) }, id, run.params);
        run.status = "complete";
      }
    };
    const send = (by: string, doc = DOC) => receiveDocument({ ...s.deps, now: () => new Date(clock.now), olderWork: (id) => olderWork(w, id), start: (id, p) => startIngest(w, id, p) }, { ...WHERE, by }, doc);
    return { ...s, allowed, searchable, runs, clock, send, work };
  }
  const OLD_UPLOAD = "876b9f60c86fb891b4e2bd989e9467d8a9fca43c78e4983f3d67006b169f70db";
  it("someone refused, then allowed again: sending the same upload again makes it searchable, as received the first time", async () => {
    const d = desk();
    await d.send("u-1");
    await d.work();
    expect(d.searchable).toEqual([]);
    d.allowed.add("u-1");
    d.clock.now = "2026-12-24T09:00:00.000Z";
    await d.send("u-1");
    await d.work();
    expect(d.searchable).toMatchObject([{ receivedAt: FIRST }]);
    expect(d.runs.size).toBe(1);
  });
  it("one person refused, and another sends the same upload later: their own permission counts, but it is as old as the first time it came (Codex)", async () => {
    const d = desk();
    await d.send("u-1");
    await d.work();
    d.allowed.add("u-2");
    d.clock.now = "2026-12-24T09:00:00.000Z";
    await d.send("u-2");
    await d.work();
    expect(d.searchable).toMatchObject([{ receivedAt: FIRST }]);
  });
  it("two people send the same upload while the first one's work still waits: when the first is refused, the second's is done (Codex)", async () => {
    const d = desk();
    d.allowed.add("u-2");
    await d.send("u-1");
    await d.send("u-2");
    await d.work();
    expect(d.searchable).toMatchObject([{ receivedAt: FIRST }]);
  });
  it.each(["queued", "running", "errored", "refused"])("an upload whose work was begun before the release and is %s: it is done now, as older than every other version, and the sender is told so (Codex)", async (was) => {
    const d = desk();
    d.allowed.add("u-1");
    d.runs.set(`doc-${OLD_UPLOAD}`, { params: {} as DocumentKey, status: was === "refused" ? "complete" : was, output: was === "refused" ? { notAllowed: true } : undefined });
    const said = await d.send("u-1", OLD);
    expect(said).toMatchObject({ ok: true, uploadId: OLD_UPLOAD, say: expect.stringMatching(/older than any other version.*new uploadId/) });
    d.runs.delete(`doc-${OLD_UPLOAD}`);
    await d.work();
    // Cloudflare forgets the old work after some days. Nothing says then when this upload first came, so it is not taken.
    expect(await d.send("u-1", OLD)).toMatchObject({ ok: false, say: expect.stringMatching(/Ask for an uploadId/) });
    await d.work();
    expect(d.searchable).toEqual([{ uploadId: OLD_UPLOAD, receivedAt: "1970-01-01T00:00:00.000Z" }]);
  });
  it("an upload whose work was finished before the release is received again, and nothing starts", async () => {
    const d = desk();
    d.runs.set(`doc-${OLD_UPLOAD}`, { params: {} as DocumentKey, status: "complete" });
    expect(await d.send("u-1", OLD)).toMatchObject({ ok: true, uploadId: OLD_UPLOAD });
    expect(d.runs.size).toBe(1);
    expect(d.kept.size).toBe(0);
  });
  it("when Cloudflare can't say whether there is older work, nothing is taken", async () => {
    const down = { get: async () => { throw new Error("Cloudflare is not answering"); } } as unknown as Workflow<DocumentKey>;
    await expect(olderWork(down, "doc-u")).rejects.toThrow(/not answering/);
  });
  it("work under an ID that is not its upload's is not done", () => {
    expect(isWorkOf(`doc-u-${"a".repeat(16)}`, params)).toBe(true);
    expect(isWorkOf("doc-other", params)).toBe(false);
    expect(isWorkOf(`doc-u-${"b".repeat(16)}`, params)).toBe(false);
  });
});
