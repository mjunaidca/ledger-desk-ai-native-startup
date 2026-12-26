import { useEffect, useState } from "react";
import { StopSwitch, WorkerSwitch } from "@/components/company-api";
import { ClientTable } from "@/components/home/client-table";
import { Packages } from "@/components/packages";
import { Note, Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/auth-client";
import { type FirmRole, hasRole, roleWords } from "../../../../src/auth/roles";

type Me = { userId: string; firmId: string; roles: FirmRole[] };
/** The rest of the home page, one click away: people, programs, records and your own account. */
export const SETTINGS = "/?view=settings";

/** The daily view: the clients, and nothing that is not needed every day. The stop switch is one press away. */
export function Daily({ me, firms, error, busy, onChoose }: { me: Me | null; firms: Array<{ id: string; name: string }>; error: string | null; busy: boolean; onChoose: (firmId: string) => void }) {
  const staff = me !== null && !hasRole(me.roles, "client");
  const others = firms.filter((f) => f.id !== me?.firmId);
  return (
    <Shell title="Your clients" description={me ? `Working as ${roleWords(me.roles)} at ${firms.find((f) => f.id === me.firmId)?.name ?? "your firm"}.` : undefined}>
      <div className="flex flex-wrap items-start gap-2">
        {staff ? <Stop key={`stop-${me.firmId}`} roles={me.roles} /> : null}
        <Button size="sm" variant="ghost" asChild><a href={SETTINGS}>Settings and account</a></Button>
        {me ? others.map((f) => <Button key={f.id} size="sm" variant="ghost" className="h-auto min-h-8 max-w-full shrink py-1 text-left whitespace-normal [overflow-wrap:anywhere]" disabled={busy} onClick={() => onChoose(f.id)}>Switch to {f.name}</Button>) : null}
      </div>
      <Note text={error} tone="error" />
      {me && hasRole(me.roles, "owner") ? <OwnerAsks key={`asks-${me.firmId}`} /> : null}
      {me && hasRole(me.roles, "reviewer") ? <Packages key={me.firmId} /> : null}
      {error ? null : <ClientTable roles={me?.roles ?? null} />}
    </Shell>
  );
}

/**
 * The stop switch and the month-work switch, behind one button that says how they are set. When either is on, or cannot
 * be read, the panels are already open: nobody should have to press to learn that the work is stopped.
 */
function Stop({ roles }: { roles: readonly FirmRole[] }) {
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState("Stop switch");
  async function read(first: boolean) {
    const [stop, worker] = await Promise.all([api<{ stopped: boolean }>("/api/v1/stop").catch(() => null), api<{ month: string }>("/api/v1/worker").catch(() => null)]);
    const stopped = stop?.ok ? stop.data.stopped : null;
    // null: the read failed. It is never taken for "not paused" (Codex's review, 25 December 2026, finding 7).
    const paused = worker?.ok ? worker.data.month === "suspended" : null;
    setSaid(stopped === null ? "Stop switch: could not be read" : stopped ? "Stop switch: ON" : paused === null ? "Stop switch: off, month work could not be read" : paused ? "Stop switch: off, month work paused" : "Stop switch: off");
    if (first && (stopped !== false || paused !== false)) setOpen(true);
  }
  useEffect(() => void read(true), []);
  return (
    <>
      <Button size="sm" variant="outline" aria-expanded={open} aria-controls="stop-panels" onClick={() => { if (open) void read(false); setOpen(!open); }}>{open ? "Close the stop switch" : said}</Button>
      <div id="stop-panels" hidden={!open} className="order-last grid w-full gap-3 sm:grid-cols-2">{open ? <><StopSwitch roles={roles} /><WorkerSwitch roles={roles} /></> : null}</div>
    </>
  );
}

/** What only the owner can do, and what others wait for: told here because its place is no longer on this page. */
function OwnerAsks() {
  const [asks, setAsks] = useState<string[]>([]);
  useEffect(() => {
    void Promise.all([
      api<Array<{ confirmed: boolean }>>("/api/auth/reviewer-check/list").catch(() => null),
      api<{ review: { month: string; confirmed?: unknown } | null }>("/api/v1/access").catch(() => null),
    ]).then(([reviewers, access]) => {
      const waiting = reviewers?.ok && Array.isArray(reviewers.data) ? reviewers.data.filter((r) => !r.confirmed).length : 0;
      const review = access?.ok ? access.data.review : null;
      setAsks([
        ...(waiting ? [`${waiting === 1 ? "1 reviewer is" : `${waiting} reviewers are`} not confirmed, and cannot approve or sign until you confirm them.`] : []),
        ...(review && !review.confirmed ? [`The list of who can reach your firm's work, for ${review.month}, waits for you to confirm it.`] : []),
      ]);
    });
  }, []);
  if (!asks.length) return null;
  return (
    <div className="space-y-1 rounded-md bg-warn-bg px-3 py-2 text-sm text-warn" role="status">
      {asks.map((a) => <p key={a}>{a} <a className="font-medium underline underline-offset-2" href={SETTINGS}>Open settings</a></p>)}
    </div>
  );
}

// Assumed by Claude: a reviewer list or access list that cannot be read is told on the settings page, which reads it again.
