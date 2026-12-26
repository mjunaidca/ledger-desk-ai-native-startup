// Writes docs/openapi.json from the tools (src/api/openapi.ts). Run after changing a tool: node scripts/openapi.mjs
// A test (test/platform/public-api.test.ts) fails while the file and the tools differ.
import { writeFileSync } from "node:fs";
import { build } from "esbuild";

const root = new URL("..", import.meta.url).pathname;
const out = `${root}.wrangler/tmp/openapi.mjs`;
await build({ entryPoints: [`${root}src/api/openapi.ts`], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "warning", external: ["cloudflare:*", "pg"], plugins: [{ name: "cloudflare", setup(b) { b.onResolve({ filter: /^cloudflare:/ }, () => ({ path: "none", namespace: "none" })); b.onLoad({ filter: /.*/, namespace: "none" }, () => ({ contents: "export class DurableObject {}; export class WorkflowEntrypoint {}; export class RpcTarget {}; export class WorkerEntrypoint {}; export const env = {}; export const exports = {}; export const waitUntil = () => {}; export default {};" })); } }] });
const { openApi } = await import(out);
writeFileSync(`${root}docs/openapi.json`, `${JSON.stringify(openApi(), null, 2)}\n`);
console.log("docs/openapi.json written.");
process.exit(0);
// Assumed by Claude: the Workers modules are not used to make the file, so empty stand-ins are enough here.
