import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import { CompanyApi } from "@/components/company-api";
import { Controls } from "@/components/controls";
import { Daily } from "@/components/home/daily";
import { Reviewers } from "@/components/reviewers";
import { Note, Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, auth } from "@/lib/auth-client";
import { touchFor } from "@/lib/touch";
import { type FirmRole, hasRole, may, roleWords, rolesOf } from "../../../src/auth/roles";

/** Step 24 (founder's decision, 18 December 2026): roles are a list, such as owner and reviewer. */
type Me = { userId: string; firmId: string; roles: FirmRole[] };

/** Who you are, in which firm and roles, as the API reads it again from the database on every request. */
export function Home() {
  const session = auth.useSession();
  const firms = auth.useListOrganizations();
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const activeFirm = (session.data?.session as { activeOrganizationId?: string | null } | undefined)?.activeOrganizationId ?? null;

  useEffect(() => {
    if (!session.isPending && !session.data) location.replace("/sign-in?next=/");
  }, [session.isPending, session.data]);
  // A new session starts in no firm. With exactly one firm, work in it; with several, the person picks.
  useEffect(() => {
    const only = firms.data?.length === 1 ? firms.data[0] : undefined;
    if (session.data && !activeFirm && only) void auth.organization.setActive({ organizationId: only.id }).then(() => location.reload());
  }, [session.data, activeFirm, firms.data]);
  useEffect(() => {
    if (!activeFirm) return setMe(null);
    // The list is read again through the one reader, so anything else is no role here too.
    void api<{ userId: string; firmId: string; roles: unknown }>("/api/v1/me").then((r) => (r.ok ? setMe({ userId: r.data.userId, firmId: r.data.firmId, roles: rolesOf(r.data.roles) }) : setError(r.error)));
  }, [activeFirm]);

  async function createFirm(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("firm") ?? "").trim();
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "firm";
    setBusy(true);
    setError(null);
    const r = await auth.organization.create({ name, slug: `${slug}-${crypto.randomUUID().slice(0, 6)}` });
    if (r.error) { setBusy(false); return setError(r.error.message ?? "The firm was not created."); }
    await auth.organization.setActive({ organizationId: r.data.id });
    location.reload();
  }
  async function choose(organizationId: string) {
    setBusy(true);
    await auth.organization.setActive({ organizationId });
    location.reload();
  }

  if (session.isPending || !session.data) return <Shell title="Loading…"><p className="text-sm text-muted-foreground">Checking your sign-in.</p></Shell>;
  const list = firms.data ?? [];
  // The daily view is the clients. Everything below is "/?view=settings", and choosing or creating a firm.
  const settings = new URLSearchParams(location.search).get("view") === "settings";
  if (activeFirm && !settings) return <Daily me={me} firms={list} error={error} busy={busy} onChoose={(id) => void choose(id)} />;
  return (
    <Shell title={`Signed in as ${session.data.user.email}`} description={me ? `Working as ${roleWords(me.roles)} at ${list.find((f) => f.id === me.firmId)?.name ?? "your firm"}.` : "Choose or create your firm."}>
      {activeFirm ? <Button size="sm" variant="outline" asChild><a href="/">Back to your clients</a></Button> : null}
      <Note text={error} tone="error" />
      {list.length > 0 ? (
        <div className="space-y-2">
          <p className="text-sm font-medium">Your firms</p>
          {list.map((f) => (
            <Button key={f.id} variant={f.id === activeFirm ? "default" : "outline"} className="h-auto min-h-9 w-full justify-between py-1.5 text-left whitespace-normal" disabled={busy || f.id === activeFirm} onClick={() => choose(f.id)}>
              {/* A long firm name wraps; the words beside it keep their place (seen cut off on the live page, 26 December 2026). */}
              <span className="min-w-0 [overflow-wrap:anywhere]">{f.name}</span>
              <span className="shrink-0 text-xs">{f.id === activeFirm ? "working in" : "switch"}</span>
            </Button>
          ))}
        </div>
      ) : null}
      {list.length === 0 && !firms.isPending ? (
        <form className="space-y-2" onSubmit={createFirm}>
          <Label htmlFor="firm">Create your firm</Label>
          <Input id="firm" name="firm" placeholder="Firm name (made up while we test)" required />
          <Button type="submit" className="w-full" disabled={busy}>Create firm (you become its owner)</Button>
        </form>
      ) : null}
      {me && hasRole(me.roles, "owner") ? <Reviewers key={me.firmId} roles={me.roles} /> : null}
      {me && may(me.roles, "invite_member") ? <Invite /> : null}
      <nav className="grid gap-2 pt-2">
        {me && may(me.roles, "write_skill") ? <Button variant="outline" asChild><a href={`/skills?firm=${encodeURIComponent(me.firmId)}`}>Your firm's rules for AI apps</a></Button> : null}
        {me && may(me.roles, "review_lessons") ? <Button variant="outline" asChild><a href={`/lessons?firm=${encodeURIComponent(me.firmId)}`}>What the worker learned</a></Button> : null}
        {me && may(me.roles, "manage_billing") ? <Button variant="outline" asChild><a href={`/billing?firm=${encodeURIComponent(me.firmId)}`}>Your price and bills</a></Button> : null}
        {me && hasRole(me.roles, "owner") ? <Button variant="outline" asChild><a href="/firm-sign-in">Your firm's own sign-in</a></Button> : null}
        {me && may(me.roles, "connect_books") ? <LinkIfThere read="/api/v1/quickbooks" href="/connect/quickbooks">Your clients' QuickBooks</LinkIfThere> : null}
        {me && may(me.roles, "settle_by_hand") ? <LinkIfThere read="/api/v1/unsettled" href="/unsettled">Entries we could not find in QuickBooks</LinkIfThere> : null}
        <OperationsLink />
        <Button variant="outline" asChild><a href="/passkey">Your passkeys (needed to approve or sign)</a></Button>
        <Button variant="outline" asChild><a href="/link">Link WhatsApp or Telegram</a></Button>
        <DisconnectApps />
        <Button variant="ghost" onClick={async () => { await auth.signOut(); location.assign("/sign-in"); }}>Sign out</Button>
      </nav>
      {me && hasRole(me.roles, "owner") ? <CompanyApi key={`software-${me.firmId}`} /> : null}
      {me && may(me.roles, "read_activity") ? <Controls key={`controls-${me.firmId}`} me={me.userId} firmId={me.firmId} /> : null}
    </Shell>
  );
}

/** Ends every AI app's connection at once (step 24, F-21), for someone who lost a device or allowed the wrong app. */
function DisconnectApps() {
  const [state, setState] = useState<"idle" | "busy" | "done" | "failed">("idle");
  async function disconnect() {
    setState("busy");
    const r = await fetch("/api/auth/connected-apps/disconnect", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: "{}" }).catch(() => null);
    setState(r?.ok ? "done" : "failed");
  }
  return (
    <>
      <Button variant="outline" disabled={state === "busy"} onClick={() => void disconnect()}>Disconnect all my AI apps</Button>
      {state === "done" ? <p className="text-sm">Disconnected. Claude and ChatGPT can no longer open Ledger Desk as you, until you connect them again.</p> : null}
      {state === "failed" ? <Note text="Your AI apps were not disconnected. Reload the page and try again." tone="error" /> : null}
    </>
  );
}

const INVITE_ROLES = ["reviewer", "preparer", "viewer", "admin", "client"] as const;

/** Owners and admins invite people. Until email is set up, the invitation link is shown here to pass on yourself. */
function Invite() {
  const [role, setRole] = useState<(typeof INVITE_ROLES)[number]>("reviewer");
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function invite(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("invite-email") ?? "").trim();
    setBusy(true);
    setError(null);
    setLink(null);
    let headers: Record<string, string>;
    try {
      headers = await touchFor("people");
    } catch (e) {
      setBusy(false);
      return setError((e as Error).message);
    }
    const r = await auth.organization.inviteMember({ email, role: role as "admin", fetchOptions: { headers } }); // the server knows our five roles; the browser client knows only its defaults
    setBusy(false);
    if (r.error) return setError(r.error.message ?? "The invitation was not made.");
    setLink(`${location.origin}/accept-invitation?id=${encodeURIComponent(r.data.id)}`);
  }

  return (
    <form className="space-y-2 rounded-md border p-3" onSubmit={invite}>
      <Label htmlFor="invite-email">Invite someone to this firm</Label>
      <Input id="invite-email" name="invite-email" type="email" placeholder="their email" required />
      <div className="flex flex-wrap gap-1" role="radiogroup" aria-label="Role">
        {INVITE_ROLES.map((r) => (
          <Button key={r} type="button" size="sm" variant={role === r ? "default" : "outline"} role="radio" aria-checked={role === r} onClick={() => setRole(r)}>{r}</Button>
        ))}
      </div>
      <Button type="submit" className="w-full" disabled={busy}>Invite as {role} (touch your passkey)</Button>
      <Note text={error} tone="error" />
      {link ? (
        <div className="space-y-1">
          <p className="text-sm">Send them this link. They open it and make an account with that email:{role === "reviewer" ? " Once they have added a passkey, you confirm them on this page." : ""}</p>
          <Input readOnly value={link} aria-label="Invitation link" onFocus={(e) => e.currentTarget.select()} />
        </div>
      ) : null}
    </form>
  );
}

/**
 * The link to our own workers' page (step 46), for a person who may open it and nobody else. Who may is the server's
 * to say: it answers that page's read only for a person of our own firm, and "No such route" to everyone else.
 */
const OperationsLink = () => <LinkIfThere read="/api/v1/operations" href="/operations">Our workers' cases</LinkIfThere>;

/** A link to a page that is not there for everyone, or not switched on everywhere (step 45's two). */
function LinkIfThere({ read, href, children }: { read: string; href: string; children: ReactNode }) {
  const [mine, setMine] = useState(false);
  useEffect(() => void api(read).then((r) => setMine(r.ok), () => undefined), [read]);
  return mine ? <Button variant="outline" asChild><a href={href}>{children}</a></Button> : null;
}

// Assumed by Claude:
// - Asking the operations read once, when the settings open, is cheap enough: every firm but ours gets "No such route" before any database read.
