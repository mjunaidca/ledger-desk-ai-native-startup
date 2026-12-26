// Step 47: why a firm's own sign-in said no. The server sends the code back to the sign-in page, and the page shows the
// sentence kept here for it. It never shows words from the address, which anyone can write into a link.
export const REFUSED = {
  NOT_YOUR_DOMAIN: "Your firm's sign-in named an email outside your firm's own domain. Nobody was signed in.",
  IN_ANOTHER_FIRM: "This account also belongs to another firm, so one firm's sign-in cannot open it. Sign in with your password or passkey.",
  NOT_IN_FIRM: "Your firm's sign-in knows you, but you have no place in the firm here yet. Ask the firm's owner to invite this email.",
  ACCOUNT_THERE: "There is already an account with this email that is not in your firm. Sign in to it with its password, accept your firm's invitation, then use your firm's sign-in. If you never had that password, someone held this address before you: ask the firm's owner to write to us.",
  SIGN_IN_FIRST: "There is already an account here with this email. Sign in below with its password or passkey, once, and we connect it to your firm's sign-in. If it isn't yours, or you have neither, ask the firm's owner to remove the old member and invite this email again.",
  OTHER_PERSON: "This email's account is tied to another person in your firm's sign-in. Ask the firm's owner to remove the old member here, then to invite this email again.",
  OTHER_BROWSER: "This sign-in was not started in this browser, or it took too long. Nobody was signed in. Start again from this page.",
} as const;
export const SSO_FAILED = "Your firm's sign-in did not work. Nobody was signed in.";
export const refusalFor = (code: string | null): string => (code && Object.hasOwn(REFUSED, code) ? REFUSED[code as keyof typeof REFUSED] : SSO_FAILED);

// Assumed by Claude:
// - None
