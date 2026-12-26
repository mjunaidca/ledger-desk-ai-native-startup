// Step 28's follow-up (25 December 2026): an announcement that could not be queued says what kind of error stopped it.
// Everything is made up. No key and no model call.
import { expect, it, vi } from "vitest";
import { nudgeOutbox } from "../../src/month/outbox";

it("an announcement that could not be queued names the kind of error, never its words", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  const queue = { send: async () => { throw Object.assign(new Error("a customer's row"), { name: "TimeoutError", code: "ETIMEDOUT" }); } };
  await nudgeOutbox({ MONTH_EVENTS: queue as unknown as Queue }, "firm-a");
  const said = warn.mock.calls.flat().join(" ");
  warn.mockRestore();
  expect(said).toContain("could not be queued (TimeoutError ETIMEDOUT)");
  expect(said).not.toContain("a customer's row");
});

// Assumed by Claude: none.
