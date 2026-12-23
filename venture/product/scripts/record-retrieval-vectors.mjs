// Step 32: asks the real embeddings model (bge-m3 on Workers AI) for the numbers of the made-up documents' lines and the
// questions in evals/, and keeps them in evals/retrieval-vectors.json, so CI measures the real model with no key and no call.
// It calls Cloudflare on the founder's own sign-in (npx cf): ask the founder first. Run again when a document or question changes.
//   node scripts/record-retrieval-vectors.mjs --yes
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const MODEL = "@cf/baai/bge-m3";
const at = (p) => new URL(`../evals/${p}`, import.meta.url);
const lines = readdirSync(at("retrieval-documents/")).filter((f) => f.endsWith(".md")).flatMap((f) => readFileSync(at(`retrieval-documents/${f}`), "utf8").split("\n"));
const questions = ["retrieval.jsonl", "retrieval-fresh.jsonl"].flatMap((f) => readFileSync(at(f), "utf8").trim().split("\n").map((l) => JSON.parse(l).question));
const print = (t) => createHash("sha256").update(t).digest("hex");
// Only texts with no numbers yet are sent.
const kept = existsSync(at("retrieval-vectors.json")) ? JSON.parse(readFileSync(at("retrieval-vectors.json"), "utf8")).vectors : {};
const texts = [...new Set([...lines, ...questions].map((t) => t.trim()).filter(Boolean))].filter((t) => !kept[print(t)]);
if (!process.argv.includes("--yes")) {
  console.log(`Would send ${texts.length} made-up texts (${texts.join("").length} characters) to ${MODEL}. Nothing was sent. Add --yes to send them.`);
  process.exit(0);
}
const said = JSON.parse(execFileSync("npx", ["cf", "ai", "run", MODEL, "--quiet", "--body", JSON.stringify({ text: texts })], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }));
const data = said.data ?? said.result?.data;
if (!Array.isArray(data) || data.length !== texts.length || data.some((v) => v.length !== 1024)) throw new Error("The model did not give 1,024 numbers for every text. Nothing was kept.");
// 32-bit numbers, as Postgres keeps them; the key is the text's fingerprint, so a changed text has no numbers.
const vectors = Object.fromEntries(texts.map((t, i) => [print(t), Buffer.from(Float32Array.from(data[i]).buffer).toString("base64")]));
writeFileSync(at("retrieval-vectors.json"), JSON.stringify({ model: MODEL, recorded: new Date().toISOString().slice(0, 10), vectors: { ...kept, ...vectors } }, null, 1) + "\n");
console.log(`Kept ${texts.length} recorded answers in evals/retrieval-vectors.json.`);

// Assumed by Claude:
// - The command prints the model's answer as JSON, either bare or under "result".
