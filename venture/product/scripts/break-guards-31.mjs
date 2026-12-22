// Step 31: breaks each guard on purpose, one at a time, in a throwaway copy of the product, and shows a test failing.
//   node scripts/break-guards-31.mjs > ../../step-31-keep-personal-data-in-its-place/evidence/guards-broken.txt
// The real files are never touched. It exits 1 if any broken guard went unnoticed, or if the unbroken copy fails.
import { spawn } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const W = { config: [], ext: ".test.ts" };
const N = { config: ["--config", "vitest.native.config.ts"], ext: ".node.ts" };
// what the guard stops | file | the guard | what it is replaced with | which tests must notice
const BREAKS = [
  ["a person's message is checked before it reaches the AI (phone)", "src/channels/handle.ts", [["quoted(words.text)]", "quoted(m.text)]"]], W, "privacy/planted"],
  ["a voice note's words are checked", "src/channels/handle.ts", [["doc.transcript = checked.text;", "doc.transcript = heard;"]], W, "privacy/planted"],
  ["a file's name is checked", "src/channels/handle.ts", [["(called?.ok && called.text)", "m.media.name"]], W, "privacy/planted"],
  ["the web chat sends only checked words", "src/privacy/chat.ts", [["{ ...input, text: words.text }", "input"]], W, "privacy/planted"],
  ["a text receipt is checked before the worker reads it", "src/draft/open.ts", [["const words = checked ? checked.text : raw;", "const words = raw;"]], W, "privacy/planted"],
  ["a kept answer is the checked one", "src/tools/index.ts", [["{ text: answer.text, by:", "{ text: args.answer, by:"]], W, "privacy/planted"],
  ["the reason kept with a moved line is the checked one", "src/tools/index.ts", [["{ ...args, answer: answer.text }", "args"]], W, "seven-tools"],
  ["feedback hides names", "src/tools/feedback.ts", [['("names_too", args.description)', '("typed", args.description)']], W, "privacy/planted"],
  ["our log prints an error's kind, never its words", "src/channels/routes.ts", [['console.warn("A channel message failed:", errorKind(e))', 'console.warn("A channel message failed:", String(e))']], W, "privacy/planted"],
  ["a stopped filter refuses", "src/privacy/clean.ts", [["      return { ok: false, say: FILTER_DOWN };\n    }\n  };", "      return { ok: true, text };\n    }\n  };"]], W, "privacy/planted"],
  ["no filter given at all refuses", "src/privacy/clean.ts", [["REFUSE_ALL: Clean = async () => ({ ok: false, say: FILTER_DOWN })", "REFUSE_ALL: Clean = async (_u, text) => ({ ok: true, text })"]], W, "privacy/planted"],
  ["a filter's error page is not read as nothing found", "src/privacy/filter.ts", [["if (!r?.ok) {", "if (r && !r.ok) return [];\n    if (!r) {"]], W, "privacy/planted"],
  ["a mark outside the text is not trusted", "src/privacy/filter.ts", [["s.end <= s.start || s.end > text.length", "false"]], W, "privacy/planted"],
  ["the filter's address must be on this computer", "src/privacy/filter.ts", [['if (u.protocol !== "http:" || !["127.0.0.1", "localhost"].includes(u.hostname))', "if (false)"]], W, "privacy/planted"],
  ["phone, email and account rules run beside the filter", "src/privacy/clean.ts", [["...fixedFormats(text), ", ""]], W, "privacy/planted"],
  ["a question that quotes a photo is checked before it is kept", "src/tools/index.ts", [["Object.assign(question, { [part]: checked.text });", ""]], W, "privacy/planted"],
  ["the app gives the web chat only through the check", "src/app.ts", [["chat: checkedChat(clean, chat),", "chat,"]], W, "privacy/planted"],
  ["a redirect is never followed", "src/privacy/filter.ts", [['redirect: "manual" as const, ', ""]], W, "privacy/planted"],
  ["a voice note is checked before anything is kept", "src/channels/handle.ts", [["    if (checked?.ok === false) {", "    await deps.keep(evidenceKey(caller.firmId, clientId, sha), got.bytes, mediaType);\n    if (checked?.ok === false) {"]], W, "privacy/planted"],
  ["an amount is never hidden", "src/privacy/clean.ts", [["...keepsAmounts(text, spans.filter((s) => FROM_FILTER[use].has(s.label)))", "...spans.filter((s) => FROM_FILTER[use].has(s.label))"]], W, "privacy/rules"],
  ["a code from the client's chart is never hidden", "src/privacy/rules.ts", [["{5,18})", "{3,18})"]], W, "privacy/rules"],
  ["a document's lines keep their numbers", "src/privacy/mask.ts", [['${text.slice(s.start, s.end).replace(/[^\\r\\n]/g, "")}', ""]], W, "privacy/rules"],
];

const base = mkdtempSync(join(tmpdir(), "guards-31-"));
const skip = new Set(["node_modules", ".wrangler", ".dev.vars", ".cloudflare", "privacy-filter"]);
const lane = (n) => {
  const dir = join(base, `lane-${n}`);
  cpSync(root, dir, { recursive: true, filter: (p) => !skip.has(p.slice(root.length).split("/")[0]) && !p.endsWith("/node_modules") && !p.startsWith(join(root, "web/node_modules")) });
  symlinkSync(join(root, "node_modules"), join(dir, "node_modules"));
  return dir;
};
const run = (dir, kind, tests) =>
  new Promise((done) => {
    const p = spawn("npx", ["vitest", "run", ...kind.config, ...tests.split(" ").map((t) => `test/${t}${kind.ext}`)], { cwd: dir, env: { ...process.env, NO_COLOR: "1" } });
    let out = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (out += d));
    p.on("close", (code) => done({ code, out }));
  });
const failing = (out) => [...new Set([...out.matchAll(/^ FAIL {2}(.+)$/gm)].map((m) => m[1].split(" > ").slice(1).join(" > ").trim()))].filter(Boolean);

const LANES = 2;
const said = [];
let bad = 0;
try {
  const jobs = BREAKS.map((b, i) => ({ b, i }));
  await Promise.all(
    Array.from({ length: LANES }, async (_, n) => {
      const dir = lane(n);
      const mine = jobs.filter((_, i) => i % LANES === n);
      for (const kind of [W, N]) {
        const tests = [...new Set(mine.filter(({ b }) => b[3] === kind).flatMap(({ b }) => b[4].split(" ")))].join(" ");
        if (!tests) continue;
        const r = await run(dir, kind, tests);
        if (r.code !== 0) throw new Error(`The unbroken copy fails, so breaking it proves nothing:\n${r.out.slice(-3000)}`);
      }
      for (const { b, i } of mine) {
        const [what, file, pairs, kind, tests] = b;
        const guard = pairs[0][0];
        const path = join(dir, file);
        const was = readFileSync(path, "utf8");
        let text = was;
        for (const [g, broken] of pairs) {
          if (!text.includes(g)) throw new Error(`This guard is not in ${file} any more: ${g}`);
          text = text.replaceAll(g, broken);
        }
        writeFileSync(path, text);
        const r = await run(dir, kind, tests);
        writeFileSync(path, was);
        const seen = failing(r.out);
        if (!seen.length) bad += 1;
        said[i] = `${seen.length ? "NOTICED" : "MISSED "}  ${what}\n         broken: ${file}: ${guard.split("\n")[0].slice(0, 110)}\n${seen.length ? seen.map((s) => `         failing: ${s}`).join("\n") : `         ${r.out.slice(-600)}`}`;
      }
    }),
  );
  console.log(`Step 31: each guard broken on purpose, ${new Date().toISOString().slice(0, 16)}Z. The unbroken copy passed the same tests first.\n`);
  console.log(said.join("\n"));
  console.log(`\n${BREAKS.length - bad} of ${BREAKS.length} broken guards were noticed.`);
} finally {
  rmSync(base, { recursive: true, force: true });
}
process.exit(bad ? 1 : 0);
// Assumed by Claude: a guard counts as noticed when at least one named test fails while it is broken.
