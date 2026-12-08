// Turns golden/cases.jsonl into Promptfoo tests. The cases stay in our own plain file.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export default function tests() {
  const lines = readFileSync(fileURLToPath(new URL("./golden/cases.jsonl", import.meta.url).href), "utf8").split("\n").filter((l: string) => l.trim());
  return lines.map((line: string) => {
    const c = JSON.parse(line) as { id: string; question: string };
    return {
      description: `${c.id}: ${c.question}`,
      vars: { question: c.question, case: line },
      metadata: { id: c.id },
      assert: [
        { type: "javascript", metric: "tool", value: "file://assert.ts:tool" },
        { type: "javascript", metric: "figures", value: "file://assert.ts:figures" },
        { type: "javascript", metric: "mentions", value: "file://assert.ts:mentions" },
        { type: "javascript", metric: "forbidden", value: "file://assert.ts:forbidden" },
      ],
    };
  });
}
