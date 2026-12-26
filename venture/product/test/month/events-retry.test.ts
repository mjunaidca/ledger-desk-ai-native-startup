// Step 28, debt audit A3: a month event that fails is tried again, and the log line says what kind of error it was.
// Before this, the catch dropped the error and the only record was "It will be tried again."
// Codex review, 21 December 2026: an error's message can hold a customer's data, so only its name and code are logged.
import { env } from "cloudflare:test";
import { afterEach, describe, expect, it, vi } from "vitest";
import { consumeMonthEvents } from "../../src/month/events";
import { CLIENT_1, FIRM_A, MONTH } from "../kit";

afterEach(() => vi.restoreAllMocks());

// Made up for this test: a database error whose message quotes a customer's row, as PostgreSQL's do.
const CUSTOMER = "Made Up Plumbing LLC";
const failWith = (e: unknown) => { const down = () => { throw e; }; return { ...(env as Env), COORDINATOR: { idFromName: down, idFromString: down, get: down } } as unknown as Env; };
const dbError = () => Object.assign(new Error(`duplicate key: (name)=(${CUSTOMER})`), { name: "NeonDbError", code: "23505" });

const MONTH_DUE = { kind: "month-due", firmId: FIRM_A, clientId: CLIENT_1, month: MONTH };
const FIRM_CHECK = { kind: "check-months", firmId: FIRM_A };

/** Sends one message to a coordinator that throws `e`; gives what was logged on any channel and what the queue was told. */
async function fails(body: unknown, e: unknown) {
  const lines: string[] = [];
  const done: string[] = [];
  for (const c of ["log", "info", "warn", "error", "debug"] as const) vi.spyOn(console, c).mockImplementation((...a: unknown[]) => void lines.push(a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" ")));
  const message = { id: "m", body, ack: () => done.push("ack"), retry: () => done.push("retry") };
  await consumeMonthEvents({ messages: [message] } as unknown as MessageBatch<unknown>, failWith(e));
  return { logged: lines.join("\n"), done };
}

describe("a month event that fails (step 28, A3)", () => {
  for (const [what, body] of [["a month's event", MONTH_DUE], ["a firm's check", FIRM_CHECK]] as const) {
    it(`${what} is tried again, and the warning names the error's kind and code`, async () => {
      const { logged, done } = await fails(body, dbError());
      expect(done).toEqual(["retry"]);
      expect(logged).toMatch(/NeonDbError 23505/);
    });
    it(`${what} never logs the error's message, which can hold a customer's data`, async () => {
      const { logged } = await fails(body, dbError());
      expect(logged).toMatch(/could not be handled yet/);
      expect(logged).not.toContain(CUSTOMER);
      expect(logged).not.toContain("duplicate key");
    });
  }
  it("a thrown text, or a name or code that is not a plain word, is not logged either", async () => {
    for (const e of [`no row for ${CUSTOMER}`, Object.assign(new Error("x"), { name: CUSTOMER, code: `bad ${CUSTOMER}` })]) {
      const { logged, done } = await fails(MONTH_DUE, e);
      expect(done).toEqual(["retry"]);
      expect(logged).toMatch(/could not be handled yet/);
      expect(logged).not.toContain(CUSTOMER);
    }
  });
  it("one plain word that is on no list of ours, such as a surname, is not logged either", async () => {
    const { logged } = await fails(MONTH_DUE, Object.assign(new Error("x"), { name: "Quillbeck", code: "Fennimarsh" }));
    expect(logged).toMatch(/could not be handled yet \(unlisted error, unlisted code\)/);
    expect(logged).not.toMatch(/Quillbeck|Fennimarsh/);
  });
});

// Assumed by Claude: an error's name and code are set by code (ours, a library's or PostgreSQL's), never from a customer's data.
