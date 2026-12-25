/** The last words of a run on staging, and its exit code. A run that stopped early has shown nothing, whatever it had counted. */
export const ending = (failed, reachedEnd) => ({
  say: reachedEnd ? (failed ? `${failed} FAILED` : "all passed") : `STOPPED before the end, ${failed ? `${failed} FAILED until then` : "so nothing is passed"}`,
  code: failed || !reachedEnd ? 1 : 0,
});

// Assumed by Claude: None.
