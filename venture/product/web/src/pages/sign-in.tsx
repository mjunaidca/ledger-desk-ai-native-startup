import { type FormEvent, useState } from "react";
import { Note, Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { auth, nextPath } from "@/lib/auth-client";
import { isConnecting, requestAgain } from "@/lib/connect";

/** Sign in with email and password or a passkey, or create an account (a firm is created after). */
export function SignIn() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const done = () => location.assign(isConnecting(location.search) ? requestAgain(location.search) : nextPath());

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    const password = String(f.get("password") ?? "");
    setBusy(true);
    setError(null);
    const r = mode === "in" ? await auth.signIn.email({ email, password }) : await auth.signUp.email({ email, password, name: String(f.get("name") ?? "").trim() });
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
    <Shell title={mode === "in" ? "Sign in" : "Create your account"} description={mode === "in" ? "For staff of a firm and client owners who were invited." : "Then you create your firm, or accept an invitation to one."}>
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
        <Button type="submit" className="w-full" disabled={busy}>
          {mode === "in" ? "Sign in" : "Create account"}
        </Button>
      </form>
      {mode === "in" ? (
        <Button variant="outline" className="w-full" disabled={busy} onClick={withPasskey}>
          Sign in with a passkey
        </Button>
      ) : null}
      <Button variant="link" className="w-full" onClick={() => { setMode(mode === "in" ? "up" : "in"); setError(null); }}>
        {mode === "in" ? "New here? Create an account" : "Have an account? Sign in"}
      </Button>
    </Shell>
  );
}
