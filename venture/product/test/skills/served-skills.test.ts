// Step 39, instruction 3: written before the code, so these fail first. Two made-up firms. The reader below is one whose
// database wall and filters have both failed: it hands every firm's skills, drafts included, to whoever asks. What
// reaches the AI app must still be right. The database's own wall gets its own tests once the table exists.
import { describe, expect, it } from "vitest";
import { answerMcp, type Connection } from "../../src/mcp/server";
import { createDoor } from "../../src/dsor/door";
import { fakeAdapter } from "../../src/dsor/adapters";
import { memoryStore } from "../../src/dsor/store";
import type { Caller } from "../../src/dsor/types";
import { SHARED } from "../../src/skills/shared.generated";
import { approveSkill, type SkillFor, type SkillReader, type SkillVersion } from "../../src/skills/contract";
import { booksSeed, CLIENT_1, CLIENT_2, CLIENT_B, FIRM_A, FIRM_B, firmSeed, LINK_SECRET, NOW, PREPARER, REVIEWER, REVIEWER_B, RULES } from "../kit";
import { BASE } from "../tenant/auth-kit";

const NEW = "2026-07-28";
const yes = (fingerprint: string) => ({ by: "u-owner", at: "2026-12-01T00:00:00.000Z", fingerprint });
function skill(who: SkillFor, name: string, over: Partial<SkillVersion> = {}): SkillVersion {
  const fingerprint = `made-up-${name}-${over.version ?? 1}`;
  return { for: who, name, version: 1, files: { "SKILL.md": `---\nname: ${name}\ndescription: Made up, for ${name}.\n---\n\nSecret of ${name}, version ${over.version ?? 1}.\n` }, fingerprint, approved: yes(fingerprint), ...over };
}
const ALL: SkillVersion[] = [
  skill({ scope: "shared" }, "made-up-shared"),
  skill({ scope: "shared" }, "made-up-shared-draft", { approved: null }),
  skill({ scope: "firm", firmId: FIRM_A }, "firm-a-rules"),
  skill({ scope: "firm", firmId: FIRM_A }, "firm-a-rules", { version: 2, approved: null }),
  skill({ scope: "client", firmId: FIRM_A, clientId: CLIENT_1 }, "client-1-rules"),
  skill({ scope: "client", firmId: FIRM_A, clientId: CLIENT_2 }, "client-2-rules"),
  skill({ scope: "firm", firmId: FIRM_B }, "firm-b-rules"),
  skill({ scope: "client", firmId: FIRM_B, clientId: CLIENT_B }, "client-b-rules"),
  // Approved once, then its files changed: the approval is for other files.
  skill({ scope: "firm", firmId: FIRM_A }, "firm-a-changed", { approved: yes("the-files-before-the-change") }),
];
const uriOf = (name: string) => `skill://${name}/SKILL.md`;

async function ask(person: Caller, method: string, params: Record<string, unknown> = {}, reader: SkillReader = { versions: async () => structuredClone(ALL) }) {
  const store = memoryStore();
  await store.seed(firmSeed(FIRM_A));
  await store.seed(firmSeed(FIRM_B));
  const fake = fakeAdapter([booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 })]);
  const connection = {
    person, store, door: createDoor({ store, adapterFor: () => fake, rules: RULES, linkSecret: LINK_SECRET, now: () => NOW }), rulebookVersion: RULES.version, linkSecret: LINK_SECRET, origin: BASE, now: () => NOW,
    desk: () => { throw new Error("no month here"); }, file: async () => null, startMonth: async () => ({ started: false, reason: "not_allowed" }), log: () => undefined,
    skills: reader,
  } as unknown as Connection;
  const _meta = { "io.modelcontextprotocol/protocolVersion": NEW, "io.modelcontextprotocol/clientInfo": { name: "sample", version: "1" }, "io.modelcontextprotocol/clientCapabilities": { extensions: { "io.modelcontextprotocol/skills": {} } } };
  const named: Record<string, string> = typeof params.uri === "string" ? { "mcp-name": params.uri } : {};
  const res = await answerMcp(new Request(`${BASE}/mcp`, { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": NEW, "mcp-method": method, ...named }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: { ...params, _meta } }) }), connection);
  const text = await res.text();
  return JSON.parse(text.startsWith("{") ? text : (text.split("\n").find((l) => l.startsWith("data: {")) ?? "").slice(6)) as { result?: any; error?: { code: number; message: string } };
}
const listed = async (p: Caller, reader?: SkillReader) => {
  const r = await ask(p, "skills/list", {}, reader);
  if (!r.result) throw new Error(`skills/list was refused: ${r.error?.message}`);
  return (r.result.skills as Array<{ frontmatter: { name: string } }>).map((s) => s.frontmatter.name).sort();
};

describe("who is given which skill", () => {
  it("a person gets the shared skill, their firm's, and those of the clients they are assigned to", async () => {
    expect(await listed(PREPARER)).toEqual(["client-1-rules", "firm-a-rules", "made-up-shared"]);
    expect(await listed(REVIEWER)).toEqual(["client-1-rules", "client-2-rules", "firm-a-rules", "made-up-shared"]);
    expect(await listed(REVIEWER_B)).toEqual(["client-b-rules", "firm-b-rules", "made-up-shared"]);
  });
  it("another firm's skill is refused by address, in the same words as one that does not exist", async () => {
    // First that the address works for its own firm, so a server with no skills at all cannot pass this.
    expect((await ask(REVIEWER_B, "resources/read", { uri: uriOf("firm-b-rules") })).result?.contents[0].text).toContain("Secret of firm-b-rules");
    for (const method of ["skills/get", "resources/read"]) {
      const theirs = await ask(PREPARER, method, { uri: uriOf("firm-b-rules") });
      const none = await ask(PREPARER, method, { uri: uriOf("no-such-rules") });
      expect(theirs.result, method).toBeUndefined();
      expect(theirs.error!.code).toBe(none.error!.code);
      expect(theirs.error!.message.replaceAll("firm-b-rules", "X")).toBe(none.error!.message.replaceAll("no-such-rules", "X"));
    }
  });
  it("naming another firm in the request changes nothing", async () => {
    const r = await ask(PREPARER, "skills/list", { firmId: FIRM_B, organizationId: FIRM_B });
    expect(JSON.stringify(r.result?.skills ?? r.error)).not.toContain("firm-b");
    expect(r.result?.skills).toHaveLength(3);
  });
  it("a client's skill is refused to a colleague who is not assigned to that client", async () => {
    expect((await ask(REVIEWER, "resources/read", { uri: uriOf("client-2-rules") })).result?.contents[0].text).toContain("Secret of client-2-rules");
    expect((await ask(PREPARER, "resources/read", { uri: uriOf("client-2-rules") })).error).toBeTruthy();
  });
});

describe("who gets none", () => {
  it("the client's own contact is given no skill of the firm, nor ours", async () => {
    expect(await listed({ ...PREPARER, roles: ["client"] })).toEqual([]);
  });
  it("our own shared skill is served only when the approval in the repo is for its exact files", async () => {
    const reader: SkillReader = { versions: async () => [...SHARED] };
    const good = SHARED.filter((s) => s.approved?.fingerprint === s.fingerprint).map((s) => s.name);
    expect(await listed(PREPARER, reader)).toEqual([...new Set(good)].sort());
    const signed = SHARED.map((s) => ({ ...s, approved: yes(s.fingerprint) }));
    expect(await listed(PREPARER, { versions: async () => signed })).toEqual(["ledger-desk-month-close"]);
  });
  it("a firm's skill can't stand in for ours by taking its name, and one broken skill doesn't hide the rest", async () => {
    const ours = skill({ scope: "shared" }, "made-up-shared");
    const theirs = skill({ scope: "firm", firmId: FIRM_A }, "made-up-shared", { version: 9 });
    const broken = skill({ scope: "firm", firmId: FIRM_A }, "broken", { files: { "SKILL.md": "no front matter" } });
    for (const order of [[ours, theirs, broken], [broken, theirs, ours]]) {
      const reader: SkillReader = { versions: async () => order };
      expect(await listed(PREPARER, reader)).toEqual(["made-up-shared"]);
      expect((await ask(PREPARER, "resources/read", { uri: uriOf("made-up-shared") }, reader)).result?.contents[0].text).toContain("version 1");
    }
  });
});

describe("no shared cache", () => {
  it("every answer that depends on the person is private: the list, one skill, and a file", async () => {
    for (const [method, params] of [["skills/list", {}], ["skills/get", { uri: uriOf("firm-a-rules") }], ["resources/read", { uri: uriOf("firm-a-rules") }]] as const) expect((await ask(PREPARER, method, params)).result?.cacheScope, method).toBe("private");
  });
});

describe("only an approved version is served", () => {
  it("a draft is never listed or read, and the approved version before it still is", async () => {
    expect(await listed(PREPARER)).not.toContain("made-up-shared-draft");
    expect((await ask(PREPARER, "resources/read", { uri: uriOf("made-up-shared-draft") })).error).toBeTruthy();
    const text = (await ask(PREPARER, "resources/read", { uri: uriOf("firm-a-rules") })).result?.contents[0].text;
    expect(text).toContain("version 1");
  });
  it("files that changed after the approval are not served under it", async () => {
    expect(await listed(PREPARER)).not.toContain("firm-a-changed");
  });
});

describe("approving a version", () => {
  const OWNER: Caller = { userId: "u-owner", firmId: FIRM_A, roles: ["owner"], kind: "human" };
  const draft = ALL[3]!;
  const log = () => {
    const lines: unknown[] = [];
    return { lines, record: async (l: unknown) => void lines.push(l) };
  };
  it("the firm's owner approves, and the audit log says who, which version and which files", async () => {
    const l = log();
    expect(await approveSkill(OWNER, draft, draft.fingerprint, l)).toEqual({ ok: true });
    expect(l.lines).toEqual([{ firmId: FIRM_A, actor: "u-owner", action: "approve_skill", skill: "firm-a-rules", version: 2, fingerprint: draft.fingerprint, allowed: true }]);
  });
  it("anyone else is refused, and the refusal is in the log: a reviewer, another firm's owner, the AI", async () => {
    const others: Caller[] = [REVIEWER, { ...OWNER, firmId: FIRM_B }, { ...OWNER, kind: "ai" }];
    for (const who of others) {
      const l = log();
      expect((await approveSkill(who, draft, draft.fingerprint, l)).ok).toBe(false);
      expect(l.lines).toMatchObject([{ allowed: false, actor: who.userId, firmId: who.firmId }]);
    }
  });
  it("an owner cannot approve the shared skill: that is our expert's", async () => {
    expect((await approveSkill(OWNER, ALL[1]!, ALL[1]!.fingerprint, log())).ok).toBe(false);
  });
  it("files that changed while the owner was reading are refused", async () => {
    expect((await approveSkill(OWNER, draft, "what-the-owner-read", log())).ok).toBe(false);
  });
});

// Assumed by Claude:
// - The table, the database's wall and the owner's approval page come after the founder's decision on what is served.
