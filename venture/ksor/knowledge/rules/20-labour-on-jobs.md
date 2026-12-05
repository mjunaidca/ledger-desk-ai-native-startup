---
type: Policy
generated: { by: "claude-code/fable-5.2", at: 2026-12-05T10:52:18Z }
title: "Labour on jobs"
description: "Charge wages and the employer's costs on them to jobs from the timesheets, keep hours with no job as unassigned labour, tie the total to the payroll report, and never guess a job."
status: stable
sources:
  - { id: case, resource: "https://quickbooks.intuit.com/learn-support/en-us/reports-and-accounting/allocating-labor-cost-of-business-owner-when-calculating-and/00/782843", title: "QuickBooks Community, public post, February 2021 (opened 5 Dec 2026)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-05T11:00:15Z }
---

**Rule.** Charge each employee's gross wages to jobs by the hours on their timesheet, at what the hours were paid. The overtime premium stays on the job worked during the overtime hours, unless the setup sheet says to spread it. Hours with no job, including travel, shop time, training, paid leave and holidays, go to unassigned labour, an overhead cost. Labour burden follows the wages: the employer's payroll taxes, workers' compensation and the other employer-paid costs on the payroll report are spread over jobs and unassigned labour in the same proportion as the wages, so a job carries its full labour cost. The setup sheet says what burden includes for this business; if it says wages only, or has no line, jobs are charged wages only and every job report says "wages only, burden not included". The total charged to jobs and to unassigned labour must equal the payroll report (rule 19). Never guess which job an hour belongs to; ask the owner. An owner paid through payroll is charged by timesheet like any employee. The unpaid hours of an owner who draws no wage are not a cost in the books: if the owner wants them on jobs, track the hours beside the job. The month-end report shows unassigned labour as a share of total wages.

**Real case.** In February 2021 the owner of a contracting business, who takes no wage, wanted the cost of their own hours to show on each job, to see how much of a job's profit was really their own labour; the workaround they tried showed 0.00 on the job report.[^case]

**Worked example (made-up numbers unless it says "from that case").** An installer paid $1,200 for a 40-hour week logs 30 hours on one install and 10 hours in the shop: $900 to that job, $300 to unassigned labour. Employer costs of $96 for the week follow the same split: $72 to the job and $24 to unassigned labour. The job carries $972.

**Why.** Labour is usually a job's biggest cost, and the wage alone understates it, because employer taxes and workers' compensation follow every hour. This is practice; no official source was opened for it.

**When to stop and ask.** Timesheets are missing or do not name jobs: the wages go to unassigned labour and the owner is asked. The setup sheet has no burden line. A job is for a government body and has wage-reporting terms.

*Written by Claude on 5 December 2026 and reworked the same day from several AI reviews that the founder shared and the CA finalist's one-line round 2 comments. Sources are official pages and public posts opened that day; every case link was opened again and its summary checked. Not from the committed expert, and not checked by a qualified professional. Real cases are as reported, not verified, with names left out. The CA finalist's round 2 comment on the first draft was "CHANGE: Include fully burdened labour in job costing."; the finalist has not seen this wording.*

[^case]: QuickBooks Community, public post, February 2021 (opened 5 Dec 2026) https://quickbooks.intuit.com/learn-support/en-us/reports-and-accounting/allocating-labor-cost-of-business-owner-when-calculating-and/00/782843
