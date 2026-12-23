// Step 32: where step 31's privacy module joins the search index. The founder's choice for the index is "mask" (22 December
// 2026): names, addresses, phones, emails, account numbers and passwords are hidden before a document is split or embedded.
// Undefined where no filter is set up: then no document is taken at all (src/search/upload.ts).
// A person's question is cleaned in the tool itself (src/tools/search.ts), and keeps names.
import { cleaner, maskDocument } from "../privacy/clean";
import { type FilterEnv, filterFrom, hasFilter } from "../privacy/filter";

export function maskingFor(env: FilterEnv): ((text: string) => Promise<string>) | undefined {
  if (!hasFilter(env)) return undefined;
  const clean = cleaner(filterFrom(env));
  return (text) => maskDocument(clean, text);
}

// Assumed by Claude:
// - The document's short name (such as expense-policy) is not masked. A name that seems to hold a personal detail is refused (upload.ts).
