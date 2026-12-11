// Guards for the public pages, written by Claude on 10 December 2026 before the pages; the approve page's
// guards were added on 11 December 2026, before that page, after the founder couldn't follow the first two openings.
// Each page's logic file must be its tested TypeScript with the types stripped; the pages may not call the
// network or carry the founder's name or the fork's address; each head carries what claude.ai needs.

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { pageCode, PAGES } from "./build-pages.ts";

// A missing file reads as empty, so a test fails on what it checks instead of stopping the whole file.
const read = (path: string) => { try { return readFileSync(new URL(path, import.meta.url), "utf8"); } catch { return ""; } };
const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();

// The founder's name and the fork's owner are read from git when the tests run, so neither is written in a file.
const git = (...args: string[]) => { try { return execFileSync("git", args, { encoding: "utf8" }).trim(); } catch { return ""; } };
const forkOwner = git("remote", "get-url", "origin").match(/github\.com[:/]([^/]+)\//)?.[1] ?? "";
const privateWords = [...git("config", "user.name").split(/\s+/), forkOwner]
  .filter((w) => w.length >= 3)
  .map((w) => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i"));

describe.each(PAGES)("the $dir page", ({ dir, module, title, deps }) => {
  const html = read(`pages/${dir}/index.html`);
  const app = read(`pages/${dir}/app.js`);

  for (const name of [module, ...deps]) {
    it(`pages/${dir}/${name}.js is ${name}.ts with its types stripped`, () => {
      expect(read(`pages/${dir}/${name}.js`)).toBe(pageCode(read(`${name}.ts`)));
    });
  }

  it("its script imports only its own logic file", () => {
    const imports = [...app.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);
    expect(imports).toEqual([`./${module}.js`]);
  });

  it("makes no network call and loads nothing but its fonts", () => {
    // Every file the page runs, its generated logic files included (added after Codex's review, 11 December 2026).
    const all = [app, html, ...[module, ...deps].map((name) => read(`pages/${dir}/${name}.js`))];
    for (const code of all) expect(code).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource|import\(\s*["'`]?https?:/);
    const hosts = all.flatMap((code) => [...code.matchAll(/https?:\/\/([^/"'\s)`]+)/g)].map((m) => m[1]));
    for (const host of hosts) expect(["fonts.googleapis.com", "fonts.gstatic.com", "claude.ai"], host).toContain(host);
  });

  it("has the head claude.ai needs", () => {
    expect(html.startsWith("<!DOCTYPE html>")).toBe(true);
    expect(html).toContain(`<title>${title}</title>`);
    const search = html.match(/<title>[^<]*<\/title>\n<meta name="claude:search" content="([^"]+)">/);
    expect(search, "claude:search right after the title").toBeTruthy();
    expect(search![1]!.length).toBeLessThan(600);
    expect(html).toContain('name="viewport"');
    expect(html).toContain(":root[data-theme=light]");
    expect(html).toContain(":root[data-theme=dark]");
  });

  it("never carries the founder's name, the fork's owner, its address or a local path", () => {
    for (const code of [app, html, ...[module, ...deps].map((name) => read(`pages/${dir}/${name}.js`))]) {
      expect(code).not.toMatch(/github\.com|\/Users\//i);
      for (const word of privateWords) expect(word.test(code), "a word from git's user name or the fork's owner is on the page").toBe(false);
    }
  });

  it("says on the page that the business and its figures are made up", () => {
    expect(html).toMatch(/made-up/);
  });
});

// The founder couldn't tell what the first two pages were for from their openings (11 December 2026). The approve
// page must say what it is in one sentence, with a Start button and no bookkeeping words, before anything else.
const JARGON = /\b(debit|credit|journal|reconcil\w*|accrual|receivable|payable|retainage|workpaper|trial balance|close|lock)\b|\bledger(?! desk)\b|\b\d{5}\b|\b[JW]-\d{4}\b|\bC\d+\.\d+\b|\bS\d{2}\b|\bD\d(?:\.\d)+\b/i;

describe("the approve page's opening", () => {
  const html = read("pages/approve/index.html");
  const opening = html.match(/<header[^>]*id="opening"[^>]*>([\s\S]*?)<\/header>/)?.[1] ?? "";
  const beforeStart = opening.split(/<[^>]*id="start"/)[0] ?? "";

  it("is a title, one sentence and a Start button", () => {
    expect(opening, "a header with id opening").not.toBe("");
    expect(opening).toMatch(/<button[^>]*id="start"/);
    expect((beforeStart.match(/<h1\b/g) ?? []).length).toBe(1);
    expect((beforeStart.match(/<p\b/g) ?? []).length).toBe(1);
  });

  it("has at most 40 words before the Start button", () => {
    expect(text(beforeStart).split(" ").filter(Boolean).length).toBeLessThanOrEqual(40);
  });

  it("uses no bookkeeping terms or codes", () => {
    expect(text(opening)).not.toMatch(JARGON);
  });
});

describe("the approve page's foot", () => {
  const html = read("pages/approve/index.html");
  const foot = text(html.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? "");

  it("says the firm is made up, the rules a draft, the plain words Claude's, and that answers approve nothing and stay in this browser", () => {
    expect(foot).toMatch(/made-up/);
    expect(foot).toMatch(/draft/);
    expect(foot).toMatch(/plain words are Claude/);
    expect(foot).toMatch(/approve nothing/);
    expect(foot).toMatch(/stays? in this browser/);
  });

  it("links the price check and neither page it replaces", () => {
    expect(html).toContain("https://claude.ai/artifact/3pkGusaFSY7kiGBXjKWvgX");
    expect(html).not.toContain("QLDBjUfhMVqCn1R4m1Jb6W");
    expect(html).not.toContain("2pch7NyNtHqXNASAxRHsx9");
  });
});

// Added on 11 December 2026, before the fixes, after Codex's review and a blind cold read of the openings by a
// fresh AI: both asked whether "10 everyday jobs" meant service calls, and Codex found "An AI bookkeeper recorded"
// claims a run that never happened. The browser check (browser-check.mjs) tests what these can't: clicks and focus.
describe("the approve page after the review", () => {
  const html = read("pages/approve/index.html");
  const app = read("pages/approve/app.js");
  const opening = text(html.match(/<header[^>]*id="opening"[^>]*>([\s\S]*?)<\/header>/)?.[1]?.split(/<[^>]*id="start"/)[0] ?? "");

  it("says whose draft rules the AI would follow, and claims no AI recorded anything", () => {
    expect(opening).toMatch(/Ledger Desk's draft rules/);
    expect(opening).toMatch(/would record/);
    expect(opening).not.toMatch(/\brecorded\b|everyday jobs/);
    expect(app).toContain("What the AI would record");
    expect(app).not.toContain("What the AI recorded");
  });

  it("checks what a browser kept with the tested approve.ts, and hands no answers to the host page", () => {
    expect(app).toMatch(/A\.cleanAnswers\(/);
    // Using the lookup as a yes or no check is the bug ("toString" passes it); naming a button from the page's own
    // list of three is not. Narrowed on 11 December after the first version also caught that safe label.
    expect(app).not.toMatch(/!\s*A\.VERDICTS\[/);
    expect(app).not.toMatch(/claude\??\.hot/);
  });

  it("announces what Copy did, for any device, and says plainly where the answers go", () => {
    expect(app).toMatch(/id="copied"[^>]*role="status"/);
    expect(app).not.toMatch(/with your keyboard/);
    expect(app).not.toMatch(/Nothing leaves your browser/);
    expect(app).toMatch(/never sent anywhere/);
  });
});

describe("the name check", () => {
  it("has the founder's name from git to check against, so it checks something", () => {
    // If git gives no name, the check above passes on nothing; this makes that visible instead.
    expect(privateWords.length).toBeGreaterThan(0);
  });
});
