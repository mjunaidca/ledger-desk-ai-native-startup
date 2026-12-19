# Iteration log (rehearsals now; pilots when a firm signs)

> **Rehearsal with an AI-played client, not a pilot.** Every row below is a rehearsal: an AI plays the firm and its client, the firms are marked `rehearsal` in the database (so the weekly report, metrics.md and the feedback read leave them out or label them), and every account is a made-up `@example.test` one. No row here is evidence that a real firm uses Ledger Desk. A real pilot's cycles go in this same file (the founder's choice, 20 December 2026), as rows without this label, once a firm signs a contract of success (`venture/docs/contract-of-success.md`); a row without the label is never a rehearsal.

Cycles are numbered as planned (cycle 2 ran first, because it needs no import). One row per cycle: **hear** (what the AI-played firm or client said, quoted from the claude.ai conversation), **change** (what we changed, with the file or commit), **measure** (the number before and after, read from the product, with where it was read).

| # | Date | Label | Firm | Heard (quoted) | Changed | Number before | Number after | Where the numbers come from |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | 2026-12-20 | Rehearsal with an AI-played client, not a pilot | Firm 2 (one-person practice), `mock_sample_2`, November 2026 | (your AI-played practitioner's feedback, pasted by you) | (decided from what is heard) | **3 of 3** planted problems caught (bank R01 −420.00, card R03 50.00, the 87.50 charge in the holding account asked about); signed by a self-confirmed reviewer with 2 open items; model calls $0.034713 | (cycle 3) | `cycle-2-run-1-2026-12-20.txt`; planted list in `product/src/sample/template.ts` |

## The two rehearsal firms

| Firm | Played by | Shape | Client |
| --- | --- | --- | --- |
| Rehearsal firm 1, "Rehearsal Firm 1 (CA & CPA practice, AI-played)", `svLFhXiXgKPBnPCMFUk8Hf7TjMLyeFFj` | AI, in the founder's claude.ai project "CA & CPA Practice Expert": the sponsor and the reviewer | An owner, a reviewer (confirmed by the owner), a preparer and a client contact, all made-up `ld-rehearsal-firm1-*@example.test` people | Copperleaf Supply, October 2026 (`../rehearsals/copperleaf/`), once the import exists; the two sample clients meanwhile |
| Rehearsal firm 2, "Rehearsal Firm 2 (one-person practice, AI-played)", `FDgWbztmT9fdpEUb1d6BfZwHcpZWaW58` | AI, made up | One made-up person (`ld-rehearsal-firm2-solo@example.test`) is owner, preparer and self-confirmed reviewer (step 24) | The two sample clients; which one cycle 2 uses is the founder's choice |

Both were made on production on 19 December 2026 through the normal invitation pages (`../production/rehearsal-firm-1-2026-12-19.txt`, `rehearsal-firm-2-2026-12-19.txt`) and marked `rehearsal` by the founder on 20 December 2026 (`../production/rehearsal-marks-2026-12-20.txt`). The cross-tenant suite uses them as its two tenants (`../production/cross-tenant-2026-12-19.txt`).
