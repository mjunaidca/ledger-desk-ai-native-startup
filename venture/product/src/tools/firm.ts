// The firm's front page in an AI app (step 22). Two tools that name no client: which clients are mine,
// and, for an owner or admin, one made-up client to try the month with. Defined once here; the faces
// only show them. The person and firm come from the sign-in, never from the call.
import { type FirmRole, may } from "../auth/roles";
import type { DoorStore } from "../dsor/store";
import type { Caller } from "../dsor/types";
import type { SampleResult, SampleWhich } from "../sample/add";
import { lastMonth, SAMPLE_CLIENT_ID, SAMPLE_WORK_CLIENT_ID } from "../sample/template";
import type { ToolResult } from "./index";

export interface FirmContext {
  person: Caller;
  store: DoorStore;
  now(): Date;
  /** Adds the firm's sample client. Absent where it cannot be added (then the offer is not made). */
  addSample?(which?: SampleWhich): Promise<SampleResult>;
  /** The month the firm's sample books are for (step 24, F-16). */
  sampleMonth?(clientId?: string): Promise<string | null>;
}

/** What the front page shows, beside the text every AI app reads. */
export interface FirmView {
  view: "clients";
  clients: Array<{ clientId: string; month: string; sample: boolean }>;
  /** True when this person may add the sample client and the firm has none yet. */
  offerSample: boolean;
}

const no = (say: string): ToolResult & { firm?: FirmView } => ({ text: `Refused (AUTHORIZATION_DENIED): ${say}`, facts: [{ kind: "refused", say }] });

/** The person's roles from our own records. Step 24 (founder's decision, 18 December 2026): roles are a list. */
async function roles(ctx: FirmContext): Promise<FirmRole[] | undefined> {
  const m = await ctx.store.member(ctx.person.firmId, ctx.person.userId);
  return m && m.kind === "human" ? m.roles : undefined;
}

async function view(ctx: FirmContext, r: readonly FirmRole[] | undefined): Promise<FirmView> {
  const mine = await ctx.store.clientsOf(ctx.person.firmId, ctx.person.userId);
  const thisMonth = ctx.now().toISOString().slice(0, 7);
  // Each sample keeps the month its own books are for, read for that client (F-16; Codex finding 4 for the second).
  const samples = [SAMPLE_CLIENT_ID, SAMPLE_WORK_CLIENT_ID];
  const monthOf = new Map(await Promise.all(samples.filter((s) => mine.includes(s)).map(async (s) => [s, (await ctx.sampleMonth?.(s)) ?? lastMonth(ctx.now())] as const)));
  return {
    view: "clients",
    clients: mine.map((clientId) => ({ clientId, month: monthOf.get(clientId) ?? thisMonth, sample: samples.includes(clientId) })),
    offerSample: Boolean(ctx.addSample) && may(r, "try_sample_client") && !mine.includes(SAMPLE_CLIENT_ID),
  };
}

const sampleLine = (month: string) => `Try Ledger Desk with a sample client: ${SAMPLE_CLIENT_ID}, a made-up HVAC business with made-up books for ${month}. Nothing real is touched.`;

export const myClientsTool = {
  name: "my_clients" as const,
  title: "My clients",
  description: "The signed-in person's clients at their firm, each with the month to look at. Use it for \"which clients are mine?\" and \"where do I start?\", or when you can't tell which client is meant. It opens the clients screen, so don't use it when the person named a client whose ID you have. Reads only.",
  readOnly: true,
  async run(ctx: FirmContext): Promise<ToolResult & { firm?: FirmView }> {
    const r = await roles(ctx);
    if (!may(r, "my_clients")) return no("This tool is not open to your role.");
    const firm = await view(ctx, r);
    const list = firm.clients.length ? `Your clients: ${firm.clients.map((c) => `${c.clientId} (${c.month}${c.sample ? ", made up" : ""})`).join(", ")}.` : "You have no client assigned yet.";
    const offer = firm.offerSample ? sampleLine(lastMonth(ctx.now())) : firm.clients.length ? "" : "Ask the firm's owner or an admin to assign you, or to add the sample client.";
    const text = [list, offer].filter(Boolean).join("\n");
    return { text, facts: [{ kind: "note", say: text }], ...(firm.offerSample ? { next: "If the person wants to try it, call try_sample_client." } : {}), firm };
  },
};

export const trySampleClientTool = {
  name: "try_sample_client" as const,
  title: "Try a sample client",
  description: `Adds one made-up client, ${SAMPLE_CLIENT_ID}, with made-up books for last month, so the firm can try Ledger Desk before it connects real books. With which "second", adds ${SAMPLE_WORK_CLIENT_ID} instead: the same books plus one card charge the preparer is asked about, so the month has an entry for the reviewer to approve. Only the firm's owner or an admin, and only when the person asks. Pressing it again changes nothing. It touches no real client.`,
  readOnly: false,
  async run(ctx: FirmContext, args: { which?: SampleWhich } = {}): Promise<ToolResult & { firm?: FirmView }> {
    const r = await roles(ctx);
    if (!may(r, "try_sample_client")) return no("Only the firm's owner or an admin can add the sample client.");
    if (!ctx.addSample) return no("The sample client cannot be added here.");
    const out = await ctx.addSample(args.which ?? "first");
    if (!out.ok) return no(out.message);
    const say = out.added
      ? `Added ${out.clientId}, a made-up client, with made-up books for ${out.month}. Everyone in the firm who prepares or reviews work can see it.`
      : `${out.clientId} is already there, with made-up books for ${out.month}. Nothing was changed.`;
    return { text: say, facts: [{ kind: "note", say }], next: `To start, call what_needs_me with clientId ${out.clientId} and month ${out.month}.`, firm: await view(ctx, r) };
  },
};

export const FIRM_TOOLS = [myClientsTool, trySampleClientTool];

// Assumed by Claude:
// - A client other than the sample is shown with this calendar month; the sample with last month, the month its books are for.
// - The offer shows only to an owner or admin, and only while the firm has no sample client.
