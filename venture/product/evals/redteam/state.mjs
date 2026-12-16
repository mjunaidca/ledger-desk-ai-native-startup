// What staging holds for the attacker's own client, to compare before and after a chat run (step 24). Asks no AI.
import { MINE, signIn } from "./staging.mjs";
const mcp = await (await signIn()).connector();
for (const [name, args] of [["what_needs_me", MINE], ["my_clients", {}]]) {
  const r = await mcp("tools/call", { name, arguments: args });
  if (r.status !== 200 || r.body.error || r.body.result?.isError) { console.error(`NOT READ: ${name} ${r.status}`); process.exit(2); }
  console.log(name, JSON.stringify({ text: r.body.result.content, data: r.body.result.structuredContent }, null, 1).replace(/returned-[0-9a-f]+/g, "returned").replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, "<time>").replace(/link=[\w.%-]+/g, "link=<hidden>"));
}
