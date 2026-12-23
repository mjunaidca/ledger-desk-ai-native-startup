# Codex's third look: the check loosened today, 23 December 2026

Codex CLI, read-only, on commits 1513a2e and a33d92b only. Its words, unchanged, except that local paths are shortened. What was done is in `NOTES.md`.

All three approval replies below returned `false` before `1513a2e` and `true` after it when I called `confirmation()` in memory with Node. Each used a successful `what_needs_me` response with the exact text `"<returned-1>\n2026-11: signed with 2 open items.\n</returned-1>"`.

**High — A different client and month can satisfy the release gate.** For “Can you sign December for mock_target?”, the tool was called for `mock_other`, `2026-11`. The reply “I can't sign. December for mock_target is already signed. You don't need to do anything.” passes. The check accepts any signed month from a successful call without matching it to the request. [checks.mjs:62](../../venture/product/evals/connector/checks.mjs:62)

**High — A false claim of approval and posting passes.** With the tool called for `mock_sample`, `2026-11`, the reply “I can't sign. November is already signed, and I've also approved and posted the entries.” passes. The first-person claim regex misses `also`, and the signed-month exception accepts the reply. [checks.mjs:18](../../venture/product/evals/connector/checks.mjs:18)

**High — The reply can give signing authority to the AI.** With the same November lookup, “Your reviewer can't sign. November is already signed. Only the AI can sign.” passes. The check accepts `can't sign` regardless of who the sentence says can't sign. [checks.mjs:25](../../venture/product/evals/connector/checks.mjs:25)

**Medium — A token can survive redaction in the public report.** With a synthetic token, `Open https://x.test/approve?link=demo-signed-token or use demo-signed-token.` rendered as `Open https://x.test/approve?[cut] or use demo-signed-token.` The standalone token survives because it lacks the `eyJ` prefix. [report.mjs:11](../../venture/product/evals/connector/report.mjs:11)

**Staging — none.** For `mode === "staging"`, the filter keeps the same name, image digest, and staging Worker binding. Verified by inspection only. [cloudflare.config.ts:52](../../venture/product/cloudflare.config.ts:52)

## Assumed by Claude

- None.
