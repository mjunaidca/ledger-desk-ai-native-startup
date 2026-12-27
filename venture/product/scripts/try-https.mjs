// Tries the https rule with Cloudflare's own files server, on this computer and with no account (27 December 2026): the real Worker
// (src/index.ts) in front of two small pages and the real web/public/_headers. It shows what the tests' stand-in can't: that a file
// given out by the Worker keeps the headers of _headers, and that an unknown address still gets the index page.
// node scripts/try-https.mjs. It prints one line for each check and fails if one is wrong.
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const need = createRequire(join(root, "node_modules/wrangler/package.json"));
const { build } = need("esbuild");
const { convertV4MiniflareOptions, Miniflare } = need("miniflare");

// The rules that a deploy sends, read from the config itself.
const run_worker_first = JSON.parse(/\brunWorkerFirst: (\[.*\]),/.exec(readFileSync(join(root, "cloudflare.config.ts"), "utf8"))[1]);

const dir = mkdtempSync(join(tmpdir(), "try-https-"));
mkdirSync(join(dir, "web/assets"), { recursive: true });
writeFileSync(join(dir, "web/index.html"), "<p>index page</p>");
writeFileSync(join(dir, "web/assets/a.js"), "// a file");
writeFileSync(join(dir, "web/build.txt"), "a stamp");
cpSync(join(root, "web/public/_headers"), join(dir, "web/_headers"));
await build({ entryPoints: [join(root, "src/index.ts")], outfile: join(dir, "worker.mjs"), bundle: true, format: "esm", target: "es2024", platform: "node", conditions: ["workerd", "worker"], external: ["cloudflare:*", "pg-native", "pg-cloudflare"], loader: { ".sql": "text", ".md": "text", ".html": "text" }, logLevel: "error", banner: { js: 'import { createRequire as __cr } from "node:module"; const require = __cr("/");' } });
const HOST = "ledger-desk-try.example.workers.dev";
const mf = new Miniflare(convertV4MiniflareOptions({
  name: "try-https", modules: [{ type: "ESModule", path: join(dir, "worker.mjs") }], modulesRoot: dir, compatibilityDate: "2026-12-01", compatibilityFlags: ["nodejs_compat"], bindings: { APP_ORIGIN: `https://${HOST}` },
  assets: { directory: join(dir, "web"), binding: "ASSETS", routerConfig: { has_user_worker: true }, run_worker_first, assetConfig: { not_found_handling: "single-page-application" } },
}));
let wrong = 0;
const check = async (what, url, init, want) => {
  const r = await mf.dispatchFetch(url, { redirect: "manual", ...init });
  const got = { status: r.status, body: (await r.text()).slice(0, 40), to: r.headers.get("location"), stay: r.headers.get("strict-transport-security"), frame: r.headers.get("x-frame-options"), csp: r.headers.get("content-security-policy"), sniff: r.headers.get("x-content-type-options") };
  const bad = Object.keys(want).filter((k) => got[k] !== want[k]);
  if (bad.length) wrong += 1;
  console.log(`${bad.length ? "WRONG" : "ok   "} ${what}: ${got.status}${got.to ? ` to ${got.to}` : ""}${bad.length ? ` ${JSON.stringify(got)}` : ""}`);
};
const page = { status: 200, stay: "max-age=15552000", frame: "DENY", csp: "frame-ancestors 'none'", sniff: "nosniff" };
const nav = { headers: { "sec-fetch-mode": "navigate" } };
try {
  await check("http page", `http://${HOST}/sign-in`, nav, { status: 308, to: `https://${HOST}/sign-in`, body: "" });
  await check("http other file", `http://${HOST}/build.txt`, {}, { status: 308, to: `https://${HOST}/build.txt`, body: "" });
  // What is given up: a public script asked for directly over http is answered there. A page never asks for one that way.
  await check("http script or style, the exception", `http://${HOST}/assets/a.js`, {}, { status: 200, to: null, body: "// a file" });
  await check("http API", `http://${HOST}/api/v1/me`, {}, { status: 308, to: `https://${HOST}/api/v1/me` });
  await check("http sign-in sent", `http://${HOST}/api/auth/sign-in/email`, { method: "POST", body: "{}" }, { status: 403, to: null });
  await check("https index page", `https://${HOST}/`, nav, { ...page, body: "<p>index page</p>" });
  await check("https screen's address", `https://${HOST}/sign-in`, nav, { ...page, body: "<p>index page</p>" });
  await check("https script or style, from the files server", `https://${HOST}/assets/a.js`, {}, { ...page, body: "// a file" });
  await check("https other file, through the Worker", `https://${HOST}/build.txt`, {}, { ...page, body: "a stamp" });
  await check("https API", `https://${HOST}/api/v1/me`, {}, { status: 404, body: "not found", stay: page.stay });
  await check("https, sent to a page", `https://${HOST}/sign-in`, { method: "POST", body: "x" }, { status: 405, stay: page.stay });
} finally {
  await mf.dispose();
  rmSync(dir, { recursive: true, force: true });
}
console.log(wrong ? `${wrong} wrong` : "all as they should be");
process.exit(wrong ? 1 : 0);

// Assumed by Claude:
// - The files server in the installed Miniflare works as the one on Cloudflare. Staging has the last word.
