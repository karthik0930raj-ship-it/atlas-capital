# ATLAS Capital | Teradata

[Karthik Raj](https://github.com/karthik0930raj-ship-it) · Private equity case study

**[Open the live dashboard](https://karthik0930raj-ship-it.github.io/atlas-capital/)** · No installation required. Edit assumptions in your browser and use Downloads → Export your scenario for a custom Excel workbook, PowerPoint deck, Word memo or PDF memo. All four run in your browser.

[![Verify ATLAS](https://github.com/karthik0930raj-ship-it/atlas-capital/actions/workflows/check.yml/badge.svg)](https://github.com/karthik0930raj-ship-it/atlas-capital/actions/workflows/check.yml)

[Independent financial audit](AUDIT.md) · [Excel reconciliation](ThreeWay.csv) · [Liquidity tests](CashAccess.csv) · [Recruiter walkthrough](RECRUITER.md) · [Voting and awards](Ownership.md) · [Financing evidence](PrecedentReview.md)

**Reject the hypothetical take-private.** At a 25% premium to the December 21, 2026 close of $31.98, the offer costs $39.975 per share. The sponsor earns 1.86% annually over five years and loses more than half its capital in the downside. Even a zero-premium purchase exceeds the modeled ceiling.

[Decision](current/Recommendation.pdf) · [Memo](current/Memo.pdf) · [Excel](current/Atlas.xlsx) · [Slides](current/Committee.pptx) · [Setup](START_HERE.md) · [Verification](VALIDATION_REPORT.md) · [Exceptions](OPEN_ISSUES.md)

|USD millions except per share and returns|Proposed case|Best bid on $10m grid|
|---|---:|---:|
|Price|39.975|12.63923|
|Senior debt|650|820|
|Sponsor check|3,304.04|508.12|
|Base MOIC|1.097×|2.488×|
|Downside MOIC|0.454×|1.0003×|

The standard $10m debt grid supports **$12.63** per share. A [finer $0.1m grid](FineVerification.csv) supports **$12.64** with $820.2m of senior debt. At that bid, 20.0023% base IRR and 1.00003× stress recovery leave almost no margin for error. No financing, rollover or offer is committed. The [December 18 standalone DCF](Evidence.md) is a separate valuation reference. See [commercial evidence](Commercial.md) and [model definitions](MODEL_METHODOLOGY.md).

![Local investment committee screen](dashboard.png)

## Try the investment decision

Open **Business** and move recurring gross margin from −170 to +170 basis points. Apply the tested margin to update the live deal and exports. A full recovery raises the default IRR to only 3.36%. [Commercial analysis](Commercial.md) explains why the $67m cloud ARR increase coexists with an $11m fall in recurring gross profit.

## What would justify the offer?

The model attributes $545.69m of enterprise value to improved operations and loses $854.87m to multiple contraction. At fixed exit cash and debt, meeting the hurdle requires 21.35× EBITDA versus a 10.19× entry cap. Alternatively, growth alone would have to reach 21.86% annually in the recomputed base case. See [independent checks](InvestmentChecks.csv).

Follow Overview → Business → Returns to review the decision, first 100 days, equity waterfall and reverse underwriting. The historical annual comparison is under Downloads. The original workbook retains that case for reproducibility.

## Run the project

Open index.html for the static dashboard. For local development use Node 22+, Python 3.11+, npm ci, python -m pip install -r requirements.txt and npm start. Browse to http://127.0.0.1:8088. Rebuild the hosted export bundle with npm run build after editing browser.mjs or report.cjs. Run python replay.py to reproduce calculations against saved Excel results. Full desktop checks require Windows, Edge and Office.

This AI-assisted independent educational case has no institutional affiliation. Use the current folder for committee materials. Root-level reports and annual examples preserve the December 18 case. Source redistribution requires review.



