// Step 19, tests first: starting a client's month once, and only once.
// Failure tests 1, 2, 3 and 9 of the step's start review. `src/month/start` and
// `src/ssor/case-file` do not exist yet, so this file fails on its imports until they are built.
import { describe, expect, it } from "vitest";
import type { MonthKey, StartDeps } from "../../src/month/contract";
import { env } from "cloudflare:test";
import { createOnce, startMonth, startMonthIn, workflowIdFor } from "../../src/month/start";
import { memoryCaseFile } from "../../src/ssor/case-file";
import { CLIENT_1, MONTH, NOW } from "../kit";
import { coordinator, loaded, monthlyClose } from "../month-kit";

const KEY: MonthKey = { firmId: "firm-start", clientId: CLIENT_1, month: MONTH };

/** A stand-in for the Workflow engine: it keeps instances by ID, as Cloudflare does while they are retained. */
function engine() {
  const instances = new Set<string>();
  let creates = 0;
  return {
    instances,
    creates: () => creates,
    create: async (id: string) => {
      creates++;
      if (instances.has(id)) return { created: false };
      instances.add(id);
      return { created: true };
    },
    /** The retention period passed: the engine has forgotten the instance. */
    forget: (id: string) => instances.delete(id),
  };
}

function deps(over: Partial<StartDeps> = {}) {
  const caseFile = memoryCaseFile();
  const wf = engine();
  const d: StartDeps = {
    lock: async () => ({ granted: true }),
    mayStart: async () => ({ ok: true }),
    caseFile,
    createWorkflow: (id) => wf.create(id),
    now: () => NOW,
    ...over,
  };
  return { d, caseFile, wf };
}

describe("the Workflow's ID", () => {
  it("uses only letters, digits, - and _, and fits in 100 characters, because Cloudflare refuses anything else", () => {
    const id = workflowIdFor(KEY);
    expect(id).toMatch(/^[A-Za-z0-9_-]{1,100}$/);
    expect(id).toContain(KEY.clientId);
    expect(id).toContain(KEY.month);
  });

  it("is the same every time for the same firm, client and month, and different for any other", () => {
    expect(workflowIdFor(KEY)).toBe(workflowIdFor({ ...KEY }));
    expect(workflowIdFor({ ...KEY, month: "2026-12" })).not.toBe(workflowIdFor(KEY));
    expect(workflowIdFor({ ...KEY, clientId: "client-2" })).not.toBe(workflowIdFor(KEY));
    expect(workflowIdFor({ ...KEY, firmId: "firm-other" })).not.toBe(workflowIdFor(KEY));
  });

  it("two firms whose IDs differ only around a dash do not share a Workflow ID", () => {
    // "a-b" + "c" and "a" + "b-c" would collide if the parts were simply joined with dashes.
    expect(workflowIdFor({ firmId: "a-b", clientId: "c", month: MONTH })).not.toBe(workflowIdFor({ firmId: "a", clientId: "b-c", month: MONTH }));
  });
});

describe("failure test 1: a restart between 'Workflow started' and 'start recorded' never starts a month twice", () => {
  it("the process dies right after the Workflow is created: the next start finds it and finishes the record", async () => {
    const { d, caseFile, wf } = deps();
    let died = false;
    const dying: StartDeps = {
      ...d,
      caseFile: {
        ...caseFile,
        setState: async (key, state, at) => {
          if (!died && wf.creates() > 0) {
            died = true;
            throw new Error("the process stopped before the start was recorded");
          }
          return caseFile.setState(key, state, at);
        },
      },
    };
    await expect(startMonth(dying, KEY)).rejects.toThrow();
    await startMonth(dying, KEY);

    expect(wf.instances.size).toBe(1);
    expect((await caseFile.matter(KEY))?.state).toBe("started");
    expect((await caseFile.outbox(KEY.firmId)).filter((r) => r.topic === "month.started")).toHaveLength(1);
  });

  it("the process dies after the matter is written and before the Workflow is created: the next start creates it", async () => {
    const { d, caseFile, wf } = deps();
    let died = false;
    const dying: StartDeps = {
      ...d,
      createWorkflow: async (id, key) => {
        if (!died) {
          died = true;
          throw new Error("the process stopped before the Workflow was created");
        }
        return d.createWorkflow(id, key);
      },
    };
    await expect(startMonth(dying, KEY)).rejects.toThrow();
    expect((await caseFile.matter(KEY))?.state).toBe("starting");

    const again = await startMonth(dying, KEY);
    expect(again.started).toBe(true);
    expect(wf.instances.size).toBe(1);
    expect((await caseFile.matter(KEY))?.state).toBe("started");
    expect(await caseFile.outbox(KEY.firmId)).toHaveLength(1);
  });
});

describe("failure test 2: a second start after the instance is gone finds the record and starts nothing", () => {
  it("the engine has forgotten the finished month; the row in the case file still stops a second one", async () => {
    const { d, caseFile, wf } = deps();
    const first = await startMonth(d, KEY);
    expect(first.started).toBe(true);
    await caseFile.setState(KEY, "finished", NOW.toISOString());
    wf.forget(workflowIdFor(KEY));
    const createsBefore = wf.creates();

    const second = await startMonth(d, KEY);
    expect(second).toMatchObject({ started: false, reason: "already_started" });
    expect(wf.creates()).toBe(createsBefore);
    expect(wf.instances.size).toBe(0);
    // Finishing announces itself too, so only the starts are counted: one, not two.
    expect((await caseFile.outbox(KEY.firmId)).filter((r) => r.topic === "month.started")).toHaveLength(1);
  });

  it.each(["started", "waiting_approval", "waiting_signature", "expired", "rejected", "stopped", "outcome_unknown"] as const)("a month in state %s is never started again", async (state) => {
    const { d, caseFile, wf } = deps();
    await startMonth(d, KEY);
    await caseFile.setState(KEY, state, NOW.toISOString());
    wf.forget(workflowIdFor(KEY));
    const second = await startMonth(d, KEY);
    expect(second.started).toBe(false);
    expect(wf.instances.size).toBe(0);
  });
});

describe("failure test 3: an error from create() that is not 'already exists' is reported, not swallowed", () => {
  it("startMonth lets the failure through, and the month stays 'starting' so it can be tried again", async () => {
    const { d, caseFile } = deps({
      createWorkflow: async () => {
        throw new Error("Workflows is unavailable");
      },
    });
    await expect(startMonth(d, KEY)).rejects.toThrow(/unavailable/);
    expect((await caseFile.matter(KEY))?.state).toBe("starting");
  });

  it("createOnce turns only a real 'already exists' from the binding into created: false", async () => {
    const wf = monthlyClose();
    const id = `close-createonce-${Date.now()}`;
    const params: MonthKey = { firmId: "firm-createonce", clientId: CLIENT_1, month: MONTH };
    expect(await createOnce(wf, id, params)).toEqual({ created: true });
    expect(await createOnce(wf, id, params)).toEqual({ created: false });
  });

  it("createOnce rethrows any other failure with its own message", async () => {
    const broken = {
      create: async () => {
        throw new Error("internal error; reference = abc123");
      },
    } as unknown as Workflow;
    await expect(createOnce(broken, "close-x", KEY)).rejects.toThrow(/internal error/);
  });
});

describe("failure test 9: two starts for the same client and month at the same moment", () => {
  it("the firm's coordinator grants the lock to exactly one of them", async () => {
    const { world } = await loaded();
    const co = coordinator(world.firm.firmId);
    const results = await Promise.all([co.acquire(CLIENT_1, MONTH, "start-a"), co.acquire(CLIENT_1, MONTH, "start-b"), co.acquire(CLIENT_1, MONTH, "start-c")]);
    expect(results.filter((r) => r.granted)).toHaveLength(1);
    const winner = results.find((r) => r.granted)?.holder;
    expect(results.every((r) => r.holder === winner)).toBe(true);
  });

  it("the same holder asking again is told yes: a retry of the winner is not locked out by itself", async () => {
    const { world } = await loaded();
    const co = coordinator(world.firm.firmId);
    expect((await co.acquire(CLIENT_1, MONTH, "start-a")).granted).toBe(true);
    expect((await co.acquire(CLIENT_1, MONTH, "start-a")).granted).toBe(true);
    expect((await co.acquire(CLIENT_1, MONTH, "start-b")).granted).toBe(false);
  });

  it("a lock on one client's month does not block another client, or another month", async () => {
    const { world } = await loaded();
    const co = coordinator(world.firm.firmId);
    await co.acquire(CLIENT_1, MONTH, "start-a");
    expect((await co.acquire("client-2", MONTH, "start-b")).granted).toBe(true);
    expect((await co.acquire(CLIENT_1, "2026-12", "start-c")).granted).toBe(true);
  });

  it("the loser is told 'locked' and nothing is created or recorded for it", async () => {
    const { d, caseFile, wf } = deps({ lock: async () => ({ granted: false }) });
    expect(await startMonth(d, KEY)).toMatchObject({ started: false, reason: "locked" });
    expect(wf.creates()).toBe(0);
    expect(await caseFile.matter(KEY)).toBeNull();
  });

  it("with the lock taken away, the row in the case file alone still lets only one start through", async () => {
    const { d, wf, caseFile } = deps();
    const results = await Promise.all([startMonth(d, KEY), startMonth(d, KEY)]);
    expect(wf.instances.size).toBe(1);
    expect(results.filter((r) => r.started).length).toBeGreaterThanOrEqual(1);
    expect(await caseFile.outbox(KEY.firmId)).toHaveLength(1);
  });
});

describe("the start and what can go wrong around it (added in stage 3)", () => {
  it("gives the lock back when it is done, and when it fails", async () => {
    const calls: string[] = [];
    const { d } = deps({ lock: async (_k, h) => (calls.push(`lock ${h}`), { granted: true }), unlock: async (_k, h) => void calls.push(`unlock ${h}`) });
    await startMonth(d, KEY);
    await expect(startMonth({ ...d, caseFile: memoryCaseFile(), createWorkflow: async () => { throw new Error("down"); } }, KEY)).rejects.toThrow(/down/);
    expect(calls).toHaveLength(4);
    const holders = calls.map((c) => c.split(" ")[1]);
    expect(holders[0]).toBe(holders[1]);
    expect(holders[2]).toBe(holders[3]);
    // Two starts are two holders, or the second would pass as a retry of the first.
    expect(holders[0]).not.toBe(holders[2]);
  });

  it("a lock that could not be given back does not turn a good start into a failure", async () => {
    const { d } = deps({ unlock: async () => { throw new Error("the coordinator is unreachable"); } });
    expect((await startMonth(d, KEY)).started).toBe(true);
  });

  it("a start that was refused the lock does not give back someone else's", async () => {
    let given = 0;
    const { d } = deps({ lock: async () => ({ granted: false }), unlock: async () => void given++ });
    await startMonth(d, KEY);
    expect(given).toBe(0);
  });

  it.each(["stopped", "over_budget"] as const)("a firm that is %s starts nothing and writes nothing", async (reason) => {
    const { d, caseFile, wf } = deps({ mayStart: async () => ({ ok: false, reason }) });
    expect(await startMonth(d, KEY)).toMatchObject({ started: false, reason });
    expect(wf.creates()).toBe(0);
    expect(await caseFile.matter(KEY)).toBeNull();
  });

  it("a Workflow that has already moved the month on is not pulled back by its own start", async () => {
    const { d, caseFile, wf } = deps();
    const fast: StartDeps = { ...d, createWorkflow: async (id, key) => { const r = await wf.create(id); await caseFile.setState(key, "waiting_approval", NOW.toISOString()); return r; } };
    expect((await startMonth(fast, KEY)).started).toBe(true);
    expect((await caseFile.matter(KEY))?.state).toBe("waiting_approval");
  });
});

describe("the start wired to the firm's own coordinator (added in stage 3)", () => {
  /** The Worker's bindings with a stand-in for the Workflow engine, so the wiring is tested before the Workflow exists. */
  function wired() {
    const ids: string[] = [];
    const MONTHLY_CLOSE = {
      create: async ({ id }: { id: string }) => {
        if (ids.includes(id)) throw new Error("(instance.already_exists) Provided instance_id already exists");
        ids.push(id);
        return { id };
      },
    } as unknown as Workflow<MonthKey>;
    return { e: { COORDINATOR: (env as Env).COORDINATOR, MONTHLY_CLOSE }, ids };
  }

  it("six starts at the same moment create one Workflow, one month and one announcement", async () => {
    const { co, key } = await loaded();
    const { e, ids } = wired();
    const results = await Promise.all(Array.from({ length: 6 }, () => startMonthIn(e, key)));
    expect(ids).toEqual([workflowIdFor(key)]);
    expect(results.filter((r) => r.started)).toHaveLength(1);
    expect(results.filter((r) => !r.started).every((r) => !r.started && ["locked", "already_started"].includes(r.reason))).toBe(true);
    const v = await co.inspect(key.clientId, key.month);
    expect(v.matter?.state).toBe("started");
    expect(v.outbox.map((o) => o.topic)).toEqual(["month.started"]);
    expect((await co.status()).locks).toEqual([]);
  });

  it("a later start is told the month is already started, not that it is locked", async () => {
    const { key } = await loaded();
    const { e } = wired();
    expect((await startMonthIn(e, key)).started).toBe(true);
    expect(await startMonthIn(e, key)).toEqual({ started: false, reason: "already_started", workflowId: workflowIdFor(key) });
  });

  it("a Workflow created by a start that then died is found, not treated as an error", async () => {
    const { co, key } = await loaded();
    const { e, ids } = wired();
    // The earlier start wrote the row and created the Workflow, and died before recording it.
    await co.standIn("openMatter", [key, NOW.toISOString()]);
    ids.push(workflowIdFor(key));
    expect((await startMonthIn(e, key)).started).toBe(true);
    expect(ids).toHaveLength(1);
    expect((await co.inspect(key.clientId, key.month)).matter?.state).toBe("started");
  });

  it("a stopped firm starts no month; after a reviewer resumes, it does", async () => {
    const { co, key } = await loaded();
    const { e, ids } = wired();
    await co.stop("u-preparer");
    expect(await startMonthIn(e, key)).toMatchObject({ started: false, reason: "stopped" });
    expect((await co.inspect(key.clientId, key.month)).matter).toBeNull();
    await co.resume("u-reviewer");
    expect((await startMonthIn(e, key)).started).toBe(true);
    expect(ids).toHaveLength(1);
  });

  it("a client the firm does not have starts nothing", async () => {
    const { co, key } = await loaded();
    const { e, ids } = wired();
    await expect(startMonthIn(e, { ...key, clientId: "client-of-someone-else" })).rejects.toThrow(/no such client/);
    expect(ids).toEqual([]);
    expect((await co.inspect("client-of-someone-else", key.month)).matter).toBeNull();
  });

  it("without a Workflow bound it says so and writes no month", async () => {
    const { co, key } = await loaded();
    await expect(startMonthIn({ COORDINATOR: (env as Env).COORDINATOR }, key)).rejects.toThrow(/MONTHLY_CLOSE/);
    expect((await co.inspect(key.clientId, key.month)).matter).toBeNull();
  });
});
