# ATLAS Capital | Would you take Teradata private?

**Karthik Raj** · Independent, AI-assisted private equity case study · December 21, 2026 pricing snapshot

[Live dashboard](https://karthik0930raj-ship-it.github.io/atlas-capital/) · [One-page decision](current/Recommendation.pdf) · [Excel model](current/Atlas.xlsx) · [IC memo](current/Memo.pdf) · [Pitchbook](current/Committee.pdf)

**Pass at $39.975 per share.** The five-year sponsor case earns **1.86% IRR** against a 20% target. The downside returns **45 cents per dollar**. Even a purchase at the $31.98 reference close with no premium earns only 6.85%.

## The investment question

Does cloud growth represent profitable new demand or a shift away from existing products? Cloud ARR rose $67m, but subscription and maintenance ARR fell $45m. Quarterly recurring gross profit fell $11m. I would require matched customer contracts and hosting costs before underwriting a recovery. [Commercial evidence](Commercial.md)

|What changes the decision?|Result|
|---|---:|
|Offer with 2% annual growth and 100 bp margin expansion|1.86% IRR|
|Flat sales and margins with implementation costs|−1.08% IRR|
|Exit at the 10.19× acquisition multiple|5.79% IRR|
|Senior bid ceiling with exit capped at entry|$12.64/share|
|Senior bid ceiling allowing 8× base and 6× stress exits|$20.65/share|

The exit cap mechanically penalizes lower bids. Relaxing it raises the ceiling by $8.01, but leaves the sponsor well below the reference quote. These are sponsor constraints, not fair value estimates. [Committee challenge](IC_REVIEW.md) · [15 scenario tests](IC_tests.csv)

## Review in three minutes

1. Read the decision and inspect the [ARR and earnings bridge](Commercial.md).
2. Open **Integrated buyout** on the dashboard. Reduce accessible cash from $432m to $150m and test the funding plan. The incumbent facility requires consent or replacement.
3. Trace **Terms → CloseQ → QBase / QStress → QExit** in Excel. Inspect the incentive payment even when the sponsor misses its hurdle. [Walkthrough](RECRUITER.md)

[Editable slides](current/Committee.pptx) · [Word memo](current/Memo.docx) · [Interview guide](INTERVIEW_GUIDE.md) · [Résumé bullets](RESUME.md)

## Evidence and limits

This educational project screens six software companies and models one hypothetical transaction over 20 quarters. No approach, financing commitment, customer interview or investment performance is implied. AI assisted development, analysis and testing. The independent calculation refers to a separate implementation, without external audit assurance. The annual December 18 exercise and root-level reports are historical. Use **current/** for the five-year case.

[Model audit](AUDIT.md) · [Three-way reconciliation](ThreeWay.csv) · [Bid calculations](IndependentFrontier.csv) · [Remaining diligence](OPEN_ISSUES.md) · [Validation](VALIDATION_REPORT.md) · [Run instructions](START_HERE.md)

## Reproduce

Use Node 22 and Python 3.12. Install with `npm ci` and `python -m pip install -r requirements.txt`. Run `npm start` and visit http://127.0.0.1:8088. Rebuild browser exports with `npm run build`. Run `python replay.py` against saved Excel results or `python ic_review.py` for the committee sensitivities. Fresh desktop validation uses `./verify-all.ps1` on Windows with Office and Edge. The live dashboard exports custom Excel, PowerPoint, Word and PDF files in the browser.

[![Verify ATLAS](https://github.com/karthik0930raj-ship-it/atlas-capital/actions/workflows/check.yml/badge.svg)](https://github.com/karthik0930raj-ship-it/atlas-capital/actions/workflows/check.yml)
