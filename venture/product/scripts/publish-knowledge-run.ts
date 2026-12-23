// Run by scripts/publish-knowledge.sh, never by hand. Puts the rules `ksor build` admitted into knowledge_passages, as the
// database's owner, all or nothing. The rules' own words (no customer's) go to bge-m3 on the founder's Cloudflare sign-in.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import pg from "pg";
import { BGE_THRESHOLD, bgeM3 } from "../src/search/embed";
import { type KsorLock, publishKnowledge } from "../src/search/knowledge";

const url = process.env.PUBLISH_URL;
if (!url) throw new Error("No connection string was given. Nothing was run.");
const ksor = join(process.cwd(), "..", "ksor");
const lock = JSON.parse(readFileSync(join(ksor, "build.lock.json"), "utf8")) as KsorLock;
const run = async (model: string, input: { text: string[] }) => {
  const said = JSON.parse(execFileSync("npx", ["cf", "ai", "run", model, "--quiet", "--body", JSON.stringify(input)], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }));
  return { data: said.data ?? said.result?.data };
};
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const r = await publishKnowledge((text, params) => client.query(text, params).then((x: { rows: Array<Record<string, unknown>> }) => x.rows), bgeM3(run, BGE_THRESHOLD), lock, (path) => readFileSync(join(ksor, "knowledge", path), "utf8"));
  console.log(`Published ${r.rules} approved rules, ${r.passages} lines, from build ${lock.build_id.slice(0, 19)}.`);
} finally {
  await client.end();
}
