// Step 28, debt audit A3: a month event that fails is tried again, and the log line says why it failed.
// Before this, the catch dropped the error and the only record was "It will be tried again."
import { env } from "cloudflare:test";
import { afterEach, describe, expect, it, vi } from "vitest";
import { consumeMonthEvents } from "../../src/month/events";
import { CLIENT_1, FIRM_A, MONTH } from "../kit";

afterEach(() => vi.restoreAllMocks());

const down = () => { throw new Error("coordinator unreachable (made up for this test)"); };
const brokenEnv = { ...(env as Env), COORDINATOR: { idFromName: down, idFromString: down, get: down } } as unknown as Env;

describe("a month event that fails (step 28, A3)", () => {
  it("is tried again, and the warning names the cause", async () => {
    const warned: string[] = [];
    vi.spyOn(console, "warn").mockImplementation((...a: unknown[]) => void warned.push(a.map(String).join(" ")));
    const done: string[] = [];
    const message = { id: "m", body: { kind: "month-due", firmId: FIRM_A, clientId: CLIENT_1, month: MONTH }, ack: () => done.push("ack"), retry: () => done.push("retry") };
    await consumeMonthEvents({ messages: [message] } as unknown as MessageBatch<unknown>, brokenEnv);
    expect(done).toEqual(["retry"]);
    expect(warned.join("\n")).toMatch(/coordinator unreachable/);
  });
  it("a firm's check that fails names its cause too", async () => {
    const warned: string[] = [];
    vi.spyOn(console, "warn").mockImplementation((...a: unknown[]) => void warned.push(a.map(String).join(" ")));
    const message = { id: "m", body: { kind: "check-months", firmId: FIRM_A }, ack: () => undefined, retry: () => undefined };
    await consumeMonthEvents({ messages: [message] } as unknown as MessageBatch<unknown>, brokenEnv);
    expect(warned.join("\n")).toMatch(/coordinator unreachable/);
  });
});
