// Step 23: tests for the Codex review's findings, each seen failing on the old code first. Made-up firm and clients.
import { describe, expect, it } from "vitest";
import { taskView } from "../../src/mcp/long-work";
import { deliverHooks } from "../../src/mcp/webhooks";
import { CLIENT_1, CLIENT_2, FIRM_A, MONTH, PREPARER, REVIEWER } from "../kit";
import { change, longWorkFirm, memoryHooks, rpc } from "./kit";

const SECRET = `whsec_${btoa(String.fromCharCode(...new Uint8Array(32).fill(5)))}`;

describe("Codex review fixes", () => {
  it("a poll cursor never names a client the reader is not assigned to (finding 3)", async () => {
    const f = await longWorkFirm();
    // CLIENT_2's month is the newest row in the firm; the preparer is assigned to CLIENT_1 only.
    change(f.months, FIRM_A, CLIENT_2, "2026-10", "stopped", "2026-12-05T08:00:00.000Z");
    const first = (await f.ask(PREPARER, "events/poll", { name: "close.waiting_for_you", cursor: null })).result;
    const later = (await f.ask(PREPARER, "events/poll", { name: "close.waiting_for_you", cursor: first.cursor })).result;
    for (const cur of [first.cursor, later.cursor]) {
      expect(cur).not.toContain(btoa(CLIENT_2).slice(0, 8));
      let plain = "";
      try { plain = atob(cur); } catch { /* sealed: not base64 of JSON */ }
      expect(plain).not.toContain(CLIENT_2);
    }
    // A sealed cursor with one character changed is refused, not read.
    const bent = first.cursor.slice(0, -2) + (first.cursor.endsWith("A") ? "BB" : "AA");
    expect((await f.ask(PREPARER, "events/poll", { name: "close.waiting_for_you", cursor: bent })).error?.message).toMatch(/cursor/);
  });

  it("an unsubscribe during a delivery is not undone when the delivery saves its position (finding 5)", async () => {
    const f = await longWorkFirm();
    const hooks = memoryHooks();
    const c = { ...f.connection(REVIEWER), hooks };
    await rpc(c, "events/subscribe", { name: "close.ready_to_approve", arguments: {}, delivery: { mode: "webhook", url: "https://hooks.sample-app.dev/in", secret: SECRET }, cursor: null });
    change(f.months, FIRM_A, CLIENT_1, MONTH, "waiting_approval", "2026-12-05T08:10:00.000Z");
    const id = [...hooks.all.values()][0]!.id;
    const r = await deliverHooks(FIRM_A, {
      hooks,
      // The person unsubscribes while the post is in flight.
      fetch: async (u, i) => { await hooks.drop(FIRM_A, id); return f.hook.fetch(u, i); },
      now: () => Date.parse("2026-12-05T09:00:00.000Z"),
      transitions: (p) => c.transitions!(p, 200),
      person: async () => ({ roles: ["reviewer" as const], clients: [CLIENT_1] }),
    });
    expect(r.posted).toBe(1);
    expect(await hooks.list(FIRM_A)).toEqual([]);
  });

  it("an expired month does not tell the person to start it again, which the door refuses (finding 6)", () => {
    const v = taskView({ firmId: FIRM_A, clientId: CLIENT_1, month: MONTH }, { state: "expired", startedAt: "2026-12-05T08:00:00.000Z" }, []);
    expect(v.statusMessage).not.toMatch(/start it again/i);
    expect(v.statusMessage).toMatch(/Nothing was posted/);
  });
});

// Assumed by Claude:
// - Each test was seen failing on the code Codex reviewed (16 December 2026) before the fix.
