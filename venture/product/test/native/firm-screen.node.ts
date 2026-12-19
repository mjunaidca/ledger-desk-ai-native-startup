// The founder, 19 December 2026, on the firm screen: "say which client on the button, and disable it while its own
// message is waiting so one press = one message." Written before the fix, and seen failing first.
// The button's words and its guard are tested here for real; test/native/screens.node.ts checks that the screen uses them.
import { describe, expect, it, vi } from "vitest";
import { oneMessageEach, openLabel, sentSays } from "../../web/screens/firm/open";

const a = { clientId: "mock_sample", month: "2026-11" };
const b = { clientId: "mock_sample_work", month: "2026-11" };
/** A message the chat has not answered yet, settled by the test. */
function waitingMessage() {
  let take!: (r: { isError?: boolean }) => void;
  let drop!: (e: Error) => void;
  const answer = new Promise<{ isError?: boolean }>((ok, no) => { take = ok; drop = no; });
  return { answer, take, drop };
}

describe("the firm screen's Open button", () => {
  it("names the client it opens and the month, so two clients with the same month do not look the same", () => {
    expect(openLabel(a, false)).toContain("mock_sample");
    expect(openLabel(a, false)).toContain("November 2026");
    expect(openLabel(a, false)).not.toBe(openLabel(b, false));
  });
  it("still names the client while its message waits", () => {
    expect(openLabel(a, true)).toContain("mock_sample");
    expect(openLabel(a, true)).not.toBe(openLabel(a, false));
  });
});

describe("one press, one message", () => {
  it("a second press while the first message waits sends nothing", async () => {
    const m = waitingMessage();
    const chat = vi.fn(() => m.answer);
    const shown: string[][] = [];
    const press = oneMessageEach((ids) => shown.push([...ids]));
    const first = press(a, chat);
    // Pressed again before the screen has drawn the button as disabled: the guard is not the button.
    const again = [press(a, chat), press(a, chat)];
    expect(chat).toHaveBeenCalledTimes(1);
    expect(shown.at(-1)).toEqual(["mock_sample"]);
    m.take({});
    expect(await Promise.all(again)).toEqual(["already waiting", "already waiting"]);
    expect(await first).toBe("sent");
    expect(shown.at(-1)).toEqual([]);
  });
  it("after the chat has taken the message, the next press sends one more", async () => {
    const chat = vi.fn(async () => ({}));
    const press = oneMessageEach(() => {});
    expect(await press(a, chat)).toBe("sent");
    expect(await press(a, chat)).toBe("sent");
    expect(chat).toHaveBeenCalledTimes(2);
  });
  it("another client's button still sends while one client's message waits", async () => {
    const m = waitingMessage();
    const chat = vi.fn(() => m.answer);
    const other = vi.fn(async () => ({}));
    const press = oneMessageEach(() => {});
    const first = press(a, chat);
    expect(await press(b, other)).toBe("sent");
    expect(other).toHaveBeenCalledTimes(1);
    m.take({});
    await first;
  });
  it("a refused message and a lost answer each free the button, and say what is known", async () => {
    const shown: string[][] = [];
    const press = oneMessageEach((ids) => shown.push([...ids]));
    expect(await press(a, async () => ({ isError: true }))).toBe("not taken");
    expect(shown.at(-1)).toEqual([]);
    const m = waitingMessage();
    const lost = press(a, () => m.answer);
    m.drop(new Error("timed out"));
    expect(await lost).toBe("no answer");
    expect(shown.at(-1)).toEqual([]);
  });
  it("what the screen then says is true: a refusal did not open the month; a lost answer is not known either way", () => {
    expect(sentSays(a, "not taken")).toMatch(/did not take/);
    expect(sentSays(a, "not taken")).toContain("mock_sample");
    expect(sentSays(a, "no answer")).toMatch(/not known/);
    expect(sentSays(a, "no answer")).toMatch(/before pressing again/);
    expect(sentSays(a, "sent")).toBeNull();
    expect(sentSays(a, "already waiting")).toBeNull();
  });
});
