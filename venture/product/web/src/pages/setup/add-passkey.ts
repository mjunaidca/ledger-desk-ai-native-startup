import { auth } from "@/lib/auth-client";
import { touchFor } from "@/lib/touch";

/** Makes a passkey on this device. Someone who has one already touches it first. Throws with a sentence to show. */
export async function addPasskey(hasOne: boolean): Promise<void> {
  const headers = hasOne ? await touchFor("passkeys") : {};
  const r = await auth.passkey.addPasskey({ name: `${navigator.platform || "This device"} (${new Date().toISOString().slice(0, 10)})`, fetchOptions: { headers } });
  if (r?.error) throw new Error(r.error.message ?? "No passkey was added.");
}

// Assumed by Claude: None.
