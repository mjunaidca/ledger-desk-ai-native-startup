// The firm screen's Open button (founder, 19 December 2026): "say which client on the button, and disable it while
// its own message is waiting so one press = one message." The guard is here, not in the button's disabled state:
// two presses can land before the screen draws the button as disabled, and the second must still send nothing.
// Tested in test/native/firm-screen.node.ts.

export interface ClientMonth { clientId: string; month: string }
/** What one press did. */
export type Sent = "sent" | "not taken" | "no answer" | "already waiting";

export const monthName = (m: string) => {
  const [y, mo] = m.split("-").map(Number);
  return y && mo ? new Date(Date.UTC(y, mo - 1, 1)).toLocaleString("en", { month: "long", year: "numeric", timeZone: "UTC" }) : m;
};

/** The button's words: the client and the month, so two clients with the same month never look the same. */
export const openLabel = (c: ClientMonth, waiting: boolean) => `${waiting ? "Opening" : "Open"} ${c.clientId} for ${monthName(c.month)}${waiting ? "…" : ""}`;

/**
 * One message per press, per client: while a client's own message waits for the chat's answer, pressing its
 * button again sends nothing. Another client's button still works. The button is free again once the chat answers,
 * refuses or the library gives up waiting, so a later press sends one more.
 */
export function oneMessageEach(onWaiting: (clientIds: ReadonlySet<string>) => void) {
  const waiting = new Set<string>();
  return async (c: ClientMonth, send: () => Promise<{ isError?: boolean }>): Promise<Sent> => {
    if (waiting.has(c.clientId)) return "already waiting";
    waiting.add(c.clientId);
    onWaiting(new Set(waiting));
    try {
      return (await send()).isError ? "not taken" : "sent";
    } catch {
      return "no answer";
    } finally {
      waiting.delete(c.clientId);
      onWaiting(new Set(waiting));
    }
  };
}

/** What the screen says after a press, or nothing when there is nothing to say. Each line says only what is known. */
export function sentSays(c: ClientMonth, r: Sent): string | null {
  const which = `${c.clientId} for ${monthName(c.month)}`;
  if (r === "not taken") return `The chat did not take the message to open ${which}, so it did not open. Press the button again to send it.`;
  if (r === "no answer") return `The chat did not answer, so it is not known whether the message to open ${which} was sent. Look in the chat before pressing again.`;
  return null;
}

// Assumed by Claude:
// - A press is per client, not per screen: opening a second client while the first one's message waits is allowed.
// - The library gives up on an unanswered message after its own request timeout and throws; that frees the button.
//   Its default timeout was not checked.
