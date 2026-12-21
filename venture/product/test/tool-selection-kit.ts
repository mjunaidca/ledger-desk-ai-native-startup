// Step 28 (debt audit A2): what an AI app is shown by /mcp (the server's instructions and tools/list), and its
// fingerprint. The live run records the fingerprint with the model's choices; the recorded test refuses a
// recording whose fingerprint is not today's, because then the model never saw today's tools.
import { answerMcp, type Connection } from "../src/mcp/server";
import { sha256Hex } from "../src/dsor/money";
import { NOW, PREPARER, RULES, world } from "./kit";

export type ToolRequest = { id: string; say: string; right: string[]; kind: string };
export type Recording = { recordedAt: string; model: string; toolsFingerprint: string; costUsd: string; choices: Array<{ id: string; asked: string; got: string }> };

export const requestsOf = (jsonl: string): ToolRequest[] => jsonl.trim().split("\n").map((l) => JSON.parse(l) as ToolRequest);

export async function whatAppsSee(): Promise<{ instructions: string; tools: Array<{ name: string; description: string; input_schema: unknown }> }> {
  const w = await world();
  const connection = { person: PREPARER, store: w.store, door: w.door, now: () => NOW, rulebookVersion: RULES.version, origin: "https://ledger.test", log: () => undefined } as unknown as Connection;
  const ask = async (method: string, params: object) => {
    const res = await answerMcp(new Request("https://ledger.test/mcp", { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2025-11-25" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) }), connection);
    const text = await res.text();
    return (JSON.parse(text.startsWith("{") ? text : text.split("\n").find((l) => l.startsWith("data: {"))!.slice(6)) as { result: any }).result;
  };
  const { instructions } = await ask("initialize", { protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "eval", version: "1" } });
  const tools = (await ask("tools/list", {})).tools.map((t: any) => ({ name: t.name, description: t.description, input_schema: t.inputSchema }));
  return { instructions, tools };
}

export const fingerprintOf = (seen: { instructions: string; tools: unknown[] }) => sha256Hex(JSON.stringify(seen));

/** The score: right answers out of all requests, counting only the first tool the model chose. An answer counts
 *  only for the exact words the model was asked, so a reworded request scores as missing until it is run again. */
export const scoreOf = (requests: ToolRequest[], rec: Recording) =>
  requests.filter((r) => r.right.includes(rec.choices.find((c) => c.id === r.id && c.asked === r.say)?.got ?? "missing")).length;

// Assumed by Claude: the instructions and tools/list are the same for every signed-in role that the eval uses (the
// preparer), as in step 21's live run.
