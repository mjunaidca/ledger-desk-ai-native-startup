/** The platform itself refused a text, so it surely was not sent. Any other failure leaves it unknown: the text may have arrived. */
export class NotSent extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotSent";
  }
}
/** The statuses that are a plain no. A timeout (408) or a fault of theirs (5xx) can come after the text went out. */
export const surelyRefused = (status: number): boolean => status >= 400 && status < 500 && status !== 408;

// Assumed by Claude:
// - Meta and Telegram answer 4xx only when they did not send the text. Their pages list the codes and don't promise it in those words.
