# Commercial sensitivity checks

[Quarterly audit and corrections](AUDIT.md) · [26 paths](ThreeWay.csv) · [Cash access](CashAccess.csv). The existing revolver requires consent or replacement in this take-private. At least $131m of foreign cash must be usable to meet the opening reserve with no other funding.

[CommercialChecks.csv](CommercialChecks.csv) covers 35 increments across the slider. Python reconstructs the recurring sales mix from four historical quarters and calculates the EBITDA effect, exit EV, MOIC and annual return independently of the browser implementation. The 140 comparisons use absolute tolerance 0.000001. Both models use the same public inputs and illustrative pass-through assumption.

# Recruiter dashboard checks

[Independent calculations](InvestmentChecks.csv) derive the required common proceeds algebraically from the default 10% incentive pool and five-year return target. The Python debt schedule tests growth and margin thresholds on both sides, separately from JavaScript. These nine comparisons supplement the count below. The entry cap applies to all primary scenarios. Reverse multiple and EBITDA are diagnostic requirements with exit balance sheet held constant. Growth and margin tests recompute quarterly cash flows using a single-variable search and assume a monotone crossing. A blank indicates no bounded solution or an invalid denominator. The illustrative 100-day allocation and probabilities are sponsor hypotheses.

# Quarterly decision verification | December 22, 2026

**25,453 numerical comparisons passed**, plus separate financing tests. These are independent calculation paths produced by the same assistant. They cannot validate private assumptions or replace an external professional review.

|Evidence|Count|Comparison|
|---|---:|---|
|[Quarterly](QuarterVerification.csv)|18,064|Excel against JS for 13 settings, base and stress. Absolute tolerance 0.000001. Includes acquisition, PIK, options, tax and loss cases.|
|[Annual](Verification.csv)|7,014|Independent annual recomputation across 21 settings|
|[DCF](ValuationChecks.csv)|147|Standalone valuation|
|[Sensitivities](AxisVerification.csv)|228|Excel against app across 14 annual tables|

[Python frontier](GridVerification.csv) independently reproduces the best bid, borrowing and credit-only ceiling in all four default structures. The largest absolute price discrepancy is below $0.000000000001. With $820m senior debt the 20% return hurdle binds and stress recovery is 1.000257×. Credit alone allows $990m senior. The higher $1,080m mezzanine mix capacity produces a lower maximum price because funding costs consume equity returns.

A separate [finer scan](FineVerification.csv) tested $0.1m increments across all four structures to the leverage cap. The Python scan matched the local JavaScript refinements. Desktop Excel cleared $12.64 at $820.2m of debt and rejected $12.65 on both paths. These checks are included in the quarterly count. The full senior-only credit ceiling increased to $995.8m at that resolution.

The Excel closing gate rejected out-of-range pasted numbers in all 74 editable Inputs and Terms cells. Desktop PowerPoint opened both 28-slide export examples with 11 native charts each. The mobile app passed a 390px viewport check.

The rerun also passed Edge navigation, persistence, edited-case downloads, report parsing, PDF rendering, sources and uses, balance and distribution tests. Desktop Word and PowerPoint opened the current and edited examples. Arithmetic checks cover eleven historical transaction bridges. Synthetic SEC fixtures tested duplicate and amended facts, conflicting values, units, split disclosures, missing periods and invalid inputs. There were no production SEC export pairs to validate. See [release hashes](SHA256SUMS.txt).

## Earlier annual validation retained for reproducibility

# Independent calculation review
21 December 2026 | Atlas.xlsx | Educational case | Reject

This is a separate implementation by the same assistant. It provides computational evidence only. No independent person, lender, tax advisor or audit firm has signed off.

## Recalculation and scope

Run verify-all.ps1 in Windows PowerShell 7 with desktop Excel, Edge, Node, Playwright, JSZip and Python 3.10+. The matrix opens a read-only copy in a private Excel instance, applies custom inputs in memory and calls CalculateFullRebuild for each case. It checks worksheet errors, circularity and external workbook links. ExcelAudit.json records the actual outputs. Cases.json contains app outputs. independent.py imports neither model nor Excel code. It reconstructs operating results and financing from scenario inputs using direct formulas and intersects affine bid constraints for every $10m debt level. valuation_check.py discounts dated standalone cash flows and calculates the peer cost of capital separately.

[Verification.csv](Verification.csv) contains 7,014 scalar comparisons and [ValuationChecks.csv](ValuationChecks.csv) contains 147 additional checks. Both report expected, actual, absolute difference and a 0.000001 tolerance. Overlapping checks do not constitute independent observations. The 21 named scenarios include the default repeated as a base control.

|Measure|Expected|Excel|App|Result|
|---|---:|---:|---:|---|
|Reference IRR %|1.731149|1.731149|1.731149|Pass|
|Base multiple|1.089607|1.089607|1.089607|Pass|
|Stress multiple|0.445096|0.445096|0.445096|Pass|
|Standalone dilution proxy|22.234584|22.234584|22.234584|Pass|
|Sponsor operating DCF|25.533393|25.533393|25.533393|Pass|
|Annual bid|12.642162|12.642162|12.642162|Pass|
|Loan at winner|800|800|800|Pass|
|Annual debt limit|1060|1060|1060|Pass|

Quarterly recalculation by audit.py and quarter.js gives $1,040m. The workbook Seasonal tab tests the active loan and does not optimize quarterly capacity. Applying the preceding four quarter sales mix lowers second-quarter year-one stress coverage at $1,060m to 1.4974x. The $800m winner passes both. The $12.64 bid is a grid result using basic shares. Extended structures are not in the annual optimizer.

## Material corrections

The first differential run produced eight discrepancies. The app's minimum equity bound used gross borrowing instead of borrowing net of financing fees. Corrected to 0.98 times debt before applying the minimum contribution factor. The optimizer also checks interior feasibility and Excel verifies both sale bounds. No default return or bid change.

|Case|Old app bid|Corrected|Old loan|Corrected|
|---|---:|---:|---:|---:|
|Sales growth −1%|10.8544|11.0850|740|770|
|Sponsor floor 50%|9.6174|9.8102|460|480|
|No productivity gain|12.1514|12.2332|820|830|
|Nonmonotonic stress test|13.6182|13.9564|910|950|

The revised standalone case is $3.30 below the previous sponsor DCF. The methodologies differ in savings, dilution, D&A, timing and terminal reinvestment. Neither sets the bid. Book tax now releases $15m deferred tax annually, with no effect on cash or returns. Five reported annual balance sheets and cash movements reconcile. Twenty quarterly vendor cash flows and balances pass internal tests. Vendor quarterly EBIT totals $245m versus $243m standardized trailing and $120m reported. Use the separate $337m filing bridge. No favorable adjustment for the discrepancy.

## Additional tests

- capital.test.cjs checks 12 alternate cash flows, debt movements and periodic sponsor NPV. At 30% interest, $1100m senior, $150m available cash and a $10m revolver, the first quarter exhausts capacity. The next quarter charges drawn interest. An 18% contraction at 1x exit and $1200m debt produces a $569.94m maturity deficit and zero sponsor recovery.
- Edge exercises all tabs, edited assumptions and reload. At a 10% premium the downloaded Excel file returned 4.566732% in desktop Excel. PowerPoint opened the six-slide export and showed 4.57%. The default 28-slide presentation and 10-page Word memo opened and exported to PDF.
- Remaining scope is in OPEN_ISSUES.md. Passing these tests does not verify market data freshness, legal clearance, sponsor policies, every scenario combination or seller acceptance.
