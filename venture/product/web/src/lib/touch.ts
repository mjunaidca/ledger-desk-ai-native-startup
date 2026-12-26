import { type ChallengeOptions, passkeyRequest, touchOf } from "../../screens/approve/passkey";

/** A touch of a passkey the person already has, sent with the change it allows (step 24, F-01 and F-19). Throws with a sentence to show. */
export async function touchFor(act: "passkeys" | "people" | "confirm-reviewer" | "review-myself", memberId?: string): Promise<Record<string, string>> {
  return touchWith({ for: act, ...(memberId ? { memberId } : {}) });
}
export type FirmSignInChange = "register" | "verify-domain" | "delete-provider" | "passwords-off" | "passwords-on";
/** The same for one change to a firm's own sign-in, for the firm the page shows (step 47). */
export const touchForFirmSignIn = (what: FirmSignInChange, firmId: string) => touchWith({ for: "firm-sign-in", what, firmId });

async function touchWith(asked: Record<string, string>): Promise<Record<string, string>> {
  const res = await fetch("/api/auth/passkey-guard/begin", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify(asked) });
  if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) as { message?: string }).message ?? "The passkey check could not start. Nothing was changed.");
  return { "x-passkey-proof": JSON.stringify(await answerWithPasskey((await res.json()) as ChallengeOptions)) };
}

/** One touch for a request the server made. Throws with a sentence to show. */
export async function answerWithPasskey(options: ChallengeOptions) {
  const cred = await navigator.credentials.get(passkeyRequest(options)).catch(() => null);
  if (!cred) throw new Error("Your passkey was not touched, so nothing was changed.");
  return touchOf(cred as PublicKeyCredential);
}
