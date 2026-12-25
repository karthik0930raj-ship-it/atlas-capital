## Grid resolution

The committee case uses $10m borrowing increments. The dashboard then searches $10m on either side of the winning loan in $0.1m steps for that structure. Python independently scans the full leverage range at this resolution for each of the four default structures. [Finer results](FineVerification.csv) distinguish credit capacity from the debt that maximizes price. The refined price is a sensitivity. The executive summary maintains the original grid convention.

# Integrated decision | December 21 market inputs

Use [Terms controls](QuarterlyAssumptions.csv) with shared [annual drivers](ASSUMPTION_REGISTER.csv). Quarterly rollover is zero. The annual roll and flat interest rate belong to the earlier case. At entry, 91.4m shares and a 2.9m award proxy at $39.975 cost $3,769.6425m. Add $96m refinancing, 2% transaction costs and 2% debt fees. Total uses equal $3,954.03535m. Equity value less $336m net cash gives $3,433.6425m enterprise value. The purchase allocation uses $209m net assets after removing old goodwill and the operating lease right and $600m incremental intangibles with a ten-year life and deferred tax. Goodwill absorbs the residual. Debt issuance fees reduce carrying debt and amortize with time and repayment. See [audit](AUDIT.md).

Allocate sales by trailing seasonal proportions. The 2023–25 median working capital timing uses $63m, $24m and $15m before releasing $102m in Q4, scaled to sales. Model 60% domestic earnings, 30% domestic EBITDA interest capacity, loss carryforwards and 80% loss offset caps. Tax pools and intangible allocations are illustrative. Retain $150m, draw revolving credit to cover shortfalls and sweep available current cash flow to revolver, senior, second lien and mezzanine in sequence. Check opening liquidity and leverage each quarter. Require leverage below 4× annual EBITDA and cash available for debt service above 1.5× interest plus scheduled principal over each complete trailing year.

Cap exit multiples at entry. Deduct disposal costs, release excess accessible cash, settle debt by priority and allocate common proceeds after incentive participation. Weight strategic, secondary and IPO MOIC at 30%, 50% and 20%. Underwrite base and stress separately. Any acquisition sponsor call enters the return calculation at the start of the acquisition year. The solver tests senior only, 20% second lien, 20% mezzanine and 15% second plus 10% mezzanine, using $10m debt increments and continuous prices.

## Annual reference model | December 18

# Model conventions

USD millions except per-share data. Reference close 18 December 2026, collected December 21 during trading. Ratios use trailing income, latest reported balance and vendor share counts, so dates differ. No FX conversion. Inputs in percentage points except dollar amounts and multiples. Seven annual periods start immediately after an assumed close. Year five is the modeled sale. Years six and seven show continued operation separately. No stub period.

## Screening

C-grade Stock Analysis tables retain issuer-specific fiscal cutoffs. The 20/15/15/15/10/10/10/5 weights apply to profitability, retention, cash generation, value, capacity, operational levers, feasibility and exit respectively. Grade operating margin times 300, adjusted FCF margin times 400, 1000 divided by EV/EBITDA, and 100 less 25 times net leverage. Clamp each to 0–100. Adjust FCF for compensation and the documented SAP payment. No favorable imputation or reweighting for missing retention, improvement, feasibility and exit evidence. Total attainable points 60 at defaults. Doubling value weight increases the influence of low multiples. Earnings enter value and capacity together, so cheap or cyclical earnings can dominate. Review fundability outside the score. Exclude signed or closed targets and withhold approval on unresolved status, consent, vote or funding. See Underwriting.md.

## Reported versus adjusted

primary.csv and FilingBridge show FY25 plus current nine months less prior nine months from TDC filings. Charge SBC in operating margins and never add it back in projection. The SAP gross gain sits below operations. Reverse only 121 of related fees in operating profit. Remove 326 net receipts when starting from cash flow. Vendor history reclassifies expenses and is unsuitable as reported GAAP. Annualized vendor EBIT 243 differs from four standardized quarters totaling 245. Neither is reported 120. Forecast D&A uses vendor 94/1674 for consistency with standardized EBIT. Filing D&A is 96. Vendor FCF omits a separate intangibles line. No tax gross-up, synergies, grant cancellations or debt tax shield in DCF.

## Acquisition and operations

Equity price uses basic shares. Transaction and financing costs each equal 2% of their own base and are expensed at close. Treat the entire 96 lease balance as settled at par with assets retained, subject to contract review. No acquired cash funds uses. Retain opening 432. Remove legacy goodwill 397 from net assets of 613. Add illustrative 600 finite-life intangible and 150 deferred tax liability, leaving 666. Residual consideration becomes goodwill. Opening noncash assets are 1603 − 432 − 397 + 600 + goodwill. Other liabilities are 990 − 96 + 150. Common equity equals common contributions less fees. Book tax equals cash tax less $15 annual DTL release. Release the liability on the ten-year book amortization schedule. Deduct the noncash credit in the operating cash bridge. Net asset movement equals investment plus working capital less depreciation and book amortization.

Base growth 2% approximates trailing ARR growth rounded up. Stress compounds a 5% annual decline and reduces EBITDA margin by three points immediately. A one-point base gain phases over three years. First-year cost 12. Both are hypotheses. Invest 5% of sales including replacement hardware. Change in working capital equals 5% of incremental revenue. Book amortization 60 annually is nondeductible. Cash interest on opening principal avoids circularity. All remaining free cash sweeps to debt until par. Shortfalls draw cash only. Check annual service, leverage and liquidity in years one through five.

The sponsor operating sensitivity discounts seven end-year unlevered flows at 11% with 1% perpetual growth. These are judgmental discount inputs. Add cash less reserve and assumed payoff to EV. Re-estimate capital costs before relying on the output.

## Bid and incentives

Exit multiple is capped at entry EV divided by 337 in both cases. Deduct 2% exit costs, debt and reserve and add cash. Floor common proceeds at zero. Pay 10% of positive profits only, fully vested, then split pro rata. Sponsor MOIC thus equals residual proceeds over total common. Five-year CAGR equals IRR absent distributions. A 3% rollover is hypothetical and exceeds reported insider ownership. With no rollover sponsor funding rises from 3199.47 to 3312.81. The per-dollar return and grid winner do not change.

Test loan amounts in $10m steps. Excel solves equity consideration P with common cost C = 1.02P + 96 − 0.98D. For return multiple M above one, required proceeds are C times [1 + (M − 1)/(1 − pool)]. Apply separately to the capped and uncapped sale values. Take the lowest upper bound satisfying credit and sponsor equity tests. JavaScript checks the lower funding bound, locates an interior maximum of the minimum scenario surplus if necessary and bisects the upper feasible boundary. Independent Python intersects affine bounds. See Evidence.md for the separate date-specific standalone valuation and replacement capital structure. The credit ceiling is independent of the sponsor loss test. At $12.6422 the implied equity value is $1155.49m, EV $819.49m, entry 2.43x and sponsor contribution $455.94m. Stress MOIC binds at 1.00x. The implied discount makes acceptance remote.

