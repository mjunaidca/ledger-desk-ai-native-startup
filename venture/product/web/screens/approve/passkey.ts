// The browser side of the passkey touch (step 20 page, moved in step 22). Browser types only, so it lives with the page.
const toBytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const toText = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

export interface ChallengeOptions { challenge: string; rpId: string; timeout?: number; allowCredentials?: Array<{ id: string; transports?: string[] }> }

/** The request for the browser's passkey: a fingerprint or PIN is required for this act. */
export function passkeyRequest(o: ChallengeOptions): CredentialRequestOptions {
  return { publicKey: { challenge: toBytes(o.challenge), rpId: o.rpId, timeout: o.timeout, userVerification: "required", allowCredentials: (o.allowCredentials ?? []).map((c) => ({ type: "public-key" as const, id: toBytes(c.id), transports: c.transports as AuthenticatorTransport[] | undefined })) } };
}

/** The touch, as the server reads it. */
export function touchOf(cred: PublicKeyCredential) {
  const r = cred.response as AuthenticatorAssertionResponse;
  return { id: cred.id, rawId: toText(cred.rawId), type: cred.type, clientExtensionResults: cred.getClientExtensionResults(), response: { clientDataJSON: toText(r.clientDataJSON), authenticatorData: toText(r.authenticatorData), signature: toText(r.signature), userHandle: r.userHandle ? toText(r.userHandle) : undefined } };
}

