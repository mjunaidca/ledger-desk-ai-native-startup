// Step 44 (27 December 2026): the counting tool can be shown on staging for one deploy, and nowhere else.
import { afterEach, expect, it, vi } from "vitest";
import { sharedManifest } from "../../src/learning/releases";
import { countsFilings, toolsIn } from "../../src/learning/tools-in-use";

it("only the exact word on puts the counting tool in use", () => {
  for (const COUNT_FILINGS of [undefined, "", "off", "ON", "true", " on"]) expect(countsFilings(toolsIn({ COUNT_FILINGS })), String(COUNT_FILINGS)).toBe(false);
  expect(countsFilings(toolsIn({ COUNT_FILINGS: "on" }))).toBe(true);
});

it("a release says so when the tool is in use, and is the same as before when it isn't", async () => {
  const off = await sharedManifest(toolsIn({}));
  expect(off).toBe(await sharedManifest());
  expect(JSON.parse(off).typedTools).toEqual([]);
  expect(JSON.parse(await sharedManifest(toolsIn({ COUNT_FILINGS: "on" }))).typedTools).toEqual(["count_filings@1"]);
});

// The deploy file itself is run here, with cf's own helpers replaced by ones that hand back what they are given.
vi.mock("cf/config", () => {
  const give = (kind: string) => (value: unknown) => ({ kind, value });
  const any = new Proxy({}, { get: (_t, kind) => give(String(kind)) });
  return { bindings: any, triggers: any, exports: any, defineContainer: give("container"), defineConfig: (f: unknown) => f };
});
// Nothing is asked of GitHub: the release gate that a production deploy runs first has tests of its own.
vi.mock("node:child_process", async (real) => ({ ...(await real<typeof import("node:child_process")>()), execFileSync: () => "" }));
type Settings = Record<string, { value: unknown }>;
const deploy = async (mode: string, on?: string): Promise<Settings> => {
  if (on === undefined) delete process.env.LD_STAGING_ON; else process.env.LD_STAGING_ON = on;
  const made = ((await import("../../cloudflare.config")).default as unknown as (o: { mode: string }) => unknown)({ mode });
  const found: Settings[] = [];
  JSON.stringify(made, (k, v) => { if (k === "env" && v) found.push(v as Settings); return v; });
  return found[0]!;
};
afterEach(() => { delete process.env.LD_STAGING_ON; });

it("a deploy has every such part off unless it is staging's and names it, and never in production", async () => {
  const each = (s: Settings) => [s.BILLING!.value, s.COUNT_FILINGS!.value, s.QUICKBOOKS!.value, s.WEBHOOKS!.value];
  for (const mode of ["staging", "production"]) {
    const s = await deploy(mode);
    expect([mode, ...each(s)]).toEqual([mode, "off", "off", "off", "off"]);
    // Production says nowhere where Intuit is, so its QuickBooks could not open even with the word.
    expect(s.QUICKBOOKS_ENVIRONMENT?.value).toBe(mode === "staging" ? "sandbox" : undefined);
  }
  expect(each(await deploy("staging", "billing"))).toEqual(["on", "off", "off", "off"]);
  expect(each(await deploy("staging", "count_filings"))).toEqual(["off", "on", "off", "off"]);
  expect(each(await deploy("staging", "quickbooks"))).toEqual(["off", "off", "on", "off"]);
  expect(each(await deploy("staging", "webhooks"))).toEqual(["off", "off", "off", "on"]);
  expect(each(await deploy("staging", "billing, count_filings,quickbooks,webhooks"))).toEqual(["on", "on", "on", "on"]);
  for (const part of ["billing", "count_filings", "quickbooks", "webhooks"]) await expect(deploy("production", part)).rejects.toThrow(/staging only/);
  await expect(deploy("staging", "biling")).rejects.toThrow(/takes only these words/);
});

// Assumed by Claude:
// - A part shown this way goes off with the next ordinary deploy, which is what a showing needs.
