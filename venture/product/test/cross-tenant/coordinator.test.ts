// Step 30, the cross-tenant suite: the firm's coordinator object, one per firm (`firm:<firmId>`). Step 29 put more in it:
// the firm's webhook addresses, each key's calls this minute, work assignments and usage waiting to be sent. Every way
// in that names a firm or a month is called on firm A's object with firm B's name, and must be refused before it reads
// or writes anything. The list is checked against the object's own methods, so a new one can't be left out.
import { describe, expect, it } from "vitest";
import source from "../../src/month/coordinator.ts?raw";
import { CLIENT_1, MONTH } from "../kit";
import { loaded } from "../month-kit";

const refusal = (p: Promise<unknown>) => p.then(() => "no error", (e) => String((e as Error).message));
const B = "xt-firm-b";
const KEY_B = { firmId: B, clientId: CLIENT_1, month: MONTH };
const HOOK = { id: "h-1", url: "https://firm-b.example/hook", secret: "x" };

/** Each method that takes a firm or a month, and a call of it in firm B's name. */
const NAMING_A_FIRM: Record<string, unknown[]> = {
  draftGet: [B, "u-1", CLIENT_1, MONTH],
  draftChange: [B, "u-1", CLIENT_1, MONTH, {}, []],
  hookPut: [B, HOOK],
  hookGet: [B, "h-1"],
  hookDrop: [B, "h-1"],
  hookAdvance: [B, "h-1", null, null],
  hookClaim: [B, "h-1", "me", 0, 1],
  hookRelease: [B, "h-1", "me"],
  hookList: [B],
  readyPut: [B, HOOK],
  readyList: [B],
  readyDrop: [B, "h-1"],
  readyAdvance: [B, "h-1", null, { at: 0 }, []],
  countKeyCall: [B, "k-1", 0],
  noteConversation: [B, `chat:${B}:u-1:${CLIENT_1}:${MONTH}:web`],
  conversations: [B],
  dropConversation: [B, "x"],
  forget: [B],
  assignWork: [B, { worker: "close", clientId: CLIENT_1, month: MONTH, kind: "month" }],
  recordUsage: [B, { job: "j-1", kind: "chat", usd: "0.01" }],
  operationTake: [B, "sample_plants", "i-1", "{}"],
  operationCases: [B],
  operationFiled: [B],
  operationFaults: [B],
  operationOurs: [B],
  operationAnswer: [B, "u-1", 1, "handled"],
  notify: [B, { id: "n-1", topic: "close.ready", clientId: CLIENT_1, month: MONTH }],
  resumeMonth: [KEY_B, "u-1"],
  work: [KEY_B, "prepare"],
  keepExperience: [KEY_B],
  openLink: [KEY_B],
  openPages: [KEY_B],
  decidedPages: [KEY_B],
  monthPages: [KEY_B, "u-1"],
  brief: [KEY_B],
  takesEntries: [KEY_B],
  entryArrived: [KEY_B, "p-1"],
  devWorld: [KEY_B],
  shared: [KEY_B, "store", "proposals", []],
};

describe("the firm's coordinator object", () => {
  it("every method that takes a firm or a month is in the list below", () => {
    // Public methods only: a private one can't be called from outside the object.
    const takes = [...source.matchAll(/^ {2}async\s+([a-zA-Z]+)\(\s*(firmId|key)\b/gm)].map((m) => m[1]!);
    expect(takes.length).toBeGreaterThan(20);
    expect(takes.filter((m) => !(m in NAMING_A_FIRM)).sort()).toEqual([]);
  });
  it.each(Object.keys(NAMING_A_FIRM))("%s, called on firm A's object in firm B's name, is refused", async (method) => {
    const a = await loaded();
    const co = a.co as unknown as Record<string, (...x: unknown[]) => Promise<unknown>>;
    expect(await refusal(co[method]!(...NAMING_A_FIRM[method]!))).toContain("another firm");
  });
  it("firm A's own webhook addresses are not seen from firm B's object, nor firm B's from A's", async () => {
    const a = await loaded();
    const b = await loaded();
    type Ready = { readyPut(f: string, h: unknown): Promise<void>; readyList(f: string): Promise<Array<{ id: string }>> };
    const [ca, cb] = [a.co as unknown as Ready, b.co as unknown as Ready];
    await ca.readyPut(a.world.firm.firmId, { ...HOOK, id: "only-a" });
    expect((await cb.readyList(b.world.firm.firmId)).map((h) => h.id)).not.toContain("only-a");
    expect((await ca.readyList(a.world.firm.firmId)).map((h) => h.id)).toContain("only-a");
  });
});

// Assumed by Claude:
// - The methods with no firm or month (stop, resume, status, acquire and the rest) act on the object's own firm,
//   taken from its name; the step 19 tests show a person of another firm can't use them (test/month/coordinator.test.ts).
