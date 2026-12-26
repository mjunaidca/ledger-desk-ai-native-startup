// Step 45: what the runs against INTUIT'S OWN SANDBOX share. They run in Node, by hand, and never on a push.
// The four settings are read from one git-ignored file and are never printed. Only Intuit's sandbox address is used, and
// it answers for no real company.
//   QUICKBOOKS_VARS       the file that holds them (default .dev.vars). Point it at the one real file, never at a copy:
//                         Intuit changes the refresh token about once a day, and the old one then stops working.
//   QUICKBOOKS_REHEARSAL_LEFT  a number: in the rehearsal, that many entries stand there as if earlier runs had stopped half way.
//   QUICKBOOKS_REHEARSAL_SECOND  1: in the rehearsal, a second made-up company is there too.
//   QUICKBOOKS_REHEARSAL  1: everything runs against our own fake with a made-up file. Nothing leaves the computer.
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type QuickbooksDeps, quickbooksApi, readCompany, SANDBOX } from "../../src/dsor/adapters/quickbooks/api";
import { connectionNow, type Kept, PROVIDER } from "../../src/dsor/adapters/quickbooks/connection";
import { docNumberFor, quickbooksOnlineAdapter } from "../../src/dsor/adapters/quickbooks-online";
import { sealConnection } from "../../src/dsor/connections";
import { fromCents } from "../../src/dsor/money";
import { FakeQuickbooks } from "./fake-quickbooks";
import { memoryTurns, TEST_KEY } from "./kit";
import { readSecond, readSettings, REALM_2, REFRESH, REFRESH_2, savingRefresh } from "./sandbox-settings";

const env = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env;
export const REHEARSAL = env.QUICKBOOKS_REHEARSAL === "1";
export const TODAY = new Date().toISOString().slice(0, 10);
export const MONTH = TODAY.slice(0, 7);
/** The practice company these runs post in. Its name is Intuit's own. Any other company that answers is left alone. */
export const COMPANY = "Sandbox Company US b6a6";
export const BOOKS = { firmId: "firm-sandbox", clientId: "client-sandbox" };
/** A second client of the same firm, with a practice company of its own (QUICKBOOKS_SANDBOX_REALM_2 and _REFRESH_2). */
export const BOOKS_2 = { firmId: "firm-sandbox", clientId: "client-sandbox-2" };
const SECOND_NAME = /^Sandbox Company[ _]US\b/;
/** The one entry the second company keeps for good, so its books always differ from the first's. */
export const MARK = { key: `sandbox-second:mark:${MONTH}`, memo: "Ledger Desk: this is the second practice company", amount: "7.77" };

const WHOLE = env.QUICKBOOKS_SANDBOX_STEP === "whole";
const markNumber = await docNumberFor(MARK.key);
const docNumbers = await Promise.all(["sandbox:left-1", "sandbox:left-2", "sandbox-whole:left"].map(docNumberFor));
/** A made-up company with no account numbers and a few entries, in our own fake. */
function rehearsal(): { fetch: typeof fetch; file: string } {
  const qb = new FakeQuickbooks();
  const books = { ...BOOKS };
  const company = qb.addCompany({
    books, month: MONTH, currency: "USD",
    accounts: [["10100", "Checking"], ["11000", "Accounts Receivable (A/R)"], ["20000", "Accounts Payable (A/P)"], ["30000", "Opening Balance Equity"], ["40000", "Services"], ["60000", "Office Supplies"], ["61000", "Meals"]].map(([account, name]) => ({ account: account!, name: name!, balance: ({ "10100": "900.00", "11000": "100.00", "20000": "-40.00", "30000": "-960.00" } as Record<string, string>)[account!] ?? "0.00", currency: "USD" })),
    lines: [], receivables: [{ party: "Made-up customer", amount: "100.00", ageDays: 5 }], payables: [{ party: "Sample Supplies", amount: "40.00", ageDays: 3 }],
  }, "9000001", COMPANY);
  qb.typeInQuickbooks("9000001", { date: `${MONTH}-01`, vendor: "Made-up supplier", memo: "paper", lines: [["60000", "42.00"], ["10100", "-42.00"]] });
  qb.typeInQuickbooks("9000001", { date: `${MONTH}-01`, vendor: "Made-up customer", memo: "a job", lines: [["10100", "300.00"], ["40000", "-300.00"]] });
  for (let i = 1; i <= Number(env.QUICKBOOKS_REHEARSAL_LEFT ?? 0) && !WHOLE; i++) qb.leaveOurs("9000001", `${MONTH}-01`, `sandbox:left-${i}`, docNumbers[i - 1]!, [["60000", "0.10"], ["10100", "-0.10"]]);
  if (WHOLE) {
    qb.leaveOurs("9000001", `${MONTH}-01`, "sandbox:old", docNumbers[0]!, [["60000", "0.10"], ["10100", "-0.10"]]);
    if (env.QUICKBOOKS_REHEARSAL_LEFT) qb.leaveOurs("9000001", `${MONTH}-01`, "sandbox-whole:left", docNumbers[2]!, [["60000", "125.50"], ["20000", "-125.50"]], "Sample Supplies");
  }
  if (env.QUICKBOOKS_SANDBOX_STEP === "setup") for (const a of company.accounts) delete a.AcctNum;
  const two = env.QUICKBOOKS_REHEARSAL_SECOND === "1";
  if (two) {
    // As at Intuit: the same sample books under another name.
    const second = qb.addCompany({ books: BOOKS_2, month: MONTH, currency: "USD", accounts: company.accounts.map((a) => ({ account: a.AcctNum!, name: a.Name, balance: fromCents(a.opening), currency: "USD" })), lines: [], receivables: company.receivables, payables: company.payables }, "9000002", env.QUICKBOOKS_REHEARSAL_NAME ?? "Sandbox Company US made-up");
    if (env.QUICKBOOKS_SANDBOX_STEP === "setup-second") for (const a of second.accounts) delete a.AcctNum;
    else qb.leaveOurs("9000002", `${MONTH}-01`, MARK.key, markNumber, [["10100", MARK.amount], ["30000", `-${MARK.amount}`]]);
  }
  const file = join(tmpdir(), `quickbooks-rehearsal-${Date.now()}`);
  writeFileSync(file, `OTHER=kept as it is\nQUICKBOOKS_CLIENT_ID=made-up-app\nQUICKBOOKS_CLIENT_SECRET=made-up-app-word\nQUICKBOOKS_SANDBOX_REALM=9000001\n${REFRESH}=${qb.grant("9000001").refreshToken}\n${two ? `${REALM_2}=9000002\n${REFRESH_2}=${qb.grant("9000002").refreshToken}\n` : ""}`, { mode: 0o600 });
  return { fetch: qb.fetch, file };
}

const made = REHEARSAL ? rehearsal() : null;
export const FILE = made?.file ?? env.QUICKBOOKS_VARS ?? ".dev.vars";
const read = readSettings(FILE);
const more = readSecond(FILE);
export const THERE = "settings" in read;
/** Whether a second company's settings are there too. */
export const SECOND = more !== null && "realm" in more;
if (more && "missing" in more) throw new Error(`The second practice company needs both of its settings. Missing, or there twice: ${more.missing.join(", ")}.`);
console.log(REHEARSAL ? "REHEARSAL on our own fake. It proves nothing about Intuit." : "settings" in read ? "The four sandbox settings are there." : `NOT RUN: missing, or there twice, in the settings file: ${read.missing.join(", ")}. Nothing about Intuit's sandbox was tested.`);

/** One sign-in for a whole run. The company that answers is read first, and every later call must be that one. */
async function open() {
  if (!("settings" in read)) throw new Error("There are no settings.");
  const s = read.settings;
  const turns = memoryTurns();
  const key = await TEST_KEY();
  const deps: QuickbooksDeps = {
    turns, key, app: { clientId: s.QUICKBOOKS_CLIENT_ID, clientSecret: s.QUICKBOOKS_CLIENT_SECRET, redirectUri: "https://localhost/none" },
    fetch: savingRefresh(made?.fetch ?? ((u, i) => fetch(u, i)), FILE, { [REFRESH]: s.QUICKBOOKS_SANDBOX_REFRESH, ...(more && "realm" in more ? { [REFRESH_2]: more.refresh } : {}) }),
    now: () => Date.now(), baseUrl: SANDBOX, sleep: (ms) => new Promise<void>((r) => setTimeout(r, ms)), nextCall: new Map(),
  };
  let calls = 0;
  const real = deps.fetch;
  deps.fetch = (u, i) => { calls++; return real(u, i); };
  const keep = async (k: Kept, books = BOOKS) => turns.store.save(await sealConnection(key, books.firmId, books.clientId, PROVIDER, JSON.stringify(k)), "sandbox");
  // The first refresh is made before the company is known, so the company's own mark is read with it and then kept.
  await keep({ v: 1, company: { realmId: s.QUICKBOOKS_SANDBOX_REALM, name: "", createdAt: "1970-01-01T00:00:00Z" }, tokens: { accessToken: "none", accessUntil: 0, refreshToken: s.QUICKBOOKS_SANDBOX_REFRESH } });
  const now = await connectionNow(deps, BOOKS);
  const seen = await readCompany(deps, s.QUICKBOOKS_SANDBOX_REALM, now.tokens.accessToken);
  if (!seen.company) throw new Error(`The sandbox company did not answer (HTTP ${seen.status}).`);
  if (seen.company.name !== COMPANY) throw new Error(`Another company answered than "${COMPANY}". Nothing more was asked of it, and nothing was sent.`);
  await keep({ ...now, company: seen.company });
  let second: { name: string; api: ReturnType<typeof quickbooksApi> } | undefined;
  if (more && "realm" in more) {
    if (more.realm === s.QUICKBOOKS_SANDBOX_REALM) throw new Error("Both settings name the same practice company. Nothing was sent.");
    await keep({ v: 1, company: { realmId: more.realm, name: "", createdAt: "1970-01-01T00:00:00Z" }, tokens: { accessToken: "none", accessUntil: 0, refreshToken: more.refresh } }, BOOKS_2);
    const its = await connectionNow(deps, BOOKS_2);
    const other = await readCompany(deps, more.realm, its.tokens.accessToken);
    if (!other.company) throw new Error(`The second sandbox company did not answer (HTTP ${other.status}).`);
    if (!SECOND_NAME.test(other.company.name) || other.company.name === COMPANY) throw new Error("The second company is not another of Intuit's US practice companies by its name. Nothing more was asked of it, and nothing was sent.");
    await keep({ ...its, company: other.company }, BOOKS_2);
    second = { name: other.company.name, api: quickbooksApi(deps, BOOKS_2) };
  }
  return { port: quickbooksOnlineAdapter(deps), api: quickbooksApi(deps, BOOKS), name: seen.company.name, calls: () => calls, second };
}
let opened: ReturnType<typeof open> | undefined;
export const sandbox = () => (opened ??= open());

export interface SandboxAccount { Id: string; Name: string; FullyQualifiedName?: string; AcctNum?: string; Active?: boolean; AccountType?: string; Classification?: string; CurrentBalance?: number }
/** The second company, or a plain sentence when it isn't there. */
export async function secondCompany() {
  const { second } = await sandbox();
  if (!second) throw new Error(`The second practice company's settings are not there: ${REALM_2} and ${REFRESH_2}.`);
  return second;
}
export const accountsIn = async (which: 1 | 2 = 1) => (which === 1 ? (await sandbox()).api : (await secondCompany()).api).query<SandboxAccount>("Account", "WHERE Active IN (true, false)");

// Assumed by Claude:
// - Intuit's sandbox address serves sandbox companies only, so no run here can reach a real one.
// - The practice companies' names are made up by Intuit, so they may be printed. A US one starts with "Sandbox Company US" or "Sandbox Company_US". No token, secret or company number is.
