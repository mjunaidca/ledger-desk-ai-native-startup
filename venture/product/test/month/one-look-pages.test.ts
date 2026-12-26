// Every page and read about a client asks for the person's role and that client in one look (Codex, 26 December 2026), like the chat's tools
// (test/month/one-look.test.ts). Here a reviewer without the client is made a viewer and given it between two looks. They never had the right.
import { expect, it } from "vitest";
import { type ApiDeps, apiV1 } from "../../src/api/v1";
import { signLink } from "../../src/approval/link";
import { type ApprovalPageDeps, approvalPage } from "../../src/approval/page";
import { clientsWhere } from "../../src/auth/clients-where";
import { type DoorStore, memoryStore } from "../../src/dsor/store";
import type { Caller } from "../../src/dsor/types";
import { touchedImports, type TouchedImportsDeps } from "../../src/import/touched";
import { workflowIdFor } from "../../src/month/ids";
import { showDashboardTool } from "../../src/tools/dashboard";
import { answerQuestionTool, askBooksTool, type ToolContext, whatNeedsMeTool } from "../../src/tools/index";
import { AI, CLIENT_1, CLIENT_2, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, PREPARER, REVIEWER, world } from "../kit";
import { testClean } from "../privacy/kit";
import { change, longWorkFirm, rpc } from "../long-work/kit";

const BASE = "https://ledger.test";
/** `before` and `after` hold what is true at the first look at the person and at every later one. */
async function changing(before: { role: string; theirs: boolean }, after: { role: string; theirs: boolean }) {
  const store = memoryStore();
  const seed = firmSeed(FIRM_A);
  const put = (x: typeof before) =>
    store.seed({ ...seed, members: seed.members.map((m) => (m.userId === REVIEWER.userId ? { ...m, roles: [x.role as "viewer"] } : m)), assignments: [...seed.assignments.filter((a) => a.userId !== REVIEWER.userId), ...(x.theirs ? [{ userId: REVIEWER.userId, clientId: CLIENT_1 }] : [])] });
  await put(before);
  let looked = false;
  const seen = new Proxy(store, {
    get: (t, name) => {
      const f = Reflect.get(t, name) as unknown;
      if (typeof f !== "function") return f;
      return async (...a: unknown[]) => {
        const answer = await (f as (...x: unknown[]) => unknown)(...a);
        if (!looked && ["member", "assigned", "memberFor", "clientsOf"].includes(String(name)) && a[1] === REVIEWER.userId) (looked = true), await put(after);
        return answer;
      };
    },
  });
  return seen;
}
const DEMOTED = [{ role: "reviewer", theirs: false }, { role: "viewer", theirs: true }] as const;
/** The session said "reviewer" a moment ago: that was the first look at the role. */
const session = async () => ({ ok: true as const, caller: REVIEWER });
/** The looks, given as the app gives them. */
const looks = (store: Awaited<ReturnType<typeof changing>>) => ({ assigned: store.assigned, memberFor: store.memberFor, myClients: store.clientsOf });
const nowViewer = () => changing({ role: "viewer", theirs: true }, { role: "viewer", theirs: true });

it("API: a reviewer's session, a viewer by the time the client is looked at: refused, and nothing is read", async () => {
  const store = await nowViewer();
  let read = 0;
  const api = apiV1({ origin: BASE, caller: session, ...looks(store), coordinator: () => ({ openPages: async () => (read++, []) }) } as unknown as ApiDeps);
  const r = await api.handle(new Request(`${BASE}/api/v1/months/${CLIENT_1}/${MONTH}/approval-links`));
  expect([r!.status, await r!.json(), read]).toEqual([403, { error: "Your role cannot do this." }, 0]);
});
it("API: the list of stopped months: the reason goes only with a client the person may work on now", async () => {
  const store = await nowViewer();
  const asked: unknown[] = [];
  const api = apiV1({ origin: BASE, caller: session, ...looks(store), stopped: async (_f: string, ids: string[], why: boolean) => (asked.push([ids, why]), []) } as unknown as ApiDeps);
  await api.handle(new Request(`${BASE}/api/v1/stopped`));
  expect(asked.filter((x) => (x as [string[], boolean])[1] && (x as [string[], boolean])[0].length)).toEqual([]);
});

async function pageWith(store: Awaited<ReturnType<typeof changing>>) {
  const did: string[] = [];
  const page = approvalPage({
    origin: BASE, caller: session, ...looks(store), linkSecret: LINK_SECRET, now: () => NOW.getTime(), confirmed: async () => ["key"],
    stepUp: { begin: async () => (did.push("begin"), { ok: true, options: {} }), finish: async () => ({ ok: true }) },
    document: async () => (did.push("document"), new Uint8Array([0x25, 0x50, 0x44, 0x46])), looked: async () => undefined, describe: async () => ({ title: "t", lines: [] }),
  } as unknown as ApprovalPageDeps);
  const post = (path: string, body: unknown) => page.handle(new Request(`${BASE}${path}`, { method: "POST", headers: { origin: BASE, "content-type": "application/json" }, body: JSON.stringify(body) }));
  return { did, page, post };
}
const link = () => signLink({ reviewerId: REVIEWER.userId, firmId: FIRM_A, clientId: CLIENT_1, month: MONTH, target: { kind: "batch" }, payloadHash: "h", expiresAt: NOW.getTime() + 1000 }, LINK_SECRET);
it.each<[string, (p: Awaited<ReturnType<typeof pageWith>>) => Promise<Response | null>]>([
  ["PAGE LINK: the approval page", async (p) => p.post("/approve/begin", { link: await link(), decision: "approve" })],
  ["PAGE RESUME: carrying a month on", (p) => p.post("/resume/begin", { clientId: CLIENT_1, month: MONTH })],
])("%s does not open for someone who is a viewer by now", async (_n, press) => {
  const p = await pageWith(await nowViewer());
  expect([(await press(p))!.status, p.did]).toEqual([403, []]);
});
it("PAGE DOCUMENT: a paper is not shown to someone who is the client's own contact by now", async () => {
  const p = await pageWith(await changing({ role: "client", theirs: true }, { role: "client", theirs: true }));
  const r = await p.page.handle(new Request(`${BASE}/approve/document?client=${CLIENT_1}&sha256=${"a".repeat(64)}`));
  expect([r!.status, p.did]).toEqual([403, []]);
});
it("the reviewer of this client still gets all of them", async () => {
  const p = await pageWith(await changing({ role: "reviewer", theirs: true }, { role: "reviewer", theirs: true }));
  expect((await p.post("/approve/begin", { link: await link(), decision: "approve" }))!.status).toBe(200);
  expect((await p.post("/resume/begin", { clientId: CLIENT_1, month: MONTH }))!.status).toBe(200);
  expect((await p.page.handle(new Request(`${BASE}/approve/document?client=${CLIENT_1}&sha256=${"a".repeat(64)}`)))!.status).toBe(200);
});

it("IMPORT: the brought-in month is not shown with a reviewer's button on two half rights", async () => {
  const seed = firmSeed(FIRM_A);
  // The other way round: a viewer with the client becomes a reviewer without it.
  const store = await changing({ role: "viewer", theirs: true }, { role: "reviewer", theirs: false });
  let began = 0;
  const withImport = new Proxy(store, { get: (t, n) => (n === "client" ? async () => ({ import: { month: MONTH, fingerprint: "sha256:x" } }) : n === "sourceConfirmed" ? async () => false : Reflect.get(t, n)) });
  const shown = await touchedImports({ store: withImport, confirmedKeys: async () => ["k"], stepUp: { begin: async () => (began++, { ok: true, options: {} }) } } as unknown as TouchedImportsDeps).show(REVIEWER, CLIENT_1);
  expect([shown?.cannotConfirm, began, seed.firmId]).toEqual(["not_a_reviewer", 0, FIRM_A]);
});

it("LIST: the clients a person may do something for are told by one look at each", async () => {
  expect(await clientsWhere(await changing(...DEMOTED), REVIEWER, "review_lessons")).toEqual([]);
  expect(await clientsWhere(await nowViewer(), REVIEWER, "review_lessons")).toEqual([]);
  const seen = await clientsWhere((await world()).store, REVIEWER, "review_lessons");
  expect(seen).toEqual(expect.arrayContaining([CLIENT_1, CLIENT_2]));
});

/** Our records as they are now: this person has another role with their client than the one the call began with. */
async function nowIs<S extends DoorStore>(store: S, role: "viewer" | "client", theirs = true): Promise<S> {
  const seed = firmSeed(FIRM_A);
  const people = [REVIEWER.userId, PREPARER.userId];
  await store.seed({ ...seed, members: seed.members.map((m) => (people.includes(m.userId) ? { ...m, roles: [role] } : m)), assignments: seed.assignments.filter((a) => theirs || !people.includes(a.userId)) });
  return store;
}

// A tool that has started asks again who it is talking to: the owner's kind of role sees totals only, and someone without the client no more than that.
const toolContext = (w: Awaited<ReturnType<typeof world>>) =>
  ({ ...w, caller: AI, speaker: REVIEWER as Caller, rulebookVersion: "x", linkSecret: LINK_SECRET, now: () => NOW, documents: async () => [], approvals: { open: async () => undefined, latest: async () => null, forProposal: async () => null }, clean: testClean, attempt: { id: "a", resumed: false } }) as unknown as ToolContext;
it("TOOL BOOKS: customers' names are not told to someone who is no longer this client's, whatever their role", async () => {
  const w = await world();
  const seed = firmSeed(FIRM_A);
  await w.store.seed({ ...seed, assignments: seed.assignments.filter((a) => a.userId !== REVIEWER.userId) });
  const r = await askBooksTool.run(toolContext(w), { clientId: CLIENT_1, ask: "customers_owe", from: MONTH, to: MONTH, account: null, supplier: null, compareWith: null });
  expect(r.text).toBe("You are not assigned to this client.");
});
it("TOOL MONTH: the same for the month's list: totals only, no role of theirs, no approval link", async () => {
  const w = await world();
  const seed = firmSeed(FIRM_A);
  await w.store.seed({ ...seed, assignments: seed.assignments.filter((a) => a.userId !== REVIEWER.userId) });
  const r = (await whatNeedsMeTool.run(toolContext(w), { clientId: CLIENT_1, month: MONTH })) as { month?: { totalsOnly: boolean; roles: string[] } };
  expect([r.month?.totalsOnly, r.month?.roles]).toEqual([true, []]);
});
it("TOOL ANSWER: an answer moves no line for someone who is no longer this client's", async () => {
  const w = await world();
  const seed = firmSeed(FIRM_A);
  await w.store.seed({ ...seed, assignments: seed.assignments.filter((a) => a.userId !== REVIEWER.userId) });
  const r = await answerQuestionTool.run(toolContext(w), { clientId: CLIENT_1, month: MONTH, questionId: "line:L1", answer: "Fuel", moveTo: { account: "51100", sha256: "a".repeat(64) } } as never);
  expect(r.text).toContain("may ask for a line to be moved");
});

const M = { clientId: CLIENT_1, month: MONTH };
it("CONNECTOR JOB: how a month stands is not told to someone who is the client's own contact by now", async () => {
  const f = await longWorkFirm();
  f.months.rows.set(`${CLIENT_1}:${MONTH}`, { state: "started", startedAt: NOW.toISOString() });
  const ask = async () => (await f.ask(REVIEWER, "tools/call", { name: "get_job_status", arguments: { jobId: workflowIdFor({ firmId: FIRM_A, ...M }) } })).result;
  expect((await ask()).isError).toBeFalsy();
  await nowIs(f.store, "client");
  expect((await ask()).isError).toBe(true);
});
it("CONNECTOR START: someone who is a viewer by now is refused, not asked whether they are sure", async () => {
  const f = await longWorkFirm();
  await nowIs(f.store, "viewer");
  const r = (await rpc(f.connection(PREPARER), "tools/call", { name: "start_month", arguments: M })).result;
  expect([r.resultType === "input_required", r.isError, f.months.started]).toEqual([false, true, []]);
});
it("CONNECTOR EVENTS: a month that waits for the reviewer is not told to someone who is a viewer by now", async () => {
  const f = await longWorkFirm();
  const poll = async (cursor: unknown) => (await f.ask(REVIEWER, "events/poll", { name: "close.ready_to_approve", arguments: {}, cursor })).result;
  const start = (await poll(null)).cursor;
  change(f.months, FIRM_A, CLIENT_1, MONTH, "waiting_approval", "2026-12-05T08:10:00.000Z");
  expect((await poll(start)).events).toHaveLength(1);
  await nowIs(f.store, "viewer");
  expect((await poll(start)).events).toEqual([]);
});
it("DASHBOARD: the clients on it are the ones the person has as staff, read together", async () => {
  const w = await world();
  const store = { ...(await nowIs(w.store, "client")), member: async () => ({ roles: ["reviewer" as const], kind: "human" as const }) };
  const r = await showDashboardTool.run({ person: REVIEWER, store, reads: {} as never }, { parts: [{ part: "waiting", clients: null } as never] });
  expect(r.text).toContain("You have no client assigned yet");
});

// Assumed by Claude: "by now" is made by changing our records between two looks; no test waits for a real second person.
