// Step 40: which app is calling is taken from the sign-in's own token, and only ChatGPT is held to ChatGPT's rule.
import { expect, it, vi } from "vitest";

const seen: Array<Record<string, unknown>> = [];
let app = "";
vi.mock("../../src/auth/connector", () => ({ resolveConnector: async () => ({ ok: true, person: {}, app, stands: async () => true }) }));
vi.mock("../../src/mcp/server", () => ({ answerMcp: async (_r: Request, c: Record<string, unknown>) => (seen.push(c), new Response("{}")) }));

import { connectorRoute } from "../../src/mcp/route";

it("ChatGPT's connection gets no billing page; Claude's does, whatever the call says about itself", async () => {
  const route = connectorRoute({ auth: {} as never, store: {} as never, connection: () => ({}) as never });
  const call = () => route.handle(new Request("https://desk.test/mcp", { method: "POST", headers: { "user-agent": "ChatGPT" }, body: "{}" }));
  for (app of ["https://chatgpt.com/oauth/abc/client.json", "https://claude.ai/oauth/mcp-oauth-client-metadata"]) await call();
  expect(seen.map((c) => c.noPayPage)).toEqual([true, undefined]);
});

// Assumed by Claude: None.
