import { type FormEvent, useEffect, useState } from "react";
import { Months } from "@/components/months";
import { Note, Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, auth } from "@/lib/auth-client";

type Me = { userId: string; firmId: string; role: string };

/** Who you are, in which firm and role, as the API reads it again from the database on every request. */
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
    void api<Me>("/api/v1/me").then((r) => (r.ok ? setMe(r.data) : setError(r.error)));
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
  return (
    <Shell title={`Signed in as ${session.data.user.email}`} description={me ? `Firm ${me.firmId}, role ${me.role}.` : "Choose or create your firm."}>
      <Note text={error} tone="error" />
      {list.length > 0 ? (
        <div className="space-y-2">
          <p className="text-sm font-medium">Your firms</p>
          {list.map((f) => (
            <Button key={f.id} variant={f.id === activeFirm ? "default" : "outline"} className="w-full justify-between" disabled={busy || f.id === activeFirm} onClick={() => choose(f.id)}>
              <span>{f.name}</span>
              <span className="text-xs">{f.id === activeFirm ? "working in" : "switch"}</span>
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
      {activeFirm && !error ? <Months key={activeFirm} /> : null}
      {me && (me.role === "owner" || me.role === "admin") ? <Invite /> : null}
      <nav className="grid gap-2 pt-2">
        <Button variant="outline" asChild><a href="/passkey">Your passkeys (needed to approve or sign)</a></Button>
        <Button variant="outline" asChild><a href="/link">Link WhatsApp or Telegram</a></Button>
        <Button variant="ghost" onClick={async () => { await auth.signOut(); location.assign("/sign-in"); }}>Sign out</Button>
      </nav>
    </Shell>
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
    const r = await auth.organization.inviteMember({ email, role: role as "admin" }); // the server knows our five roles; the browser client knows only its defaults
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
      <Button type="submit" className="w-full" disabled={busy}>Invite as {role}</Button>
      <Note text={error} tone="error" />
      {link ? (
        <div className="space-y-1">
          <p className="text-sm">Send them this link. They sign up with that email, then open it:</p>
          <Input readOnly value={link} aria-label="Invitation link" onFocus={(e) => e.currentTarget.select()} />
        </div>
      ) : null}
    </form>
  );
}
