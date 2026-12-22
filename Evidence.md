> Earlier reference material. For the updated quarterly decision use [the current case](README.md).

# Investment committee evidence update
18 December 2026 valuation, collected 21 December during the next US session. Amounts in USD millions unless indicated.

## What changes the decision

The 11% standalone case produces $22.23 using a dilution sensitivity and $22.94 on issued shares. At the observed $33.07 close, holding other inputs constant requires either 10.60% annual sales growth or a 28.05% EBITDA margin. Trailing normalized margin is 20.13%. These are separate break-even paths. One cannot infer management plans from them.

The strongest contrary evidence is the 7.92% discount-rate cross-check. It raises the proxy value to $30.97. The observed [Treasury rate](https://fred.stlouisfed.org/series/DGS10) was 4.90% on December 16. Unlever each of the five alternatives' five-year vendor betas using gross debt including leases and a 25% tax assumption. Relever the median at 20% debt weight. Add an assumed 5% ERP times that beta to Treasury and weight after-tax 9% borrowing cost at 20%. Peer equity betas are low and backward looking. Cash balances, leases and capital structure differ. No separate illiquidity premium has been empirically established. The 11% policy sensitivity exceeds the cross-check by 308 bp and should not be mistaken for an observed WACC. Even the lower discount rate misses a premium bid.

Standalone explicitly excludes the $12 implementation charge and all sponsor margin improvements. Forecast the 13-day stub at trailing economics, then seven full years at 2% growth and flat normalized operating margin. Depreciation uses $96 filed D&A over $1,674 revenue. Discount by actual days divided by 365. The midyear option moves explicit flows only, producing $22.78. At 15% terminal ROIC and 1% growth, reinvest 6.67% of forward NOPAT. Terminal PV represents 49.13% of $1,910.72 enterprise value. The implied terminal multiple is 5.06x. An 8x exit gives $28.03. Equity equals enterprise value plus $432 cash less $96 assumed payoff and $150 reserve. The previous $25.53 basic-share result remains a sponsor operating sensitivity.

## Ownership and feasibility

Use annual proxies as dated ownership snapshots. Holdings may incorporate options, deferred securities or old 13Gs. Do not sum disclosures across different bases. All issuer URLs and security identifiers appear in SOURCE_REGISTER.csv.

|Issuer|2026 proxy evidence|Control diligence|
|---|---|---|
|Dropbox|Andrew Houston held 82.40% of votes|Require founder alignment and class conversion analysis before incurring fees.|
|Box|May 1 Class A base 138.53m. Officers and directors 4.0%, BlackRock 16.9%|Review preferred rights including any subsequent conversion and transfer terms.|
|Progress|Executive officers and directors 4.1%|Debt and consent analysis takes priority over rollover.|
|Qualys|April 14 group held 255,155, under 1%. BlackRock 14.4%, Vanguard 11.8%|No basis for a large insider-funded rollover.|
|Teradata|March 10 group below 1% on 94.65m shares. October 23 outstanding 91.4m|Use issued shares for the reference case, run award sensitivity and insist on a holder-level vote file.|
|Paycom|March 11 group 13.2%, including Chad Richison 12.4%. BlackRock 7.7% from an older filing|Refresh 13D amendments and avoid adding founder and group stakes.|

The [September 10-Q](https://www.sec.gov/Archives/edgar/data/816761/000162828026071377/tdc-20260930.htm) shows quarterly weighted basic shares of 92.6m and 2.9m of incremental awards. The 95.5m diluted average is not closing capitalization. Applying the 2.9m increment to October's issued shares gives 94.3m. It adds $119.88m of consideration at reference and cuts equivalent annual bid per share to about $12.25. The disclosed insider group cannot supply a 3% rollover by itself. Use $3,312.81m sponsor capital for a fully backstopped reference case. Final proceeds depend on strike, vesting, replacement awards and tax withholding. Do not treat this as a definitive diluted cap table.

## Contract and credit evidence

The June 24 [credit agreement](https://www.sec.gov/Archives/edgar/data/816761/000114036126026267/ef20076708_ex10-1.htm) defines a control change to include acquisition of more than 35% of ordinary voting power, subject to exceptions. Article VII clause (m) treats a change as a default. A buyout must address termination, waivers, letters of credit and replacement liquidity before close. The unused $400m revolver matures June 24, 2031. The September filing shows 100–150 bp SOFR-based margins for the incumbent facility. The [December 17 SOFR](https://fred.stlouisfed.org/series/SOFR) observation is 4.17%. The 9% modeled fixed rate sits 483 bp above that overnight observation. This comparison is not a term quote, hedge or executable spread. All junior rates and fees are illustrative.

The app's Structures tab tests a separate replacement revolver, mandatory principal, senior, second lien and mezzanine repayment priority, PIK accrual, unused line fees and cash interest on opening draws. Any shortfall is flagged, and negative available cash terminates the projection as unfunded. Quarterly results differ from annual year-end sweeps. The 30% interest limitation uses positive EBITDA as a simplified ATI proxy and carries unused disallowed interest forward. The [IRS section 163(j) guidance](https://www.irs.gov/newsroom/questions-and-answers-about-the-limitation-on-the-deduction-for-business-interest-expense) describes the actual calculation. No benefit is credited for NOLs. Obtain a jurisdictional tax schedule before use. The main model releases $15m of deferred tax annually on book amortization at the purchase-date 25% rate. This raises annual book earnings by $15m and reduces liabilities by the same amount without changing cash returns.

## Commercial diligence and transactions

The filing shows $1,997 of unsatisfied obligations, $1,305 due in year one and $692 later. First-year contracted amounts equal 78% of trailing sales, a scale comparison only. Renewal timing, usage and contract scope differ from reported revenue. Do not add obligations to ARR. Test whether account-level capacity expansion can replace foregone legacy spend.

[Precedents.csv](Precedents.csv) transcribes eleven selected software transactions from the [Smartsheet merger proxy, Qatalyst analysis](https://www.sec.gov/Archives/edgar/data/1366561/000162828024044846/smartsheetdefm14a1142024.htm). The median NTM revenue multiple is 5.8x and the observed range is 2.6–9.9x. The median of ten available NTM EBITDA multiples is 25.7x. Missing HashiCorp EBITDA is excluded. These forward measures include buyer control economics, different growth rates and forecast definitions. Contrast Software AG and Alteryx with strategic purchases such as Splunk. No direct premium or LTM valuation is inferred. The underlying signed deals require separate security, financing and announcement-price bridges.

## Illustrative acquisition experiment

[Dataedo](https://dataedo.com/blog/dataedo-9-documentation-of-mongodb-teradata-and-vertica) offers database documentation with Teradata support. Assess cross-sell into governed migrations and the risk that a single-vendor owner impairs platform neutrality. [SQLines](https://www.sqlines.com/case-studies) offers migration tools and services. Test whether automated conversion wins inbound workloads or accelerates outbound churn. These are product leads. Ownership, acquisition availability, revenue, profit and price remain unknown.

The optional Structures screen uses a hypothetical business only. Set addYear to 2. At $60 cost, $20 revenue and $4 EBITDA, finance $20 with debt and $40 with new common. Charge $4 integration, ramp $1 savings and $2 incremental sales at 50% margin over two years. Allocate $5 tangible net assets and $15 identifiable intangibles with $3.75 DTL, leaving $43.75 goodwill. The quarterly reference return falls from 1.82% to 1.77%. Entry is too expensive to justify relying on this strategy. The overlay assumes quarterly capital calls at period start and pro rata common ownership. It does not consolidate a separate target balance sheet or provide tax basis diligence.
