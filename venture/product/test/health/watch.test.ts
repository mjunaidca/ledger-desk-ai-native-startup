// Step 35: the outside check raises an alert only for what a customer still feels a minute later.
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain script, with no types
import { watch } from "../../status/watch.mjs";

const says = (...states: Array<string | null>) => {
  let i = 0;
  return async () => { const s = states[i++]; if (s === null) throw new Error("reset"); return s === "500" ? new Response("", { status: 500 }) : Response.json({ state: s, say: [] }); };
};
const run = async (...states: Array<string | null>) => (await watch("https://status.example", { get: says(...states), wait: async () => {} })).state;

describe("the outside check", () => {
  it("is quiet when the page says working, and when a hiccup is over a minute later", async () => {
    expect(await run("working")).toBe("working");
    expect(await run("down", "working")).toBe("working");
    expect(await run(null, "working")).toBe("working");
  });
  it("raises an alert for what lasts, also when the page itself is gone or unreadable", async () => {
    expect(await run("trouble", "trouble")).toBe("trouble");
    expect(await run(null, null)).toBe("down");
    expect(await run("500", "500")).toBe("down");
    expect(await run("nonsense", "nonsense")).toBe("down");
  });
});
