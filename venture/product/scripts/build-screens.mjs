// Step 22: npm run build:screens. Builds each MCP App screen to one HTML file and writes it into
// src/mcp/screens.generated.ts, because the Worker cannot read files at run time. Never edit that file by hand.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { screenSourceHash } from "./screen-sources.mjs";

const product = path.resolve(import.meta.dirname, "..");
const web = path.join(product, "web");
const SCREENS = ["month", "firm", "dashboard", "approve"];
const out = {};
for (const screen of SCREENS) {
  execFileSync("npx", ["vite", "build", "--config", "vite.screens.config.ts", "--logLevel", "warn"], { cwd: web, stdio: "inherit", env: { ...process.env, SCREEN: screen } });
  out[screen] = readFileSync(path.join(web, "dist-screens", screen, "index.html"), "utf8");
  console.log(`${screen}: ${out[screen].length} bytes`);
}
writeFileSync(path.join(product, "src/mcp/screens.generated.ts"), `// Written by scripts/build-screens.mjs (npm run build:screens). Do not edit.\nexport const SOURCE_HASH = ${JSON.stringify(screenSourceHash())};\nexport const SCREENS: Record<string, string> = ${JSON.stringify(out)};\n`);
