import { useEffect, useState } from "react";
import { Note } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { api, auth } from "@/lib/auth-client";
import { touchFor } from "@/lib/touch";
import { roleWords } from "../../../src/auth/roles";
import type { AccessReview, ActivityRow } from "../../../src/controls/types";
import { inWords, personOf } from "../../../src/controls/words";

type Names = Record<string, string>;
const when = (iso: string) => new Date(iso).toLocaleString();

/** Step 33: who can reach what in the firm, for the owner to confirm each month, and who did what. The owner only. */
export function Controls({ me, firmId }: { me: string; firmId: string }) {
  return (
    <>
      <AccessList me={me} firmId={firmId} />
      <Activity />
    </>
  );
}

function AccessList({ me, firmId }: { me: string; firmId: string }) {
  const [got, setGot] = useState<{ firmId: string; review: AccessReview | null; names: Names } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function load() {
    const r = await api<{ firmId: string; review: AccessReview | null; names: Names }>("/api/v1/access");
    if (r.ok) setGot(r.data);
    else setError(r.error);
  }
  useEffect(() => void load(), []);

  async function confirm(month: string) {
    setBusy(true);
    setError(null);
    const r = await api("/api/v1/access/confirm", { method: "POST", body: { month, firmId: got?.firmId } });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    await load();
  }
  async function remove(userId: string, name: string) {
    if (!window.confirm(`Remove ${name} from this firm? They lose access at once.`)) return;
    setBusy(true);
    setError(null);
    setSaid(null);
    try {
      const members = await auth.organization.listMembers({ query: { organizationId: firmId, limit: 1000 } });
      const them = members.data?.members.find((m) => m.userId === userId);
      if (!them) throw new Error("They are no longer in this firm.");
      const headers = await touchFor("people");
      const r = await auth.organization.removeMember({ memberIdOrEmail: them.id, organizationId: firmId, fetchOptions: { headers } });
      if (r.error) throw new Error(r.error.message ?? "They were not removed.");
      setSaid(`${name} was removed. This list still shows how things stood on the day it was made.`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const review = got?.review;
  return (
    <div className="space-y-3 rounded-md border p-3">
      <p className="text-sm font-medium">Who can reach your firm's work</p>
      <Note text={error} tone="error" />
      <Note text={said} />
      {got && !review ? <p className="text-sm text-muted-foreground">Your first list is made tonight. A new one comes each month.</p> : null}
      {review ? (
        <>
          <p className="text-sm text-muted-foreground">As it stood on {when(review.madeAt)}. Is each person still right? Remove anyone who is not, then confirm.</p>
          <ul className="space-y-2">
            {review.people.map((p) => {
              const name = personOf(p.userId, got.names)!;
              return (
                <li key={p.userId} className="flex items-start justify-between gap-2 text-sm">
                  <span>
                    {name}{p.userId === me ? " (you)" : ""}: {roleWords(p.roles)}
                    <span className="block text-muted-foreground">
                      Clients: {p.clients.length ? p.clients.join(", ") : "none"}. Last started working here: {p.lastSeen ? when(p.lastSeen) : "not since this record began"}.{p.apps ? ` AI apps connected: ${p.apps}.` : ""}
                    </span>
                  </span>
                  {p.userId === me ? null : <Button size="sm" variant="outline" disabled={busy} onClick={() => void remove(p.userId, name)}>Remove</Button>}
                </li>
              );
            })}
          </ul>
          {review.keys.map((k) => <p key={k.name} className="text-sm">Your own software: key "{k.name}" ({k.scope}, clients: {k.clients.join(", ") || "none"}), made by {personOf(k.madeBy, got.names)}</p>)}
          {review.confirmed ? (
            <p className="text-sm">Confirmed by {personOf(review.confirmed.by, got.names)} on {when(review.confirmed.at)}.</p>
          ) : (
            <Button className="w-full" disabled={busy} onClick={() => void confirm(review.month)}>Confirm this list for {review.month}</Button>
          )}
        </>
      ) : null}
    </div>
  );
}

function Activity() {
  const [rows, setRows] = useState<ActivityRow[] | null>(null);
  const [names, setNames] = useState<Names>({});
  const [older, setOlder] = useState<string | undefined>();
  const [all, setAll] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function load(everything: boolean, before?: string) {
    setBusy(true);
    setError(null);
    const r = await api<{ rows: ActivityRow[]; names: Names; older?: string }>(`/api/v1/activity?all=${everything ? 1 : 0}${before ? `&before=${encodeURIComponent(before)}` : ""}`);
    setBusy(false);
    if (!r.ok) return setError(r.error);
    setAll(everything);
    setRows((was) => (before ? [...(was ?? []), ...r.data.rows] : r.data.rows));
    setNames((was) => ({ ...was, ...r.data.names }));
    setOlder(r.data.older);
  }
  return (
    <div className="space-y-3 rounded-md border p-3">
      <p className="text-sm font-medium">Who did what in your firm</p>
      <Note text={error} tone="error" />
      {rows === null ? <Button size="sm" variant="outline" disabled={busy} onClick={() => void load(false)}>Show the activity log</Button> : null}
      {rows ? (
        <>
          <Button size="sm" variant="outline" disabled={busy} onClick={() => void load(!all)}>{all ? "Show people only" : "Show the AI's steps too"}</Button>
          <ul className="space-y-2">
            {rows.map((r) => {
              const { who, did } = inWords(r, names);
              return (
                <li key={r.id} className="text-sm">
                  {who ? `${who} ` : ""}{did}
                  <span className="block text-muted-foreground">{when(r.at)}</span>
                </li>
              );
            })}
          </ul>
          {rows.length === 0 ? <p className="text-sm">Nothing yet.</p> : null}
          {older ? <Button size="sm" variant="outline" disabled={busy} onClick={() => void load(all, older)}>Older</Button> : null}
          <p className="text-sm text-muted-foreground">Failed sign-ins are not in this list: they name no firm.</p>
        </>
      ) : null}
    </div>
  );
}
