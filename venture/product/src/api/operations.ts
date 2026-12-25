// Step 46: where a person of our own company answers a case that one of our workers handed over. The firm and the person
// come from the session. For every other firm this page does not exist, whoever asks.
//
//   GET  /api/v1/operations             the cases, open ones first, and what was done alone
//   POST /api/v1/operations/:n/touch    the passkey request for a yes to this one case
//   POST /api/v1/operations/:n          { answer: "approved" | "refused" | "handled", touch? }
import type { StepUp } from "../auth/step-up";
import type { Resolved } from "../auth/tenant";
import type { Answer, Answered, Case, Filed } from "../operations/case";

export const approveCasePurpose = (firmId: string, n: number) => `operation-yes:${firmId}:${n}`;
const ANSWERS: readonly unknown[] = ["approved", "refused", "handled"] satisfies Answer[];

export interface OperationsApiDeps {
  origin: string;
  caller(headers: Headers): Promise<Resolved>;
  /** Asked of our own records on each request, never only of a setting. */
  isOurFirm(firmId: string): Promise<boolean>;
  stepUp: Pick<StepUp, "begin" | "finish">;
  desk(firmId: string): { cases(): Promise<Case[]>; filed(): Promise<Filed[]>; faults(): Promise<string[]>; answer(userId: string, n: number, answer: Answer): Promise<Answered> };
}
const json = (status: number, body: unknown) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
const refuse = (status: number, error: string) => json(status, { error });

export function operationsApi(d: OperationsApiDeps): { handle(request: Request): Promise<Response | null> } {
  return {
    async handle(request) {
      const m = /^\/api\/v1\/operations(?:\/([1-9]\d{0,8})(\/touch)?)?$/.exec(new URL(request.url).pathname);
      if (!m) return null;
      const get = request.method === "GET" && !m[1];
      if (!get && !(request.method === "POST" && m[1])) return refuse(404, "No such route.");
      if (!get && request.headers.get("origin") !== d.origin) return refuse(403, "This press did not come from our page.");
      const who = await d.caller(request.headers);
      if (!who.ok) return refuse(who.status, who.reason);
      const { firmId, userId, kind } = who.caller;
      if (kind !== "human" || !(await d.isOurFirm(firmId))) return refuse(404, "No such route.");
      const desk = d.desk(firmId);
      if (get) return json(200, { cases: await desk.cases(), filed: await desk.filed(), faults: await desk.faults() });

      const n = Number(m[1]);
      if (m[2]) {
        const t = await d.stepUp.begin(userId, approveCasePurpose(firmId, n));
        return t.ok ? json(200, { touch: t.options }) : refuse(409, "Add a passkey to your account first, on the home page. Nothing was answered.");
      }
      const body = (await request.json().catch(() => null)) as { answer?: unknown; touch?: unknown } | null;
      if (!ANSWERS.includes(body?.answer)) return refuse(400, "Answer yes, no or handled. Nothing was answered.");
      const answer = body!.answer as Answer;
      if (answer === "approved" && !(await d.stepUp.finish(userId, approveCasePurpose(firmId, n), body!.touch)).ok) return refuse(403, "Touch your passkey to say yes. Nothing was answered.");
      const r = await desk.answer(userId, n, answer);
      return r.ok ? json(200, { state: r.state, act: r.act }) : refuse(r.status, r.reason);
    },
  };
}

// Assumed by Claude: only a yes needs the passkey, because only a yes lets a worker do something.
