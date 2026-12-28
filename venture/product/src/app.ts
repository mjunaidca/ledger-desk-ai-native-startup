// The customer door, wired into the Worker (step 20, stage 8): sign-in (Better Auth at /api/auth/*),
// the approval page (/approve, /resume), the small API (/api/v1/*) and the two channels (/channels/*).
//
// It is on only when every core setting is there: both databases (Hyperdrive), the two secrets and the
// product's own https origin. Without them the Worker answers 404 on these paths, as it did before step 20,
// so a half-set-up Worker never signs anyone in with a placeholder secret. Each channel is on only with
// all of its own settings, the evidence bucket and speech to text: a file is kept, and a voice note's
// words saved, before anything else happens to a message.
//
// Each request gets its own connections, closed when it is answered. Nothing here decides who may do
// what: the tenant module, the role table, the door and the coordinator do, as tested in their own files.
import { holdingCheck } from "./prepare/reclassify";
import { keepSentFile } from "./deletion/conversation-files";
import { evidenceKey, evidenceKeyOrNull } from "./platform/evidence-key";
import { papersFor } from "./month/paper-questions";
import type { FirmCoordinator } from "./month/coordinator";
import { addSampleClient, sampleMonth } from "./sample/add";
import { apiV1 } from "./api/v1";
import { describeLink, unsentEntries } from "./approval/describe";
import { approvalPage } from "./approval/page";
import { createAuth, type LedgerAuth } from "./auth/auth";
import { keptOne, requestPool, requestScope } from "./auth/shared-auth";
import { betterAuthChallenges, betterAuthPasskeys, createStepUp } from "./auth/step-up";
import { ownersFrom } from "./auth/invite-only";
import { confirmedPasskeys, reviewerConfirmation } from "./auth/reviewer-check";
import { clientsWhere } from "./auth/clients-where";
import { roleWords } from "./auth/roles";
import { resolveCaller, sessionIdOf } from "./auth/tenant";
import { connectorRoute } from "./mcp/route";
import { connectRuleFrom } from "./auth/connect-rule";
import { skillStore } from "./skills/store";
import { clientDocumentVia, receiveVia } from "./channels/client-document";
import { handleInbound } from "./channels/handle";
import type { Channel } from "./channels/inbound";
import { touchedLinking } from "./channels/link-touch";
import { myLinks, unlinkMine } from "./channels/links";
import { postgresChannelStore } from "./channels/postgres-store";
import { channelRoutes } from "./channels/routes";
import { type AuthPool, authPoolOver } from "./db/auth-connection";
import { type Meter, recordsOver } from "./db/records-connection";
import { filesOfStayingFirms } from "./deletion/open-saves";
import { quickbooksPages, withQuickbooks } from "./dsor/adapters/quickbooks/in-worker";
import { clientsOn, unfinishedEntries } from "./dsor/unfinished";
import { chooseAdapter, nativeLedgerAdapter } from "./dsor/adapters";
import { voiceToWords } from "./platform/gateway";
import { telegramConnect, telegramMedia, telegramSend, whatsappMedia, whatsappSend } from "./dsor/adapters/channels/messaging";
import { createDoor } from "./dsor/door";
import { touchedImports } from "./import/touched";
import { challengeAnswer, mayBringBooks, openSignUpFrom } from "./auth/open-sign-up";
import { postgresKeyStore, recordsStore } from "./platform/postgres-api-keys";
import { type Asked, checkedChat } from "./privacy/chat";
import { cleaner } from "./privacy/clean";
import { filterFrom } from "./privacy/filter";
import { postgresFeedback } from "./feedback/postgres-feedback";
import { lessonsFor, suggesterIn } from "./learning/in-worker";
import { signOff } from "./learning/signoff";
import { searchIn } from "./search/in-worker";
import { maskingFor } from "./search/masking";
import { olderWork, receiveDocument, startIngest } from "./search/upload";
import type { AccountBalance, Caller } from "./dsor/types";
import { billingApi } from "./api/billing";
import { lessonsApi } from "./api/lessons";
import { quickbooksApi } from "./api/quickbooks";
import { unsettledApi } from "./api/unsettled";
import { skillsApi } from "./api/skills";
import { operationsApi } from "./api/operations";
import { isOurFirm } from "./operations/in-worker";
import { billingOn, mayBill } from "./billing/in-worker";
import { billingStore } from "./billing/store";
import { companyApi } from "./api/company";
import { controlsApi } from "./api/controls";
import { accessReviews, activityLog, type Noted, notedFile } from "./controls/records";
import { publicApi } from "./api/public";
import { extraLines, type LineParts } from "./mcp/lines";
import type { Connection } from "./mcp/server";
import { apiKeys } from "./platform/api-keys";
import { KEY_USER, keyPerson } from "./platform/key-caller";
import type { MonthKey } from "./month/contract";
import { matterIdFor } from "./month/ids";
import { startMonthAs, startMonthIn } from "./month/start";
import { opensOn } from "./month/opens-on";
import { stoppedMonths } from "./month/stopped";
import { briefOrNull } from "./ssor/case-file";
import { postgresCaseFile } from "./ssor/postgres-case-file";
import { newestOver, transitionsOver } from "./mcp/transitions";
import { hooksOf, readyHooksOf } from "./mcp/deliver-in";
import { dropHooksOf, webhooksOn } from "./mcp/webhooks";
import { admittedRules } from "./rules/admitted";
import type { CloseReply } from "./worker/contract";

// The Worker's own fetch, called as a plain function. Cloudflare refuses fetch called as a method of
// another object ("Illegal invocation"), which is how the channel adapters call it (c.fetch(...)).
// Found live on staging, 14 December 2026: connecting Telegram answered 502 with that error.
export const outboundFetch: typeof fetch = (input, init) => fetch(input, init);

type Handler = { handle(request: Request): Promise<Response | null> };

/** The five settings without which none of the door is served. */
export const CORE_SETTINGS = ["AUTH_DB", "RECORDS_DB", "BETTER_AUTH_SECRET", "LINK_SECRET", "APP_ORIGIN"] as const;
/** A secret shorter than this is a placeholder, not a secret. */
const MIN_SECRET = 32;
/** Calls a company key may make in one minute (docs/platform-policy.md section 5). */
const KEY_CALLS_A_MINUTE = 60;
/** The WhatsApp Graph API version, a setting (the founder's pick D, 14 December 2026). */
const DEFAULT_GRAPH_VERSION = "v27.0";

/** Sign-in's own routes go to Better Auth; every other path to the one part that owns it, or to nobody. */
export function composeApp(p: { auth: { handler(request: Request): Promise<Response> }; connector?: Handler; api: Handler; page: Handler; channels?: Handler }): Handler {
  return {
    async handle(request) {
      const path = new URL(request.url).pathname;
      // An AI app reads where to sign in under /.well-known/ (step 21); Better Auth writes those pages.
      if (path.startsWith("/api/auth/") || path.startsWith("/.well-known/oauth-") || path.startsWith("/.well-known/openid-configuration")) return p.auth.handler(request);
      for (const part of [p.connector, p.api, p.page, p.channels]) {
        const res = part ? await part.handle(request) : null;
        if (res) return res;
      }
      return null;
    },
  };
}

const set = (v: unknown): v is string => typeof v === "string" && v.length > 0;

/** Which channels have every setting they need. Both also need the evidence bucket and speech to text. */
export function channelsOn(env: Env): Record<Channel, boolean> {
  const common = Boolean(env.EVIDENCE) && Boolean(env.AI);
  return {
    whatsapp: common && [env.WHATSAPP_TOKEN, env.WHATSAPP_PHONE_NUMBER_ID, env.WHATSAPP_APP_SECRET, env.WHATSAPP_VERIFY_TOKEN].every(set),
    telegram: common && [env.TELEGRAM_BOT_TOKEN, env.TELEGRAM_SECRET].every(set),
  };
}

/** The product's own origin, only as plain https with no path or user; a passkey is bound to it. */
function originOf(v: unknown): string | null {
  if (!set(v)) return null;
  try {
    const u = new URL(v);
    if (u.protocol !== "https:" || u.username || u.password || (u.pathname !== "/" && u.pathname !== "") || u.search || u.hash || v.replace(/\/$/, "") !== u.origin) return null;
    return u.origin;
  } catch {
    return null;
  }
}

type Coordinator = ReturnType<Env["COORDINATOR"]["get"]>;

// Step 26 (the founder's "Fix now; stay Free, park 4", 19 December 2026): Better Auth is built once per copy of the
// Worker, not on every request (src/auth/shared-auth.ts). Each request still opens and ends its own connection, which
// the kept Better Auth reaches only through the request it is answering.
const authScope = requestScope<{ pool: AuthPool; env: Env }>("Sign-in's database");
const keptAuth = keptOne<LedgerAuth>({ ready: (auth) => auth.$context, waitMs: 5_000 });
type Chat = { askAsIn(person: Caller, key: MonthKey, input: Asked): Promise<CloseReply> };

export function appFromEnv(env: Env, ctx: { waitUntil(p: Promise<unknown>): void }): Handler | null {
  const origin = originOf(env.APP_ORIGIN);
  if (!env.AUTH_DB || !env.RECORDS_DB || !origin) return null;
  if (!set(env.BETTER_AUTH_SECRET) || env.BETTER_AUTH_SECRET.length < MIN_SECRET) return null;
  if (!set(env.LINK_SECRET) || env.LINK_SECRET.length < MIN_SECRET) return null;
  const authUrl = env.AUTH_DB.connectionString;
  const recordsUrl = env.RECORDS_DB.connectionString;
  const authSecret = env.BETTER_AUTH_SECRET;
  const secretBefore = set(env.BETTER_AUTH_SECRET_BEFORE) ? env.BETTER_AUTH_SECRET_BEFORE : undefined;
  const linkSecret = env.LINK_SECRET;
  const on = channelsOn(env);
  // What the kept Better Auth was built with. Another secret, origin or owner list builds a new one.
  const openSignUp = openSignUpFrom(env, ownersFrom(env.FIRM_OWNERS));
  const authSettings = JSON.stringify([origin, authSecret, secretBefore ?? "", env.FIRM_OWNERS ?? "", openSignUp.on]);
  const buildAuth = (): LedgerAuth =>
    createAuth({
      database: requestPool(authScope, (s) => s.pool) as never,
      secret: authSecret,
      secretBefore,
      baseURL: origin,
      firmOwners: ownersFrom(env.FIRM_OWNERS),
      openSignUp,
      // Step 33: over sign-in's own connection, whose role may write only these two kinds.
      asked: async (i) => void (await authScope.current().pool.query("SELECT activity_asked($1, $2, $3, $4)", [i.firmId, i.who, i.what, i.memberId])),
      connectRule: async (firmId) => connectRuleFrom((await authScope.current().pool.query("SELECT connect_rule_of($1) AS roles", [firmId])).rows[0]?.roles),
      // The env of the request that ends the connection, never of the one that built Better Auth.
      stopNotices: (firmId, userId) => {
        const e = authScope.current().env;
        return dropHooksOf(hooksOf(e.COORDINATOR.get(e.COORDINATOR.idFromName(`firm:${firmId}`))), firmId, userId);
      },
    });

  const answer: Handler = {
    async handle(request) {
      // Opened for this request only, and closed once it is answered (or after, for work the channels finish later).
      const authDb = authScope.current().pool;
      // Counts what the request's connections do, for the status board's log line.
      const meter: Meter = { transactions: 0, queries: 0, ms: 0, connections: 0 };
      const records = recordsOver(recordsUrl, meter);
      // Step 30: every file a request keeps is written through this, so none can land behind a firm's deletion.
      const evidence = env.EVIDENCE && filesOfStayingFirms(records, env.EVIDENCE);
      let later: Promise<unknown> | undefined;
      let lines: ReturnType<typeof extraLines> | undefined;
      try {
        const auth: LedgerAuth = await keptAuth.get(authSettings, buildAuth);
        const store = recordsStore(records);
        const caller = (headers: Headers) => resolveCaller(auth, headers, store);
        const activity = activityLog(records);
        // Pausing or stopping the work is never held up by the log: it is done first, and a failure to keep it is told to us.
        const noteAfter = (firmId: string, n: Noted) => activity.note(firmId, n).catch(() => console.error(JSON.stringify({ event: "activity_not_kept", what: n.what })));
        const coordinator = (firmId: string): Coordinator => env.COORDINATOR.get(env.COORDINATOR.idFromName(`firm:${firmId}`));
        // Step 43: approved lessons, for a question about a line.
        const lessons = suggesterIn(env, records, (firmId) => coordinator(firmId));
        // A conversation is about one client's month; the worker binds it to that desk on first use (askAsIn).
        // Step 30: the firm's coordinator notes each conversation first, so a firm that leaves can have every one deleted.
        const chat = async (person: Caller, desk: { clientId: string; month: string }, conversation: string, input: Asked) => {
          await env.COORDINATOR.get(env.COORDINATOR.idFromName(`firm:${person.firmId}`)).noteConversation(person.firmId, conversation);
          return (env.CLOSE_WORKER.get(env.CLOSE_WORKER.idFromName(conversation)) as unknown as Chat).askAsIn(person, { firmId: person.firmId, ...desk }, input);
        };
        // Step 31: what a person types is checked before it goes to the worker (docs/personal-data-flows.md).
        const clean = cleaner(filterFrom(env));
        const cleanForPhone = cleaner(filterFrom(env, { phone: true }));
        const channels = postgresChannelStore(records);

        const wa = on.whatsapp ? { token: env.WHATSAPP_TOKEN!, phoneNumberId: env.WHATSAPP_PHONE_NUMBER_ID!, version: env.WHATSAPP_GRAPH_VERSION || DEFAULT_GRAPH_VERSION, fetch: outboundFetch } : null;
        const tg = on.telegram ? { token: env.TELEGRAM_BOT_TOKEN!, fetch: outboundFetch } : null;
        const off = (channel: Channel) => new Error(`${channel} is not set up on this Worker.`);
        const sendOn = async (channel: Channel, to: string, text: string): Promise<void> => {
          if (channel === "whatsapp" && wa) return whatsappSend(wa)(to, text);
          if (channel === "telegram" && tg) return telegramSend(tg)(to, text);
          throw off(channel);
        };

        const passkeys = betterAuthPasskeys(auth);
        const stepUp = createStepUp({ rpID: new URL(origin).hostname, origin, passkeys, challenges: betterAuthChallenges(auth), now: () => new Date() });
        const linking = touchedLinking({ store: channels, send: sendOn, appOrigin: origin, passkeys, stepUp, now: () => Date.now() });

        const mayBring = (firmId: string) => mayBringBooks(auth, openSignUp, firmId);
        const api = apiV1({
          origin,
          caller,
          memberFor: store.memberFor,
          myClients: async (firmId, userId) => {
            const rows = await records.tx(firmId, (q) => q("SELECT client_id FROM door_assignments WHERE firm_id = $1 AND user_id = $2 ORDER BY client_id", [firmId, userId]));
            return rows.map((r) => String(r.client_id));
          },
          opensOn: (firmId, clientId) => opensOn({ now: () => new Date(), caseFile: postgresCaseFile(records), broughtIn: async (f, c) => (await store.client(f, c))?.import?.month }, firmId, clientId),
          stopped: (firmId, clientIds, withReason) => stoppedMonths({ now: () => new Date(), caseFile: postgresCaseFile(records) }, firmId, clientIds, withReason),
          coordinator: (firmId) => {
            const co = coordinator(firmId);
            return { brief: (key: MonthKey) => co.brief(key), openPages: (key: MonthKey) => co.openPages(key), stop: async (by: string) => { await co.stop(by); await noteAfter(firmId, { who: by, what: "stopped" }); }, resume: async (by: string) => { await co.resume(by); await noteAfter(firmId, { who: by, what: "worker_changed", about: "stop switch off, the work goes on" }); }, status: () => co.status() };
          },
          start: (person, clientId, month) => startMonthAs({ store, start: (key, by) => startMonthIn(env, key, by) }, person, clientId, month),
          mayBring,
          previewChannel: linking.preview,
          confirmChannel: linking.confirm,
          myChannels: (person) => myLinks(channels, person),
          unlinkChannel: (person, id) => unlinkMine(channels, person, id),
          chat: checkedChat(clean, chat),
          // Step 26: a client's month brought in as one package. The door below is made before any request reaches this.
          // Step 32: a client's document for the search: the file kept first, then the Workflow. The firm is the session's.
          addDocument: async (caller, clientId, upload) => {
            const ingest = env.DOCUMENT_INGEST;
            if (!evidence || !ingest) return { ok: false, status: 503, say: "Documents can't be taken here. Nothing was kept." };
            return receiveDocument(
              {
                privacy: maskingFor(env),
                mayStart: () => coordinator(caller.firmId).mayStart(),
                now: () => new Date(),
                keep: async (name, text, meta) => void (await evidence.put(name, text, { httpMetadata: { contentType: "text/plain; charset=utf-8" }, customMetadata: meta })),
                olderWork: (id) => olderWork(ingest, id),
                start: async (id, params) => startIngest(ingest, id, params),
              },
              { firmId: caller.firmId, clientId, by: caller.userId },
              upload,
            );
          },
          imports: touchedImports({
            door: { importMonth: (person, req) => door.importMonth(person, req), confirmSource: (person, req) => door.confirmSource(person, req) },
            store,
            stepUp,
            confirmedKeys: (firmId, userId) => confirmedPasskeys(auth, firmId, userId),
            keep: async (firmId, clientId, files) => {
              if (!evidence) throw new Error("No evidence store is bound on this Worker.");
              for (const f of files) {
                await evidence.put(evidenceKey(firmId, clientId, `imports/${f.sha256}`), f.text, { httpMetadata: { contentType: "text/csv" }, customMetadata: { name: f.name } });
              }
            },
          }),
        });

        const page = approvalPage({
          origin,
          caller,
          stepUp,
          linkSecret,
          now: () => Date.now(),
          memberFor: store.memberFor,
          confirmed: (firmId, userId) => confirmedPasskeys(auth, firmId, userId),
          // Step 24 (founder's decision, 18 December 2026): a self-confirmed reviewer's press carries the mark to the month.
          confirmation: (firmId, userId) => reviewerConfirmation(auth, firmId, userId),
          follow: (firmId, token, decision, marks) => (marks ? coordinator(firmId).followLink(token, decision, marks) : coordinator(firmId).followLink(token, decision)),
          rejectEntry: (firmId, token, entry, why, marks) => (marks ? coordinator(firmId).rejectEntry(token, entry, why, marks) : coordinator(firmId).rejectEntry(token, entry, why)),
          resume: (firmId, month, by) => coordinator(firmId).resumeMonth({ firmId, ...month }, by),
          unsent: async (firmId, clientId, month) => unsentEntries(await store.proposalsFor(firmId, clientId, month)),
          stillOpen: async (firmId, month, token) => (await coordinator(firmId).openPages({ firmId, ...month })).some((p) => p.token === token),
          // Only a document this client of this firm received; its file is found by the session's firm, never by the address alone.
          document: async (firmId, clientId, sha256) => {
            if (!(await store.receivedDocument(firmId, clientId, sha256))) return null;
            const key = evidenceKeyOrNull(firmId, clientId, sha256);
            const kept = key ? await env.EVIDENCE?.get(key) : null;
            return kept ? new Uint8Array(await kept.arrayBuffer()) : null;
          },
          looked: (firmId, userId, clientId, sha256) => activity.note(firmId, { who: userId, what: "opened_document", clientId, about: sha256 }),
          // What the reviewer decides, read from the month's own records (stage 8k): balances, breaks left out, entries and the AI preparer's words.
          describe: async (firmId, c, token) => {
            const key = { firmId, clientId: c.clientId, month: c.month };
            const [workpapers, proposals, caseRecords] = [
              await store.workpapersFor(firmId, c.clientId, c.month),
              await store.proposalsFor(firmId, c.clientId, c.month),
              await postgresCaseFile(records).records(firmId, matterIdFor(key)),
            ];
            const said = caseRecords.map((r) => r.body as { step?: string; said?: unknown }).findLast((b) => b?.step === "prepare-entries" && typeof b.said === "string")?.said as string | undefined;
            // Step 24 (F-20): the documents behind the entries, who sent each, and the accounts' names, read as this reviewer.
            // Step 24 (founder's decision, 18 December 2026): the person who reported each entry is named the same way, by
            // the session's own firm: "Name (roles)", or "someone no longer in the firm" for a person removed since.
            const { adapter } = await auth.$context;
            const senders = new Map<string, string>();
            const kept = await store.documentsFor(firmId, c.clientId);
            const reportedBy = proposals.flatMap((p) => (p.reportedBy !== undefined ? [p.reportedBy] : []));
            const software = new Map(reportedBy.some((id) => id.startsWith(KEY_USER)) ? (await keys.names(firmId)).map((k) => [`${KEY_USER}${k.id}`, `the firm's own software (key "${k.name}")`]) : []);
            for (const id of new Set([...kept.flatMap((d) => (d.sentBy ? [d.sentBy] : [])), ...reportedBy])) {
              if (id.startsWith(KEY_USER)) {
                senders.set(id, software.get(id) ?? "the firm's own software");
                continue;
              }
              const member = await store.member(firmId, id);
              const user = member?.kind === "human" ? await adapter.findOne<{ name: string }>({ model: "user", where: [{ field: "id", value: id }] }) : null;
              senders.set(id, user && member ? `${user.name} (${roleWords(member.roles)})` : member?.kind === "ai" ? "the AI preparer, from a message" : "someone no longer in the firm");
            }
            const reporters = Object.fromEntries(reportedBy.map((id) => [id, senders.get(id)!]));
            const books = await door.read({ userId: c.reviewerId, firmId, roles: ["reviewer"], kind: "human" }, { clientId: c.clientId, month: c.month, what: "trial_balance" });
            const accounts = books.ok ? Object.fromEntries((books.value.data as AccountBalance[]).map((a) => [a.account, a.name])) : {};
            // The founder's decision (18 December 2026): a holding account with an open question is not signed; the page shows the questions.
            const check = await holdingCheck({ door, store, ...(lessons ? { suggest: lessons } : {}) }, { userId: c.reviewerId, firmId, roles: ["reviewer"], kind: "human" }, { clientId: c.clientId, month: c.month });
            const holding = { openQuestions: check.questions, held: [...check.held], notEmpty: check.notEmpty, ...(check.notChecked ? { holdingNotChecked: check.notChecked } : {}) };
            // 28 December 2026: the same read as the month makes before it takes a signature.
            const papers = await papersFor(store, { firmId, clientId: c.clientId, month: c.month });
            // Codex, 25 December 2026, finding 2: the page lists what this very link was made for, never all that waits now.
            const linked = (await coordinator(firmId).linkItems(token)) ?? {};
            return describeLink(c, { linked, workpapers, proposals, accounts, ...holding, papers, reporters, documents: kept.map((d) => ({ documentId: d.documentId, name: d.name, sha256: d.sha256, from: d.sentBy ? senders.get(d.sentBy)! : null })), ...(said !== undefined ? { said } : {}) });
          },
        });

        // The door for a call that reaches the books from outside our own chat: a channel's document or an AI app's tool.
        const doorOver: LineParts["door"] = (kept, sql) => createDoor({
          store: kept,
          adapterFor: withQuickbooks(env, sql, chooseAdapter({ "native-postgres": () => nativeLedgerAdapter(sql.ledger) })),
          rules: admittedRules(),
          linkSecret,
          now: () => new Date(),
        });
        const door = doorOver(store, records);
        // The status board reads up to three clients side by side, each over its own connection (src/mcp/lines.ts).
        lines = extraLines(recordsUrl, { store: recordsStore, door: doorOver, suggest: (sql) => suggesterIn(env, sql, (firmId) => coordinator(firmId)) }, (url) => recordsOver(url, meter));
        const { open } = lines;

        // One way into the shared tools for everyone outside our own chat: a person's AI app (step 21), and a firm's own
        // software (step 29). The records answer for a key as they do for a person (src/platform/key-caller.ts).
        const connectionFor = (person: Caller, stands?: () => Promise<boolean>): Connection => ({
        beside: open,
        // Step 24, item 5: the firm's own name, read from sign-in's records for the person's own firm.
        firmName: async () => (await (await auth.$context).adapter.findOne<{ name: string }>({ model: "organization", where: [{ field: "id", value: person.firmId }] }))?.name ?? null,
        person, ...(stands ? { stands } : {}), store, door, linkSecret, origin,
        rulebookVersion: admittedRules().version,
        now: () => new Date(),
        desk: (clientId, month) => {
          const co = coordinator(person.firmId);
          return {
            about: { firmId: person.firmId, clientId, month },
            desk: { openLink: (key, id) => co.openLink(key, id), openPages: (key) => co.openPages(key), decidedPages: (key) => co.decidedPages(key), monthPages: (key, userId) => co.monthPages(key, userId), brief: (key) => co.brief(key), takesEntries: (key) => co.takesEntries(key), entryArrived: (key, id, cause) => co.entryArrived(key, id, cause) },
          };
        },
        file: notedFile(person.firmId, activity.note, async (clientId, sha256) => {
          const key = evidenceKeyOrNull(person.firmId, clientId, sha256);
          const kept = key ? await env.EVIDENCE?.get(key) : null;
          return kept ? new Uint8Array(await kept.arrayBuffer()) : null;
        }),
        startMonth: (clientId, month) => startMonthAs({ store, start: (key, by) => startMonthIn(env, key, by) }, person, clientId, month),
        billing: (clientId, month) => mayBill(env, records, { firmId: person.firmId, clientId, month }, "ask"),
        // Step 23: the month's row in the case file is the task's status. Read in the person's own firm.
        matter: async (clientId, month) => {
          const m = await postgresCaseFile(records).matter({ firmId: person.firmId, clientId, month });
          return m ? { state: m.state, startedAt: m.startedAt } : null;
        },
        brief: (clientId, month) => briefOrNull(postgresCaseFile(records), { firmId: person.firmId, clientId, month }),
        meter,
        // Step 23: events from the case file's month changes, and webhook subscriptions in the firm's coordinator.
        transitions: transitionsOver(records, person.firmId),
        hooks: hooksOf(coordinator(person.firmId)),
        webhooks: webhooksOn(env),
        fetch: (url, init) => outboundFetch(url, init),
        log: (line) => console.log(JSON.stringify(line)),
        // Step 25: each tool call is one job in the firm's usage rows, kept by the person's own firm's coordinator.
        usage: (u) => coordinator(person.firmId).recordUsage(person.firmId, u),
        // Step 26, item 3: feedback items, each in the transaction's firm, which is the signed-in person's own.
        feedback: postgresFeedback(records),
        clean,
        // Step 32: search by meaning; the walls are set to the firm and client of each call.
        search: searchIn(env, records, (firmId) => coordinator(firmId)),
        ...(lessons ? { suggest: lessons } : {}),
        skills: skillStore(records),
        // Step 22: the firm is the person's own (the transaction's), the person is the signed-in one.
        sampleMonth: (clientId) => sampleMonth(records, person.firmId, clientId),
        addSample: async (which) => {
          const r = await addSampleClient(records, person.firmId, person.userId, new Date(), which);
          // Step 24: the second sample's made-up receipt, kept where every received document is kept; put again on each press (Codex finding 1).
          if (r.ok && r.receipt) await evidence?.put(evidenceKey(person.firmId, r.clientId, r.receipt.sha256), r.receipt.text, { httpMetadata: { contentType: r.receipt.mediaType } });
          return r;
        },
        // Step 22: a reviewer's marks, in the firm's own coordinator; the firm is the object's own name.
        drafts: {
          get: (firmId, userId, clientId, month) => (coordinator(firmId) as unknown as FirmCoordinator).draftGet(firmId, userId, clientId, month),
          change: (firmId, userId, clientId, month, change, waiting) => (coordinator(firmId) as unknown as FirmCoordinator).draftChange(firmId, userId, clientId, month, change, waiting),
        },
        });
        // Step 21: the same seven tools, for a person who signed in through Claude, ChatGPT or another AI app.
        const connector = connectorRoute({ auth, store, connection: connectionFor });

        // Step 29: company keys for a firm's own software (docs/platform-policy.md section 5). The calls of each key are
        // counted in its own firm's coordinator.
        const keys = apiKeys(postgresKeyStore(records, (firmId, id, minute) => coordinator(firmId).countKeyCall(firmId, id, minute)), () => Date.now(), KEY_CALLS_A_MINUTE);
        const software = publicApi({
          check: keys.check,
          brief: (key) => coordinator(key.firmId).brief(key),
          connection: (use) => connectionFor(keyPerson(use)),
        });
        const company = companyApi({
          origin,
          caller,
          keys,
          clients: async (firmId) => (await records.tx(firmId, (q) => q("SELECT client_id FROM door_clients WHERE firm_id = $1 ORDER BY client_id", [firmId]))).map((r) => String(r.client_id)),
          stepUp,
          webhooks: webhooksOn(env),
          hooks: (firmId) => {
            const hooks = readyHooksOf(coordinator(firmId));
            return { list: () => hooks.list(firmId), put: (h) => hooks.put(firmId, h), drop: (id) => hooks.drop(firmId, id) };
          },
          newest: newestOver(records),
          fetch: (url, init) => outboundFetch(url, init),
          now: () => Date.now(),
          // Step 33: an address is added only once that is kept. Removing one only takes access away, so it never waits.
          noted: (firmId, who, what, about) => (what === "webhook_added" ? activity.note : noteAfter)(firmId, { who, what, about }),
          worker: (firmId) => ({ states: () => coordinator(firmId).workerStates(), set: async (by, state, place) => {
            const r = await coordinator(firmId).setWorker(by, state, place);
            if (r.allow) await noteAfter(firmId, { who: by, what: "worker_changed", about: `${place ?? "all"}: ${state}` });
            return r;
          } }),
        });
        // Step 33: the owner's activity log and access list. Names come from sign-in, for the people in the answer only.
        const controls = controlsApi({
          origin,
          caller,
          log: activity,
          reviews: accessReviews(records),
          names: async (_firmId, ids) => {
            if (!ids.length) return {};
            const users = await (await auth.$context).adapter.findMany<{ id: string; name: string }>({ model: "user", where: [{ field: "id", value: ids, operator: "in" }], limit: ids.length });
            return Object.fromEntries(users.map((u) => [u.id, u.name]));
          },
        });
        // Step 37: the owner's billing page. The bill goes to the address the owner signs in with.
        const billing = billingApi({
          origin,
          on: billingOn(env),
          caller,
          store: billingStore(records),
          emailOf: async (id) => (await (await auth.$context).adapter.findOne<{ email: string }>({ model: "user", where: [{ field: "id", value: id }] }))?.email ?? null,
          now: () => new Date(),
        });
        // Step 39: the owner approves the firm's skills and chooses who may connect an AI app.
        // Step 46: our own company's cases, for our own firm's people only.
        const operations = operationsApi({ origin, caller, stepUp, isOurFirm: async (firmId) => isOurFirm(env, firmId) && (await coordinator(firmId).operationOurs(firmId)).ok, desk: (firmId) => ({ cases: () => coordinator(firmId).operationCases(firmId), filed: () => coordinator(firmId).operationFiled(firmId), faults: () => coordinator(firmId).operationFaults(firmId), answer: (userId, n, answer) => coordinator(firmId).operationAnswer(firmId, userId, n, answer) }) });
        const skills = skillsApi({ origin, caller, store: skillStore(records), stepUp, clients: async (firmId, userId, all) => (all ? (await records.tx(firmId, (q) => q("SELECT client_id FROM door_clients WHERE firm_id = $1 ORDER BY client_id", [firmId]))).map((r) => String(r.client_id)) : store.clientsOf(firmId, userId)) });
        // Step 44: a reviewer approves the lessons the worker proposed, and says which release of them the firm's jobs get.
        const lessonsPage = lessonsApi({ origin, caller, clientsOf: (firmId, userId) => clientsWhere(store, { firmId, userId }, "review_lessons"), confirmedKeys: (firmId, userId) => confirmedPasskeys(auth, firmId, userId), stepUp, signOff: async (headers, o) => {
          const session = await sessionIdOf(auth, headers);
          if (!session) throw new Error("SIGNOFF_NOBODY: there is no session.");
          return signOff((text, params) => authDb.query(text, params), { sessionId: session, ...o });
        }, ...lessonsFor(env, records, (firmId) => coordinator(firmId)) });
        // Step 45: a client's own QuickBooks, connected by the owner, and the entries we lost sight of there, answered by the reviewer.
        const connect = quickbooksPages(env, records, betterAuthChallenges(auth));
        const unfinished = (firmId: string, clientIds: string[]) => unfinishedEntries(records, firmId, clientIds);
        const quickbooks = quickbooksApi({ origin, caller, part: connect, clients: (firmId) => clientsOn(records, firmId, "quickbooks-online"), unfinished, stepUp });
        const unsettled = unsettledApi({
          origin, on: connect !== null, caller, unfinished, confirmedKeys: (firmId, userId) => confirmedPasskeys(auth, firmId, userId), stepUp, door,
          clients: async (firmId, userId) => {
            const [mine, there] = await Promise.all([clientsWhere(store, { firmId, userId }, "settle_by_hand"), clientsOn(records, firmId, "quickbooks-online")]);
            return mine.filter((c) => there.includes(c));
          },
        });
        const allApi: Handler = { handle: async (request) => (await software.handle(request)) ?? (await company.handle(request)) ?? (await controls.handle(request)) ?? (await billing.handle(request)) ?? (await skills.handle(request)) ?? (await lessonsPage.handle(request)) ?? (await operations.handle(request)) ?? (await quickbooks.handle(request)) ?? (await unsettled.handle(request)) ?? api.handle(request) };

        let routes: Handler | undefined;
        if (on.whatsapp || on.telegram) {
          const inner = channelRoutes({
            whatsappAppSecret: on.whatsapp ? env.WHATSAPP_APP_SECRET! : "",
            whatsappVerifyToken: on.whatsapp ? env.WHATSAPP_VERIFY_TOKEN! : "",
            telegramSecret: on.telegram ? env.TELEGRAM_SECRET! : "",
            ...(tg ? { connectTelegram: () => telegramConnect(tg)(`${origin}/channels/telegram`, env.TELEGRAM_SECRET!) } : {}),
            waitUntil: (p) => {
              later = later ? Promise.all([later, p]) : p;
            },
            handle: (m) =>
              handleInbound(
                {
                  store: channels,
                  members: store,
                  mayBring,
                  clientOf: async (firmId, userId) => {
                    const rows = await records.tx(firmId, (q) => q("SELECT client_id FROM door_assignments WHERE firm_id = $1 AND user_id = $2 ORDER BY client_id LIMIT 2", [firmId, userId]));
                    // A client's owner is assigned to exactly one client; anything else is not guessed.
                    return rows.length === 1 ? String(rows[0]!.client_id) : null;
                  },
                  fetchMedia: (channel, ref) => {
                    if (channel === "whatsapp" && wa) return whatsappMedia(wa)(ref);
                    if (channel === "telegram" && tg) return telegramMedia(tg)(ref);
                    throw off(channel);
                  },
                  keep: keepSentFile(records, env.EVIDENCE!),
                  transcribe: voiceToWords(env),
                  chat,
                  clean: cleanForPhone,
                  receive: receiveVia(door),
                  clientDocument: clientDocumentVia(door),
                  send: sendOn,
                  appOrigin: origin,
                  now: () => Date.now(),
                },
                m,
              ),
          });
          // A channel that is off is not there at all.
          routes = {
            handle: async (request) => {
              const path = new URL(request.url).pathname;
              if ((path === "/channels/whatsapp" && !on.whatsapp) || (path === "/channels/telegram" && !on.telegram)) return null;
              return inner.handle(request);
            },
          };
        }

        return await composeApp({ auth, connector, api: allApi, page, ...(routes ? { channels: routes } : {}) }).handle(request);
      } finally {
        const close = async () => {
          await later?.catch(() => undefined);
          await Promise.allSettled([records.close(), lines?.close(), authDb.end()]);
        };
        ctx.waitUntil(close());
      }
    },
  };
  return { handle: async (request) => challengeAnswer(request, env.OPENAI_APPS_CHALLENGE) ?? authScope.run({ pool: authPoolOver(authUrl), env }, () => answer.handle(request)) };
}

// Assumed by Claude
// - A short secret (under 32 characters) is a placeholder; the set-up commands make 40-character ones.
// - describe() reads the month's workpapers, proposals and the AI preparer's words from the records for each page load (stage 8k); a page is opened rarely, so three reads are fine.
// - A client's owner is assigned to exactly one client; with two or none, their documents are refused rather than guessed.
// - The Worker's own fetch is used for WhatsApp and Telegram; Cloudflare's outbound limits were not checked here.
// - Step 25: the connector's usage rows go to the signed-in person's own firm's coordinator, never to one named in input.
// - Step 30 (22 December 2026): noting a conversation costs one call to the firm's coordinator before each chat answer; a failure there stops the answer, so no conversation exists that the firm's deletion cannot find.
// - One entry rejected by itself goes to the same firm coordinator as every other decision, for the signed-in person's own firm.
// - The approved entries shown before a month is carried on come from the door's records at that moment.
