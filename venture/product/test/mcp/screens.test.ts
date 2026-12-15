// Step 21: the addresses the connect screens build, put through the real sign-in.
import { describe, expect, it } from "vitest";
import { FIRM_SHOWN } from "../../src/auth/connector";
import { FIRM_SHOWN as SENT, isConnecting, requestAgain, whoAsks } from "../../web/src/lib/connect";
import { authWorld, BASE } from "../tenant/auth-kit";
import { APP_ID, follow } from "./connect";

describe("the connect screens", () => {
  it("after signing in, the app's request goes on to the question, also when it asked for a fresh sign-in", async () => {
    const w = await authWorld();
    const page = await follow(w, null, { prompt: "login consent" });
    expect(page.pathname).toBe("/sign-in");
    expect(isConnecting(page.search)).toBe(true);
    const p = await w.person("Ann");
    await w.auth.api.setActiveOrganization({ headers: p.headers, body: { organizationId: await w.firm(p.headers, "Sample Firm") } });
    const res = await w.auth.handler(new Request(`${BASE}${requestAgain(page.search)}`, { headers: p.headers, redirect: "manual" }));
    expect(new URL(res.headers.get("location")!, BASE).pathname).toBe("/connect/allow");
  });
  it("the Allow screen names its firm by the word our sign-in reads", () => {
    expect(SENT).toBe(FIRM_SHOWN);
  });
  it("names the app by its checked address, not by the name it gives itself", async () => {
    const w = await authWorld();
    const page = await follow(w, (await w.person("Ann")).headers);
    expect(whoAsks(page.search)).toEqual({ clientId: APP_ID, host: "assistant.example", sendsTo: "assistant.example" });
    expect(whoAsks("?client_id=nonsense")).toBeNull();
    expect(isConnecting("?next=/")).toBe(false);
  });
});

// Assumed by Claude:
// - The screens themselves are checked in a real browser on staging; only their addresses are tested here.
