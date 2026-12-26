// What a running month gives a person's assistant, the same in our own chat and through the connector
// (step 21). Found on 15 December 2026: a signed-in person's chat about a running month showed no approval
// link, did not tell the month about a new entry, and did not ask whether the month still takes entries, so
// the firm's stop switch did not reach it. Those four lived in the month's own worker only. Now both faces
// ask here, and the firm's coordinator answers.
import type { ApprovalRequest, ToolContext } from "../tools/index";
import type { MonthBrief, MonthKey, MonthPages } from "./contract";
import { logJob, monthJobId } from "../usage/usage";

/** The five things asked of the firm's coordinator. */
export interface MonthDesk {
  openLink(key: MonthKey, proposalId?: string): Promise<ApprovalRequest | null>;
  openPages(key: MonthKey): Promise<Array<{ decision: "approve" | "sign"; token: string }>>;
  /** The month's pages already decided on (19 December 2026: the task says what was done there). */
  decidedPages?(key: MonthKey): Promise<Array<{ decision: "approve" | "sign"; token: string; status: "approved" | "rejected" | "signed" }>>;
  brief(key: MonthKey): Promise<MonthBrief | null>;
  /** All of the above but the brief, and the person's marks, in one call. Absent: they are asked one by one. */
  monthPages?(key: MonthKey, userId: string): Promise<MonthPages>;
  takesEntries(key: MonthKey): Promise<{ ok: true } | { ok: false; say: string }>;
  /** `cause`: the job whose entry this is (step 25), for the month's log line. */
  entryArrived(key: MonthKey, proposalId: string, cause?: string): Promise<"told" | "waiting" | "too_late">;
}

export type AboutMonth = Pick<ToolContext, "approvals"> & Required<Pick<ToolContext, "brief" | "drafted" | "signLink" | "monthState">> & {
  /** Why nothing may be written for this month from here: stopped, out of budget or over. */
  refused(): Promise<string | undefined>;
};

/** `job`: the correlation ID of the job asking (a chat turn, an MCP call), carried on its log lines (step 25). */
export function aboutMonth(desk: MonthDesk, key: MonthKey, job?: string): AboutMonth {
  const same = (clientId: string, month: string) => clientId === key.clientId && month === key.month;
  return {
    approvals: {
      open: async () => { throw new Error("No assistant opens an approval link: the month's Workflow does."); },
      latest: async (clientId, month) => (same(clientId, month) ? desk.openLink(key) : null),
      forProposal: (id) => desk.openLink(key, id),
    },
    signLink: async (clientId, month) => (same(clientId, month) ? ((await desk.openPages(key)).findLast((p) => p.decision === "sign")?.token ?? null) : null),
    brief: async (clientId, month) => (same(clientId, month) ? desk.brief(key) : null),
    // Step 24: a month with no case file has not been started; another month is not this conversation's to say.
    async monthState(clientId, month) {
      if (!same(clientId, month)) return "unknown";
      const b = await desk.brief(key);
      return b ? (b.matter?.state ?? "unknown") : "not_started";
    },
    async drafted(proposalId) {
      try {
        const r = await desk.entryArrived(key, proposalId, job);
        return r === "too_late" ? "The month was signed before this entry reached it, so it will not be posted. The reviewer must say what to do with it." : undefined;
      } catch {
        // The entry is on record at the door, and the month looks there before it lets anyone sign.
        logJob(job ?? (await monthJobId(key)), { event: "month_not_told", firm: key.firmId, month_job: await monthJobId(key), say: "A month could not be told of a new entry. The entry is on record." }, "warn");
        return undefined;
      }
    },
    async refused() {
      const r = await desk.takesEntries(key);
      return r.ok ? undefined : r.say;
    },
  };
}

// Assumed by Claude:
// - start_month is not asked here: starting checks the stop switch and the budget itself.
// - Step 25: a line about the month caused by a chat or an MCP call carries that job's ID, and the month's job ID beside it.
