// @ts-nocheck: React lives in web/, whose own tsconfig checks the card; this file only renders it in Node.
// Step 22, after the Codex review (15 December 2026): the shared entry card rendered for real, not read as source.
// The approval page draws entries only with this card, so what the card leaves out, a reviewer approves unseen.
import { createElement } from "../../web/node_modules/react";
import { renderToStaticMarkup } from "../../web/node_modules/react-dom/server";
import { describe, expect, it } from "vitest";
import { EntryCard } from "../../web/screens/shared/EntryCard";
import type { EntryItem } from "../../src/needs/view";

const entry = (over: Partial<EntryItem> = {}): EntryItem => ({
  id: "p1", date: "2026-12-11", memo: "Parts for job 14", vendor: "Sample Supply", amount: "120.00", currency: "USD", lane: "exception",
  reasons: ["new vendor"], duplicateOf: null, rule: "C2.1",
  lines: [{ account: "51000", amount: "120.00" }, { account: "20000", amount: "-120.00" }], ...over,
});
const draw = (e: EntryItem) => renderToStaticMarkup(createElement(EntryCard, { e }));

describe("the shared entry card", () => {
  it("shows every account line the reviewer is asked to approve, debit and credit", () => {
    const html = draw(entry());
    for (const t of ["51000", "20000", "Debit", "Credit"]) expect(html).toContain(t);
  });
  it("two entries with the same vendor and total but different accounts do not look the same", () => {
    const a = draw(entry());
    const b = draw(entry({ lines: [{ account: "15000", amount: "120.00" }, { account: "20000", amount: "-120.00" }] }));
    expect(a).not.toBe(b);
  });
  it("shows the memo even when there is a vendor", () => {
    expect(draw(entry())).toContain("Parts for job 14");
  });
  it("the rule and ID chips follow the host's light or dark theme: no fixed light background (seen unreadable in ChatGPT's dark theme, 15 December 2026)", () => {
    const html = draw(entry());
    const chipOf = (text: string) => html.match(new RegExp(`<span class="([^"]*)">${text}</span>`))?.[1] ?? "";
    for (const t of ["Rule C2.1", "p1"]) {
      expect(chipOf(t), t).not.toBe("");
      expect(chipOf(t), t).not.toMatch(/bg-zinc-|text-zinc-/);
    }
  });
  it("words from a record are shown as text, never run: a hostile memo stays inert", () => {
    const html = draw(entry({ memo: '<img src=x onerror="alert(1)">', vendor: "<script>steal()</script>" }));
    expect(html).not.toMatch(/<img|<script/);
    expect(html).toContain("&lt;script&gt;");
  });
});
