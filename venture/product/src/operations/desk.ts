// Step 46: the desk of our own company's workers, inside our own firm's coordinator object. It keeps each piece of work
// once, does an action at most once, and makes sure that every case reaches a person: the first role hears at once, the
// second when the time is up, and after that each hears again once a day until somebody answers. Time never approves.
// Where the second is the AI assistant (the founder's choice), it reminds the first and pauses a worker that went wrong.
import { NotDelivered } from "../brief/brief";
import type { FirmRole } from "../auth/roles";
import type { Assignment, Decision } from "../platform/types";
import type { AssignAsk } from "../platform/control-plane";
import type { ActState, Answer, Answered, Case, CaseState, CompanyRole, Details, Filed, NextRole, Taken } from "./case";
import { KEPT_DAYS } from "../support/contact";
import { isRead, type Marks } from "../support/read-mark";
import { CUT_OFF, notesIn, type Note, TRY_AGAIN } from "./notes";
import { COMPANY_ROLES, faultsOf, NotDone, OWN_REASONS, type Path, type Registered, rule } from "./contract";

type Row = Record<string, SqlStorageValue>;
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
/** At most this many messages about cases to one person in an hour. Then one message says that more came, and the page lists them. Urgent cases are never only on the page. */
export const MOST_AN_HOUR = 5;
const HOUR = 60 * MINUTE;
/** How often each worker looks for new work, and when a look that failed is worth a line. */
export const LOOK_EVERY = 30 * MINUTE;
const LOOK_LOST = 4 * LOOK_EVERY;
/** As many messages as the support page takes in a day. More would not fit in one Telegram message with the rest. */
const MOST_NAMED = 50;
/** From this hour (UTC) the daily line goes out: 08:00 in the founder's time zone. */
export const DAILY_HOUR = 3;

export interface DeskDeps {
  sql: SqlStorage;
  /** All of it is kept, or none of it. */
  together<T>(change: () => T): T;
  now(): number;
  workers: readonly Registered[];
  /** The roles that have an address. */
  reachable: readonly CompanyRole[];
  assign(ask: AssignAsk): { ok: true; assignment: Assignment } | { ok: false; reason: string };
  /** The control plane and the stop switch, asked again right before each action. */
  mayAct(a: Assignment): Decision;
  assignment(id: string): Assignment | null;
  /** Pauses a worker, or lets it go on after `by` answered. False when it already stood so. */
  pause(worker: string): boolean;
  goOn(worker: string, by: string): void;
  refused(a: Assignment, action: string, reason: string): void;
  /** Throws NotDelivered when it is certain that nothing arrived. */
  send(role: CompanyRole, text: string): Promise<void>;
  /** Our own https address, where a case is answered. */
  origin: string;
}

const idOf = (worker: string, item: string) => `operation:${worker}:${item}`;
const words = (name: string) => name.replaceAll("_", " ");
const WHY: Record<(typeof OWN_REASONS)[number], string> = {
  outside_contract: "The worker wanted something that is not in its contract. It was not done.",
  unreadable_answer: "The worker's answer could not be read. Nothing was done.",
  wrong_details: "The worker's action had wrong or missing details. It was not done.",
  failed: "An action was not done.",
  unknown_outcome: "Nobody knows whether an action was done. It is not tried again. Please look.",
  worker_off: "The worker is paused or can't work, so nobody has sorted this. Please look at it yourself.",
};
const time = (ms: number) => `${new Date(ms).toISOString().slice(0, 16).replace("T", " ")} UTC`;

/** Our own words only: never the worker's, never what a customer wrote. */
export function messageFor(c: Pick<Case, "n" | "reason" | "action" | "due" | "holder" | "to" | "then">, job: string, origin: string, again = false, urgent = false): string {
  const what = c.action ? `The worker asks for your yes or no: ${words(c.action)}. Nothing is done until you answer.` : ((WHY as Record<string, string>)[c.reason] ?? `The worker hands this over: ${words(c.reason)}.`);
  const next = c.holder === c.to ? c.then : c.to;
  const then = next === "assistant" ? "you are reminded" : `the ${next} is told`;
  return `${urgent ? "URGENT. " : ""}${again ? "Reminder. " : ""}Ledger Desk, case ${c.n} (${job}).\n${what}\nIf nobody answers by ${time(Date.parse(c.due))}, ${then}.\n${origin}/operations`;
}

export function operationsDesk(d: DeskDeps) {
  const { sql } = d;
  sql.exec("CREATE TABLE IF NOT EXISTS operation_work (id TEXT PRIMARY KEY, worker TEXT NOT NULL, item TEXT NOT NULL, at INTEGER NOT NULL)");
  // One row for each action a worker was let to do. `state` is written before and after the action, so a second call finds it.
  sql.exec("CREATE TABLE IF NOT EXISTS operation_acts (id TEXT PRIMARY KEY, action TEXT NOT NULL, details TEXT NOT NULL, state TEXT NOT NULL, at INTEGER NOT NULL)");
  sql.exec("CREATE TABLE IF NOT EXISTS operation_cases (n INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT NOT NULL, reason TEXT NOT NULL, action TEXT, details TEXT, first TEXT NOT NULL, second TEXT NOT NULL, minutes INTEGER NOT NULL, opened INTEGER NOT NULL, holder TEXT NOT NULL, passes INTEGER NOT NULL DEFAULT 0, since INTEGER NOT NULL, due INTEGER NOT NULL, told TEXT NOT NULL DEFAULT 'no', told_at INTEGER NOT NULL DEFAULT 0, state TEXT NOT NULL DEFAULT 'open', by TEXT, answered INTEGER)");
  sql.exec("CREATE TABLE IF NOT EXISTS operation_events (n INTEGER PRIMARY KEY AUTOINCREMENT, case_n INTEGER NOT NULL, at INTEGER NOT NULL, what TEXT NOT NULL, who TEXT)");
  // A pause the assistant made, and the case that ends it. A pause a person made is never in here.
  sql.exec("CREATE TABLE IF NOT EXISTS operation_pauses (case_n INTEGER PRIMARY KEY, worker TEXT NOT NULL)");
  // Work a model was asked about, kept before it is asked, so that nobody pays for the same question twice.
  sql.exec("CREATE TABLE IF NOT EXISTS operation_asked (id TEXT PRIMARY KEY, at INTEGER NOT NULL)");
  // When each worker last looked for work and could. The row "*" is when a look last began.
  sql.exec("CREATE TABLE IF NOT EXISTS operation_looks (worker TEXT PRIMARY KEY, at INTEGER NOT NULL)");
  const notes = notesIn(sql, d.now, d.send);

  const one = (q: string, ...p: SqlStorageValue[]) => sql.exec<Row>(q, ...p).toArray()[0];
  const event = (n: number, what: string, who: string | null = null) => void sql.exec("INSERT INTO operation_events (case_n, at, what, who) VALUES (?, ?, ?, ?)", n, d.now(), what, who);
  const registeredAs = (a: Assignment) => d.workers.find((w) => w.operation.worker === a.worker && w.operation.version === a.version);
  const actState = (id: string) => (one("SELECT state FROM operation_acts WHERE id = ?", id)?.state ?? null) as ActState | null;

  function open(id: string, reason: string, path: Path, ask?: { action: string; details: Details }): number {
    const now = d.now();
    const n = Number(one("INSERT INTO operation_cases (id, reason, action, details, first, second, minutes, opened, holder, since, due) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING n", id, reason, ask?.action ?? null, ask ? JSON.stringify(ask.details) : null, path.to, path.then, path.minutes, now, path.to, now, now + path.minutes * MINUTE)!.n);
    event(n, "opened", path.to);
    return n;
  }

  /** The end of an action and, when it did not go well, the case about it, in one step. */
  function settle(id: string, state: "done" | "failed" | "unknown", from: "ready" | "started"): void {
    d.together(() => {
      if (!sql.exec("UPDATE operation_acts SET state = ?, at = ? WHERE id = ? AND state = ?", state, d.now(), id, from).rowsWritten || state === "done") return;
      const w = registeredAs(d.assignment(id)!);
      open(id, state === "failed" ? "failed" : "unknown_outcome", w?.operation.otherwise ?? { to: "founder", minutes: 60, then: "helper" });
    });
  }

  async function perform(id: string): Promise<void> {
    const row = one("SELECT action, details, state FROM operation_acts WHERE id = ?", id);
    if (row?.state !== "ready") return;
    const a = d.assignment(id)!;
    // Paused or stopped: it waits, and tick() tries again.
    if (!d.mayAct(a).allow) return;
    const act = registeredAs(a)?.acts[String(row.action)];
    if (!act) return settle(id, "failed", "ready");
    // The start is kept before anything is done. From here on it is never started again.
    if (!sql.exec("UPDATE operation_acts SET state = 'started', at = ? WHERE id = ? AND state = 'ready'", d.now(), id).rowsWritten) return;
    try {
      await act.run(JSON.parse(String(row.details)) as Details, id);
    } catch (e) {
      return settle(id, e instanceof NotDone ? "failed" : "unknown", "started");
    }
    settle(id, "done", "started");
  }

  const caseOf = (r: Row): Case => {
    const a = one("SELECT worker, item FROM operation_work WHERE id = ?", r.id!)!;
    const iso = (v: SqlStorageValue | undefined) => new Date(Number(v)).toISOString();
    return {
      n: Number(r.n), worker: String(a.worker), item: String(a.item), reason: String(r.reason), action: r.action as string | null, details: r.details ? (JSON.parse(String(r.details)) as Details) : null,
      to: r.first as CompanyRole, then: r.second as NextRole, holder: r.holder as CompanyRole, due: iso(r.due), state: r.state as CaseState, openedAt: iso(r.opened),
      answeredBy: r.by as string | null, answeredAt: r.answered === null ? null : iso(r.answered),
      events: sql.exec<Row>("SELECT at, what, who FROM operation_events WHERE case_n = ? ORDER BY n", r.n!).toArray().map((e) => ({ at: iso(e.at), what: String(e.what), who: e.who as string | null })),
    };
  };

  /** Gives the case to the other role. After both have had their time, each is told again once a day. */
  function passOn(r: Row): void {
    const now = d.now();
    const assistant = r.second === "assistant";
    // The assistant never holds a case: there is nothing in one that it may decide.
    const next = assistant || r.holder !== r.first ? r.first! : r.second!;
    const passes = Number(r.passes) + 1;
    // Two reminders of its own; after that the case is named in the daily line, and by itself once a week.
    const wait = passes === 1 ? Number(r.minutes) * MINUTE : Math.max(Number(r.minutes) * MINUTE, assistant ? 7 * DAY : DAY);
    d.together(() => {
      if (!sql.exec("UPDATE operation_cases SET holder = ?, passes = ?, since = ?, due = ?, told = 'no', told_at = 0 WHERE n = ? AND state = 'open' AND passes = ?", next, passes, now, now + wait, r.n!, r.passes!).rowsWritten) return;
      if (!assistant) {
        if (passes === 2) event(Number(r.n), "missed");
        return event(Number(r.n), "passed_on", String(next));
      }
      const missed = Number(r.due) <= now;
      if (missed && !one("SELECT 1 AS n FROM operation_events WHERE case_n = ? AND what = 'missed'", r.n!)) event(Number(r.n), "missed");
      event(Number(r.n), "reminded", "assistant");
      // The worker itself went wrong and no person has looked: it stops here until one does.
      if (!missed || !(OWN_REASONS as readonly unknown[]).includes(r.reason)) return;
      const worker = String(one("SELECT worker FROM operation_work WHERE id = ?", r.id!)!.worker);
      if (!d.pause(worker)) return;
      sql.exec("INSERT OR IGNORE INTO operation_pauses (case_n, worker) VALUES (?, ?)", r.n!, worker);
      event(Number(r.n), "worker_paused", "assistant");
    });
  }

  const urgent = (r: Row): boolean => {
    const worker = String(one("SELECT worker FROM operation_work WHERE id = ?", r.id!)!.worker);
    return d.workers.some((w) => w.operation.worker === worker && (w.operation.urgent ?? []).includes(String(r.reason)));
  };
  /** Too many at once: the case stays on the page. An urgent one is named in the next message about urgent cases; for the others one message in the hour says that there are more. */
  function list(r: Row, role: CompanyRole): void {
    const hurry = urgent(r);
    d.together(() => {
      if (!sql.exec("UPDATE operation_cases SET told = ?, told_at = ? WHERE n = ? AND state = 'open' AND passes = ? AND told IN ('no', 'refused')", hurry ? "urgent" : "listed", d.now(), r.n!, r.passes!).rowsWritten || hurry) return;
      event(Number(r.n), "on_the_page_only", role);
      if (!notes.keptSince("more", role, d.now() - HOUR)) notes.keep(`more:${role}:${d.now()}`, "more", role);
    });
  }
  const openNow = () => Number(one("SELECT count(*) AS n FROM operation_cases WHERE state = 'open'")!.n);
  /** The words of a note, or null when none of its cases is open any more. */
  function noteText(n: Note): string | null {
    if (n.kind === "more") return openNow() ? `Ledger Desk: more than ${MOST_AN_HOUR} cases in an hour. ${openNow()} are open now. For the next hour new ones are only on this page, except urgent ones:\n${d.origin}/operations` : null;
    const still = n.cases.filter((c) => one("SELECT 1 AS n FROM operation_cases WHERE n = ? AND state = 'open'", c));
    return still.length ? `URGENT. Ledger Desk, ${still.length === 1 ? "case" : "cases"} ${still.join(", ")}.\n${still.length === 1 ? "It came" : "They came"} when more than ${MOST_AN_HOUR} cases had been sent in an hour, so this one message names ${still.length === 1 ? "it" : "them all"}. Please look now.\n${d.origin}/operations` : null;
  }
  /** Sends the urgent cases that wait for a message of their own, all in one, and whatever else is due. */
  async function tellTogether(): Promise<void> {
    d.together(() => {
      const waiting = sql.exec<Row>("SELECT n, holder FROM operation_cases WHERE state = 'open' AND told = 'urgent' ORDER BY n").toArray();
      for (const role of new Set(waiting.map((r) => r.holder as CompanyRole))) {
        const cases = waiting.filter((r) => r.holder === role).map((r) => Number(r.n));
        notes.keep(`urgent:${role}:${cases.join(",")}:${d.now()}`, "urgent", role, cases);
        for (const n of cases) sql.exec("UPDATE operation_cases SET told = 'named' WHERE n = ?", n);
      }
    });
    await notes.send(["more", "urgent"], noteText, (n, how) => { for (const c of n.cases) event(c, how === "yes" ? "told" : "message_unknown", n.who); });
  }

  async function tell(r: Row): Promise<void> {
    const n = Number(r.n);
    const role = r.holder as CompanyRole;
    const soon = Number(one("SELECT count(*) AS n FROM operation_cases WHERE holder = ? AND told IN ('sending', 'yes', 'unknown') AND told_at > ?", role, d.now() - HOUR)!.n);
    if (soon >= MOST_AN_HOUR) return list(r, role);
    // Kept before it is sent, so two runs at once send it once.
    if (!sql.exec("UPDATE operation_cases SET told = 'sending', told_at = ? WHERE n = ? AND state = 'open' AND passes = ? AND told IN ('no', 'refused')", d.now(), n, r.passes!).rowsWritten) return;
    const c = caseOf(r);
    const job = d.workers.find((w) => w.operation.worker === c.worker)?.operation.job ?? c.worker;
    let told: "yes" | "refused" | "unknown" = "yes";
    try {
      await d.send(role, messageFor(c, job, d.origin, c.then === "assistant" && Number(r.passes) > 0, urgent(r)));
    } catch (e) {
      told = e instanceof NotDelivered ? "refused" : "unknown";
    }
    sql.exec("UPDATE operation_cases SET told = ? WHERE n = ? AND passes = ? AND told = 'sending'", told, n, r.passes!);
    event(n, told === "yes" ? "told" : told === "refused" ? "message_refused" : "message_unknown", role);
  }

  /** What an open case needs now. Repeats while something changed: a role that can't be reached is passed at once. */
  async function follow(n: number): Promise<void> {
    for (let i = 0; i < 4; i++) {
      const r = one("SELECT * FROM operation_cases WHERE n = ? AND state = 'open'", n);
      if (!r) return;
      const now = d.now();
      if (r.told === "sending" && Number(r.told_at) + CUT_OFF <= now) {
        sql.exec("UPDATE operation_cases SET told = 'unknown' WHERE n = ? AND told = 'sending' AND told_at = ?", n, r.told_at!);
        event(n, "message_unknown", String(r.holder));
        continue;
      }
      // Another person hears early when the first may not have heard. The assistant would only tell the same person again, so
      // it waits for the time the case was given, and that time never moves.
      const other = r.second !== "assistant";
      const lost = other && r.told === "unknown" && r.passes === 0;
      const half = other && r.told === "refused" && r.passes === 0 && Number(r.since) + (Number(r.minutes) * MINUTE) / 2 <= now;
      if (Number(r.due) <= now || lost || half) passOn(r);
      else if (r.told === "no" || (r.told === "refused" && Number(r.told_at) + TRY_AGAIN <= now)) await tell(r);
      else return;
    }
  }

  async function tick(): Promise<void> {
    for (const r of sql.exec<Row>("SELECT id, state, at FROM operation_acts WHERE state IN ('ready', 'started')").toArray()) {
      const age = d.now() - Number(r.at);
      if (r.state === "started" && age >= CUT_OFF) settle(String(r.id), "unknown", "started");
      // A yes, or a worker's own decision, is not good for ever: after a day of waiting a person looks again.
      else if (r.state === "ready" && age >= DAY) settle(String(r.id), "failed", "ready");
      else if (r.state === "ready") await perform(String(r.id));
    }
    for (const r of sql.exec<Row>("SELECT n FROM operation_cases WHERE state = 'open' ORDER BY n").toArray()) await follow(Number(r.n));
    await tellTogether();
  }

  /** The daily line. It comes every day, also when nothing happened, so that silence always means that something is wrong.
   *  Answers how today's sending ended, when this call sent it. */
  async function daily(read: Marks = new Map()): Promise<string | null> {
    const now = d.now();
    const day = new Date(now).toISOString().slice(0, 10);
    if (new Date(now).getUTCHours() >= DAILY_HOUR) notes.keep(`day:${day}`, "day", "founder");
    // A line of the day before that never got through is out of date: today's says how things stand.
    const before = notes.state(`day:${day}`);
    await notes.send(["day"], (n) => (n.key === `day:${day}` ? dailyText(now, read) : null));
    const after = notes.state(`day:${day}`);
    return after === before ? null : after;
  }
  /** What a model called small is only its opinion, so a person is asked to read each one. It stays here until that person
   *  says so (`read`). The oldest are named first. One that was never read before the store deleted it is counted for good. */
  function toRead(worker: string, read: Marks, now: number): string {
    const unread = sql.exec<Row>("SELECT w.item FROM operation_acts a JOIN operation_work w ON w.id = a.id WHERE w.worker = ? AND a.state = 'done' AND NOT EXISTS (SELECT 1 FROM operation_cases c WHERE c.id = a.id) ORDER BY w.item", worker).toArray().map((r) => String(r.item)).filter((item) => !isRead(read, item));
    const oldest = new Date(now - KEPT_DAYS * DAY).toISOString().slice(0, 10);
    const items = unread.filter((item) => item >= oldest), gone = unread.length - items.length;
    const more = items.length - MOST_NAMED;
    return `${items.length ? `\nPLEASE READ THESE YOURSELF. The AI only thinks that they are small: ${items.slice(0, MOST_NAMED).join(", ")}${more > 0 ? `, and ${more} newer ${more === 1 ? "one" : "ones"}, named when these are read` : ""}. They stay here until you say that you have read them.` : ""}${gone ? `\n${gone} filed as small WERE NEVER READ by you, and are deleted by now.` : ""}`;
  }
  function dailyText(now: number, read: Marks): string {
    const count = (q: string, ...p: SqlStorageValue[]) => Number(one(q, ...p)!.n);
    const day = `day:${new Date(now).toISOString().slice(0, 10)}`;
    const last = notes.before("day", day);
    const lines = d.workers.map(({ operation: o, acts }) => {
      const alone = count("SELECT count(*) AS n FROM operation_acts a JOIN operation_work w ON w.id = a.id WHERE w.worker = ? AND a.state = 'done' AND a.at > ?", o.worker, now - DAY);
      const cases = count("SELECT count(*) AS n FROM operation_cases c JOIN operation_work w ON w.id = c.id WHERE w.worker = ? AND c.opened > ?", o.worker, now - DAY);
      const at = one("SELECT at FROM operation_looks WHERE worker = ?", o.worker)?.at;
      const looked = at === undefined ? "IT HAS NEVER BEEN ABLE TO LOOK." : now - Number(at) >= LOOK_LOST ? `IT HAS NOT BEEN ABLE TO LOOK SINCE ${time(Number(at))}.` : `Last look ${time(Number(at))}.`;
      const paused = count("SELECT count(*) AS n FROM operation_pauses WHERE worker = ?", o.worker) ? " PAUSED until you handle its case." : "";
      const faults = faultsOf({ operation: o, acts }, d.reachable);
      return `${o.job}: ${alone} done alone, ${cases} for you. ${looked}${paused}${faults.length ? ` IT CAN'T TAKE ANY WORK: ${faults.join("; ")}.` : ""}${o.readBack ? toRead(o.worker, read, now) : ""}`;
    });
    const open = count("SELECT count(*) AS n FROM operation_cases WHERE state = 'open'");
    // The urgent ones first, so that "and more" never hides one.
    const late = sql.exec<Row>("SELECT n, id, reason FROM operation_cases WHERE state = 'open' AND passes > 0 ORDER BY n").toArray().sort((a, b) => Number(urgent(b)) - Number(urgent(a)));
    const named = late.slice(0, 10).map((r) => `case ${Number(r.n)} ${words(String(r.reason))}`).join(", ");
    return `Ledger Desk, our own workers, the last 24 hours.\n${last?.state === "unknown" || last?.state === "sending" ? "The daily line before this one may not have arrived.\n" : ""}${lines.join("\n")}\nOpen cases: ${open}, of which ${late.length} past their time${late.length ? ` (${named}${late.length > 10 ? ", and more" : ""})` : ""}.\nThis comes every day. If it doesn't, the workers have stopped.\n${d.origin}/operations`;
  }

  return {
    known: (worker: string, item: string): boolean => one("SELECT id FROM operation_work WHERE id = ?", idOf(worker, item)) !== undefined,
    /** Work a worker could not take (paused, stopped, a fault in its contract): straight to a person, so nothing waits
     *  unseen. `known` is a case of its contract that our own code is sure of without the worker, such as severity 1. */
    async raise(worker: string, item: string, known?: string): Promise<boolean> {
      const o = d.workers.filter((x) => x.operation.worker === worker).at(-1)?.operation;
      const sure = known !== undefined && o && Object.hasOwn(o.cases, known) ? known : null;
      const path = sure ? o!.cases[sure] : o?.otherwise;
      const id = idOf(worker, item);
      if (!path || !d.reachable.includes(path.to)) return false;
      if (one("SELECT id FROM operation_work WHERE id = ?", id)) return true;
      const n = d.together(() => {
        sql.exec("INSERT INTO operation_work (id, worker, item, at) VALUES (?, ?, ?, ?)", id, worker, item, d.now());
        return open(id, sure ?? "worker_off", path);
      });
      await follow(n);
      return true;
    },
    /** True once in each half hour: whoever gets it does the looking. */
    beginLook: (): boolean => sql.exec("INSERT INTO operation_looks (worker, at) VALUES ('*', ?) ON CONFLICT (worker) DO UPDATE SET at = excluded.at WHERE operation_looks.at <= ?", d.now(), d.now() - LOOK_EVERY).rowsWritten > 0,
    /** When this worker last looked and could, or null. */
    lastLook: (worker: string): number | null => { const at = one("SELECT at FROM operation_looks WHERE worker = ?", worker)?.at; return at === undefined ? null : Number(at); },
    /** Claims the one question to a model about this work. "asked": it was asked before and no answer was kept. "busy": it is being asked right now. */
    askOnce(worker: string, item: string): "go" | "busy" | "asked" {
      const id = idOf(worker, item);
      if (sql.exec("INSERT OR IGNORE INTO operation_asked (id, at) VALUES (?, ?)", id, d.now()).rowsWritten) return "go";
      return d.now() - Number(one("SELECT at FROM operation_asked WHERE id = ?", id)!.at) < CUT_OFF ? "busy" : "asked";
    },
    /** It is certain that no model took the question, so it may be asked again. */
    notAsked: (worker: string, item: string): void => void sql.exec("DELETE FROM operation_asked WHERE id = ?", idOf(worker, item)),
    looked: (worker: string): void => void sql.exec("INSERT INTO operation_looks (worker, at) VALUES (?, ?) ON CONFLICT (worker) DO UPDATE SET at = excluded.at", worker, d.now()),
    daily,
    /** Whether this worker may do this piece of work right now. Asked before anything about it leaves us, such as to a model. */
    mayWork(worker: string, item: string): boolean {
      const w = d.workers.filter((x) => x.operation.worker === worker).at(-1);
      if (!w || faultsOf(w, d.reachable).length) return false;
      const given = d.assign({ id: idOf(worker, item), worker, place: "operation", clientId: null, month: null });
      return given.ok && d.mayAct(given.assignment).allow;
    },
    /** What was done with nobody asked, newest first. */
    filed: (most = 100): Filed[] => sql.exec<Row>("SELECT w.worker, w.item, a.action, a.details, a.at FROM operation_acts a JOIN operation_work w ON w.id = a.id WHERE a.state = 'done' AND NOT EXISTS (SELECT 1 FROM operation_cases c WHERE c.id = a.id) ORDER BY a.at DESC LIMIT ?", most).toArray()
      .map((r) => ({ worker: String(r.worker), item: String(r.item), action: String(r.action), details: JSON.parse(String(r.details)) as Details, at: new Date(Number(r.at)).toISOString() })),
    /** One piece of work and the worker's answer to it, as it came. The same item twice is the first one again. */
    async take(worker: string, item: string, answer: string): Promise<Taken> {
      const w = d.workers.filter((x) => x.operation.worker === worker).at(-1);
      if (!w) return { ok: false, reason: "there is no such worker" };
      const faults = faultsOf(w, d.reachable);
      if (faults.length) return { ok: false, reason: `this worker's contract has a fault: ${faults.join("; ")}` };
      const id = idOf(worker, item);
      const given = d.assign({ id, worker, place: "operation", clientId: null, month: null });
      if (!given.ok) return given;
      const known = one("SELECT id FROM operation_work WHERE id = ?", id);
      if (!known) {
        const may = d.mayAct(given.assignment);
        if (!may.allow) return { ok: false, reason: may.reason };
        // The version it was given to, which may be older than the newest.
        const r = rule(registeredAs(given.assignment) ?? w, answer);
        d.together(() => {
          sql.exec("INSERT INTO operation_work (id, worker, item, at) VALUES (?, ?, ?, ?)", id, worker, item, d.now());
          if (r.kind === "do") sql.exec("INSERT INTO operation_acts (id, action, details, state, at) VALUES (?, ?, ?, 'ready', ?)", id, r.action, JSON.stringify(r.details), d.now());
          else if (r.kind === "ask") open(id, r.action, r.path, r);
          else {
            open(id, r.reason, r.path);
            if (r.reason === "outside_contract" || r.reason === "wrong_details") d.refused(given.assignment, r.reason, (WHY as Record<string, string>)[r.reason]!);
          }
        });
      }
      await perform(id);
      for (const r of sql.exec<Row>("SELECT n FROM operation_cases WHERE id = ? AND state = 'open'", id).toArray()) await follow(Number(r.n));
      const last = one("SELECT n FROM operation_cases WHERE id = ? ORDER BY n DESC LIMIT 1", id);
      return { ok: true, act: actState(id), caseNumber: last ? Number(last.n) : null };
    },

    /** A person's answer. The first one stands. `person` is read from our own firm's records by the caller. */
    async answer(n: number, answer: Answer, person: { userId: string; kind: string; roles: readonly FirmRole[] }): Promise<Answered> {
      const r = one("SELECT * FROM operation_cases WHERE n = ?", n);
      if (!r) return { ok: false, status: 404, reason: "There is no such case." };
      const heard = (Number(r.passes) === 0 ? [r.first] : [r.first, r.second]).filter((role) => role !== "assistant");
      const allowed = person.kind === "human" && (person.roles.includes("owner") || heard.some((role) => person.roles.includes(COMPANY_ROLES[role as CompanyRole])));
      if (!allowed) return { ok: false, status: 403, reason: "This case is not yours to answer." };
      if (r.action ? answer === "handled" : answer !== "handled") return { ok: false, status: 409, reason: r.action ? "This case needs a yes or a no." : "This case has nothing to approve. Mark it as handled when you have dealt with it." };
      if (r.state !== "open") return r.state === answer ? { ok: true, state: answer, act: r.action ? actState(String(r.id)) : null } : { ok: false, status: 409, reason: `This case was already answered: ${String(r.state)}.` };
      d.together(() => {
        sql.exec("UPDATE operation_cases SET state = ?, by = ?, answered = ? WHERE n = ? AND state = 'open'", answer, person.userId, d.now(), n);
        event(n, answer);
        // A person has looked, so the pause the assistant made because of this case ends, unless another case still holds it.
        const paused = one("DELETE FROM operation_pauses WHERE case_n = ? RETURNING worker", n)?.worker;
        if (paused && !one("SELECT 1 AS n FROM operation_pauses WHERE worker = ?", paused)) {
          d.goOn(String(paused), person.userId);
          event(n, "worker_on_again", person.userId);
        }
        // Exactly what the person was shown, never read again from the worker.
        if (answer === "approved") sql.exec("INSERT INTO operation_acts (id, action, details, state, at) VALUES (?, ?, ?, 'ready', ?)", r.id!, r.action!, r.details!, d.now());
      });
      if (answer === "approved") {
        await perform(String(r.id));
        for (const x of sql.exec<Row>("SELECT n FROM operation_cases WHERE id = ? AND state = 'open'", r.id!).toArray()) await follow(Number(x.n));
      }
      return { ok: true, state: answer, act: r.action ? actState(String(r.id)) : null };
    },

    /** Everything whose time has come. */
    tick,
    /** When tick() has something to do next, or null when nothing is open. */
    next(): number | null {
      const at: number[] = sql.exec<Row>("SELECT at FROM operation_looks WHERE worker = '*'").toArray().map((r) => Number(r.at) + LOOK_EVERY);
      at.push(...notes.next());
      for (const r of sql.exec<Row>("SELECT state, at FROM operation_acts WHERE state IN ('ready', 'started')").toArray()) at.push(r.state === "started" ? Number(r.at) + CUT_OFF : d.now() + CUT_OFF);
      for (const r of sql.exec<Row>("SELECT * FROM operation_cases WHERE state = 'open'").toArray()) {
        at.push(Number(r.due));
        if (r.told === "no" || r.told === "urgent") at.push(d.now());
        if (r.told === "sending") at.push(Number(r.told_at) + CUT_OFF);
        if (r.told === "refused") at.push(Number(r.told_at) + TRY_AGAIN);
        if (r.told === "refused" && r.passes === 0 && r.second !== "assistant") at.push(Number(r.since) + (Number(r.minutes) * MINUTE) / 2);
      }
      return at.length ? Math.min(...at) : null;
    },
    /** The open cases first, then the newest of the others. */
    cases: (most = 200): Case[] => sql.exec<Row>("SELECT * FROM operation_cases ORDER BY state <> 'open', n DESC LIMIT ?", most).toArray().map(caseOf),
    faults: () => d.workers.flatMap((w) => faultsOf(w, d.reachable).map((f) => `${w.operation.worker}: ${f}`)),
  };
}
export type OperationsDesk = ReturnType<typeof operationsDesk>;

// Assumed by Claude:
// - An action or message still marked as under way after 5 minutes was cut off. A refused message is tried again after 5.
// - Urgent cases past the five an hour are named in one message instead of one each, so that a flood can't become fifty messages.
// - When the first person can't be reached, a second person hears at half the time, or at once when nobody knows if it arrived.
//   Where the second is the AI, a refused message is tried again every 5 minutes, and one that may have arrived is not sent again.
// - After both roles missed their time, each is told again once a day in turn. A case is never closed by time.
// - A yes that can't be used for a day (the worker is paused) becomes a new case instead of being used late.
