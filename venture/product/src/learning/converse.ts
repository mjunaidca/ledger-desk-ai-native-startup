// Step 44: one question to a learning model, with a tool it may ask when the question has one. The product and the paid tests
// both talk to a model through this, so a test measures what will run. `turn` makes one paid call and is given its whole request.
import type { Ask } from "./words";

export interface Block { type: string; text?: string; id?: string; name?: string; input?: unknown }
export interface Turn { stop_reason: string | null; content: Block[] }
export interface Request {
  system: string;
  messages: Array<{ role: "user" | "assistant"; content: unknown }>;
  tools?: Array<{ name: string; description: string; input_schema: object }>;
  tool_choice?: { type: "auto"; disable_parallel_tool_use: true } | { type: "none" };
}
/** What the provider's side adds around a request, in tokens: the frame of the messages and, with a tool, its own instructions. */
const ADDED = 1_000;
/** The most input tokens a request can be, to hold its cost before it is made: a token is never less than one byte of text. */
export const sizeOf = (r: Request): number => new TextEncoder().encode(JSON.stringify(r)).length + ADDED;

export async function converse(ask: Ask, turn: (r: Request) => Promise<Turn>): Promise<{ text: string; toolAsks?: number; notMine?: number }> {
  const { tool } = ask;
  const messages: Request["messages"] = [{ role: "user", content: ask.user }];
  let [asks, notMine] = [0, 0];
  for (;;) {
    // The tool stays in the list after its last question: taking it out would change the start of the conversation.
    const out = await turn(tool ? {
      system: `${ask.system}\n${tool.says}`, messages: [...messages],
      tools: [{ name: tool.name, description: tool.description, input_schema: tool.input_schema }],
      tool_choice: asks < tool.most ? { type: "auto", disable_parallel_tool_use: true } : { type: "none" },
    } : { system: ask.system, messages: [...messages] });
    if (out.stop_reason === "end_turn") return { text: out.content.map((c) => (c.type === "text" ? c.text ?? "" : "")).join(""), ...(tool && { toolAsks: asks, notMine }) };
    if (out.stop_reason !== "tool_use" || !tool || asks >= tool.most) throw new Error(`The learning model stopped early (${out.stop_reason}).`);
    const results = out.content.filter((c) => c.type === "tool_use").map((c) => {
      const no = (content: string) => ({ type: "tool_result", tool_use_id: c.id, content, is_error: true });
      if (asks >= tool.most) return no("No more questions in this run.");
      asks += 1;
      const said = c.name === tool.name ? tool.answer(c.input) : { ok: false, text: "There is no such tool." };
      if (said.ok) return { type: "tool_result", tool_use_id: c.id, content: said.text };
      notMine += 1;
      return no(said.text);
    });
    // The model's own turn goes back exactly as it came, its thinking included.
    messages.push({ role: "assistant", content: out.content }, { role: "user", content: results });
  }
}

// Assumed by Claude:
// - A tool answer is small: at most forty short rows.
