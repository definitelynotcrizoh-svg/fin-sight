# First-year project guide

## Project question

How can an accessible web application turn published financial statements from Vietnamese companies into understandable, traceable comparisons?

## What you should understand before presenting

1. **HTML:** the page shell in `index.html` and the HTML templates in `src/app.js`.
2. **CSS:** how grid layouts become single-column layouts on smaller screens.
3. **JavaScript data:** each company has a September filing. A separate array stores any annual history.
4. **Functions:** `interimRows()` selects Q3 or nine-month amounts. `analyze()` selects an annual record. Both use `metrics()`.
5. **Events:** selecting a company/year triggers new rendering.
6. **Data quality:** financial definitions and source provenance matter as much as formulas.
7. **Testing:** check expected outputs and difficult cases without needing a browser.
8. **Git:** commit a small, reviewed change; use a branch and pull request for a new feature.
9. **Build step:** `node scripts/build.mjs` combines the source and JSON into `bundle.js`, so opening the HTML directly works without module or fetch restrictions.
10. **Motion:** `src/motion.js` turns the DCF result into the opening story, `src/blocks.js` builds it from 3D blocks, `src/particles.js` draws the closing scene and `src/effects.js` holds the shared animation. The figures come from `src/finance.js`, so the animation never sets a number.
11. **Valuation:** `src/valuation.js` turns each company's filed figures in `data/valuation.json` into starting assumptions, using one set of rules. `src/finance.js` then discounts the cash flows, subtracts claims and divides by shares.
12. **Two languages:** `src/language.js` holds the current language, the word list and date names. `say()` picks between two sentences and `tell()` looks up a label. English names stay as keys in the code.
13. **Backtest:** `scripts/backtest.mjs` runs the valuation rules on past filings. [The write-up](BACKTEST.md) explains why the result does not support picking stocks with the model.

## Five-minute demo

- Scroll the opening scene. Explain why year five shrinks more than year one, and why most of the value comes from the terminal value.
- Open DCF valuation, drag the cost of capital and explain why the total moves the other way.
- Explain the question and why you chose the Vietnamese market.
- Open Compare and select 9M 2026. Search for VCB and open Financials. Switch from nine-month earnings to Q3 and explain why those figures cannot be added together.
- Open Balance Sheet. Explain why assets use a date while profit covers a period. Show the original PDF page.
- Open Valuations, find a company far from its price and explain which assumption causes the gap.
- Open Valuation for a bank, set both returns on equity to the required return and explain why the value equals equity today.
- Filter the screener to Banking. Explain why a bank's interest income differs from a manufacturer's sales.
- Search for FPT. Explain the change in consolidation scope, then select Annual archive and follow FY2025 net revenue to PDF page 12.
- In Ratios, select 28.27% for return on equity. Trace net profit and both equity balances.
- In Screener, select FY2025 and set a 15% minimum net margin. Only FPT passes among the three archive companies.
- In Modeling, change the growth assumption and explain why a scenario differs from management guidance.
- Show the formula for ROE and explain why average equity is used.
- Compare FPT, VNM and HPG; explain why different sectors limit direct rankings.
- Open a source report and locate a financial-statement line.
- Choose 2023 and explain why some ratios are unavailable without 2022 data.
- Export CSV, then run `npm test` in a terminal.
- Describe the historical-data limit and the next feature you intend to implement.

## Suggested report structure

Problem and intended users; requirements; source selection; data model; application design; financial formulas; implementation; test results; limitations; reflection and future work. Include your own screenshots and explain the choices you can defend. Follow your university’s rules on acknowledging AI assistance.

## Achievable next milestones

| Milestone | What you learn | Completion criterion |
| --- | --- | --- |
| Extend the archive | Reading reports and JSON | Add a fourth issuer's annual figures and check every source link |
| Add 2022 | Comparative data and averages | FY2023 growth/ROA/ROE become available |
| Same-industry peers | Analytical comparability | Add the median of an industry to the screener |
| Backend service | Python, HTTP and SQLite | A documented read-only endpoint serves reviewed company data |
| Automated ingestion | Provider integration and validation | A permitted provider updates a staging dataset for review |

Start with one milestone. You do not need machine learning, trading automation, or user accounts to demonstrate a useful fintech project.
