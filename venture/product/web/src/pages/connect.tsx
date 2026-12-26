import { CheckIcon, XIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Note, Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth-client";
import { Loading } from "./setup/parts";
import { FIRM_SHOWN, isConnecting, requestAgain, whoAsks } from "@/lib/connect";

const NOT_HERE = "Start from the AI app: add Ledger Desk there, and it brings you here.";

/** The person works in no firm yet, so they choose the one this connection is for. */
export function ConnectFirm() {
  const firms = auth.useListOrganizations();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function choose(organizationId: string) {
    setBusy(true);
    const r = await auth.organization.setActive({ organizationId });
    if (r.error) { setBusy(false); return setError(r.error.message ?? "That firm could not be chosen."); }
    location.assign(requestAgain(location.search));
  }
  if (!isConnecting(location.search)) return <Shell title="Connect an AI app"><Note text={NOT_HERE} /></Shell>;
  const list = firms.data ?? [];
  return (
    <Shell title="Which firm is this for?" description="One connection works in one firm. To use another firm, connect again.">
      <Note text={error} tone="error" />
      {firms.isPending ? <Loading>Reading your firms…</Loading> : null}
      {list.map((f) => <Button key={f.id} variant="outline" className="h-auto min-h-11 w-full justify-start whitespace-normal text-left" disabled={busy} onClick={() => choose(f.id)}>{f.name}</Button>)}
      {list.length === 0 && !firms.isPending ? <Note text="You are in no firm yet. Create one or accept an invitation first, then connect again from the AI app." /> : null}
      {list.length === 0 && !firms.isPending ? <Button variant="outline" className="w-full" asChild><a href="/start">Create a firm</a></Button> : null}
    </Shell>
  );
}

/** The person says yes or no to one AI app, for the firm named on the screen. */
export function ConnectAllow() {
  const session = auth.useSession();
  const firms = auth.useListOrganizations();
  const [name, setName] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The firm is fixed when the screen opens, and sent with the answer. If another tab moved the session to
  // another firm meanwhile, our sign-in refuses the answer.
  const [firmId, setFirmId] = useState<string | null>(null);
  const who = whoAsks(location.search);
  const active = (session.data?.session as { activeOrganizationId?: string | null } | undefined)?.activeOrganizationId ?? null;
  const firm = firms.data?.find((f) => f.id === firmId);

  useEffect(() => { if (active) setFirmId((was) => was ?? active); }, [active]);
  useEffect(() => {
    if (!who) return;
    void fetch(`/api/auth/oauth2/public-client?client_id=${encodeURIComponent(who.clientId)}`, { credentials: "same-origin" })
      .then((r) => (r.ok ? (r.json() as Promise<{ client_name?: string }>) : null))
      .then((c) => setName(c?.client_name ?? null));
  }, [who?.clientId]);

  async function answer(accept: boolean) {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/auth/oauth2/consent", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json", [FIRM_SHOWN]: firmId ?? "" }, body: JSON.stringify({ accept, oauth_query: location.search.slice(1) }) });
    const out = (await res.json().catch(() => ({}))) as { url?: string; code?: string };
    if (res.ok && out.url) return location.assign(out.url);
    setBusy(false);
    if (out.code === "NOT_LET_IN") return setError("Your firm's owner has not let your role connect an AI app. Nothing was connected. Ask them to change it.");
    if (out.code === "FIRM_CHANGED") return setError("You moved to another firm in another tab. Nothing was connected. Reload this page to see which firm it is for now.");
    setError("This request has run out or was changed. Nothing was connected. Start again from the AI app.");
  }

  if (!who || !isConnecting(location.search)) return <Shell title="Connect an AI app"><Note text={NOT_HERE} /></Shell>;
  return (
    <Shell title={`Connect ${name ?? "an AI app"}?`} description={`The request comes from ${who.host}. Your answer goes back to ${who.sendsTo}.`}>
      <div className="space-y-3 text-sm">
        <div className="space-y-2 rounded-md border p-3">
          <h2 className="font-medium">For {firm?.name ?? "your firm"}, with your own role there, it can:</h2>
          <ul className="space-y-2">
            {["read the books and documents of the clients you are assigned to", "draft entries, answer questions and start a month, if your role may"].map((can) => (
              <li key={can} className="flex gap-2"><CheckIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ok" />{can}</li>
            ))}
          </ul>
          <p className="flex gap-2 border-t pt-2"><XIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-danger" /><span>It cannot approve, post or sign. You do that here, with your passkey.</span></p>
        </div>
        <p>It stays connected between conversations until you remove it in the AI app, or leave it unused for 30 days.</p>
        <p className="text-muted-foreground">What it reads goes to the company that runs the AI app, under your agreement with them. Use made-up data while we test.</p>
      </div>
      <Note text={error} tone="error" />
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" disabled={busy} onClick={() => answer(false)}>Cancel</Button>
        <Button disabled={busy || !firm} onClick={() => answer(true)}>Allow</Button>
      </div>
    </Shell>
  );
}

// Assumed by Claude:
// - The words on the Allow screen are Claude's and not confirmed by me yet.
