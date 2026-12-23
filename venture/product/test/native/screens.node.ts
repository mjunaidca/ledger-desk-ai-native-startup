// Step 22: the screens' own guards, read from their source and their built bundle. Written before they were checked.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SCREENS, SOURCE_HASH } from "../../src/mcp/screens.generated";
import { screenSourceHash, screenSources } from "../../scripts/screen-sources.mjs";

const dir = join(import.meta.dirname, "../../web/screens");
const screens = readdirSync(dir).filter((n) => existsSync(join(dir, n, "index.html")));
/** A screen's own code and every shared file it can draw with. */
const files = (n: string) => [join(dir, n), join(dir, "shared")].flatMap((d) => readdirSync(d).filter((f) => /\.tsx?$/.test(f)).map((f) => join(d, f)));
const source = (n: string) => files(n).map((f) => readFileSync(f, "utf8")).join("\n");
const main = (n: string) => readFileSync(join(dir, n, "main.tsx"), "utf8");
/** The approval page is our own website: it talks to our own Worker, at its own paths, and to nothing else. */
const OWN_PAGE = "approve";

describe("each screen", () => {
  it("is built and its bundle is current: built from the sources as they are now (Codex review, 15 December 2026)", () => {
    expect(Object.keys(SCREENS).sort()).toEqual([...screens].sort());
    expect(SOURCE_HASH).toBe(screenSourceHash());
  });
  // Found on 19 December 2026 (the screens helper): the month screen imports src/auth/roles.ts and, through
  // src/needs/view.ts, src/dsor/money.ts, and neither was in the hash, so a change to them left a stale bundle looking
  // current. Every file under src/ that a screen reaches, directly or through another, is in the hash.
  it("its bundle's hash covers every file under src/ that a screen imports, directly or through another", () => {
    const product = join(import.meta.dirname, "../..");
    const hashed = new Set(screenSources().map((f: string) => f.replace(/\\/g, "/")));
    const reached = new Set<string>();
    const importsOf = (file: string) => [...readFileSync(file, "utf8").matchAll(/from "(\.{1,2}\/[^"]+)"/g)].map((m) => m[1]!);
    const resolve = (from: string, spec: string) => {
      const base = join(from, "..", spec);
      return [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts")].find((f) => /\.tsx?$/.test(f) && existsSync(f));
    };
    const walk = (file: string) => {
      for (const spec of importsOf(file)) {
        const f = resolve(file, spec);
        if (!f || reached.has(f)) continue;
        reached.add(f);
        walk(f);
      }
    };
    for (const f of screenSources().filter((f: string) => /\.tsx?$/.test(f))) walk(f);
    const fromSrc = [...reached].filter((f) => f.startsWith(join(product, "src") + "/"));
    expect(fromSrc.length).toBeGreaterThan(0);
    expect(fromSrc.filter((f) => !hashed.has(f)).map((f) => f.slice(product.length + 1))).toEqual([]);
  });
  it("the approval page folds the AI's note on a batch page too, and does not also list it as a line (19 December 2026)", () => {
    const page = main("approve");
    expect(page).toMatch(/<SaidNote said=\{said\}/);
    expect(page).toMatch(/lines\.filter\(\(l\) => !isSaidLine\(l\)\)/);
  });
  // Step 34: in Claude's dark mode the titles were almost white on white (23 December 2026). scripts/screens-readable.mjs
  // measures it in a real browser; this holds the rule in every test run.
  it.each(screens.filter((n) => n !== OWN_PAGE))("%s takes its text and its background from the same place, and fixes neither", (n) => {
    expect(main(n)).toMatch(/import "\.\.\/shared\/in-chat\.css"/);
    expect(source(n)).not.toMatch(/,\s*#[0-9a-f]{3,8}\)/i);
    // A coloured text always brings its own background; a pale background always brings its own text.
    for (const c of source(n).match(/["`][^"`\n]*(?:text-(?:amber|zinc|emerald)-\d+|bg-(?:amber|zinc|emerald)-\d+(?!\/|\d))[^"`\n]*["`]/g) ?? []) expect(c, c).toMatch(/(?=.*\bbg-\w+-\d)(?=.*\btext-\w+-\d)/);
    const css = readFileSync(join(dir, "shared/in-chat.css"), "utf8");
    expect(css).toMatch(/background: var\(--color-background-primary, var\(--background\)\)/);
    expect(css).toMatch(/color: var\(--color-text-primary, var\(--foreground\)\)/);
    expect(readFileSync(join(dir, "../src/index.css"), "utf8")).toMatch(/\.dark, \[data-theme="dark"\] \{/);
  });
  it.each(screens)("%s fits the size budget of 512 KB, so the chat does not wait on it", (n) => {
    expect(new TextEncoder().encode(SCREENS[n]).length).toBeLessThan(512 * 1024);
  });
  it.each(screens)("%s never turns words from a record into HTML", (n) => {
    expect(source(n)).not.toMatch(/dangerouslySetInnerHTML|innerHTML|insertAdjacentHTML|document\.write|eval\(/);
  });
  it.each(screens)("%s opens no address of its own: links come from the server's result", (n) => {
    expect(source(n)).not.toMatch(/https?:\/\//);
    expect(source(n)).not.toMatch(/XMLHttpRequest|WebSocket|sendBeacon/);
    if (n !== OWN_PAGE) expect(source(n)).not.toMatch(/fetch\(/);
    // The approval page fetches only its own two paths on our Worker, which check everything again.
    else for (const f of source(n).match(/fetch\(([^,]+),/g) ?? []) expect(f).toBe("fetch(`/${mode}/${step}`,");
  });
  it.each(screens)("%s names no AI app on its face, because the same screen runs in Claude, ChatGPT and others (founder, 19 December 2026)", (n) => {
    // The built bundle holds every word the screen can show, its shared files and src/needs/view.ts included.
    // Case matters: the library's own notes name a domain in lower case, which no person sees.
    const html = SCREENS[n] ?? "";
    expect(html.length, `${n} is built`).toBeGreaterThan(0);
    expect(html.match(/.{0,30}\b(?:Claude|ChatGPT|Anthropic|OpenAI|Gemini|Copilot)\b.{0,10}/g) ?? []).toEqual([]);
  });
  it("the firm screen's Open button names its client and sends only through the one-message guard (founder, 19 December 2026)", () => {
    const s = main("firm");
    // One message from this screen, and it is the guard's to send (test/native/firm-screen.node.ts tests the guard).
    expect(s.match(/sendMessage\(/g) ?? []).toHaveLength(1);
    expect(s).toMatch(/send\(c, \(\) => app\.sendMessage\(/);
    const button = s.split("<button").slice(1).map((b) => b.slice(0, b.indexOf("</button>"))).find((b) => /onClick=\{\(\) => open\(c\)\}/.test(b));
    expect(button, "the Open button").toBeDefined();
    expect(button).toMatch(/disabled=\{waiting\.has\(c\.clientId\)\}/);
    expect(button).toMatch(/>\{openLabel\(c, waiting\.has\(c\.clientId\)\)\}$/);
  });
  it("the approval page and the month screen draw entries with the same card", () => {
    for (const n of ["month", OWN_PAGE]) expect(main(n), n).toMatch(/import \{ EntryCard \} from "\.\.\/shared\/EntryCard"/);
    for (const n of ["month", OWN_PAGE]) expect(main(n), n).toMatch(/<EntryCard\b/);
  });
  it.each(screens)("%s never calls a tool that approves, posts, signs or opens a link for approval", (n) => {
    const called = [...source(n).matchAll(/callServerTool\(\{\s*name:\s*"([a-z_]+)"/g)].map((m) => m[1]);
    for (const t of called) expect(t, t).not.toMatch(/approve|post|sign|reject|approval_links/);
  });
  it.each(screens)("%s gives every button a touch size of 44 px and a text a screen reader can say", (n) => {
    const s = main(n);
    // The two button styles carry the size; every button uses one of them.
    const styles = ["strong", "quiet"].filter((style) => new RegExp(`const ${style} = "`).test(s));
    expect(styles.length).toBeGreaterThan(0);
    for (const style of styles) expect(s.match(new RegExp(`const ${style} = "([^"]*)"`))?.[1], style).toContain("min-h-11");
    const buttons = s.split("<button").slice(1).map((b) => b.slice(0, b.indexOf("</button>")));
    expect(buttons.length).toBeGreaterThan(0);
    for (const b of buttons) {
      expect(b.slice(0, b.indexOf("className=") + 200), b.slice(0, 80)).toMatch(new RegExp(`className=\\{[^}]*\\b(${styles.join("|")})\\b`));
      // Something to read between the tags, not an icon alone.
      // The button's last characters are words or an expression that gives words, never the end of its own tag.
      expect(b.trimEnd(), b.slice(0, 80)).toMatch(/([A-Za-z]{2,}\S*|\}|↗)$/);
      expect(b.trimEnd(), b.slice(0, 80)).not.toMatch(/(=>|\(\)|\))\s*\}?>$|">$/);
    }
  });
});

// Assumed by Claude:
// - 512 KB is Claude's budget: the two screens are about 440 KB today, nearly all React. No host publishes a limit we found.
// - 44 px follows WCAG 2.2's enhanced target size (2.5.5); the minimum (2.5.8) is 24 px.
