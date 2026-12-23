// Step 32: the publish job. It takes the expert's rules that `ksor build` admitted (../ksor/build.lock.json), checks each
// file is the very text the build approved, and replaces the read-only knowledge_passages with them, all or nothing.
// It runs outside the Worker, as the owner. No tool and no request can write this table.
import { sha256Hex } from "./hash";
import { vectorText, type Embedder } from "./embed";
import { split } from "./split";

export interface KsorLock { build_id: string; documents: Array<{ path: string; status?: string; sha256: string; admitted?: string[] }> }
type Q = (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>;

/** rules/lr-c5-02-phone... is rule C5.2; rules/lr-a2-... is rule A2. Worked examples (ex-) are not rules. */
const RULE = /^rules\/lr-([a-z0-9]\d*)(?:-(\d{2}))?-/;

/** The rule's own words, each on its own line number in the file: no header, no source note. */
function body(raw: string): string {
  const header = /^---\n[\s\S]*?\n---\n/.exec(raw)?.[0] ?? "";
  const rest = raw.slice(header.length).replace(/\n---\n+\*Source:[\s\S]*$/, "\n").replace(/^\[\^rulebook\]:.*$/gm, "");
  return header.replace(/[^\n]/g, "") + rest;
}

export async function publishKnowledge(q: Q, embedder: Embedder, lock: KsorLock, read: (path: string) => string): Promise<{ rules: number; passages: number }> {
  const rows: Array<{ rule_id: string; title: string; version: string; build_id: string; line_start: number; part: number; content: string }> = [];
  const rules = new Set<string>();
  for (const d of lock.documents) {
    const m = RULE.exec(d.path);
    if (!m || d.status !== "stable" || !d.admitted?.includes("public")) continue;
    const id = m[1]!.toUpperCase() + (m[2] ? `.${Number(m[2])}` : "");
    if (rules.has(id)) throw new Error(`Two documents in the build give rule ${id}.`);
    rules.add(id);
    const raw = read(d.path);
    if ((await sha256Hex(raw)) !== d.sha256) throw new Error(`${d.path} is not the text the build admitted.`);
    const title = /^title:\s*"?(.*?)"?\s*$/m.exec(raw)?.[1] ?? id;
    for (const p of split(body(raw))) rows.push({ rule_id: id, title, version: d.sha256.slice(0, 12), build_id: lock.build_id, line_start: p.line, part: p.part, content: p.content.replace(/^- /, "") });
  }
  const vectors = rows.length ? await embedder.embed(rows.map((r) => r.content)) : [];
  const full = await Promise.all(rows.map(async (r, i) => ({ ...r, embedding: vectorText(vectors[i]!), embedding_model: embedder.model, embedded_sha256: await sha256Hex(r.content) })));
  await q("SELECT knowledge_publish($1::jsonb)", [JSON.stringify(full)]);
  return { rules: rules.size, passages: rows.length };
}

// Assumed by Claude:
// - "Admitted" means status stable and admitted to the public audience, as scripts/sync-rules.mjs reads the same file.
