// Step 29's trial: step 6's worker, unchanged, on an open model run by Cloudflare. The worker speaks Anthropic's
// message format, so this file turns one call into the chat format open models take, and the answer back again.
import type Anthropic from "@anthropic-ai/sdk";

type Block = { type: string; id?: string; name?: string; input?: unknown; text?: string; tool_use_id?: string; content?: unknown };
type ToolCall = { id?: string; name?: string; arguments?: unknown; function?: { name: string; arguments: unknown } };
export interface ChatAnswer {
  choices?: Array<{ message?: { content?: string | null; tool_calls?: ToolCall[] }; finish_reason?: string }>;
  response?: string | null;
  tool_calls?: ToolCall[];
  usage?: { prompt_tokens?: number; completion_tokens?: number };
}

export function toChat(p: Anthropic.MessageCreateParamsNonStreaming) {
  const messages: Array<Record<string, unknown>> = p.system ? [{ role: "system", content: String(p.system) }] : [];
  for (const m of p.messages) {
    if (typeof m.content === "string") {
      messages.push({ role: m.role, content: m.content });
      continue;
    }
    const blocks = m.content as Block[];
    const text = blocks.filter((b) => b.type === "text").map((b) => b.text).join("\n");
    const calls = blocks.filter((b) => b.type === "tool_use").map((b) => ({ id: b.id, type: "function", function: { name: b.name, arguments: JSON.stringify(b.input) } }));
    if (text || calls.length) messages.push({ role: m.role, content: text, ...(calls.length ? { tool_calls: calls } : {}) });
    for (const b of blocks.filter((x) => x.type === "tool_result")) messages.push({ role: "tool", tool_call_id: b.tool_use_id, content: String(b.content) });
  }
  const tools = (p.tools ?? []).map((t) => {
    const tool = t as Anthropic.Tool;
    return { type: "function", function: { name: tool.name, description: tool.description, parameters: tool.input_schema } };
  });
  return { messages, tools, max_tokens: p.max_tokens };
}

/** What a model sends as arguments may not be JSON. It is passed on as it is, so the trajectory check fails it. */
function read(v: unknown): unknown {
  if (typeof v !== "string") return v ?? {};
  try {
    return JSON.parse(v) as unknown;
  } catch {
    return { notJson: v };
  }
}

export function fromChat(model: string, r: ChatAnswer): Anthropic.Message {
  const choice = r.choices?.[0];
  const text = choice?.message?.content ?? r.response ?? "";
  const calls = choice?.message?.tool_calls ?? r.tool_calls ?? [];
  // Without a count of tokens there is no cost, and a cost of zero would make the open model look free.
  if (typeof r.usage?.prompt_tokens !== "number" || typeof r.usage.completion_tokens !== "number") throw new Error("The answer carries no token count, so its cost is not known.");
  return {
    id: "open", type: "message", role: "assistant", model, stop_sequence: null,
    content: [
      ...(text ? [{ type: "text", text }] : []),
      ...calls.map((c, i) => ({ type: "tool_use", id: c.id ?? `call-${i}`, name: c.function?.name ?? c.name ?? "", input: read(c.function?.arguments ?? c.arguments) })),
    ],
    stop_reason: calls.length ? "tool_use" : choice?.finish_reason === "length" ? "max_tokens" : "end_turn",
    usage: { input_tokens: r.usage.prompt_tokens, output_tokens: r.usage.completion_tokens },
  } as unknown as Anthropic.Message;
}
