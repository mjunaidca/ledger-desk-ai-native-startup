import { Fragment, useEffect, useRef, useState } from "react";
import { Note } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { StoppedMonth } from "../../../../src/month/stopped-month";
import { type FirmRole, hasRole, may, whoMay } from "../../../../src/auth/roles";
import { type Brief, GROUPS, type GroupId, groupOf, isMonth, lastMonth, type MonthRead, type OpenPage, type OpensOn, say, type Tone } from "./client-rows";

/** One line of the table. A client has one, and one more for each other month of theirs that stopped. */
type Row = { key: string; clientId: string; read: MonthRead };
type RowNote = { text: string; tone: "info" | "error" };

const DOT: Record<Tone, string> = { danger: "bg-danger", warn: "bg-warn", info: "bg-info", ok: "bg-ok", quiet: "border border-muted-foreground" };
/** With this many clients or more, a field to find one by name is worth its place. */
const FIND_FROM = 8;

/** In "Needs a person", what went wrong stands above what waits. The sort keeps the rest as the server gave it. */
const urgency = (r: Row) => (r.read.kind === "read" && say(r.read).tone === "danger" ? 0 : 1);

async function readMonth(clientId: string, month: string, why?: OpensOn["why"]): Promise<MonthRead> {
  const base = `/api/v1/months/${encodeURIComponent(clientId)}/${month}`;
  try {
    const [b, p] = await Promise.all([api<Brief>(base), api<{ pages?: OpenPage[] }>(`${base}/approval-links`)]);
    // 404 is the API's "This month has not started."; anything else is a refusal worth showing.
    if (!b.ok && b.status !== 404) return { kind: "failed", month, error: b.error };
    const brief = b.ok ? b.data : null;
    // The pages that wait are half of what the line says. 403 is the API's "your role opens none"; any other refusal
    // would leave "Waiting for approval" with nothing to press and no reason (Codex's review, 25 December 2026, finding 7).
    if (brief && !p.ok && p.status !== 403) return { kind: "failed", month, error: `The pages that wait for this month could not be read. ${p.error}` };
    return { kind: "read", month, why, state: brief?.matter?.state ?? null, facts: brief?.facts ?? [], pages: brief && p.ok ? (p.data.pages ?? []) : [] };
  } catch {
    return { kind: "failed", month, error: "This month could not be read. Check your connection." };
  }
}

/** Step 26: a client opens on the month that waits for someone, not always on last month. If no answer comes, last month it is. */
async function readClient(clientId: string, month: string): Promise<MonthRead> {
  if (month) return readMonth(clientId, month);
  const on = await api<OpensOn>(`/api/v1/clients/${encodeURIComponent(clientId)}/month`).catch(() => null);
  return on?.ok ? readMonth(clientId, on.data.month, on.data.why) : readMonth(clientId, lastMonth(), "last");
}

/** Every stopped month is a line, also when the client's own line is about another month. */
function withStopped(rows: Row[], stopped: StoppedMonth[]): Row[] {
  const left = [...stopped];
  const own = rows.map((r) => {
    const at = left.findIndex((s) => s.clientId === r.clientId && s.month === r.read.month);
    if (at < 0) return r;
    const [s] = left.splice(at, 1);
    const read: MonthRead = r.read.kind === "read" ? { ...r.read, stopped: s } : { kind: "read", month: s!.month, state: s!.state, facts: [], pages: [], stopped: s };
    return { ...r, read };
  });
  return [...own, ...left.map((s): Row => ({ key: `${s.clientId} ${s.month}`, clientId: s.clientId, read: { kind: "read", month: s.month, state: s.state, facts: [], pages: [], stopped: s } }))];
}

/**
 * The clients you are assigned to, one line each: the month, how it stands, who it waits for, and the one thing to do.
 * Starting only starts the month's Workflow (C+); approving and signing happen only on the page a line opens, with your
 * passkey. `roles` only choose what is offered: the server checks role and assignment again on every press.
 * The order is set once when every line has been read, so no line moves under a person's pointer after a press.
 */
export function ClientTable({ roles }: { roles: readonly FirmRole[] | null }) {
  const [clients, setClients] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [place, setPlace] = useState<Record<string, GroupId> | null>(null);
  const [stoppedFailed, setStoppedFailed] = useState(false);
  const [notes, setNotes] = useState<Record<string, RowNote>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [month, setMonth] = useState("");
  const [find, setFind] = useState("");
  const [readAt, setReadAt] = useState<Date | null>(null);
  const round = useRef(0);
  const known = roles !== null;
  const staff = known && !hasRole(roles, "client");

  useEffect(() => {
    // A list that never arrives is shown as a failure, not as an empty space.
    const slow = setTimeout(() => setError((e) => e ?? "Your clients did not load in 15 seconds. Reload the page; if it happens again, tell us."), 15_000);
    void api<{ clients: string[] }>("/api/v1/clients")
      .then((r) => { if (r.ok) { setError(null); setClients(r.data.clients); } else setError(r.error); })
      .catch(() => setError("Your clients could not be loaded. Check your connection and reload."))
      .finally(() => clearTimeout(slow));
    return () => clearTimeout(slow);
  }, []);

  async function readAll(list: string[]) {
    const mine = ++round.current;
    const now = () => round.current === mine;
    setPlace(null);
    setNotes({});
    setReadAt(null);
    setRows(list.map((c) => ({ key: c, clientId: c, read: { kind: "reading", month: month || undefined } })));
    const stopped = staff ? api<{ months: StoppedMonth[] }>("/api/v1/stopped").then((r) => (r.ok ? r.data.months : null)).catch(() => null) : Promise.resolve([]);
    const read = await Promise.all(list.map(async (clientId): Promise<Row> => {
      const row: Row = { key: clientId, clientId, read: await readClient(clientId, month) };
      if (now()) setRows((was) => was.map((r) => (r.key === clientId ? row : r)));
      return row;
    }));
    const stops = await stopped;
    if (!now()) return;
    const all = withStopped(read, stops ?? []);
    setStoppedFailed(stops === null);
    setRows(all);
    setPlace(Object.fromEntries(all.map((r) => [r.key, groupOf(r.read)])));
    setReadAt(new Date());
  }
  const mayRead = known && clients !== null && (month === "" || isMonth(month));
  useEffect(() => { if (mayRead) void readAll(clients!); }, [mayRead, clients, month]); // eslint-disable-line react-hooks/exhaustive-deps
  // Back from an approval page, a browser may show this page as it was left. Read it again then.
  useEffect(() => {
    const back = (e: PageTransitionEvent) => { if (e.persisted) location.reload(); };
    addEventListener("pageshow", back);
    return () => removeEventListener("pageshow", back);
  }, []);

  async function again(row: Row) {
    const mine = round.current;
    const read = row.read.month ? await readMonth(row.clientId, row.read.month) : await readClient(row.clientId, month);
    if (round.current === mine) setRows((was) => was.map((r) => (r.key === row.key ? { ...r, read } : r)));
  }
  async function start(row: Row, which: string) {
    const mine = round.current;
    const told = (note: RowNote) => { if (round.current === mine) setNotes((was) => ({ ...was, [row.key]: note })); };
    setBusy(row.key);
    const r = await api<{ workflowId?: string }>(`/api/v1/months/${encodeURIComponent(row.clientId)}/${which}/start`, { method: "POST" })
      .catch(() => ({ ok: false as const, status: 0, error: "We could not tell whether the month started. Refresh before you try again." }));
    setBusy(null);
    // 409 is also a package nobody confirmed yet, and then the server's own words are the true ones.
    if (!r.ok) return told({ text: r.status === 409 && !r.error.includes("package") ? "This month has already started." : r.error, tone: "error" });
    told({ text: `Started ${which}. The AI is preparing it. Refresh in a few seconds to see how it stands.`, tone: "info" });
    await again(row);
  }

  if (error) return <Note text={error} tone="error" />;
  if (!clients) return <p className="py-6 text-sm text-muted-foreground" role="status">Loading your clients…</p>;
  if (clients.length === 0) return <p className="py-6 text-sm text-muted-foreground">{known && hasRole(roles, "owner") ? <>Your firm has no client yet. <a href="/start" className="font-medium text-foreground underline underline-offset-2">Set up your firm, step by step</a>.</> : "You are not assigned to any client yet. An owner or admin assigns you."}</p>;

  const wanted = find.trim().toLowerCase();
  const shown = rows.filter((r) => r.clientId.toLowerCase().includes(wanted));
  const groups = place ? GROUPS.map((g) => ({ ...g, rows: shown.filter((r) => place[r.key] === g.id).sort((a, b) => urgency(a) - urgency(b)) })).filter((g) => g.rows.length) : [{ id: "reading" as const, title: "Reading your clients…", rows: shown }];
  const canStart = may(roles, "start_month");
  const badMonth = month !== "" && !isMonth(month);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-x-3 gap-y-2">
        {clients.length >= FIND_FROM ? (
          <div className="min-w-32 flex-1 space-y-1 sm:max-w-56">
            <Label htmlFor="find-client">Find a client</Label>
            <Input id="find-client" type="search" className="h-8" value={find} onChange={(e) => setFind(e.target.value)} />
          </div>
        ) : null}
        <div className="w-36 space-y-1">
          <Label htmlFor="month">Another month</Label>
          <Input id="month" className="h-8" value={month} onChange={(e) => setMonth(e.target.value.trim())} placeholder="YYYY-MM" aria-invalid={badMonth} aria-describedby={badMonth ? "month-wrong" : undefined} autoComplete="off" />
        </div>
        {month ? <Button size="sm" variant="ghost" onClick={() => setMonth("")}>Back to each client's own month</Button> : null}
        <div className="ml-auto flex items-center gap-2">
          {readAt ? <span className="text-xs text-muted-foreground">Read at <time>{readAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time></span> : null}
          <Button size="sm" variant="outline" disabled={!mayRead || !place} onClick={() => void readAll(clients)}>Refresh</Button>
        </div>
      </div>
      {badMonth ? <p id="month-wrong" className="text-sm text-muted-foreground" role="status">Write the month as YYYY-MM. The table still shows the last month you asked for.</p> : null}
      {stoppedFailed ? <Note text="We could not check whether a month has stopped. Reload the page." tone="error" /> : null}
      <p className="sr-only" role="status">{place ? groups.map((g) => `${g.title}: ${g.rows.length}`).join(". ") : "Reading your clients…"}</p>

      {/* On a phone each line is a small block, not a row of columns. The roles keep it a table for a screen reader. */}
      <table role="table" className="block w-full text-sm sm:table" aria-busy={!place}>
        <caption className="sr-only">Your clients, with what needs a person first</caption>
        <thead role="rowgroup" className="hidden sm:table-header-group">
          <tr role="row" className="border-b text-xs text-muted-foreground">
            <th role="columnheader" scope="col" className="pr-3">Client</th>
            <th role="columnheader" scope="col" className="pr-3">Month</th>
            <th role="columnheader" scope="col" className="pr-3">How it stands</th>
            <th role="columnheader" scope="col" className="pr-3">Waits for</th>
            <th role="columnheader" scope="col" className="text-right">To do</th>
          </tr>
        </thead>
        {groups.map((g) => (
          <tbody key={g.id} role="rowgroup" className="block border-b last:border-b-0 sm:table-row-group">
            <tr role="row" className="block sm:table-row">
              <th role="rowheader" scope="rowgroup" colSpan={5} className={cn("block pt-3 sm:table-cell text-xs font-semibold", g.id === "needs" || g.id === "unread" ? "text-danger" : "text-muted-foreground")}>
                {g.title}{place ? <span className="font-normal"> ({g.rows.length})</span> : null}
              </th>
            </tr>
            {g.rows.map((row) => (
              <Fragment key={row.key}>
                <Line row={row} roles={roles ?? []} busy={busy !== null} canStart={canStart} onStart={(m) => void start(row, m)} onAgain={() => void again(row)} />
                {notes[row.key] ? <tr role="row" className="block border-t-0! sm:table-row"><td role="cell" colSpan={5} className="block pb-2 sm:table-cell"><Note text={notes[row.key]!.text} tone={notes[row.key]!.tone} /></td></tr> : null}
              </Fragment>
            ))}
          </tbody>
        ))}
      </table>
      {shown.length === 0 ? <p className="text-sm text-muted-foreground" role="status">No client's name has "{find.trim()}" in it.</p> : null}
      {/* Step 24, found walking through staging as the owner: a Start button the owner may not press, refused when pressed. */}
      {place && !canStart && rows.some((r) => r.read.kind === "read" && r.read.state === null) ? <p className="text-sm text-muted-foreground">Months are started by {whoMay("start_month")}.</p> : null}
    </div>
  );
}

const pageWords = (p: OpenPage) => (p.decision === "sign" ? "Open the signing page" : p.proposalId ? `Open the page for entry ${p.proposalId}` : "Open the month's approval page");

function Line({ row, roles, busy, canStart, onStart, onAgain }: { row: Row; roles: readonly FirmRole[]; busy: boolean; canStart: boolean; onStart: (month: string) => void; onAgain: () => void }) {
  const { clientId, read } = row;
  const said = read.kind === "read" ? say(read) : null;
  const name = `client-${row.key.replaceAll(" ", "-")}`;
  const status = said?.status ?? (read.kind === "failed" ? "Could not be read" : "Reading…");
  const [first, ...more] = read.kind === "read" ? read.pages : [];
  const stopped = read.kind === "read" && (read.stopped?.state === "stopped" || read.state === "stopped");
  const about = `${read.month} for ${clientId}`;

  let action = null;
  if (read.kind === "failed") action = <Button size="xs" variant="outline" aria-describedby={name} onClick={onAgain}>Try again</Button>;
  else if (stopped) action = may(roles, "resume_month") ? <Button size="xs" asChild><a href={`/resume?client=${encodeURIComponent(clientId)}&month=${read.month}`} aria-label={`Carry on ${about}`}>Carry on</a></Button> : null;
  else if (first) action = <Button size="xs" asChild><a href={first.page} aria-label={`${first.decision === "sign" ? "Open to sign" : "Open to approve"}: ${about}`}>{first.decision === "sign" ? "Open to sign" : "Open to approve"}</a></Button>;
  else if (read.kind === "read" && read.state === null && canStart) action = <Button size="xs" variant="outline" disabled={busy} aria-describedby={name} onClick={() => onStart(read.month)}>Start {read.month}</Button>;

  return (
    <tr role="row" className="grid grid-cols-[auto_1fr_auto] gap-x-3 py-1.5 hover:bg-accent/50 sm:table-row">
      <th role="rowheader" scope="row" id={name} className={cn("font-medium break-words sm:pr-3", clientId.length <= 24 && "whitespace-nowrap")}>{clientId}</th>
      <td role="cell" className="whitespace-nowrap text-muted-foreground sm:pr-3">{read.month ?? ""}</td>
      <td role="cell" className="col-span-3 row-start-2 sm:pr-3">
        <span className="inline-flex items-baseline gap-1.5">
          <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", DOT[said?.tone ?? "quiet"])} />
          <span>{status}</span>
        </span>
        {read.kind === "failed" ? <span className="block text-xs text-muted-foreground">{read.error}</span> : null}
        {said?.detail ? <span className="block text-xs break-words text-muted-foreground">{said.detail}</span> : null}
        {stopped && read.kind === "read" && read.stopped ? <span className="block text-xs text-muted-foreground">Since {new Date(read.stopped.since).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</span> : null}
        {/* Every page that waits is named here: the line's button opens the first. */}
        {more.length ? <span className="block text-xs">Also waiting: {more.map((p, i) => <Fragment key={p.page}>{i ? ", " : ""}<a className="underline underline-offset-2" href={p.page} aria-label={pageWords(p)}>{p.proposalId ? `entry ${p.proposalId}` : p.decision === "sign" ? "the signing page" : "the month's approval page"}</a></Fragment>)}</span> : null}
      </td>
      <td role="cell" className={cn("col-span-3 row-start-3 text-xs text-muted-foreground sm:pr-3 sm:text-sm", (!said || said.waits === "Nobody" || said.group === "start") && "hidden sm:table-cell", said && said.waits.length <= 22 && "whitespace-nowrap")}>
        <span className="sm:hidden">Waits for: </span><span>{said?.waits ?? ""}</span>
      </td>
      <td role="cell" className="col-start-3 row-start-1 text-right whitespace-nowrap">{action}</td>
    </tr>
  );
}

// Assumed by Claude:
// - The first open page the server lists is the one to open first; any others are links in the same line.
// - A line keeps its place after a press until the next Refresh, so nothing moves under the pointer.
