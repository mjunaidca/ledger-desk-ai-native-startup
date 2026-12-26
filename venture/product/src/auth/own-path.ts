/**
 * Whether an address is a page of ours: one slash, then no second one. A browser drops tabs and line ends from an address
 * before it reads it, so "/", a tab and "/evil.example" would lead to evil.example; none is let through (step 47).
 */
// eslint-disable-next-line no-control-regex
export const isOwnPath = (v: string): boolean => /^\/(?![/\\])[^\u0000-\u001f\u007f]*$/.test(v);

// Assumed by Claude:
// - None
