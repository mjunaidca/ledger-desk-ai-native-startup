// Step 19's one real run: a made-up client's month, with its records in a Neon dev branch, on the
// founder's own computer. Only test/live/month-run/start.ts runs this; nothing deploys it.
//
// It is the product's own Worker with two things added: the made-up firm is loaded, and a page shows
// the month and the signed links that are open. The page is a stand-in. The real approval page needs
// sign-in, and both come in step 20. Opening a link decides nothing: only pressing a button does.
import { reviewList } from "../../../src/approval/sample";
import { describeChange } from "../../../src/dsor/category";
import { describeDuplicates } from "../../../src/dsor/duplicates";
import { recordsOver } from "../../../src/db/records-connection";
import { postgresStore } from "../../../src/dsor/records/postgres-store";
import type { Proposal } from "../../../src/dsor/types";
import product from "../../../src/index";
import type { MonthKey, MonthWorld } from "../../../src/month/contract";
import { FirmCoordinator as Coordinator } from "../../../src/month/coordinator";
import type { MonthLink, MonthLinks } from "../../../src/month/links";
import type { Workpaper } from "../../../src/prove/types";
import { postgresCaseFile } from "../../../src/ssor/postgres-case-file";
import { CLIENT, FIRM, theWorld } from "./world";

export { MonthlyClose } from "../../../src/month/monthly-close";
export { CloseWorker } from "../../../src/worker/close-worker";

const KEY: MonthKey = { firmId: FIRM, clientId: CLIENT, month: "2026-11" };

export class FirmCoordinator extends Coordinator {
  /** Loads the made-up firm once. Its secrets are made here and never leave this object. */
  async load(): Promise<void> {
    if (this.ctx.storage.kv.get("world")) return;
    const secret = () => [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join("");
    await this.setUp({ ...theWorld(), linkSecret: secret(), webhookSecret: secret(), nowMs: Date.now() } satisfies MonthWorld);
    // Tests hold the clock still. Here time is real.
    this.ctx.storage.kv.delete("clock");
  }
  openLinks(): MonthLink[] {
    return (this as unknown as { links: MonthLinks }).links.all(KEY.clientId, KEY.month).filter((l) => l.status === "open");
  }
}

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const page = (title: string, body: string, refresh = false) =>
  new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8"><title>${esc(title)}</title>${refresh ? '<meta http-equiv="refresh" content="12">' : ""}
<style>body{font:16px/1.5 system-ui;max-width:860px;margin:32px auto;padding:0 20px;color:#1c2430}h1{font-size:24px}h2{font-size:18px;margin-top:28px}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #dde2ea;padding:6px 8px;text-align:left;vertical-align:top}.n{text-align:right;font-variant-numeric:tabular-nums}.note{background:#fff6dd;padding:10px 14px;border-radius:8px}.card{border:1px solid #cfd6e0;border-radius:10px;padding:14px 18px;margin:14px 0}button{font:inherit;padding:9px 18px;border-radius:8px;border:1px solid #1c2430;background:#fff;cursor:pointer;margin-right:10px}button.yes{background:#1c5d3b;border-color:#1c5d3b;color:#fff}a{color:#1a56b0}</style>
<p class="note">Made-up firm, made-up client, made-up figures. A page for this one run on this computer; the real approval page and sign-in come in step 20.</p>${body}</html>`,
    { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "referrer-policy": "same-origin" } },
  );
const entry = (p: Proposal) =>
  `<div class="card"><b>${esc(p.entry.memo)}</b>, ${esc(p.entry.date)}, vendor ${esc(p.entry.vendor)}<table><tr><th>Account</th><th class="n">Amount (${esc(p.entry.currency)})</th></tr>${p.entry.lines.map((l) => `<tr><td>${esc(l.account)}</td><td class="n">${esc(l.amount)}</td></tr>`).join("")}</table><small>Rule ${esc(p.entry.ruleId)}. Prepared by ${esc(p.preparedBy)}. ${p.exceptionReasons.length ? `Needs its own decision: ${esc(p.exceptionReasons.join(", ").replace(/_/g, " "))}.${p.possibleDuplicates ? ` ${esc(describeDuplicates(p.possibleDuplicates))}` : ""}` : "Routine."}${p.categoryChange ? ` ${esc(describeChange(p.categoryChange))}` : ""} State: ${esc(p.state)}.</small></div>`;
/** The batch as the reviewer reads it: changed categories first, then the sample, then the others by count. */
const batchPage = (asked: Proposal[]) => {
  const { changed, sample, rest } = reviewList(asked);
  const part = (title: string, of: Proposal[]) => (of.length ? `<h2>${title}</h2>${of.map(entry).join("")}` : "");
  return `${part("Read first: the vendor was under another category last time", changed)}${part(`Sample, ${sample.length} of ${sample.length + rest.length}`, sample)}${rest.length ? `<details><summary>${rest.length} more in this batch, not in the sample</summary>${rest.map(entry).join("")}</details>` : ""}`;
};
/** The latest workpaper of each balance. */
const latest = (all: Workpaper[]) => [...new Map(all.map((w) => [w.recon, w])).values()];
const balances = (all: Workpaper[]) =>
  `<table><tr><th>Check</th><th>Account</th><th class="n">Books</th><th class="n">Document</th><th class="n">Difference</th><th>Result</th></tr>${latest(all).map((w) => `<tr><td>${esc(w.recon)}</td><td>${esc(w.account)}</td><td class="n">${esc(w.bookBalance)}</td><td class="n">${esc(w.document?.balance ?? "missing")}</td><td class="n">${esc(w.difference)}</td><td>${esc(w.status.replace(/_/g, " "))}${w.signedBy ? ", signed" : ""}</td></tr>`).join("")}</table>`;
const TITLES = { batch: "Approve the routine entries", exception: "Decide one entry", workpapers: "Sign the balances" } as const;

export default {
  queue: product.queue,
  scheduled: product.scheduled,
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (!["localhost", "127.0.0.1"].includes(url.hostname) || !env.RECORDS_DB) return new Response("not found", { status: 404 });
    const co = env.COORDINATOR.get(env.COORDINATOR.idFromName(`firm:${FIRM}`)) as unknown as DurableObjectStub<FirmCoordinator>;
    if (request.method === "POST" && url.pathname === "/load") {
      await co.load();
      return Response.json({ loaded: true });
    }
    if (request.method === "POST" && url.pathname === "/decide") {
      // A form on another site could post here too. Only this page's own form counts.
      if (request.headers.get("origin") !== url.origin) return new Response("refused", { status: 403 });
      const form = await request.formData();
      const decision = String(form.get("decision"));
      if (decision !== "approve" && decision !== "reject" && decision !== "sign") return new Response("refused", { status: 400 });
      // Step 26: the month needs what happens to each open item. This page for the test run has one box for all of them.
      const said = String(form.get("outcome") ?? "");
      const keys = [...Array.from({ length: 27 }, (_, i) => `R${String(i + 1).padStart(2, "0")}`), "14100", "14900"];
      const r = await (decision === "sign" ? co.followLink(String(form.get("link")), decision, { outcomes: Object.fromEntries(keys.map((k) => [k, said])) }) : co.followLink(String(form.get("link")), decision));
      return page("Recorded", `<h1>${r.ok ? "Your decision is recorded" : `Not recorded: ${esc(r.reason?.replace(/_/g, " "))}`}</h1><p><a href="/">Back to the month</a></p>`);
    }
    if (request.method !== "GET") return new Response("not found", { status: 404 });

    const sql = recordsOver(env.RECORDS_DB.connectionString);
    try {
      const file = postgresCaseFile(sql);
      const store = postgresStore(sql);
      const matter = await file.matter(KEY);
      if (url.pathname === "/link") {
        const link = (await co.openLinks()).find((l) => l.token === url.searchParams.get("t"));
        if (!link) return page("Link", '<h1>This link is not open</h1><p>It was used, replaced or has ended. <a href="/">Back to the month</a></p>');
        const asked = (await store.proposalsFor(FIRM, CLIENT, KEY.month)).filter((p) => p.id in link.payloadHashes);
        const what = link.kind === "workpapers" ? balances(await store.workpapersFor(FIRM, CLIENT, KEY.month)) : link.kind === "batch" ? batchPage(asked) : asked.map(entry).join("");
        const buttons = link.kind === "workpapers" ? '<label>What happens to each open item <textarea name="outcome" required></textarea></label> <button class="yes" name="decision" value="sign">Sign</button>' : '<button class="yes" name="decision" value="approve">Approve</button><button name="decision" value="reject">Reject</button>';
        return page(TITLES[link.kind], `<h1>${TITLES[link.kind]}</h1><p>You are acting as the made-up firm's reviewer, for client ${esc(CLIENT)}, month ${esc(KEY.month)}.</p>${what}<form method="post" action="/decide"><input type="hidden" name="link" value="${esc(link.token)}"><p>${buttons}</p></form><p><a href="/">Back without deciding</a></p>`);
      }
      if (url.pathname !== "/") return new Response("not found", { status: 404 });
      if (!matter) return page("Month", "<h1>The month has not started</h1><p>Nothing is in the case file yet.</p>", true);
      const [links, proposals, papers, records, outbox] = [await co.openLinks(), await store.proposalsFor(FIRM, CLIENT, KEY.month), await store.workpapersFor(FIRM, CLIENT, KEY.month), await file.records(FIRM, matter.id), await file.outbox(FIRM)];
      return page(
        "Month",
        `<h1>Client ${esc(CLIENT)}, month ${esc(KEY.month)}: ${esc(matter.state.replace(/_/g, " "))}</h1><p><small>Case file ${esc(matter.id)}<br>Workflow ${esc(matter.workflowId)}</small></p>
<h2>Waiting for you</h2>${links.length ? `<ul>${links.map((l) => `<li><a href="/link?t=${encodeURIComponent(l.token)}">${TITLES[l.kind]}</a></li>`).join("")}</ul>` : "<p>Nothing.</p>"}
<h2>Entries</h2>${proposals.map(entry).join("") || "<p>None yet.</p>"}<h2>Balances</h2>${balances(papers)}
<h2>Case file, ${records.length} records</h2><table><tr><th>When</th><th>Kind</th><th>Origin</th><th>What</th></tr>${records.map((r) => `<tr><td>${esc(r.occurredAt)}</td><td>${esc(r.kind)}</td><td>${esc(r.origin)}</td><td>${esc(r.body.step ?? r.body.action ?? r.body.decision ?? r.body.recon ?? "")}</td></tr>`).join("")}</table>
<h2>Announcements</h2><ul>${outbox.map((o) => `<li>${esc(o.topic)}: ${o.sentAt ? `sent ${esc(o.sentAt)}` : "waiting"}</li>`).join("")}</ul>`,
        links.length === 0 && !["finished", "expired", "rejected", "stopped", "outcome_unknown"].includes(matter.state),
      );
    } finally {
      await sql.close();
    }
  },
} satisfies ExportedHandler<Env>;
