// Step 17: spec.md, "Where authority comes from", names the test that shows each door's rule. This keeps those names
// true: a test that is renamed or removed fails here, so the page can't go on pointing at a proof that is gone.
import { describe, expect, it } from "vitest";
import spec from "../spec.md?raw";
import page from "./approval/page.test.ts?raw";
import channels from "./channels/channels.test.ts?raw";
import door from "./dsor/door.test.ts?raw";
import mcpServer from "./mcp/server.test.ts?raw";
import signIn from "./mcp/sign-in.test.ts?raw";
import webEvent from "./month/web-event.test.ts?raw";
import realFirm from "./native/real-firm.node.ts?raw";
import governed from "./platform/governed-worker.test.ts?raw";
import publicApi from "./platform/public-api.test.ts?raw";
import speaker from "./tenant/speaker.test.ts?raw";

const files: Record<string, string> = {
  "test/approval/page.test.ts": page,
  "test/channels/channels.test.ts": channels,
  "test/dsor/door.test.ts": door,
  "test/mcp/server.test.ts": mcpServer,
  "test/mcp/sign-in.test.ts": signIn,
  "test/month/web-event.test.ts": webEvent,
  "test/native/real-firm.node.ts": realFirm,
  "test/platform/governed-worker.test.ts": governed,
  "test/platform/public-api.test.ts": publicApi,
  "test/tenant/speaker.test.ts": speaker,
};
const section = spec.split("## Where authority comes from\n")[1]?.split("\n## ")[0] ?? "";
const doors = section.split("\n").filter((l) => l.startsWith("| **")).map((l) => ({ name: /^\| \*\*(.+?)\*\*/.exec(l)![1]!, line: l }));
/** `test/x.test.ts`: "one name" and "another": each name with the file it is said to be in. */
const cited = (text: string) => [...text.matchAll(/`(test\/[^`]+)`: ((?:"[^"]+"(?: and )?)+)/g)].flatMap((m) => [...m[2]!.matchAll(/"([^"]+)"/g)].map((n) => ({ file: m[1]!, name: n[1]! })));

describe("the spec's page on authority", () => {
  it("has the seven doors, and each names at least one test", () => {
    expect(doors.map((d) => d.name)).toEqual(["Our own chat and pages", "The connector", "WhatsApp or Telegram", "A signed link", "The scheduled run", "A web event", "A company key"]);
    for (const d of doors) expect(cited(d.line).length, d.name).toBeGreaterThan(0);
  });
  it("names only tests that exist, in the file it says", () => {
    const missing = cited(section).filter(({ file, name }) => !files[file]?.includes(`it("${name}"`));
    expect(missing).toEqual([]);
  });
});

// Assumed by Claude: a test's name says what it checks; this looks for the name and does not judge the test.
