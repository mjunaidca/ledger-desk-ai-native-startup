// Step 29: the workers' register. One worker today, one rulebook, fewer keys when it works alone (the founder's A2,
// docs/platform-policy.md section 1). The lists are written out here by name, on purpose: a tool added to the code is
// not given to the worker until it is added to a new version of its definition, which is a reviewed change.
import type { WorkerDefinition } from "./types";

export const CLOSE_WORKER_V1: WorkerDefinition = {
  worker: "close",
  version: 1,
  places: {
    chat: {
      tools: ["what_needs_me", "open_document", "draft_entry", "answer_question", "explain_balance", "ask_books", "start_month", "send_feedback"],
      processes: ["monthly-close"],
      contextTokens: 60_000,
    },
    month: {
      tools: ["month_status", "list_breaks", "list_accounts", "get_workpaper", "explain_balance", "open_document", "draft_entry", "reclassify_line"],
      processes: [],
      contextTokens: 120_000,
    },
  },
};
/** Step 32: the same worker, with search_documents in its chat. */
export const CLOSE_WORKER_V2: WorkerDefinition = {
  ...CLOSE_WORKER_V1,
  version: 2,
  places: { ...CLOSE_WORKER_V1.places, chat: { ...CLOSE_WORKER_V1.places.chat, tools: ["what_needs_me", "open_document", "draft_entry", "answer_question", "explain_balance", "ask_books", "start_month", "send_feedback", "search_documents"] } },
};
/** Step 45: the same worker, free to do the accounting in its chat: any entry, with the booked entries and every rule to read. */
export const CLOSE_WORKER_V3: WorkerDefinition = {
  ...CLOSE_WORKER_V2,
  version: 3,
  places: { ...CLOSE_WORKER_V2.places, chat: { ...CLOSE_WORKER_V2.places.chat, tools: ["what_needs_me", "open_document", "month_entries", "read_rules", "propose_entries", "answer_question", "explain_balance", "ask_books", "start_month", "send_feedback", "search_documents"] } },
};
/** Every version ever used stays here: work already given keeps the version it was given. Newest last. */
export const DEFINITIONS: readonly WorkerDefinition[] = [CLOSE_WORKER_V1, CLOSE_WORKER_V2, CLOSE_WORKER_V3];

// Assumed by Claude: the two token budgets, set well above what the fifty jobs of step 16 and the live months used.
// Definitions live in code, not in a table, so a change to a worker's keys is a reviewed diff with
// its tests. Which firm has a worker suspended or retired is data, kept by the firm's coordinator.
