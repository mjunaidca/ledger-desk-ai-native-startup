// One read of a client's month, handed from the tool that made it to the code it calls, so one answer reads the month once
// and not three times (status board, 25 December 2026). It is a plain argument: nothing keeps it after the answer, so it
// cannot reach another request. It carries who it was read for, and is used only for that same person, firm, client and month.
import type { Caller, Door } from "../dsor/types";

type On = { clientId: string; month: string };
type Result = Awaited<ReturnType<Door["month"]>>;
export interface MonthRead { readonly by: Pick<Caller, "firmId" | "userId">; readonly on: On; readonly result: Result }

export async function readMonth(door: Pick<Door, "month">, caller: Caller, on: On): Promise<MonthRead> {
  return { by: { firmId: caller.firmId, userId: caller.userId }, on: { clientId: on.clientId, month: on.month }, result: await door.month(caller, on) };
}

/** The read handed on, when it is this caller's for this client and month. Otherwise the door is asked, and decides. */
export async function monthOnce(door: Pick<Door, "month">, caller: Caller, on: On, read?: MonthRead): Promise<Result> {
  const same = read && read.by.firmId === caller.firmId && read.by.userId === caller.userId && read.on.clientId === on.clientId && read.on.month === on.month;
  return same ? read.result : door.month(caller, on);
}

// Assumed by Claude:
// - Within one answer, a month read a moment earlier is as good as a second read. Signing and posting never use this: they read again.
