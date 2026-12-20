import { openItemsOf, selfSignedOf, signedWith } from "../../../src/month/end-state";
import { useEffect, useState } from "react";
import { Note } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/auth-client";
import { type FirmRole, may, whoMay } from "../../../src/auth/roles";

type Brief = { matter?: { state?: string; workflowId?: string } | null; waitingFor?: string | null; facts?: unknown[] } | null;
/** What /api/v1/clients/:clientId/month answers (src/month/opens-on.ts). */
type OpensOn = { month: string; why: "waiting" | "running" | "brought_in" | "last" };
type Pages = { waiting: boolean; pages?: Array<{ decision: "approve" | "sign"; proposalId?: string; page: string }> };

/** Last calendar month, in UTC: the month a close usually works on. */
function lastMonth(now = new Date()): string {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

/**
 * The clients you are assigned to, and one month of each: start it, see where it stands, and open the page
 * that waits for you. Starting only starts the month's Workflow (C+); approving and signing happen only on
 * that page, with your passkey. The server checks your role and assignment again on every press.
 */
/** `roles` are the signed-in person's roles in this firm (step 24: a list); the server checks them again on every press. */
export function Months({ roles }: { roles: readonly FirmRole[] }) {
  const [clients, setClients] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    // A list that never arrives is shown as a failure, not as an empty space.
    const slow = setTimeout(() => setError((e) => e ?? "Your clients did not load in 15 seconds. Reload the page; if it happens again, tell us."), 15_000);
    void api<{ clients: string[] }>("/api/v1/clients")
      .then((r) => (r.ok ? setClients(r.data.clients) : setError(r.error)))
      .catch(() => setError("Your clients could not be loaded. Check your connection and reload."))
      .finally(() => clearTimeout(slow));
    return () => clearTimeout(slow);
  }, []);
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">Your clients</p>
      {error ? <Note text={error} tone="error" />
        : !clients ? <p className="text-sm text-muted-foreground" role="status">Loading your clients…</p>
        : clients.length === 0 ? <p className="text-sm text-muted-foreground">You are not assigned to any client yet. An owner or admin assigns you.</p>
        : clients.map((c) => <ClientOpens key={c} clientId={c} roles={roles} />)}
    </div>
  );
}

/**
 * Step 26, after rehearsal cycle 1: a client opens on the month that waits for someone, not always on last month. The
 * reviewer had an empty November in front of them while October waited. If the answer does not come, last month it is.
 */
function ClientOpens({ clientId, roles }: { clientId: string; roles: readonly FirmRole[] }) {
  const [on, setOn] = useState<OpensOn | null>(null);
  useEffect(() => {
    void api<OpensOn>(`/api/v1/clients/${encodeURIComponent(clientId)}/month`)
      .then((r) => setOn(r.ok ? r.data : { month: lastMonth(), why: "last" }))
      .catch(() => setOn({ month: lastMonth(), why: "last" }));
  }, [clientId]);
  return on ? <ClientMonth clientId={clientId} roles={roles} opensOn={on.month} /> : <p className="text-sm text-muted-foreground" role="status">Reading {clientId}…</p>;
}

function ClientMonth({ clientId, roles, opensOn }: { clientId: string; roles: readonly FirmRole[]; opensOn: string }) {
  const [month, setMonth] = useState(opensOn);
  const [brief, setBrief] = useState<Brief | undefined>(undefined);
  const [pages, setPages] = useState<Pages | null>(null);
  const [note, setNote] = useState<{ text: string; tone: "info" | "error" } | null>(null);
  const [busy, setBusy] = useState(false);
  const base = `/api/v1/months/${encodeURIComponent(clientId)}/${month}`;
  const valid = /^\d{4}-(0[1-9]|1[0-2])$/.test(month);

  async function refresh() {
    if (!valid) return;
    const [b, p] = await Promise.all([api<Brief>(base), api<Pages>(`${base}/approval-links`)]);
    // 404 is the API's "This month has not started."; anything else is a refusal worth showing.
    if (!b.ok && b.status === 404) { setBrief(null); setPages(null); return; }
    if (!b.ok) return setNote({ text: b.error, tone: "error" });
    setBrief(b.data);
    setPages(p.ok ? p.data : null);
  }
  useEffect(() => {
    setBrief(undefined);
    setPages(null);
    setNote(null);
    void refresh();
  }, [month]); // eslint-disable-line react-hooks/exhaustive-deps

  async function start() {
    setBusy(true);
    setNote(null);
    const r = await api<{ workflowId?: string }>(`${base}/start`, { method: "POST" });
    setBusy(false);
    if (!r.ok) return setNote({ text: r.status === 409 ? "This month has already started." : r.error, tone: "error" });
    setNote({ text: "Started. Check again in a few seconds.", tone: "info" });
    await refresh();
  }

  const state = brief?.matter?.state ?? null;
  // The founder's decision (18 December 2026): an ended month is "signed with N open items", never only "finished".
  const facts = (brief?.facts ?? []) as Array<{ body: Record<string, unknown> }>;
  const shown = state === "finished" ? signedWith(openItemsOf(facts), selfSignedOf(facts)) : state?.replaceAll("_", " ");
  return (
    <div className="space-y-2 rounded-md border p-3">
      <p className="text-sm font-medium">{clientId}</p>
      <div className="flex items-end gap-2">
        <div className="flex-1 space-y-1">
          <Label htmlFor={`month-${clientId}`}>Month</Label>
          <Input id={`month-${clientId}`} value={month} onChange={(e) => setMonth(e.target.value.trim())} placeholder="YYYY-MM" />
        </div>
        <Button variant="outline" onClick={() => void refresh()} disabled={!valid || busy}>Check</Button>
      </div>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {!valid ? "Write the month as YYYY-MM." : brief === undefined ? "Reading…" : state ? `State: ${shown}${brief?.waitingFor ? `, waiting for ${brief.waitingFor}` : ""}. ${brief?.facts?.length ?? 0} facts in the case file.` : "Not started."}
      </p>
      {/* Step 24, found walking through staging as the owner: a Start button the owner may not press, refused when pressed. */}
      {valid && brief !== undefined && !state && may(roles, "start_month") ? <Button className="w-full" onClick={() => void start()} disabled={busy}>Start {month}</Button> : null}
      {valid && brief !== undefined && !state && !may(roles, "start_month") ? <p className="text-sm text-muted-foreground">Months are started by {whoMay("start_month")}.</p> : null}
      {pages?.waiting && pages.pages?.length ? (
        <div className="grid gap-2">
          {pages.pages.map((p) => (
            <Button key={p.page} asChild><a href={p.page}>{p.decision === "sign" ? "Open the signing page" : p.proposalId ? `Open the page for entry ${p.proposalId}` : "Open the month's approval page"}</a></Button>
          ))}
        </div>
      ) : null}
      {note ? <Note text={note.text} tone={note.tone} /> : null}
    </div>
  );
}
