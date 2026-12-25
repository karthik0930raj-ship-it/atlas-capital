# Teradata | Decline before submitting an indication of interest

**Do not authorize a bid or paid diligence at the reference price.** This is a December 2026 educational screen. No seller outreach, customer interviews, lender quotes or firm feedback occurred. Dollar amounts are millions unless per share.

## The strongest case for buying it

Recurring sales are 90% of Q3 revenue. The company sells database infrastructure that may be expensive to replace. Public cloud ARR grew $67m and the legacy term loan was repaid. A sponsor might believe migration protects customers and better capacity purchasing raises margins. That thesis needs two things the public record does not establish — higher gross profit on the same workloads and enough improvement to compensate for the purchase price.

The [September 10-Q](https://www.sec.gov/Archives/edgar/data/816761/000162828026071377/tdc-20260930.htm) shows total ARR growth of only $22m on $1,490m, about 1.5%. Subscription and maintenance contracted by $45m. That is a net category change, not a measured churn rate. Q3 recurring gross profit declined $11m to $239m. Neither 90% recurring revenue nor contracted backlog establishes retention. Do not add backlog to ARR. See the [commercial bridge](Commercial.md).

## Questions that could kill the deal

These are hypothetical interviewer lenses. The firms did not review this project. The questions do not represent their internal policies or investment criteria.

|Illustrative interviewer|Challenge|What the evidence supports|
|---|---|---|
|KKR|Why spend time on a control bid when even the market price fails?|A 25% premium takes the reference quote to $39.975. It is a test, not a seller expectation. At no premium IRR is only 6.85%. The [deal sample](PrecedentReview.md) mixes unaffected closes and VWAPs. Do not use its median to set an offer.|
|Blackstone|How do we exit a mature business without relying on recovery in market multiples?|At $39.975, selling at the 10.19× entry multiple earns only 5.79%. At 6× the return falls to −2.62%. No buyer commitments or IPO valuation evidence support the illustrative probability weights.|
|Vista Equity Partners|Is the cloud transition profitable after credits and parallel hosting?|Ask for matched contracts, actual compute bills and post-migration support costs. Freeze migration incentives where cohort gross profit declines. Aggregate ARR cannot establish expansion.|
|Thoma Bravo|Who can deliver the 100 bp improvement and why would customers accept repricing?|Separate the operations pilot from the commercial pilot. Reject the uplift until matched renewals show stable retention. Flat revenue with no margin gain and the implementation spend produces −1.08% IRR.|
|Apollo|What happens before exit if cash is offshore and the revolver disappears?|The [credit agreement](https://www.sec.gov/Archives/edgar/data/816761/000114036126026267/ef20076708_ex10-1.htm) makes the modeled change of control a default event. Replace or amend it. A $100m replacement is uncommitted. The combined shock fails service coverage in quarter four.|
|Bain Capital|What would change the conclusion and who is accountable?|Require a price reset, verified cash mobility, matched customer economics and signed lending terms. A better margin story alone does not close the gap. Management can collect $35.53m while sponsor IRR is 1.86%. Renegotiate alignment.|

## Is the $12.64 bid ceiling an artifact?

Partly. Entry EV equals price × 94.3 less $336m. At $12.64 it is $855.95m, or 2.54× EBITDA. Capping exit at entry forces both the 8× base and 6× downside exit down to 2.54×. The same business is assumed to command less at exit solely because the sponsor paid less. This is a conservative policy, not an appraisal.

|Senior-only policy|Best loan|Highest whole-cent price|Interpretation|
|---|---:|---:|---|
|No expansion|$820.2m|$12.64|20.0023% base IRR and 1.000028× downside leave effectively zero cushion.|
|Fixed 8× base and 6× downside|$784.7m|$20.65|Allows material multiple expansion. Even this optimistic alternative is 35.4% below $31.98.|

[Independent calculation](ic_review.py) evaluates 13,480 senior loan amounts, keeping cash, operating paths, sale costs, sponsor minimum, covenants, 20% base hurdle and 1× downside recovery constant. For fixed exits, maximum initial sponsor capital is the lower of stress common proceeds and base common proceeds divided by 1 + (1.20⁵ − 1) / 0.90. Solve for price after closing fees and debt. The second test is a sensitivity only. Neither result establishes a price shareholders would accept. The policy grid in the dashboard remains capped.

## Financing, incentives and downside protection

- Raising debt from $650m to $990m reduces the sponsor check by $333.2m but cuts IRR to 1.38%. Downside coverage falls from 2.30× to 1.51×. A 9% borrowing cost is expensive relative to these returns. The 4× debt test uses forecast annual EBITDA, not a lender-defined historical covenant.
- A combined shock uses −8% annual stress growth, −500 bp margin, 5× exit, 12% senior cost, 7% investment intensity and $150m usable opening cash. Minimum coverage is 0.87×, ending debt $585.64m and stress recovery 0.070×. Treat that recovery as an uninterrupted-operation illustration. No cure, default interest, restructuring or enforcement waterfall is modeled. A cash floor alone does not protect lenders.
- $150m accessible cash at the original $12.64 bid and $820.2m loan cuts returns to 14.21% and 0.341×. The original ceiling is unusable without confirming cash movement. Inaccessible funds are assumed unavailable through sale, so recovery could improve if later released.
- The base waterfall pays a 10% pool on gains above invested capital with full vesting and no rollover. A 15% pool pays $53.30m. Eliminating it raises IRR to only 2.06%. Negotiate time vesting and a performance tranche above a sponsor hurdle with customer retention gates. Neither this alternative nor a personal cash commitment is agreed. Separate employee award settlement from new incentives.
- The forecast assumes cash compensation economics for ongoing stock pay. It keeps $125m of trailing stock compensation in cost. Do not add it back while ignoring replacement compensation. The $121m litigation adjustment and $326m operating cash adjustment are different accounting items. Neither supports recurring growth.

## Spending authority and commercial tests

|Owner and timing|Budget|Required proof before further spend|
|---|---:|---|
|CTO, days 1–30|$2m|Reconcile invoices, credits and workload IDs. Establish baseline gross profit after dual running.|
|Operations, days 31–60|$4m|Verify 35 bp of margin on matched workloads with stable latency and availability. Check unused capacity commitments.|
|Sales lead, days 61–100|$6m|Support a further 65 bp by year three on signed renewals after discounts, support and losses. Stop if retained gross profit deteriorates.|

The targets imply $5.86m and $10.88m on trailing sales. They are hypotheses, included once in base earnings. The $12m base spend is expensed in year one. Stress assumes cancellation before spending. A failed rollout after spending would be worse. Without evidence, use the flat operating sensitivity for the initial decision. Even a favorable 2% sales forecast after years of contraction and the full margin plan fail. Avoid counting the dashboard's separate gross-margin sensitivity as a second program.

## Model and document review

[Workbook](current/Atlas.xlsx) → CloseQ B13:B14 (sponsor and residual goodwill), QBase G2/M2/O2/AA2/AS2 (operating profit proxy, interest, deductible interest, sweep and leverage), QStress equivalents and QExit B4/B11/B14/B17 plus column C (sale, incentive, MOIC and decision). The sweep is limited to current cash generation after debt service. Existing surplus cash is not automatically applied to debt. Exit distributes excess accessible cash after the reserve. Fair-value allocation, tax pools and fees remain underwriting approximations. The [audit](AUDIT.md) explains the accounting changes.

Read [memo](current/Memo.pdf) sections 1, 6, 8 and 10 beside [slides](current/Committee.pdf) 2, 4, 13, 17–18 and 21–28. The deck and memo draw from the same reporting code. Agreement across them establishes consistency only. The separate [scenario table](IC_tests.csv) tests 15 cases against the application. Cash-flow assumptions remain the central weakness.

**Recruiting judgment.** Useful evidence of financial modeling and willingness to decline a deal. Limited evidence of sourcing, negotiating terms, customer diligence or implementing operational changes. The strongest interview demonstration is rebuilding one return and explaining the exit-cap bias without opening the dashboard.
