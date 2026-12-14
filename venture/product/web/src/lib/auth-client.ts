// Better Auth's own browser client, talking to /api/auth/* on this same Worker.
import { passkeyClient } from "@better-auth/passkey/client";
import { organizationClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const auth = createAuthClient({ plugins: [organizationClient(), passkeyClient()] });

/** Where to go after signing in: only a path on this site, never another address. */
export function nextPath(search = location.search): string {
  const next = new URLSearchParams(search).get("next") ?? "/";
  return next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/";
}

/** Calls our own API on this Worker; the browser adds the Origin header the API checks on POST. */
export async function api<T>(path: string, init?: { method?: "GET" | "POST"; body?: unknown }): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string }> {
  const res = await fetch(path, {
    method: init?.method ?? "GET",
    credentials: "same-origin",
    headers: init?.body === undefined ? {} : { "content-type": "application/json" },
    body: init?.body === undefined ? undefined : JSON.stringify(init.body),
  });
  const out = (await res.json().catch(() => ({}))) as { error?: string };
  return res.ok ? { ok: true, data: out as T } : { ok: false, status: res.status, error: out.error ?? `Refused (${res.status}).` };
}
