// Step 40: what still stops the public pages from going in front of strangers. Run before the founder submits a listing:
//   node scripts/listing-ready.mjs            (looks at the files)
//   node scripts/listing-ready.mjs https://…  (looks at the live pages too)
import { readFileSync } from "node:fs";

const PAGES = ["how-it-works", "support", "privacy", "terms"];
const problems = [];
const look = (where, html) => {
  if (html.includes("to be added]")) problems.push(`${where}: something is still to be added`);
  if (where.endsWith("support.html") || where.endsWith("/support")) if (!html.includes('action="/contact"')) problems.push(`${where}: the contact form is missing`);
  if (!html.includes('href="/public-pages.css"')) problems.push(`${where}: this is not the page itself`);
};
for (const p of PAGES) look(`${p}.html`, readFileSync(new URL(`../web/public/${p}.html`, import.meta.url), "utf8"));
const origin = process.argv[2];
if (origin) {
  await Promise.all(PAGES.map(async (p) => {
    const r = await fetch(new URL(`/${p}`, origin), { signal: AbortSignal.timeout(15_000) }).catch((e) => ({ ok: false, status: String(e) }));
    if (r.ok) look(`${origin}/${p}`, await r.text());
    else problems.push(`${origin}/${p}: ${r.status}`);
  }));
}
console.log(problems.length ? `NOT READY\n${problems.map((x) => `- ${x}`).join("\n")}` : "READY");
process.exit(problems.length ? 1 : 0);

// Assumed by Claude: None. (The founder chose on 24 December 2026 to publish the privacy and terms pages for the
// made-up client only; a lawyer reads the firm's own notice and terms before any real books.)
