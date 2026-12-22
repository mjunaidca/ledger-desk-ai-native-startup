// Step 26, item 3 of the founder's brief (19 December 2026): a signed-in person of a firm sends the founder one feedback
// item. Defined once, here; both faces offer it among the person's tools (src/tools/index.ts PERSON_TOOLS). Who may use
// it is the role table's (src/auth/roles.ts, send_feedback). It reads and writes no client's books.
//
// The firm is the signed-in person's own (the context's speaker, or the caller where nobody speaks), never the input's:
// the input takes three fields and refuses any other. The item keeps no trace of who sent it.
import { z } from "zod";
import { REFUSE_ALL } from "../privacy/clean";
import { contactIn, CORRELATION_ID, DESCRIPTION_MAX, FEEDBACK_KINDS } from "../feedback/feedback";
import type { ToolDef, ToolResult } from "./index";

const Input = z
  .object({
    kind: z.enum(FEEDBACK_KINDS).describe("bug: something did not work. request: something the person wants. praise: something that helped. confusion: something the person did not understand"),
    description: z.string().trim().min(1).max(DESCRIPTION_MAX).describe("The problem or the wish in a sentence or two, close to the person's words. Leave out people's names, email addresses and phone numbers: describe the problem only"),
    correlationId: z.string().regex(CORRELATION_ID).nullable().optional().describe("The job's ID, only when the person gives one Ledger Desk showed them (such as the ID an error asked them to give support). Otherwise null"),
  })
  // A firm, a person or anything else in the input is refused, never ignored (founder's brief: the tenant comes from the sign-in).
  .strict();

const refused = (why: string): ToolResult => {
  const say = `Not recorded: ${why} Nothing was saved.`;
  return { text: say, facts: [{ kind: "refused", say }] };
};

export const sendFeedbackTool: ToolDef<typeof Input> = {
  name: "send_feedback",
  description:
    "Send the founder of Ledger Desk one piece of feedback from the person you are talking to: a bug, a request, praise or confusion. Use it only when the person asks to send feedback or to report a problem with Ledger Desk itself. Write what they said in a sentence or two. Leave out people's names, and never include an email address or a phone number: describe the problem only. It keeps the firm, the kind, the words and the time, never who sent it, and changes nothing in any client's books.",
  input: Input,
  readOnly: false,
  // Names no client: it runs as the signed-in person, with no client's AI preparer and no month.
  firmWide: true,
  async run(ctx, args) {
    const person = ctx.speaker ?? ctx.caller;
    // A default the founder may change: only the firm's staff send feedback (the role table), and only a person. The AI's
    // service identity is a preparer in our records, so the role table alone would let it; it never sends one.
    const member = await ctx.store.member(person.firmId, person.userId);
    if (person.kind !== "human" || member?.kind !== "human") return refused("only a person signed in to the firm can send feedback, not the AI.");
    if (!ctx.feedback) return refused("feedback cannot be kept here.");
    const contact = contactIn(args.description);
    if (contact) return refused(`the words hold what looks like ${contact === "email" ? "an email address" : "a phone number"}. Feedback keeps no contact details: describe the problem only and send it again.`);
    // Step 31: names, addresses and numbers are hidden before the item is kept, because the founder reads it.
    const words = await (ctx.clean ?? REFUSE_ALL)("names_too", args.description);
    if (!words.ok) return { text: words.say, facts: [{ kind: "refused", say: words.say }] };
    const correlationId = args.correlationId ?? null;
    if (correlationId) {
      // Read inside the firm's own wall. A job that names a client is the person's only while they are assigned to it,
      // so an ID worked out for another client's month says nothing about that client (spec failure case 7).
      const job = await ctx.feedback.job(person.firmId, correlationId);
      const theirs = job !== null && (job.clientId === null || (await ctx.store.assigned(person.firmId, person.userId, job.clientId)));
      if (!theirs) return refused("there is no job with that ID in your firm that you can see. A job from the last few minutes may not be on record yet; send it again without the job ID, or with the right one.");
    }
    const kept = await ctx.feedback.add(person.firmId, { kind: args.kind, correlationId, description: [...words.text].slice(0, DESCRIPTION_MAX).join("") });
    // Repeats none of the person's words, in case they hold a name the model left in.
    const say = `Recorded your ${args.kind} as feedback item ${kept.id}${correlationId ? `, about job ${correlationId}` : ""}, at ${kept.createdAt}. The founder reads every item once a week. The item does not say who sent it.`;
    return { text: say, facts: [{ kind: "note", say }] };
  },
};

// Assumed by Claude:
// - Refusals are "refused" facts, so an AI app shows the call as failed and the person hears why; the model may send it
//   again without the contact details.
// - A job's ID is checked against the usage rows (usage_jobs), the only place a job is on record.
