// Step 32: giving a client's document to the search. Written before src/search/upload.ts. The press answers at once; the
// work runs in a Workflow that is safe to run again. The database part is tested in test/search/search.node.ts.
import { describe, expect, it } from "vitest";
import { type ApiDeps, apiV1 } from "../src/api/v1";
import { may, type FirmRole } from "../src/auth/roles";
import { evidenceKey } from "../src/platform/evidence-key";
import { searchIn } from "../src/search/in-worker";
import { maskingFor } from "../src/search/masking";
import { memoryStore } from "../src/dsor/store";
import { ingestUploaded, isWorkOf, mayStillAdd, receiveDocument, startIngest, type DocumentKey, type UploadDeps } from "../src/search/upload";
import { CLIENT_1, CLIENT_2, FIRM_A, firmSeed, PREPARER, REVIEWER, REVIEWER_2 } from "./kit";

const WHERE = { firmId: "firm-a", clientId: "client-1", by: "u-reviewer" };
const DOC = { pressId: "press-1", key: "expense-policy", title: "Expense policy", text: "Van fuel is a business cost.\n" };

function setUp(over: Partial<UploadDeps> = {}) {
  const kept = new Map<string, { text: string; meta: Record<string, string> }>();
  const started = new Map<string, DocumentKey>();
  const order: string[] = [];
  const deps: UploadDeps = {
    privacy: async (t) => t.replace("zelda", "[PRIVATE_PERSON]"),
    mayStart: async () => ({ ok: true }),
    now: () => new Date("2026-12-22T09:00:00.000Z"),
    keep: async (name, text, meta) => { order.push("keep"); kept.set(name, { text, meta }); },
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
    await receiveDocument(s.deps, WHERE, { ...DOC, pressId: "press-2" });
    await receiveDocument(s.deps, WHERE, { ...DOC, text: "Van fuel is personal.\n" });
    expect(s.started.size).toBe(3);
  });
  it("two firms or two clients with the same document and press are two pieces of work", async () => {
    const s = setUp();
    for (const w of [WHERE, { ...WHERE, firmId: "firm-b" }, { ...WHERE, clientId: "client-2" }]) await receiveDocument(s.deps, w, DOC);
    expect(s.started.size).toBe(3);
  });
  it("an upload has the ID it had before 25 December 2026, so one sent again after that release is still the same upload", async () => {
    const s = setUp();
    // Worked out apart from this code, as main at a8e3c32 did it: the firm, the client, the press and the document, never the sender.
    expect(await receiveDocument(s.deps, WHERE, DOC)).toMatchObject({ ok: true, uploadId: "876b9f60c86fb891b4e2bd989e9467d8a9fca43c78e4983f3d67006b169f70db" });
  });
  it("two people sending the same document keep a file each, with their own name on it", async () => {
    const s = setUp();
    await receiveDocument(s.deps, WHERE, DOC);
    await receiveDocument(s.deps, { ...WHERE, by: "u-reviewer-2" }, DOC);
    expect([...s.kept.values()].map((f) => f.meta.by)).toEqual(["u-reviewer", "u-reviewer-2"]);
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
  it("reads the client's own file and hands it on with its name and title", async () => {
    const got: unknown[] = [];
    const r = await ingestUploaded({ file: async (k) => (k === evidenceKey("firm-a", "client-1", `documents/${sha}`) ? { text: DOC.text, meta: { key: DOC.key, title: DOC.title, by: "u-reviewer" } } : null), ingest: async (...a) => { got.push(a); return { documentId: "d", version: 1, added: true }; }, mayStill: async () => true }, params);
    expect(got).toEqual([[{ firmId: "firm-a", clientId: "client-1" }, { uploadId: "u1", receivedAt: "2026-12-22T09:00:00.000Z", key: DOC.key, title: DOC.title, text: DOC.text }]]);
    // What the step returns is kept by Cloudflare for days: numbers and IDs only.
    expect(r).toEqual({ documentId: "d", version: 1, added: true });
  });
  it("a file that is gone (the firm left) ends the work without an error to retry", async () => {
    expect(await ingestUploaded({ file: async () => null, ingest: async () => { throw new Error("never"); }, mayStill: async () => true }, params)).toEqual({ gone: true });
  });
  it.each([["removed or demoted since the press", { by: "u-reviewer" }], ["not named on the file", {}]])("the person who sent it is %s: it does not become searchable", async (_n, who) => {
    const asked: string[] = [];
    let ingested = 0;
    const r = await ingestUploaded({ file: async () => ({ text: DOC.text, meta: { key: DOC.key, title: DOC.title, ...who } }), ingest: async () => { ingested++; return { documentId: "d", version: 1, added: true }; }, mayStill: async (by) => { asked.push(by); return false; } }, params);
    expect(r).toEqual({ notAllowed: true, file: sha });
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
    await store.seed({ ...base, members: base.members.map((m) => (m.userId === REVIEWER.userId ? { ...m, roles: ["preparer"] } : m)) });
    expect(await may(REVIEWER.userId)).toBe(false);
  });
});

it("who may add a document: owner, admin and reviewer", () => {
  expect((["owner", "admin", "reviewer", "preparer", "viewer", "client"] as FirmRole[]).filter((r) => may([r], "add_document" as never))).toEqual(["owner", "admin", "reviewer"]);
});

describe("POST /api/v1/clients/:clientId/documents", () => {
  const press = async (roles: FirmRole[], over: { clientId?: string; origin?: string; body?: object; approved?: boolean } = {}) => {
    const taken: unknown[] = [];
    const api = apiV1({
      origin: "https://desk.test",
      mayBring: async () => over.approved ?? true,
      caller: async () => ({ ok: true, caller: { userId: "u1", firmId: "firm-a", roles, kind: "human" } }),
      assigned: async (firm: string, _user: string, client: string) => firm === "firm-a" && client === "client-1",
      addDocument: async (caller: { firmId: string }, clientId: string, upload: unknown) => { taken.push([caller.firmId, clientId, upload]); return { ok: true, uploadId: "x", say: "received" }; },
    } as unknown as ApiDeps);
    const r = await api.handle(new Request(`https://desk.test/api/v1/clients/${over.clientId ?? "client-1"}/documents`, { method: "POST", headers: { origin: over.origin ?? "https://desk.test" }, body: JSON.stringify(over.body ?? { uploadId: "press-1", name: "expense-policy", title: "Expense policy", text: "Words.", firmId: "firm-b" }) }));
    return { status: r!.status, taken };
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

  /** Cloudflare's side made small: an ID is taken once, and starting again uses the values first given. */
  function desk() {
    const s = setUp();
    const allowed = new Set<string>();
    const searchable: string[] = [];
    const runs = new Map<string, { params: DocumentKey; output: unknown }>();
    const run = async (id: string, p: DocumentKey) => {
      expect(isWorkOf(id, p)).toBe(true);
      runs.set(id, { params: p, output: await ingestUploaded({ file: async (k) => s.kept.get(k) ?? null, ingest: async (_b, d) => { searchable.push(d.uploadId); return { documentId: "d", version: 1, added: true }; }, mayStill: async (by) => allowed.has(by) }, p) });
    };
    const w = {
      create: async ({ id, params }: { id: string; params: DocumentKey }) => { if (runs.has(id)) throw new Error("(instance.already_exists) taken"); await run(id, params); },
      get: async (id: string) => ({ status: async () => ({ status: "complete", output: runs.get(id)!.output }), restart: () => run(id, runs.get(id)!.params) }),
    } as unknown as Workflow<DocumentKey>;
    const send = (by: string) => receiveDocument({ ...s.deps, start: (id, p) => startIngest(w, id, p) }, { ...WHERE, by }, DOC);
    return { allowed, searchable, runs, send };
  }
  it("someone refused, then allowed again: sending the same upload again makes it searchable", async () => {
    const d = desk();
    await d.send("u-1");
    expect(d.searchable).toEqual([]);
    d.allowed.add("u-1");
    await d.send("u-1");
    expect(d.searchable).toHaveLength(1);
    expect(d.runs.size).toBe(1);
  });
  it("one person refused, and another who may sends the same upload: their own permission counts, now and when they send it again", async () => {
    const d = desk();
    await d.send("u-1");
    await d.send("u-2");
    expect(d.searchable).toEqual([]);
    d.allowed.add("u-2");
    await d.send("u-2");
    expect(d.searchable).toHaveLength(1);
    // Still the same upload to the search, so it can't become a second version.
    expect(new Set([...d.runs.values()].map((r) => r.params.uploadId)).size).toBe(1);
  });
  it("work under an ID that is not its upload's is not done", () => {
    expect(isWorkOf("doc-u", params)).toBe(true);
    expect(isWorkOf("doc-other", params)).toBe(false);
    expect(isWorkOf(`doc-u-${"b".repeat(16)}`, params)).toBe(false);
  });
});
