import { useEffect, useState } from "react";
import { Note } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { touchFor } from "@/lib/touch";

type Reviewer = { memberId: string; name: string; email: string; passkeysAdded: string[]; confirmed: boolean };

/** The owner's list of reviewers (step 24, F-17). Until confirmed here, a reviewer cannot approve or sign. */
export function Reviewers() {
  const [list, setList] = useState<Reviewer[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function load() {
    const res = await fetch("/api/auth/reviewer-check/list", { credentials: "same-origin" }).catch(() => null);
    if (!res?.ok) return setError("Your reviewers could not be loaded. Reload the page.");
    setList((await res.json()) as Reviewer[]);
  }
  useEffect(() => void load(), []);

  async function confirm(r: Reviewer) {
    setBusy(true);
    setError(null);
    try {
      const headers = await touchFor("confirm-reviewer", r.memberId);
      const res = await fetch("/api/auth/reviewer-check/confirm", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify({ memberId: r.memberId }) });
      if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) as { message?: string }).message ?? "The reviewer was not confirmed.");
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }

  if (list?.length === 0) return null;
  return (
    <div className="space-y-3 rounded-md border p-3">
      <p className="text-sm font-medium">Your reviewers</p>
      <Note text={error} tone="error" />
      {(list ?? []).map((r) => (
        <div key={r.memberId} className="space-y-1">
          <p className="text-sm">{r.name} ({r.email}): {r.confirmed ? "confirmed" : "not confirmed, so cannot approve or sign"}</p>
          {r.confirmed ? null : r.passkeysAdded.length === 0 ? (
            <p className="text-sm text-muted-foreground">They have not added a passkey yet. Ask them to, then confirm them here.</p>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">Meet them, or call a number you already had for them. Ask: is this your account, and did you add {r.passkeysAdded.length === 1 ? "a passkey" : `${r.passkeysAdded.length} passkeys`} on {r.passkeysAdded.map((t) => new Date(t).toLocaleString()).join(" and ")}?</p>
              <Button size="sm" disabled={busy} onClick={() => void confirm(r)}>They said yes: confirm (touch your passkey)</Button>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
