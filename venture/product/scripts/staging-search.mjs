// Step 32 on STAGING, with made-up people and made-up policies: wakes the privacy filter's container and times it, gives two
// clients one company's documents each, then asks questions through the connector's search_documents.
//   node scripts/staging-search.mjs [answers]   ("answers" leaves out the 20 timed messages; spends well under a cent on embeddings and the second check)
import { readFileSync } from "node:fs";
import { signIn } from "../evals/redteam/staging.mjs";

const me = await signIn("ld-test-reviewer@example.test");
const send = async (clientId, body) => {
  const t = Date.now();
  const r = await me.post(`/api/v1/clients/${clientId}/documents`, body);
  return { status: r.status, ms: Date.now() - t, body: await r.text() };
};
const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));

// 1. A name that holds a made-up personal detail is read by the filter and refused, so nothing is kept: the filter's own time.
const probe = (n) => send("mock_sample", { uploadId: `probe-${n}`, name: "note-from-jane-sample-at-12-example-street-springfield-about-the-november-fuel", title: "Probe", text: "Made up." });
for (let i = 1; i <= 30; i++) {
  const r = await probe(`wake-${i}`);
  console.log(`wake ${i}: ${r.status} in ${r.ms} ms${r.status === 503 ? ", the check is not answering yet" : ""}`);
  if (r.status !== 503) break;
  await wait(5);
}
const times = [];
let wrong = 0;
for (let i = 1; process.argv[2] !== "answers" && i <= 20; i++) {
  const r = await probe(`time-${i}`);
  times.push(r.ms);
  if (r.status !== 400 || !/personal detail/.test(r.body)) { wrong++; console.log(`probe ${i}: ${r.status} ${r.body.slice(0, 160)}`); }
}
const sorted = [...times].sort((a, b) => a - b);
if (times.length) console.log(`20 messages of 77 characters, one at a time, there and back: middle ${sorted[10]} ms, slowest ${sorted[19]} ms, all: ${times.join(", ")}. The made-up detail was missed ${wrong} times.`);

// 2. Company A's documents to one client, company B's to the other.
for (const [client, co] of [["mock_sample", "a"], ["mock_sample_2", "b"]]) for (const [name, title] of [["expense-policy", "Expense policy"], ["past-answers", "The accountant's past answers"]]) {
  const { uploadId } = await (await me.post(`/api/v1/clients/${client}/documents/upload-id`, {})).json();
  const r = await send(client, { uploadId, name, title, text: readFileSync(new URL(`../evals/retrieval-documents/${co}-${name}.md`, import.meta.url), "utf8") });
  console.log(`upload ${co}-${name} to ${client}: ${r.status} in ${r.ms} ms ${r.body.slice(0, 200)}`);
}

// 3. The three kinds of question, and the same question to the other client.
const mcp = await me.connector();
const ask = async (clientId, question) => {
  const t = Date.now();
  const r = await mcp("tools/call", { name: "search_documents", arguments: { clientId, question } });
  const text = r.body.result?.structuredContent ? JSON.stringify(r.body.result.structuredContent) : JSON.stringify(r.body.result ?? r.body.error);
  return { ms: Date.now() - t, text };
};
const theirs = "can I put my phone bill through the business?";
const words = "my foreman wants to buy a $650 drill, can he just go ahead?";
for (let i = 0; i < 24; i++) { if (/Expense policy, version/.test((await ask("mock_sample", words)).text) && /Expense policy, version/.test((await ask("mock_sample_2", theirs)).text)) break; await wait(10); }
for (const [c, q] of [["mock_sample", words], ["mock_sample_2", words], ["mock_sample_2", theirs], ["mock_sample", theirs], ["mock_sample", "can I claim the petrol for the van?"], ["mock_sample", "how many days of holiday do new staff get?"]]) {
  const r = await ask(c, q);
  console.log(`\n${c}: ${q}  (${r.ms} ms)\n${r.text.slice(0, 1200)}`);
}
// Assumed by Claude:
// - There and back includes the network from Karachi to the Worker in the US, so the filter alone is faster than this.
