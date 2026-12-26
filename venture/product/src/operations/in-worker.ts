// Step 46: the desk with the real settings. It opens only in the coordinator object of our own firm (COMPANY_FIRM), after
// that object has checked that the firm is really ours (ours.ts). In
// every other firm's object there is no such desk and no such worker, so our workers can't be given work there.
import { toFounder } from "../brief/run";
import { NotDelivered } from "../brief/brief";
import type { WorkerDefinition } from "../platform/types";
import type { CompanyRole } from "./case";
import { definitionOf } from "./contract";
import { type DeskDeps, operationsDesk } from "./desk";
import { type Ours, tellIfOff } from "./ours";
import { registered } from "./register";

/** Whether the setting names this firm. That is only the first question: whether the firm is really ours is src/operations/ours.ts. */
export const isOurFirm = (env: Env, firmId: string): boolean => Boolean(env.COMPANY_FIRM) && env.COMPANY_FIRM === firmId;
export const companyDefinitions = (env: Env, firmId: string): WorkerDefinition[] => (isOurFirm(env, firmId) ? registered(env).map((r) => definitionOf(r.operation)) : []);

const chatsOf = (env: Env): Record<CompanyRole, string | undefined> => ({ founder: env.BRIEF_TELEGRAM_CHAT, helper: env.COMPANY_HELPER_CHAT, expert: env.COMPANY_EXPERT_CHAT });

export function companyDesk(env: Env, firmId: string, d: Omit<DeskDeps, "workers" | "reachable" | "send" | "origin">, f: typeof fetch = (input, init) => fetch(input, init)) {
  if (!isOurFirm(env, firmId)) throw new Error("This firm has no company workers.");
  const chats = chatsOf(env);
  const token = env.TELEGRAM_BOT_TOKEN;
  // Two roles in one chat would be one person with two names, and a case could wait on them twice.
  const roles = (Object.keys(chats) as CompanyRole[]).filter((r) => token && chats[r] && Object.values(chats).filter((c) => c === chats[r]).length === 1);
  return operationsDesk({
    ...d,
    workers: registered(env),
    reachable: roles,
    origin: env.APP_ORIGIN ?? "",
    async send(role, text) {
      const chat = chats[role];
      if (!token || !chat) throw new NotDelivered("There is no address for this role.");
      await toFounder(token, chat, f)(env.BRIEF_FROM === "production" ? text : `TEST COPY. Nothing in it is real.\n\n${text}`);
    },
  });
}

/** At every scheduled run (src/index.ts): says so, once a day, when our own workers should be on and are not. */
export async function runCompanyCheck(env: Env, now: Date, f: typeof fetch = (input, init) => fetch(input, init)): Promise<void> {
  const [token, chat] = [env.TELEGRAM_BOT_TOKEN, env.BRIEF_TELEGRAM_CHAT];
  await tellIfOff(env, {
    now,
    ask: (firmId) => (env.COORDINATOR.get(env.COORDINATOR.idFromName(`firm:${firmId}`)) as unknown as { operationOurs(f: string, late: boolean): Promise<Ours> }).operationOurs(firmId, true),
    ...(token && chat ? { send: toFounder(token, chat, f) } : {}),
  });
}

// Assumed by Claude: Telegram is where the founder already gets the weekly brief (step 42), so cases go there too.
