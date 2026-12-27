# Codex review of step 10 (10 December 2026)

Run by Claude from the shell at my request, read-only (`codex exec -s read-only`), on the working tree including uncommitted changes. Codex's report is below, unchanged except that its scores are removed and local file paths are shortened. Fixes made after it are listed in this step's `NOTES.md`.

---

**[score removed] — fail. Pass mark: 7.**

I graded the working tree, including uncommitted changes. Those changes incur no deduction. No files were edited. No deduction is for missing customer interviews: this step requires desk research.

| Rubric part | Score | Reason |
|---|---:|---|
| Real evidence | [score removed] | Traceable public research exists, but several claims exceed their sources or retain information the link check rejected. |
| Builds what the step asks | [score removed] | All six sections exist. Competitor coverage, platform research and the expansion path remain incomplete. |
| Tested and measured | [score removed] | The “every claim has a working, supporting source” test fails. The rubric explicitly says a failed test outweighs other work in this category. |
| Honest reasoning | [score removed] | Assumptions and AI authorship are disclosed, but the conclusions about market capacity, profitability and buyer behaviour exceed the evidence. |
| Safety, privacy and spend | [score removed] | No violation found in the reviewed material. This step has no deployed system requiring isolation or replay tests. |
| NOTES | [score removed] | Founder-authored choices, a deviations paragraph, reflection and “what I would do differently” are present, alongside labelled AI summaries. |
| **Total** | **[score removed]** | **Fail** |

The main arithmetic checks out: the Census additions, market multiplications, valuation calculations and rounded-up customer requirements. The problems are chiefly unsupported inputs, inconsistent verification labels and conclusions that the calculations do not establish.

**Problems and what each fix requires**

“Edit” below means the existing files contain enough information to correct or qualify the statement. “Web” means a source must be opened and checked. “Founder” means their own words or decision are needed.

1. **The headline is a scenario, not a defended obtainable market.**  
   [market.md:146](venture/docs/market.md:146): “**1% is the low end**”.  
   Nothing establishes 1% as a lower bound. Applying it to a count that includes plumbing-only businesses and duplicate company sites does not establish 33 reachable HVAC customers. The caveats acknowledge this, but the headline still presents $118,800 as the SOM. This misses the smallest-*defensible*-number checklist item.  
   **Fix: Edit** to distinguish a planning scenario from an evidenced estimate; **Web** for a better eligible-buyer count. Interviews are not required to acknowledge this limitation.

2. **The practice SAM depends on an unsupported filter.**  
   [market.md:154](venture/docs/market.md:154): “**20% have 5 or more trades clients: a guess with no source**”.  
   This drives both the $40.3 million SAM and $402,000 SOM. The 75% non-offshoring factor also comes from firms of all sizes, not specifically the target small practices. Disclosure prevents this being fabricated evidence; it does not make the estimate sourced.  
   **Fix: Edit** to show sensitivity scenarios using the already-mentioned 5%, 20% and 40%; **Web** to substantiate the target-segment filters.

3. **Market capacity is confused with achievable market share.**  
   [market.md:201](venture/docs/market.md:201): “**One market can't carry the target.**”  
   The table shows 321 required customers against 3,278 counted sites. The target fits numerically within that proxy market; what is unsupported is winning roughly 10% within a year, versus the assumed 1% over three years. Those are different conclusions.  
   **Fix: Edit.** Say the target exceeds the current acquisition assumptions, while the actual eligible market remains uncertain.

4. **The expansion path is unfinished and changes the buyer.**  
   [market.md:211](venture/docs/market.md:211): “**Not sized**”.  
   Step 10 asks for two or three adjacent markets sized bottom-up when expansion is needed. One candidate has no size, the practice candidate depends on B4, and only the first expansion is chosen. Furthermore, line 209 calls “HVAC and plumbing firms” the “same buyer”; the stated beachhead is HVAC owners. A statistical category has silently become a broader target customer. Deferring completion to step 49 does not satisfy step 10.  
   **Fix: Founder** chooses the actual expansion markets; **Web** supplies missing sizing evidence.

5. **Price verification contradicts itself.**  
   [market.md:125](venture/docs/market.md:125): “**a price with no working source since 5 Dec 2026, see A1**”.  
   A1 at line 143 explicitly identifies a working Wishup source. The TAM row also calls A1 “unverified” without separating an observed asking price from unverified willingness to pay.  
   **Fix: Edit.** Distinguish the seller’s advertised price, Ledger Desk’s planning price and actual buyer spending.

6. **The confirmed US count is still labelled unverified elsewhere.**  
   [market.md:191](venture/docs/market.md:191): “**the 33,735 count, which is unverified**”.  
   Line 133 records its successful recheck with the corrected Census URL. The expansion row at line 209 repeats the obsolete status.  
   **Fix: Edit.** Carry the correction through dependent sections while retaining the count’s scope limitations.

7. **Wishup’s exact quoted price needs reconciliation.**  
   [market.md:36](venture/docs/market.md:36): “**starts at $300 per month**”.  
   The [Wishup page returned during this review](https://www.wishup.co/industry/professional-services/bookkeeping-services-for-hvac-businesses) says $299. The web tool reports an older crawl, whereas NOTES records a later browser capture showing $300. That is conflicting evidence, not proof the founder fabricated the quote. A rounded $300 planning assumption is reasonable; an exact quotation needs the dated evidence to match.  
   **Fix: Web** and compare the recorded screenshot. Label rounding explicitly if retained.

8. **Rejected competitor prices survive as factual conclusions.**  
   [decision-log.md:253](venture/docs/decision-log.md:253): “**already sell at about $300 a month (Housecall Pro, QuickBooks Live, Wishup)**”.  
   [founder-journey.md:215](venture/docs/founder-journey.md:215) repeats it. The link check rejected the Housecall Pro and QuickBooks Live price sources. These historical statements need a correction annotation; the later Wishup result does not verify the other two.  
   **Fix: Edit.** **Web** only if retaining those vendors’ specific prices.

9. **The “free” rival claim is unsupported, including inside the sales role-play.**  
   [market.md:180](venture/docs/market.md:180): “**the rival we plan against is free to the owner**”.  
   Line 44 instead says a Claude plan is required and no package price is stated. Line 101 adds “no data leaving QuickBooks” and “at no extra cost”; line 94 promises “two clicks”. The cited announcements do not establish those claims. [Intuit’s announcement](https://investors.intuit.com/news-events/press-releases/detail/1258/intuit-introduces-ground-breaking-virtual-team-of-ai-agents-to-fuel-growth-for-businesses) explicitly qualifies feature availability and possible additional fees. A fictional salesperson’s voice does not exempt factual assertions from sourcing.  
   **Fix: Edit** to remove unsupported absolutes; **Web** for actual plan, fee and data-handling terms.

10. **The complaint synthesis contradicts the reviews.**  
    [market.md:119](venture/docs/market.md:119): “**not about price**”.  
    The same file lists duplicate charges and per-client pricing concerns. I opened [G2’s Double reviews](https://www.g2.com/products/double-double/reviews): the complaint about paying per client after reaching 50-plus clients is present. It should not be treated as invented. But it directly defeats “not about price.”  
    **Fix: Edit.** Describe accountability as one theme alongside cost and integration problems; update the old “not seen” qualification.

11. **Offshore commentary is presented as customer-review evidence.**  
    [market.md:116](venture/docs/market.md:116): “**sponsored article by an offshoring consultancy**”.  
    The two offshore rows are industry commentary and survey reporting, not identified customer reviews of QX or another selected offshore provider. They can support risks, but do not fulfil the requested review search for each top rival.  
    **Fix: Edit** to separate commentary from customer complaints; **Web** to find actual reviews or record that none were found.

12. **The four-tier map does not give the required information for every rival.**  
    [market.md:35](venture/docs/market.md:35): “**Quote tool**”.  
    Steph’s Books and Wishup have descriptions and prices but no explicit strongest case for beating Ledger Desk. Several indirect entries have the same omission. Tier 3 lacks charging information for companies such as BILL and Xero; tier 4 omits it for Digits, Puzzle and Truewind without consistently stating “not confirmed.” Six sales pitches do not satisfy the checklist’s strongest case **for each** competitor.  
    **Fix: Edit** for reasoned strongest-case statements, clearly marked as inference; **Web** for missing commercial facts.

13. **Platform research is incomplete, and one connector claim has no source.**  
    [market.md:83](venture/docs/market.md:83): “**Find Intuit's current app-listing page before step 17**”.  
    This is a step 10 requirement. QuickBooks’ API and marketplace remain unverified; ServiceTitan’s row gives marketplace terms but no API source. Line 84’s claim that its Claude connectors are third-party rather than official has no supporting connector links.  
    **Fix: Web.** Record API capabilities and marketplace access separately; source or qualify the connector claim.

14. **The founder’s verdict asserts profitability without evidence.**  
    [market.md:217](venture/docs/market.md:217): “**We have seen it's doable and profitable**”.  
    The file contains revenue scenarios, not a cost or profit calculation. Its own opposing case correctly identifies the unresolved human-review cost. The verdict is genuinely attributed to the founder, but attribution does not make its reasoning supported. Similarly, [founder-journey.md:225](venture/docs/founder-journey.md:225) says the founder “found” that nobody would pay for AI alone; that is a belief, not a finding from buyers.  
    **Fix: Founder** rewrites the verdict as their judgement under stated uncertainty; **Edit** the AI journey summary.

15. **The source-check checklist is not complete.**  
    [link-check.md:7](step-10-market-and-competitors/link-check.md:7): “**each page opened in my Chrome (by Claude, at my request)**”.  
    This documents an AI-assisted check, not the founder personally checking each claim as the README requires. The founder’s recorded statements only say the links work. Later additions—the small-business plugin, cash-flow planner and financial-services repository—also lack entries in this check log. Opening a page is not the same as verifying its claims.  
    **Fix: Web + Founder.** Complete and personally confirm the claim-level checks; update the log to cover the current file.

16. **One founder-authored field remains empty.**  
    [founder-journey.md:227](venture/docs/founder-journey.md:227): “**In my words:**”.  
    Nothing follows. The surrounding account is explicitly Claude’s. This is an unfinished founder field, although it is not itself an explicit step 10 submission-checklist requirement, so I have not deducted a separate point for it.  
    **Fix: Founder.**

**Checklist qualifications**

The `venture/docs/competitors/` directory is empty. I have not penalized that: step 10 specifies `market.md` as the deliverable, not separate teardown files.

The practice record says 7/10. The current README contains twelve questions, but its checklist still explicitly asks for ten. That inconsistency belongs to the academy instructions; I have not penalized the founder for following the ten-question checklist.

**The three most valuable fixes, in order**

1. **Repair the evidence chain.** Resolve unsupported competitor claims, complete API/marketplace research, and make the current market file, link check and summaries agree.
2. **Rebuild the sizing conclusion.** Separate sourced counts from eligibility assumptions and acquisition scenarios; correct the market-capacity conclusion and complete the chosen expansion path.
3. **Have the founder restate the verdict.** Explain what the evidence supports, what remains assumed and why they still choose this direction. Fill the empty journey line themselves.

Files read: **9 unique; 7 task files referenced from memory during assessment.**
