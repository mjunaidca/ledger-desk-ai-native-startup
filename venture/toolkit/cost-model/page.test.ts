// Guards for the public price check page in page/ (written by Claude on 10 December 2026, before the page).
// 1. The page runs the tested code: page/model.js, page/whatif.js and page/customer.js must be exactly what
//    build-page.ts makes from model.ts, whatif.ts and customer.ts. A hand edit, or a source changed without a
//    rebuild, fails here.
// 2. Every public figure the page shows (the ANCHORS list in page/app.js) is a row of the source register that was opened on 10 December 2026,
//    with the same link and the figure in it.
// 3. The page sends nothing anywhere: no network call in its own script.
// Added by Claude on 11 December 2026, before the change, after the founder found the page hard to follow:
// 4. The opening is a question, one line and a Start button, with no figure and no pricing-model words.
// 5. The owner's and the practice's sheets show no figure until every box is filled or an example is picked,
//    and each plan's name is explained beside it.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { pageCode, PAGE_MODULES } from "./build-page.ts";
import { OWNER_QUESTION, PRACTICE_QUESTION } from "./customer.ts";

const here = (p: string) => new URL(p, import.meta.url);
const read = (p: string) => readFileSync(here(p), "utf8");
const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
// The body of a function in the page's script, by matching its braces.
const fnBody = (src: string, name: string) => {
  const open = src.indexOf("{", src.indexOf(`function ${name}(`));
  if (src.indexOf(`function ${name}(`) < 0 || open < 0) return "";
  let depth = 0;
  for (let j = open; j < src.length; j++) {
    if (src[j] === "{") depth++;
    else if (src[j] === "}" && --depth === 0) return src.slice(open, j + 1);
  }
  return "";
};
const JARGON = /\b(contribution|margin|tier\w*|tokens?|unit economics|cost[- ]to[- ]serve|reconcil\w*|debit|credit|accrual|journal|clos(e|ed|ing))\b/i;

describe("the page runs the tested code", () => {
  for (const name of PAGE_MODULES) {
    it(`page/${name}.js is ${name}.ts with its types stripped`, () => {
      expect(read(`page/${name}.js`)).toBe(pageCode(read(`${name}.ts`)));
    });
  }

  it("points every import at the page's own .js files", () => {
    for (const name of PAGE_MODULES) {
      expect(read(`page/${name}.js`)).not.toMatch(/from\s+["']\.\/[\w-]+\.ts["']/);
    }
  });
});

type Anchor = { id: string; figure: string; url: string };

describe("every public price on the page is in the source register", () => {
  const app = read("page/app.js");
  const json = app.slice(app.indexOf("/*anchors*/") + "/*anchors*/".length, app.indexOf("/*end anchors*/"));
  const anchors = JSON.parse(json) as Anchor[];
  const register = read("../../evidence/research/step-13-price-sources.md");
  const row = (id: string) => register.split("\n").find((l) => l.startsWith(`| ${id} |`)) ?? "";

  it("has anchors to check", () => {
    expect(anchors.length).toBeGreaterThan(3);
  });

  for (const a of anchors) {
    it(`${a.id}: the link and "${a.figure}" are in its row, and the row was opened on 10 December 2026`, () => {
      const r = row(a.id);
      expect(r, `no row ${a.id}`).not.toBe("");
      expect(r).toContain(a.url);
      expect(r).toContain(a.figure);
      expect(r.split("|").at(-2)?.trim()).toMatch(/^Yes/);
    });
  }
});

describe("the page sends nothing anywhere", () => {
  it("has no network call in any file it runs", () => {
    // Its generated modules and its HTML too (added after Codex's review, 11 December 2026).
    for (const file of ["page/app.js", "page/index.html", ...PAGE_MODULES.map((n) => `page/${n}.js`)]) {
      expect(read(file), file).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|import\(\s*["'`]?https?:/);
    }
  });
});

describe("the opening", () => {
  const html = read("page/index.html");
  const opening = html.match(/<header[^>]*id="opening"[^>]*>([\s\S]*?)<\/header>/)?.[1] ?? "";
  const beforeStart = opening.split(/<[^>]*id="start"/)[0] ?? "";

  it("is a question, one line and a Start button", () => {
    expect(opening).toMatch(/<button[^>]*id="start"/);
    expect(beforeStart.match(/<h1\b/g)?.length).toBe(1);
    expect(beforeStart.match(/<p\b/g)?.length).toBe(1);
    expect(text(beforeStart.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? "")).toMatch(/\?$/);
  });

  it("has at most 40 words before the Start button", () => {
    expect(text(beforeStart), "no opening before a Start button").not.toBe("");
    expect(text(beforeStart).split(" ").filter(Boolean).length).toBeLessThanOrEqual(40);
  });

  it("shows no price or other figure before the Start button", () => {
    expect(text(beforeStart), "no opening before a Start button").not.toBe("");
    expect(text(beforeStart)).not.toMatch(/[$%\d]/);
  });

  it("uses no bookkeeping or pricing-model terms", () => {
    expect(text(beforeStart), "no opening before a Start button").not.toBe("");
    expect(text(beforeStart)).not.toMatch(JARGON);
  });
});

describe("no figure before the reader's own numbers", () => {
  const html = read("page/index.html");
  const app = read("page/app.js");

  it("each sheet's headline starts as its question", () => {
    expect(text(html.match(/<h2 id="o-title">([\s\S]*?)<\/h2>/)?.[1] ?? "")).toBe(OWNER_QUESTION);
    expect(text(html.match(/<h2 id="p-title">([\s\S]*?)<\/h2>/)?.[1] ?? "")).toBe(PRACTICE_QUESTION);
  });

  it("the forms start from what the reader gave, never from the examples", () => {
    expect(app).toMatch(/owner:\s*given\(OWNER_EXAMPLE,\s*saved\.owner\)/);
    expect(app).toMatch(/practice:\s*given\(PRACTICE_EXAMPLE,\s*saved\.practice\)/);
  });

  for (const [fn, example, key, compare, title, headline] of [
    ["renderOwner", "OWNER_EXAMPLE", "owner", "ownerCompare", "o-title", "ownerHeadline"],
    ["renderPractice", "PRACTICE_EXAMPLE", "practice", "practiceCompare", "p-title", "practiceHeadline"],
  ] as const) {
    it(`${fn} works out a figure only once every box is filled`, () => {
      const body = fnBody(app, fn);
      // The reader's boxes go to ready() as they are: no example to fall back on, and nothing worked out before it.
      const gate = body.indexOf(`const i = ready(${example}, state.${key});`);
      const stop = body.indexOf("if (!i) return wait(");
      expect(gate).toBeGreaterThan(-1);
      expect(stop).toBeGreaterThan(gate);
      expect(body.slice(0, stop)).not.toMatch(/\b(ownerCompare|practiceCompare|ownerToday|ownerWithPlan|usd)\(/);
      expect(body.indexOf(`${compare}(`)).toBeGreaterThan(stop);
      expect(app.split(`${compare}(`).length - 1).toBe(1);
    });

    it(`${fn} sets its headline only through ${headline}`, () => {
      const sets = [...app.matchAll(new RegExp(`\\$\\("${title}"\\)\\.textContent\\s*=\\s*([^;]+);`, "g"))].map((m) => m[1]!.trim());
      expect(sets.length).toBeGreaterThan(0);
      for (const s of sets) expect(s.startsWith(`${headline}(`)).toBe(true);
    });
  }

  it("labels a picked example, and an example the reader changed", () => {
    expect(app).toMatch(/\{ example: name, changed: false \}/);
    expect(app).toMatch(/\.changed = true/);
  });

  it("clears to blank, not back to an example", () => {
    for (const id of ["o-reset", "p-reset"]) {
      expect(text(html.match(new RegExp(`<button[^>]*id="${id}"[^>]*>([\\s\\S]*?)</button>`))?.[1] ?? "")).toBe("Clear");
    }
    expect(app).toMatch(/state\[key\] = \{\};/);
    expect(text(html)).not.toMatch(/back to the example|first ones are examples/i);
  });

  it("explains each plan's name beside it, from the tested notes", () => {
    expect(html).toMatch(/id="o-plans"/);
    expect(html).toMatch(/id="p-plan-note"/);
    for (const n of ["books", "booksChecked", "practiceFile"]) expect(app).toContain(`planNote("${n}")`);
  });
});

// Added on 11 December 2026, before the fixes, after Codex's review and a blind cold read by a fresh AI, which asked
// whether the "Practice" tab was a practice round. The browser check (browser-check.mjs) tests the clicks themselves.
describe("after the review", () => {
  const html = read("page/index.html");
  const app = read("page/app.js");
  // The forms' input handler, by matching its braces.
  const at = app.indexOf('.addEventListener("input", (e) => {');
  const handler = (() => {
    const open = app.indexOf("{", at);
    let depth = 0;
    for (let j = open; at >= 0 && j < app.length; j++) {
      if (app[j] === "{") depth++;
      else if (app[j] === "}" && --depth === 0) return app.slice(open, j + 1);
    }
    return "";
  })();

  it("a box the page can't use stops counting, so no earlier result stays on screen", () => {
    expect(handler, "no input handler found").not.toBe("");
    expect(handler).toMatch(/readBox\(/);
    expect(handler).not.toMatch(/if \(!ok\) return/);
    expect(handler.match(/\breturn\b/g)?.length, "one early return, for an input that isn't a box").toBe(1);
    expect(handler).toMatch(/delete state\[key\]\[k\]/);
  });

  it("checks what a browser kept for the founder's tab against the page's own plans, models and controls", () => {
    expect(app).toMatch(/Object\.hasOwn\(PLAN_NAMES, sf\.plan\)/);
    expect(app).toMatch(/Object\.hasOwn\(PRICES, sf\.model\)/);
    expect(app).not.toMatch(/PLAN_NAMES\[sf\.plan\]|PRICES\[sf\.model\]/);
  });

  it("names the next box to fill while it waits", () => {
    expect(app).toMatch(/return wait\("o", missing\(OWNER_EXAMPLE, state\.owner\), OWNER_FIELDS\)/);
    expect(app).toMatch(/return wait\("p", missing\(PRACTICE_EXAMPLE, state\.practice\), PRACTICE_FIELDS\)/);
  });

  it("gives no number of closes or clients taken back without a review time", () => {
    expect(app).not.toMatch(/any number of closes/);
    expect(app).toMatch(/takenBack === null/);
  });

  it("names each phone-width tab for who or what it is", () => {
    const shorts = [...html.matchAll(/<span class="short">([^<]+)<\/span>/g)].map((m) => m[1]);
    expect(shorts).toEqual(["Trades business", "Accounting firm", "How we priced it"]);
  });

  it("gives focus back to the plan or model button just picked", () => {
    const seg = app.slice(app.indexOf("const seg = "), app.indexOf("\n  };", app.indexOf("const seg = ")));
    expect(seg).toMatch(/document\.activeElement/);
    expect(seg).toMatch(/\.focus\(\)/);
  });
});
