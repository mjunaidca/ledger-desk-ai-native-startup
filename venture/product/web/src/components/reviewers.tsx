import { useEffect, useState } from "react";
import { Note } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { touchFor } from "@/lib/touch";
import { type FirmRole, hasRole } from "../../../src/auth/roles";

type Reviewer = { memberId: string; name: string; email: string; passkeysAdded: string[]; confirmed: boolean; self: boolean; selfConfirmed: boolean };

/**
 * The owner's list of reviewers (step 24, F-17). Until confirmed here, a reviewer cannot approve or sign.
 * Step 24 (founder's decision, 18 December 2026): an owner who works alone, or also reviews, makes themselves a
 * reviewer here with their own passkey touch, and is told that everything they approve or sign says so (F-31).
 */
export function Reviewers({ roles }: { roles: readonly FirmRole[] }) {
  const [list, setList] = useState<Reviewer[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function load() {
    const res = await fetch("/api/auth/reviewer-check/list", { credentials: "same-origin" }).catch(() => null);
    if (!res?.ok) return setError("Your reviewers could not be loaded. Reload the page.");
    setList((await res.json()) as Reviewer[]);
  }
  useEffect(() => void load(), []);

  async function run(act: () => Promise<Response>, failed: string) {
    setBusy(true);
    setError(null);
    try {
      const res = await act();
      if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) as { message?: string }).message ?? failed);
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function confirm(r: Reviewer) {
    const done = await run(async () => {
      const headers = await touchFor("confirm-reviewer", r.memberId);
      return fetch("/api/auth/reviewer-check/confirm", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify({ memberId: r.memberId }) });
    }, "The reviewer was not confirmed.");
    if (done) await load();
  }

  async function reviewMyself() {
    const done = await run(async () => {
      const headers = await touchFor("review-myself");
      return fetch("/api/auth/reviewer-check/review-myself", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json", ...headers }, body: "{}" });
    }, "Nothing was changed.");
    // The page reads the person's roles again, so the month and the approval pages see the new one.
    if (done) location.reload();
  }

  const iReview = hasRole(roles, "reviewer");
  const others = (list ?? []).filter((r) => !r.self);
  const me = (list ?? []).find((r) => r.self);
  return (
    <div className="space-y-3 rounded-md border p-3">
      <p className="text-sm font-medium">Your reviewers</p>
      <Note text={error} tone="error" />
      {!iReview ? (
        <div className="space-y-1">
          <p className="text-sm">Work alone, or review the work yourself too?</p>
          <p className="text-sm text-muted-foreground">
            You can review and sign yourself. The AI still prepares every entry from what you report, and you approve it on the approval page. Because no
            second person confirmed you, Ledger Desk marks everything you approve or sign as "self-confirmed reviewer". Do this only on your own device: it
            needs a touch of your passkey.
          </p>
          <Button size="sm" disabled={busy} onClick={() => void reviewMyself()}>I also review and sign (touch your passkey)</Button>
        </div>
      ) : me ? (
        <div className="space-y-1">
          <p className="text-sm">You: {me.confirmed ? "self-confirmed reviewer" : "reviewer, not confirmed now, so you cannot approve or sign"}</p>
          <p className="text-sm text-muted-foreground">Everything you approve or sign says "self-confirmed reviewer".</p>
          {me.confirmed ? null : <Button size="sm" disabled={busy} onClick={() => void reviewMyself()}>Confirm myself again (touch your passkey)</Button>}
        </div>
      ) : null}
      {others.map((r) => (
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
