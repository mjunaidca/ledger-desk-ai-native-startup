// Vite's "?raw" import gives a file's text as a string. Used to read the approved chart of accounts from the KSoR's
// admitted documents in test/sample-chart.test.ts; a Worker cannot read a file at run time, but Vite bundles the text.
declare module "*.md?raw" {
  const text: string;
  export default text;
}
// Step 26: the Copperleaf rehearsal package's files (synthetic), read by test/import-package.test.ts.
declare module "*.csv?raw" {
  const text: string;
  export default text;
}
// Step 28 (A2): the tool-selection requests and the recorded answers, read by test/tool-selection-recorded.test.ts.
declare module "*.jsonl?raw" {
  const text: string;
  export default text;
}
declare module "*.json?raw" {
  const text: string;
  export default text;
}
// Step 30: test/cross-tenant/coordinator.test.ts reads the coordinator's own source, to list its methods.
declare module "*.ts?raw" {
  const text: string;
  export default text;
}
// Step 46: test/operations/ours.test.ts compares the place that the script writes to with the one our code reads.
declare module "*.mjs?raw" {
  const text: string;
  export default text;
}
// 27 December 2026: test/platform/https-only.test.ts reads the headers that Cloudflare gives the screens' files.
declare module "*/_headers?raw" {
  const text: string;
  export default text;
}

// Assumed by Claude:
// - Step 30: a test reads coordinator.ts as text to list its public methods; nothing in src/ imports a file as text.
