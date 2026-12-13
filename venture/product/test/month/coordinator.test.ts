// Step 19, stage 3, tests first: the coordinator, one object per firm. It holds the lock on a month
// while it is being started, the firm's budget for the calendar month, and the stop switch.
import { abortAllDurableObjects } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { CLIENT_1, MONTH, NOW } from "../kit";
import { coordinator, loaded, monthWorld } from "../month-kit";

const AT = NOW.getTime();
const MINUTE = 60_000;
/** The error's text, or "no error". A rejected call to an object is read here so no test leaves one unhandled. */
const refusal = (p: Promise<unknown>) => p.then(() => "no error", (e) => String((e as Error).message));

describe("the lock on a month while it is being started", () => {
  it("a start that died with the lock in its hand does not lock the month forever: after its minute another may have it", async () => {
    const { co } = await loaded();
    await co.acquire(CLIENT_1, MONTH, "died");
    await co.setClock(AT + MINUTE - 1);
    expect(await co.acquire(CLIENT_1, MONTH, "next")).toEqual({ granted: false, holder: "died" });
    await co.setClock(AT + MINUTE);
    expect(await co.acquire(CLIENT_1, MONTH, "next")).toEqual({ granted: true, holder: "next" });
  });

  it("the holder asking again gets a fresh minute", async () => {
    const { co } = await loaded();
    await co.acquire(CLIENT_1, MONTH, "a");
    await co.setClock(AT + MINUTE - 1);
    await co.acquire(CLIENT_1, MONTH, "a");
    await co.setClock(AT + MINUTE + 1);
    expect((await co.acquire(CLIENT_1, MONTH, "b")).granted).toBe(false);
  });

  it("only its holder can give a lock back", async () => {
    const { co } = await loaded();
    await co.acquire(CLIENT_1, MONTH, "a");
    await co.release(CLIENT_1, MONTH, "b");
    expect((await co.acquire(CLIENT_1, MONTH, "b")).granted).toBe(false);
    await co.release(CLIENT_1, MONTH, "a");
    expect((await co.acquire(CLIENT_1, MONTH, "b")).granted).toBe(true);
  });

  it("a late release from a start whose minute ran out does not free the next one's lock", async () => {
    const { co } = await loaded();
    await co.acquire(CLIENT_1, MONTH, "slow");
    await co.setClock(AT + MINUTE);
    await co.acquire(CLIENT_1, MONTH, "next");
    await co.release(CLIENT_1, MONTH, "slow");
    expect((await co.acquire(CLIENT_1, MONTH, "third")).granted).toBe(false);
  });

  it("a client the firm does not have cannot be locked", async () => {
    const { co } = await loaded();
    expect(await refusal(co.acquire("client-nobody", MONTH, "a"))).toContain("no such client");
    expect((await co.status()).locks).toEqual([]);
  });

  it("the status lists only locks that still hold", async () => {
    const { co } = await loaded();
    await co.acquire(CLIENT_1, MONTH, "a");
    expect((await co.status()).locks).toEqual([{ clientId: CLIENT_1, month: MONTH, holder: "a" }]);
    await co.setClock(AT + MINUTE);
    expect((await co.status()).locks).toEqual([]);
  });
});

describe("the firm's budget for the calendar month", () => {
  it("is 5 US dollars when the firm has set none", async () => {
    const { co } = await loaded({ budgetUsd: undefined as unknown as string });
    expect((await co.status()).budgetUsd).toBe("5.00");
  });

  it("twenty charges at the same moment never pass the budget", async () => {
    const { co } = await loaded({ budgetUsd: "0.10" });
    const results = await Promise.all(Array.from({ length: 20 }, () => co.charge("0.01")));
    expect(results.filter((r) => r.allowed)).toHaveLength(10);
    expect((await co.status()).spentUsd).toBe("0.10");
    expect(await co.mayStart()).toEqual({ ok: false, reason: "over_budget" });
  });

  it("once a charge is refused no new month starts, even with a little of the budget left", async () => {
    const { co } = await loaded({ budgetUsd: "0.05" });
    await co.charge("0.04");
    expect(await co.mayStart()).toEqual({ ok: true });
    expect((await co.charge("0.02")).allowed).toBe(false);
    expect((await co.status()).spentUsd).toBe("0.04");
    expect(await co.mayStart()).toEqual({ ok: false, reason: "over_budget" });
  });

  it("counts parts of a cent exactly: a model call costs less than one", async () => {
    const { co } = await loaded({ budgetUsd: "0.01" });
    for (let i = 0; i < 3; i++) expect((await co.charge("0.003333")).allowed).toBe(true);
    expect((await co.status()).spentUsd).toBe("0.009999");
    expect((await co.charge("0.000002")).allowed).toBe(false);
  });

  it.each(["-1.00", "0", "0.00", "abc", "", "1e3", "0.0000001"])("a charge of %j is an error, and changes nothing", async (usd) => {
    const { co } = await loaded();
    expect(await refusal(co.charge(usd))).toContain("amount");
    expect((await co.status()).spentUsd).toBe("0.00");
  });

  it("a new calendar month starts from nothing", async () => {
    const { co } = await loaded({ budgetUsd: "0.05" });
    await co.charge("0.05");
    expect((await co.mayStart()).ok).toBe(false);
    const d = new Date(AT);
    await co.setClock(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1) - 1);
    expect((await co.mayStart()).ok).toBe(false);
    await co.setClock(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1));
    expect(await co.mayStart()).toEqual({ ok: true });
    expect((await co.status()).spentUsd).toBe("0.00");
  });

  it("one firm's spending is not another's", async () => {
    const a = await loaded({ budgetUsd: "0.05" });
    const b = await loaded({ budgetUsd: "0.05" });
    await a.co.charge("0.05");
    expect(await b.co.mayStart()).toEqual({ ok: true });
  });
});

describe("the stop switch", () => {
  it("any person of the firm can stop new work; only a reviewer can let it go on", async () => {
    const { co } = await loaded();
    await co.stop("u-preparer");
    expect(await co.mayStart()).toEqual({ ok: false, reason: "stopped" });
    expect(await refusal(co.resume("u-preparer"))).toContain("reviewer");
    expect((await co.status()).stopped).toBe(true);
    await co.resume("u-reviewer");
    expect(await co.mayStart()).toEqual({ ok: true });
  });

  it("the AI can neither stop nor resume", async () => {
    const { co } = await loaded();
    expect(await refusal(co.stop("svc-ai-client-1"))).toContain("person");
    expect((await co.status()).stopped).toBe(false);
    await co.stop("u-reviewer");
    expect(await refusal(co.resume("svc-ai-client-1"))).toContain("person");
    expect((await co.status()).stopped).toBe(true);
  });

  it("someone who is not of this firm can do neither", async () => {
    const { co } = await loaded();
    expect(await refusal(co.stop("u-reviewer-b"))).toContain("person");
    await co.stop("u-reviewer");
    expect(await refusal(co.resume("u-reviewer-b"))).toContain("person");
    expect((await co.status()).stopped).toBe(true);
  });
});

describe("what the object is and keeps", () => {
  it("a restart loses nothing: the lock, the spending, the switch and the stand-in case file are all still there", async () => {
    const { world, co, key } = await loaded();
    await co.acquire(CLIENT_1, MONTH, "a");
    await co.charge("0.25");
    await co.stop("u-reviewer");
    await co.standIn("openMatter", [key, NOW.toISOString()]);
    await abortAllDurableObjects();

    const again = coordinator(world.firm.firmId);
    expect(await again.status()).toEqual({ stopped: true, spentUsd: "0.25", budgetUsd: "5.00", locks: [{ clientId: CLIENT_1, month: MONTH, holder: "a" }] });
    expect((await again.inspect(CLIENT_1, MONTH)).matter?.state).toBe("starting");
    expect((await again.inspect(CLIENT_1, MONTH)).outbox).toHaveLength(1);
  });

  it("one firm's coordinator cannot be loaded with another firm", async () => {
    const mine = monthWorld();
    const other = monthWorld();
    expect(await refusal(coordinator(mine.firm.firmId).setUp(other))).toContain("another firm");
  });

  it("one firm's coordinator refuses another firm's month, for reading and for writing", async () => {
    const a = await loaded();
    const b = await loaded();
    expect(await refusal(a.co.standIn("openMatter", [b.key, NOW.toISOString()]))).toContain("another firm");
    expect(await refusal(a.co.standIn("records", [b.world.firm.firmId, "close:x"]))).toContain("another firm");
  });
});
