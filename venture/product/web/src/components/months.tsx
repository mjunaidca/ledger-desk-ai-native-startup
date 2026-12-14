import { useEffect, useState } from "react";
import { Note } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/auth-client";

type Brief = { matter?: { state?: string; workflowId?: string } | null; waitingFor?: string | null; facts?: unknown[] } | null;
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
export function Months() {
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
        : clients.map((c) => <ClientMonth key={c} clientId={c} />)}
    </div>
  );
}

function ClientMonth({ clientId }: { clientId: string }) {
  const [month, setMonth] = useState(lastMonth());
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
        {!valid ? "Write the month as YYYY-MM." : brief === undefined ? "Reading…" : state ? `State: ${state.replaceAll("_", " ")}${brief?.waitingFor ? `, waiting for ${brief.waitingFor}` : ""}. ${brief?.facts?.length ?? 0} facts in the case file.` : "Not started."}
      </p>
      {valid && brief !== undefined && !state ? <Button className="w-full" onClick={() => void start()} disabled={busy}>Start {month}</Button> : null}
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
