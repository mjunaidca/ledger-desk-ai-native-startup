import { KeyRoundIcon } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Note, Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { auth, nextPath } from "@/lib/auth-client";
import { isConnecting, requestAgain } from "@/lib/connect";

/** The invitation a person was on their way to accept, if any: an account needs one (step 24, F-17). */
const invitation = () => { const next = new URL(nextPath(), location.origin); return next.pathname === "/accept-invitation" ? next.searchParams.get("id") : null; };

/** Sign in with email and password or a passkey, or create an account from an invitation. */
export function SignIn() {
  // "Create an account" on the public pages opens this page on the right form.
  const [mode, setMode] = useState<"in" | "up">(() => (new URLSearchParams(location.search).has("new") ? "up" : "in"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // A new account with nowhere else to go starts at the setup page; an invitation or a link keeps its own way.
  const done = () => location.assign(isConnecting(location.search) ? requestAgain(location.search) : mode === "up" && nextPath() === "/" ? "/start" : nextPath());

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    const password = String(f.get("password") ?? "");
    setBusy(true);
    setError(null);
    const r = mode === "in" ? await auth.signIn.email({ email, password }) : await auth.signUp.email({ email, password, name: String(f.get("name") ?? "").trim(), fetchOptions: { headers: { "x-ledger-invitation": invitation() ?? "" } } });
    setBusy(false);
    if (r.error) return setError(r.error.message ?? "That did not work. Check the email and password.");
    done();
  }

  async function withPasskey() {
    setBusy(true);
    setError(null);
    const r = await auth.signIn.passkey();
    setBusy(false);
    if (r?.error) return setError(r.error.message ?? "The passkey was not accepted.");
    done();
  }

  return (
    <Shell title={mode === "in" ? "Sign in" : "Create your account"} description={mode === "in" ? "For accounting firms, their staff and the client owners they invite." : invitation() ? "Use the email your invitation was sent to." : "If your firm invited you, open its invitation link first. Without one, you can open a firm and try the made-up client while sign-up is open."}>
      {mode === "in" ? (
        <>
          <Button className="w-full" disabled={busy} onClick={withPasskey}>
            <KeyRoundIcon aria-hidden="true" /> Sign in with a passkey
          </Button>
          <p className="flex items-center gap-3 text-xs text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">or use your password</p>
        </>
      ) : null}
      <form className="space-y-4" onSubmit={submit}>
        {mode === "up" ? (
          <div className="space-y-2">
            <Label htmlFor="name">Your name</Label>
            <Input id="name" name="name" autoComplete="name" required />
          </div>
        ) : null}
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete={mode === "in" ? "username webauthn" : "email"} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" autoComplete={mode === "in" ? "current-password" : "new-password"} minLength={12} required />
          {mode === "up" ? <p className="text-xs text-muted-foreground">At least 12 characters.</p> : null}
        </div>
        <Note text={error} tone="error" />
        {mode === "up" ? <p className="text-xs text-muted-foreground">Read the <a className="underline" href="/terms">terms</a> and the <a className="underline" href="/privacy">privacy notice</a> first. Use made-up details only until your firm is approved.</p> : null}
        <Button type="submit" variant={mode === "in" ? "outline" : "default"} className="w-full" disabled={busy}>
          {mode === "in" ? "Sign in" : "Create account"}
        </Button>
      </form>
      <Button variant="link" className="w-full" onClick={() => { setMode(mode === "in" ? "up" : "in"); setError(null); }}>
        {mode === "in" ? "New here? Create an account" : "Have an account? Sign in"}
      </Button>
    </Shell>
  );
}
