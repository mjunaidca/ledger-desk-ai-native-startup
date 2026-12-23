// The filter's container: started once, with no internet, and never read as "nothing found" when it does not start.
import { expect, test } from "vitest";
import { SLEEP_AFTER_MS, wake, type FilterBox } from "../../src/privacy/filter-container";

const noWait = async () => undefined;
function box(over: { running?: boolean; images?: Record<string, string>; health?: () => Response }) {
  const seen = { starts: [] as unknown[], sleeps: [] as number[], asked: 0 };
  let running = over.running ?? false;
  const it: FilterBox = {
    get running() { return running; },
    images: over.images ?? { filter: "made-up-image" },
    start: (o) => { seen.starts.push(o); running = true; },
    setInactivityTimeout: async (ms) => { seen.sleeps.push(ms); },
    getTcpPort: () => ({ fetch: async () => { seen.asked++; return (over.health ?? (() => new Response("{}")))(); } }),
  };
  return { it, seen };
}

test("a sleeping filter is started with no internet, and told to sleep again when quiet", async () => {
  const { it, seen } = box({});
  await wake(it, noWait);
  expect(seen.starts).toEqual([{ image: "made-up-image", instance: "standard-1", enableInternet: false }]);
  expect(seen.sleeps).toEqual([SLEEP_AFTER_MS]);
});

test("a filter that is already awake is not started a second time", async () => {
  const { it, seen } = box({ running: true });
  await wake(it, noWait);
  expect(seen.starts).toEqual([]);
});

test("it waits until the model is loaded, not only until something answers", async () => {
  let n = 0;
  const { it, seen } = box({ health: () => { if (++n === 1) throw new Error("refused"); return new Response("{}", { status: n < 4 ? 503 : 200 }); } });
  await wake(it, noWait);
  expect(seen.asked).toBe(4);
});

test("a filter that never loads, or has no image, is an error", async () => {
  await expect(wake(box({ health: () => new Response("{}", { status: 503 }) }).it, noWait, 3)).rejects.toThrow("did not start");
  await expect(wake(box({ images: {} }).it, noWait, 3)).rejects.toThrow("not deployed");
});
