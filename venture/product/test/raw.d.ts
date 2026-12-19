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
