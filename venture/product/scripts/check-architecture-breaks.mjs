// Breaks each boundary on purpose in a throwaway copy and shows the check catches it.
// Drafted by Claude on 10 December 2026.
// node --test scripts/check-architecture-breaks.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const CHECK = new URL("./check-architecture.mjs", import.meta.url).pathname;
function run(files) {
  const dir = mkdtempSync(join(tmpdir(), "arch-"));
  for (const [p, body] of Object.entries(files)) {
    mkdirSync(join(dir, p, ".."), { recursive: true });
    writeFileSync(join(dir, p), body);
  }
  const r = spawnSync(process.execPath, [CHECK, dir], { encoding: "utf8" });
  rmSync(dir, { recursive: true, force: true });
  return { code: r.status, out: r.stdout };
}
const goodTool = `import { z } from "zod";\nimport { door } from "../dsor/port";\nexport const In = z.object({ month: z.string() });\n`;

test("a clean layout passes", () => {
  const r = run({ "src/tools/close-month.ts": goodTool, "src/dsor/adapters/native-postgres.ts": `import { neon } from "@neondatabase/serverless";\n`, "src/db/tx.ts": `import { neon } from "@neondatabase/serverless";\n` });
  assert.equal(r.code, 0, r.out);
});
test("B1: a tool that queries the database directly fails", () => {
  const r = run({ "src/tools/post-entries.ts": `import { neon } from "@neondatabase/serverless";\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B1/);
});
test("B1: a tool that skips the door and imports an adapter fails", () => {
  const r = run({ "src/tools/post-entries.ts": `import { nativeNeon } from "../dsor/adapters/native-postgres";\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B1/);
});
test("B2: a tool input that takes a company id fails", () => {
  const r = run({ "src/tools/ask-books.ts": `import { z } from "zod";\nexport const In = z.object({\n  companyId: z.string(),\n  question: z.string(),\n});\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B2/);
});
test("B2: a connector input that takes an organization id fails", () => {
  const r = run({ "src/mcp/server.ts": `const schema = {\n  organization_id: z.string(),\n};\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B2/);
});
test("B2: a tool input that takes a firm id fails (step 19, step 18 leftover 4)", () => {
  const r = run({ "src/tools/ask-books.ts": `import { z } from "zod";\nexport const In = z.object({\n  firmId: z.string(),\n  question: z.string(),\n});\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B2/);
});
test("B2: a connector input that takes a firm_id fails (step 19, step 18 leftover 4)", () => {
  const r = run({ "src/mcp/server.ts": `const schema = {\n  firm_id: z.string(),\n};\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B2/);
});
test("B3: a face that opens the database fails", () => {
  const r = run({ "src/worker/chat.ts": `import { Pool } from "@neondatabase/serverless";\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B3/);
});
test("B3: calling QuickBooks outside an adapter fails", () => {
  const r = run({ "src/tools/sync.ts": `await fetch("https://quickbooks.api.intuit.com/v3/company/1/query");\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B3/);
});
test("B4: a key in source fails", () => {
  const fakeKey = ["sk", "ant", "api03", "abcdefghijklmnop"].join("-"); // built in parts so no key-shaped text sits in this file
  const r = run({ "src/prices.ts": `const k = "${fakeKey}";\n` });
  assert.equal(r.code, 1); assert.match(r.out, /B4/);
});
test("a comment that mentions companyId does not fail", () => {
  const r = run({ "src/tools/ask-books.ts": `// never take companyId: from input\nexport const x = 1;\n` });
  assert.equal(r.code, 0, r.out);
});

// Assumed by Claude:
// - (13 December 2026, step 19) An input schema puts each key on its own line, as zod objects here do; the two firm-id tests rely on that.
