import { useEffect, useState } from "react";
import { Note, Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth-client";

/** Accepts an invitation to a firm for the person signed in; Better Auth checks the invitation is for their email. */
export function AcceptInvitation() {
  const session = auth.useSession();
  const id = new URLSearchParams(location.search).get("id") ?? "";
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!session.isPending && !session.data) location.replace(`/sign-in?next=${encodeURIComponent(location.pathname + location.search)}`);
  }, [session.isPending, session.data]);

  async function accept() {
    setBusy(true);
    const r = await auth.organization.acceptInvitation({ invitationId: id });
    if (r.error) { setBusy(false); return setError(r.error.message ?? "The invitation could not be accepted."); }
    await auth.organization.setActive({ organizationId: r.data.member.organizationId });
    location.assign("/");
  }

  return (
    <Shell title="Join a firm" description="Accept the invitation you were sent.">
      <Note text={id ? error : "This link has no invitation in it."} tone="error" />
      <Button className="w-full" disabled={!id || busy} onClick={accept}>Accept invitation</Button>
    </Shell>
  );
}
