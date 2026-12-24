// Step 39: what the standard Skills extension (io.modelcontextprotocol/skills) does in our own runtime, with the
// packages we already pin. No product code is used, and the skill is made up. If a package update changes one of these
// answers, this says so before a customer's AI app does.
import { McpServer } from "@modelcontextprotocol/server";
import { type Skill, SkillsExtension, skillEntry } from "@modelcontextprotocol/server/ext/skills";
import { createMcpHandler } from "agents/mcp/server";
import { describe, expect, it } from "vitest";

const NAME = "made-up-method";
const URI = `skill://${NAME}/SKILL.md`;
const FILES = { "SKILL.md": `---\nname: ${NAME}\ndescription: A made-up method.\n---\n\nDo the made-up thing.\n` };

async function ask(method: string, params: Record<string, unknown> = {}, scope: "public" | "private" | null = null) {
  const entry: Skill = await skillEntry(NAME, FILES);
  const handler = createMcpHandler(() => {
    const server = new McpServer({ name: "made-up", version: "1" }, { capabilities: {} });
    new SkillsExtension({
      strict: true,
      ...(scope ? { cacheHint: { ttlMs: 1000, cacheScope: scope } } : {}),
      source: {
        list: async () => ({ skills: [entry] }),
        get: async (uri) => (uri === URI ? entry : undefined),
        read: async (uri) => (uri === URI ? { text: FILES["SKILL.md"], mimeType: "text/markdown" } : undefined),
      },
    }).attach(server);
    return server;
  }, { route: "/mcp" });
  const _meta = { "io.modelcontextprotocol/protocolVersion": "2026-07-28", "io.modelcontextprotocol/clientInfo": { name: "sample", version: "1" }, "io.modelcontextprotocol/clientCapabilities": { extensions: { "io.modelcontextprotocol/skills": {} } } };
  const name: Record<string, string> = typeof params.uri === "string" ? { "mcp-name": params.uri } : {};
  const res = await handler(new Request("https://made-up.example/mcp", { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2026-07-28", "mcp-method": method, ...name }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: { ...params, _meta } }) }), {}, { props: {} } as unknown as ExecutionContext);
  const text = await res.text();
  return JSON.parse(text.startsWith("{") ? text : (text.split("\n").find((l) => l.startsWith("data: {")) ?? "").slice(6)) as { result?: any; error?: { code: number; message: string } };
}

describe("the standard Skills extension in the Workers runtime", () => {
  it("is announced to the AI app", async () => {
    expect((await ask("server/discover")).result.capabilities.extensions).toHaveProperty("io.modelcontextprotocol/skills");
  });
  it("lists a skill with a fingerprint for every file, and reads it", async () => {
    const listed = (await ask("skills/list")).result;
    expect(listed.skills).toHaveLength(1);
    expect(listed.skills[0].resources[0]).toMatchObject({ uri: URI, digest: expect.stringMatching(/^sha256:[0-9a-f]{64}$/) });
    expect((await ask("resources/read", { uri: URI })).result.contents[0].text).toContain("made-up thing");
  });
  it("is private when we say nothing, on the list, one skill and a file", async () => {
    for (const [m, p] of [["skills/list", {}], ["skills/get", { uri: URI }], ["resources/read", { uri: URI }]] as const) expect((await ask(m, p)).result.cacheScope, m).toBe("private");
  });
  it("one setting covers every answer: 'public' would mark them all public", async () => {
    for (const [m, p] of [["skills/list", {}], ["resources/read", { uri: URI }]] as const) expect((await ask(m, p, "public")).result.cacheScope, m).toBe("public");
  });
  it("a skill it does not serve is refused, not answered empty", async () => {
    expect((await ask("skills/get", { uri: "skill://another/SKILL.md" })).error).toBeTruthy();
    expect((await ask("resources/read", { uri: "skill://another/SKILL.md" })).error).toBeTruthy();
  });
});

// Assumed by Claude:
// - Reading version 2026-07-28 of the protocol is enough here; older AI apps are tried live in this step's instruction 5.
