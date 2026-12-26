import { useEffect, useState } from "react";
import { Note, Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth-client";
import { aRoleWords, type FirmRole, hasRole, rolesOf } from "../../../src/auth/roles";
import { HomeLink, Loading } from "./setup/parts";

type Invitation = { firm: string; from: string; roles: FirmRole[] };
/** What each role does, in the words of the How it works page. */
const DOES: Partial<Record<FirmRole, string>> = {
  owner: "You invite people, give them roles and confirm each reviewer.",
  admin: "You invite people and give them roles.",
  preparer: "You start the month and answer the AI's questions.",
  reviewer: "You approve entries and sign, on our own page, with a passkey. The firm's owner confirms you first.",
  viewer: "You read the clients you are assigned to. You change nothing.",
  client: "You send receipts and ask how the month stands.",
};

/** Accepts an invitation to a firm for the person signed in; Better Auth checks the invitation is for their email. */
export function AcceptInvitation() {
  const session = auth.useSession();
  const id = new URLSearchParams(location.search).get("id") ?? "";
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [invitation, setInvitation] = useState<Invitation | null | undefined>(undefined);

  useEffect(() => {
    if (session.isPending) return;
    if (!session.data) return location.replace(`/sign-in?next=${encodeURIComponent(location.pathname + location.search)}`);
    if (!id) return setInvitation(null);
    void auth.organization.getInvitation({ query: { id } }).then((r) => {
      // Refused: its own sentence says why, such as another email or an invitation that has run out.
      if (r.error) { setError(r.error.message ?? "The invitation could not be read."); return setInvitation(null); }
      setInvitation({ firm: r.data.organizationName, from: r.data.inviterEmail, roles: rolesOf(r.data.role) });
    }).catch(() => { setError("The invitation could not be read. Check your connection and reload."); setInvitation(null); });
  }, [session.isPending, session.data?.user.id]);

  async function accept() {
    setBusy(true);
    setError(null);
    const r = await auth.organization.acceptInvitation({ invitationId: id });
    if (r.error) { setBusy(false); return setError(r.error.message ?? "The invitation could not be accepted."); }
    await auth.organization.setActive({ organizationId: r.data.member.organizationId });
    // A reviewer still needs a passkey; the setup page asks for it first.
    location.assign(hasRole(invitation?.roles, "reviewer") ? "/start" : "/");
  }

  if (invitation === undefined) return <Shell title="Join a firm"><Loading>Reading your invitation…</Loading></Shell>;
  if (!invitation) {
    return (
      <Shell title="Join a firm" description={session.data ? `You are signed in as ${session.data.user.email}.` : undefined}>
        <Note text={id ? error : "This link has no invitation in it."} tone="error" />
        <p className="text-sm">Open the link your firm sent you and use the same email address it was made for. If it has run out, ask the firm's owner for a new one.</p>
        <Button variant="outline" className="w-full" onClick={async () => { await auth.signOut(); location.assign(`/sign-in?next=${encodeURIComponent(location.pathname + location.search)}`); }}>Use another email</Button>
        <HomeLink />
      </Shell>
    );
  }
  return (
    <Shell title={`Join ${invitation.firm}`} description={`${invitation.from} invited you${invitation.roles.length ? ` as ${aRoleWords(invitation.roles)}` : ""}.`}>
      {invitation.roles.some((r) => DOES[r]) ? (
        <ul className="space-y-1 rounded-md bg-muted p-3 text-sm">
          {invitation.roles.map((r) => <li key={r}>{DOES[r]}</li>)}
        </ul>
      ) : null}
      <Note text={error} tone="error" />
      <Button className="w-full" disabled={busy} onClick={accept}>Accept invitation</Button>
      <p className="text-xs text-muted-foreground">You are joining as {session.data?.user.email}.</p>
    </Shell>
  );
}

// Assumed by Claude:
// - The sentences about the admin and the viewer are Claude's, from the role table (src/auth/roles.ts); the others are on the How it works page.
