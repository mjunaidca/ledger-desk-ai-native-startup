// @ts-nocheck: React lives in web/, whose own tsconfig checks the parts; this file only renders them in Node.
// Step 38: the approved parts rendered for real. A real browser checks the keyboard, focus, announcements and a phone's
// width in scripts/dashboard-usable.mjs.
import { createElement } from "../../web/node_modules/react";
import { renderToStaticMarkup } from "../../web/node_modules/react-dom/server";
import { describe, expect, it } from "vitest";
import { PartView } from "../../web/screens/shared/Parts";
import { dashboardText } from "../../src/dashboard/say";
import { EXAMPLES, HOSTILE } from "../dashboard/examples.mjs";

const draw = (part) => renderToStaticMarkup(createElement(PartView, { part, id: "p", beside: (c, m) => createElement("button", { type: "button" }, `Open ${c} for ${m}`) }));
const plain = (html) => html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/\s+/g, " ");

describe.each(EXAMPLES.map((p) => [`${p.part}${p.by ? ` by ${p.by}` : ""}`, p]))("%s", (_name, part) => {
  it("shows every value it was given, notes and problems included", () => {
    const seen = plain(draw(part));
    for (const v of [part.heading, part.amount, part.total, part.problem, ...part.notes, ...(part.rows ?? []).flatMap((r) => [r.clientId && (part.part === "status_board" || part.by === "clients") ? r.clientId : r.label, r.amount, r.problem, r.stage]), ...(part.items ?? []).flatMap((i) => [i.text, i.amount])]) if (v) expect(seen).toContain(String(v).replace(/\s+/g, " "));
  });
  it("the text answer says it too", () => {
    const text = dashboardText({ view: "dashboard", asOf: "2026-12-05T09:00:00Z", parts: [part] });
    for (const v of [part.heading, part.amount, part.total, part.problem, ...part.notes]) if (v) expect(text).toContain(String(v));
  });
  it("is a named section with its own heading, for a screen reader", () => {
    expect(draw(part)).toMatch(/<section aria-labelledby="p"[^>]*><h2 id="p"/);
  });
  it("words from a record are text, never run", () => {
    expect(draw(part)).not.toMatch(/<img|<script/);
  });
});
it("a hostile record is really among the examples, so the test above means something", () => {
  expect(EXAMPLES.map(draw).join("")).toContain("&lt;script&gt;");
  expect(JSON.stringify(EXAMPLES)).toContain("steal()");
  expect(HOSTILE).toContain("<img");
});
it("a client that could not be read has no amount and no bar", () => {
  const html = draw({ part: "comparison", by: "clients", heading: "h", month: "2026-11", change: null, notes: [], rows: [{ clientId: "c", label: "c", amount: null, currency: null, share: null, problem: "Could not be read", notes: [] }] });
  expect(html).not.toMatch(/0\.00|aria-hidden/);
  expect(html).toContain("Could not be read");
});
