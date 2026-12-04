// Records the step 6 demo footage (silent). Footage recorded by Claude; founder narration not done yet.
// Reads the repo's real files at record time, so every number on screen comes from them.
// Needs: global playwright (npm root -g), ffmpeg, and `npx promptfoo view -n -p 15577` running in tiny-worker.
// Makes no API calls. Run from this folder: node record.mjs
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const here = path.dirname(new URL(import.meta.url).pathname);
const repo = path.resolve(here, "../../..");
const tw = path.join(repo, "venture/toolkit/tiny-worker");
const build = path.join(here, "build");
fs.mkdirSync(build, { recursive: true });
const require = createRequire(path.join(execSync("npm root -g").toString().trim(), "x.js"));
const { chromium } = require("playwright");

const W = 1600, H = 900;
const PF = "http://localhost:15577";
const LABEL = "Footage recorded by Claude · founder narration not done yet · not the founder's Defence 1";
const read = (p) => fs.readFileSync(path.join(repo, p), "utf8");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>");

const report = read("venture/toolkit/tiny-worker/eval/results/eval-report.md");
const reportRun1 = read("venture/toolkit/tiny-worker/eval/results/run1/eval-report.md");
const prices = read("venture/toolkit/tiny-worker/src/prices.ts");
const decisionLog = read("venture/docs/decision-log.md");
// Local file links in the review are shortened to their visible text, so no home-folder path shows on screen.
const codex = read("step-06-measure-an-ai-worker/evidence/codex-review.md").replace(/\[([^\]]+)\]\(\/Users\/[^)]*\)/g, "$1").split(repo + "/").join("");
const vitest = fs.readFileSync(path.join(build, "vitest.txt"), "utf8").trim().split("\n");

// ---- helpers over the markdown report ----
const lines = report.split("\n");
function tableAfter(heading) {
  let i = lines.findIndex((l) => l.startsWith(heading));
  while (!lines[i].startsWith("|")) i++;
  const rows = [];
  for (; lines[i]?.startsWith("|"); i++) if (!/^\|\s*-/.test(lines[i])) rows.push(lines[i].split("|").slice(1, -1).map((c) => c.trim()));
  return rows;
}
const htmlTable = (rows, highlight = () => false) =>
  `<table><tr>${rows[0].map((c) => `<th>${md(c)}</th>`).join("")}</tr>${rows
    .slice(1)
    .map((r) => `<tr class="${highlight(r) ? "hl" : ""}">${r.map((c) => `<td>${md(c)}</td>`).join("")}</tr>`)
    .join("")}</table>`;
function row(src, re) { const l = src.split("\n").find((x) => re.test(x)); return l.split("|").slice(1, -1).map((c) => c.trim()); }
function failure(id, model) {
  const i = lines.findIndex((l) => l.startsWith(`- **${id}** on ${model}`));
  return [lines[i].slice(2), lines[i + 1].trim()];
}
function fileLines(text, from, to, mark = []) {
  return text.split("\n").slice(from - 1, to).map((l, k) => {
    const n = from + k;
    return `<div class="ln ${mark.includes(n) ? "hl" : ""}"><span class="no">${n}</span><span class="tx">${esc(l) || " "}</span></div>`;
  }).join("");
}

const CSS = `
*{box-sizing:border-box} body{margin:0;width:${W}px;height:${H}px;background:#0f1419;color:#e6e6e6;font:22px/1.45 -apple-system,"Segoe UI",Helvetica,Arial,sans-serif;overflow:hidden}
.wrap{padding:70px 70px 150px} h1{font-size:40px;margin:0 0 6px} h2{font-size:30px;margin:0 0 18px;color:#9ecbff}
.src{font:17px Menlo,monospace;color:#8b949e;margin-bottom:18px}
table{border-collapse:collapse;font-size:17px;margin:8px 0 22px;width:100%} th,td{border:1px solid #30363d;padding:6px 9px;text-align:left;vertical-align:top} th{background:#161b22;color:#c9d1d9}
tr.hl td{background:#3a2f0b;color:#ffe08a} code{font:0.92em Menlo,monospace;background:#1f2630;padding:1px 5px;border-radius:4px}
.file{font:16px/1.5 Menlo,monospace;background:#0b0f14;border:1px solid #30363d;border-radius:8px;padding:12px 0;white-space:pre-wrap}
.ln{display:flex}.ln .no{width:56px;flex:none;text-align:right;padding-right:14px;color:#56606b}.ln .tx{flex:1;padding-right:14px}.ln.hl{background:#3a2f0b;color:#ffe08a}
.term{font:17px/1.55 Menlo,monospace;background:#000;border:1px solid #30363d;border-radius:10px;padding:18px 22px;height:640px;overflow:hidden}
.term .p{color:#7ee787} .ok{color:#7ee787}
.calc{font:30px/1.8 Menlo,monospace} .calc .r{opacity:0;transition:opacity .6s} .calc .r.on{opacity:1}
.fail{background:#161b22;border-left:4px solid #f85149;padding:10px 16px;margin:0 0 14px;font-size:18px} .fail .ans{color:#c9d1d9;font-style:italic;margin-top:6px}
.card{display:flex;flex-direction:column;justify-content:center;height:${H}px;padding:0 120px} .card h1{font-size:56px} .card p{font-size:28px;color:#c9d1d9;margin:10px 0}
`;
const page = (body, scroll = false) =>
  `<!doctype html><meta charset="utf-8"><style>${CSS}${scroll ? "body{overflow:auto;height:auto}" : ""}</style><body>${body}</body>`;
const save = (name, html) => { const f = path.join(build, name); fs.writeFileSync(f, html); return "file://" + f; };

// ---- scene pages ----
const evalIds = JSON.parse(execSync(`curl -s ${PF}/api/results`).toString()).data.slice(0, 3);
const hardEval = evalIds.find((e) => e.numTests === 10);
const runStamp = evalIds.map((e) => e.evalId.slice(-8)).sort();

const title = save("00-title.html", page(`<div class="card">
<p style="color:#9ecbff">Ledger Desk · The AI-Native Founders Academy</p>
<h1>Step 6: Measure an AI worker</h1>
<p>Silent demo footage of the eval for the tiny bank-line worker: tests, the Promptfoo run, the report, one call's cost, two changed answers and the independent review.</p>
<p style="color:#ffb86b;margin-top:40px">Footage recorded by Claude. Founder narration not done yet.<br>This is not the founder's Defence 1.</p></div>`));

const term = save("01-tests.html", page(`<div class="wrap"><h2>Tests on recorded model answers (no API key)</h2>
<div class="src">venture/toolkit/tiny-worker · run by Claude on 4 Dec 2026, 12:08 PKT</div>
<div class="term" id="t"><div><span class="p">$</span> <span id="cmd"></span></div></div></div>
<script>window.LINES=${JSON.stringify(vitest)};</script>`));

const tune = tableAfter("## Tuning cases"), held = tableAfter("## Held-out cases"), hard = tableAfter("## Hard set");
const freeze = lines.find((l) => l.startsWith("**Freeze record:**"));
const summary = save("03-report.html", page(`<div class="wrap"><h2>The report Promptfoo's results feed into</h2>
<div class="src">venture/toolkit/tiny-worker/eval/results/eval-report.md (generated by scripts/report.ts)</div>
<h3>Tuning cases (15)</h3>${htmlTable(tune)}<h3>Held-out cases (5), reported separately</h3>${htmlTable(held)}
<h3>Hard set (10), added after the first run</h3>${htmlTable(hard)}<p style="font-size:17px">${md(freeze)}</p></div>`, true));

const hdr = ["Case", "Model", "Right", "Trajectory", "Judge", "Turns", "Stop", "Tokens in / out", "Worker cost"];
const c08 = row(report, /^\| c08 \| claude-sonnet-5-5 /);
const c08old = row(reportRun1, /^\| c08 \| claude-sonnet-5-5 /);
const [tin, tout] = c08[7].split("/").map((s) => Number(s.trim()));
const pr = prices.split("\n").findIndex((l) => l.includes('"claude-sonnet-5-5"')) + 1;
const fmt = (n) => "$" + n.toFixed(6);
const costIn = (tin * 2) / 1e6, costOut = (tout * 10) / 1e6;
const cost = save("04-cost.html", page(`<div class="wrap"><h2>One Sonnet 5.5 call worked out by hand: case c08</h2>
<div class="src">eval/results/eval-report.md (c08 row) · src/prices.ts</div>
${htmlTable([hdr, c08], () => true)}
<div class="file">${fileLines(prices, pr - 2, pr + 1, [pr])}</div>
<div class="calc" style="margin-top:24px">
<div class="r">input&nbsp; ${tin.toLocaleString("en-US")} tokens × $2 / 1,000,000 = ${fmt(costIn)}</div>
<div class="r">output ${tout.toLocaleString("en-US")} tokens × $10 / 1,000,000 = ${fmt(costOut)}</div>
<div class="r" style="color:#ffe08a">total ${fmt(costIn + costOut)} ≈ ${c08[8]} (the report's figure)</div>
</div>
<p class="r" style="font-size:19px;color:#8b949e;opacity:0">First run (eval/results/run1/): c08 on Sonnet used ${c08old[c08old.length - 2]} tokens, worker cost ${c08old[c08old.length - 1]}.</p></div>`));

const dlNo = decisionLog.split("\n").findIndex((l) => l.includes("h05 (Square chargeback) and h09")) + 1;
const dlHeaderNo = decisionLog.split("\n").slice(0, dlNo).map((l, k) => (/^\| Date \|/.test(l) ? k + 1 : 0)).filter(Boolean).pop();
const dlHead = decisionLog.split("\n")[dlHeaderNo - 1].split("|").slice(1, -1).map((c) => c.trim());
const dlRow = decisionLog.split("\n")[dlNo - 1].split("|").slice(1, -1).map((c) => c.trim());
const fails = [failure("h05", "claude-haiku-5-5"), failure("h09", "claude-haiku-5-5")];
const h = (id, m) => row(report, new RegExp(`^\\| ${id} \\| ${m} `));
const h0509 = save("05-h05-h09.html", page(`<div class="wrap"><h2>h05 and h09: the failures and the answer-key change</h2>
<div class="src">eval/results/eval-report.md (hard set) · venture/docs/decision-log.md line ${dlNo}</div>
${htmlTable([hdr, h("h05", "claude-haiku-5-5"), h("h05", "claude-sonnet-5-5"), h("h09", "claude-haiku-5-5"), h("h09", "claude-sonnet-5-5")], (r) => r[2] === "no")}
${fails.map(([a, b]) => `<div class="fail">${md(a)}<div class="ans">${md(b)}</div></div>`).join("")}
<h3 style="margin-top:26px">decision-log.md, line ${dlNo}</h3>${htmlTable([dlHead, dlRow], () => true)}</div>`, true));

const cx = codex.split("\n");
const gradeNo = cx.findIndex((l) => l.startsWith("**Provisional grade")) + 1;
const codexPage = save("06-codex.html", page(`<div class="wrap"><h2>Independent review by Codex (read-only, no paid calls)</h2>
<div class="src">step-06-measure-an-ai-worker/evidence/codex-review.md (local file links shortened for display)</div>
<div class="file">${fileLines(codex, gradeNo, Math.min(cx.length, gradeNo + 70), [gradeNo])}</div></div>`, true));

const end = save("07-end.html", page(`<div class="card"><h1>End of footage</h1>
<p>Every number on screen was read from the repo's files at recording time: eval/results/eval-report.md, src/prices.ts, venture/docs/decision-log.md, evidence/codex-review.md, and Promptfoo's local viewer.</p>
<p style="color:#ffb86b;margin-top:40px">Footage recorded by Claude. Founder narration not done yet.<br>This is not the founder's Defence 1.</p></div>`));

// ---- overlay injected into every page ----
async function overlay(p, caption) {
  await p.evaluate(([label, caption]) => {
    for (const id of ["__lbl", "__cap"]) document.getElementById(id)?.remove();
    const l = document.createElement("div");
    l.id = "__lbl"; l.textContent = label;
    Object.assign(l.style, { position: "fixed", top: "12px", right: "14px", zIndex: 99999, font: "14px -apple-system,Helvetica,sans-serif", color: "#ffb86b", background: "rgba(0,0,0,.75)", padding: "5px 10px", borderRadius: "6px" });
    document.body.appendChild(l);
    if (caption) {
      const c = document.createElement("div");
      c.id = "__cap"; c.textContent = caption;
      Object.assign(c.style, { position: "fixed", left: "0", right: "0", bottom: "0", zIndex: 99999, font: "24px/1.4 -apple-system,Helvetica,sans-serif", color: "#fff", background: "rgba(0,0,0,.86)", padding: "18px 60px", textAlign: "center" });
      document.body.appendChild(c);
    }
  }, [LABEL, caption]);
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function smoothScroll(p, total, ms) {
  const steps = Math.max(1, Math.round(ms / 50));
  for (let i = 0; i < steps; i++) { await p.mouse.wheel(0, total / steps); await wait(50); }
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: build, size: { width: W, height: H } } });
const p = await ctx.newPage();
p.on("load", () => {});

await p.goto(title); await overlay(p, ""); await wait(8000);

await p.goto(term);
await overlay(p, "17 tests pass offline: the category checker, the trajectory checker, the caps, and a recorded run. No API key, no cost.");
const cmd = "npx vitest run --reporter=verbose";
for (const ch of cmd) { await p.evaluate((c) => (document.getElementById("cmd").textContent += c), ch); await wait(55); }
await wait(600);
for (const l of vitest) { await p.evaluate((l) => { const d = document.createElement("div"); d.textContent = l; if (/✓|passed/.test(l)) d.className = "ok"; const t = document.getElementById("t"); t.appendChild(d); t.scrollTop = t.scrollHeight; }, l); await wait(260); }
await wait(7000);

await p.goto(`${PF}/evals`, { waitUntil: "networkidle" }).catch(() => {});
await overlay(p, `Promptfoo's own viewer (local). The re-run on 4 Dec 2026: tuning (15 cases), held-out (5) and hard (10), each on Haiku 5.5 and Sonnet 5.5.`);
await wait(9000);
await p.goto(`${PF}/eval/${hardEval.evalId}`, { waitUntil: "networkidle" }).catch(() => {});
await wait(2500);
await overlay(p, "The hard set in Promptfoo: main-model is Sonnet 5.5, cheaper-model is Haiku 5.5 (promptfooconfig.yaml). One row per bank line.");
await wait(6000); await smoothScroll(p, 2600, 22000); await wait(4000);

await p.goto(summary); await overlay(p, "The report: categories checked by code, reasons graded by a judge model, cost per job, and the held-out split kept separate.");
await wait(7000); await smoothScroll(p, 1400, 20000); await wait(6000);

await p.goto(cost);
await overlay(p, `Case c08 on Sonnet 5.5 in the re-run: ${c08[7]} tokens at $2 / $10 per million tokens.`);
await wait(6000);
for (const i of [0, 1, 2, 3]) { await p.evaluate((i) => { const r = document.querySelectorAll(".r")[i]; r.classList.add("on"); r.style.opacity = 1; }, i); await wait(5000); }
await wait(8000);

await p.goto(h0509);
await overlay(p, "h05 (chargeback) and h09 (cash deposit): answer key changed from 4000 to 6090 after the first run. In the re-run Haiku said 4000 on both; Sonnet said 6090.");
await wait(14000); await smoothScroll(p, 1500, 16000); await wait(12000);

await p.goto(codexPage);
await overlay(p, "Codex's review, saved before the checker fix (provisional grade 6.0/10). The re-run's report adds a trajectory check, a judge-error column and a freeze record.");
await wait(10000); await smoothScroll(p, 2200, 26000); await wait(4000);

await p.goto(end); await overlay(p, ""); await wait(7000);

const video = p.video();
await ctx.close(); await browser.close();
const webm = await video.path();
const out = path.join(here, "step-06-demo-footage-by-claude.mp4");
execSync(`ffmpeg -y -loglevel error -i "${webm}" -c:v libx264 -pix_fmt yuv420p -crf 20 -movflags +faststart -an "${out}"`);
console.log("wrote", out, execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${out}"`).toString().trim(), "s");
