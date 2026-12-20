# Dataset provenance and review notes

## September 2026

The [VN30 register](VN30.md) links each issuer's financial statements and the HOSE list. Schema version 2 stores the reporting date as `2026-09-30`, the accounting basis as `VAS` and the unit as `VND billion`. Each company has a required `interim` report and a separate `financials` array for previous full years. The latter can be empty. The register explains the interim fields, reporting periods and exceptions.

## Annual archive

Three Vietnamese listed non-financial companies, FY2023 through FY2025. The FY2024 VAS filing supplies FY2023 and FY2024. Each FY2025 row comes from the corresponding FY2025 consolidated filing. Opening balances at 1 January 2024 represent the FY2023 closing balances in this dataset. All periods end on 31 December.

The 22 numeric fields per record are rounded independently to the nearest whole VND billion (original VND divided by 1,000,000,000). Rounding can leave a 1 billion difference between assets and liabilities plus equity. Figures are historical and manually maintained, not asserted to be the latest available data.

## Source register

| Company | Document and accessible source | PDF pages (1-based) |
| --- | --- | --- |
| FPT | [FPT annual report 2024, FPTS mirror](https://file.fpts.com.vn/FileStore2/File/2025/04/03/20250403_FPT_250403_Annual_Report_2024.pdf) | 148: current assets; 150: total assets; 151: liabilities; 152: equity; 153–154: income; 155–156: cash flows |
| VNM | [Audited consolidated VAS financial statements 2024, 24HMoney mirror](https://cdn.24hmoney.vn/upload/file/2025-2/2025-06-17/no-name-1750099102.pdf) | 7: current assets; 8: total assets; 9: liabilities/equity; 10: income; 12–13: cash flows. Printed pages are one lower. |
| HPG | [Hòa Phát annual report 2024, publisher PDF](https://file.hoaphat.com.vn/hoaphat-com-vn/2025/04/hpg-annual-report-2024.pdf) | 99: current assets; 101: assets and liabilities; 102: equity; 103–104: income; 105–107: cash flows |
| FPT | [2025 audited consolidated statements, HOSE](https://staticfile.hsx.vn/Uploads/UploadDocuments/2445606/20260319%20-%20FPT%20-%20Audited%20Consolidated%20Financial%20Statements%20for%202025.pdf) | 8–11 balance sheet, 12 income, 13–14 cash flows |
| VNM | [2025 audited consolidated VAS statements, HOSE](https://staticfile.hsx.vn/Uploads/UploadDocuments/2440890/20260227%20-%20VNM%20-%20BCTC%20HOP%20NHAT%202025%20-%20DA%20KIEM%20TOAN.pdf) | 7–9 balance sheet, 10 income, 12–13 cash flows |
| HPG | [2025 annual report, publisher PDF](https://file.hoaphat.com.vn/hoaphat-com-vn/2026/05/annual-report-2025.pdf) | 96–98 balance sheet, 99 income, 100–101 cash flows |

FPT’s [investor report library](https://fpt.com/en/ir/report?tab=0) identifies the report; the direct publisher PDF link was unavailable during collection, so the accessible FPTS copy is linked. Vinamilk’s [report listing](https://24hmoney.vn/report/52998/financialstatements) identifies its 2024 audited consolidated filing. Its accessible PDF is a Vietnamese scanned copy, so relevant pages were read visually. No PDF files are redistributed in this project.

## Why the detailed statement matters

- **FPT gross profit:** use income-statement code 20, VND 23,698,348,369,916 in 2024 and VND 20,319,553,444,682 in 2023. The annual report’s headline summary uses a different figure under a gross-profit heading. This dataset consistently uses the actual income-statement line.
- **HPG operating cash flow:** use cash-flow statement code 20: VND 6,608,320,655,215 in 2024 and VND 8,643,030,777,026 in the 2023 comparative column. The overview table contains a different 2023 number. Do not replace the detailed-statement figure with the overview number.
- **HPG current assets:** use balance-sheet code 100, VND 86,674,276,272,995 for 2024. The overview table differs here too.
- **VNM accounting basis:** the annual report contains IFRS financial figures alongside VAS highlights. The bundled dataset uses the separate audited consolidated **VAS** filing throughout. Do not mix IFRS assets, profit or revenue with VAS figures.
- **VNM operating cash flow:** VND 9,685,937,539,346 in 2024 and VND 7,887,423,562,363 in 2023; these round to 9,686 and 7,887 VND billion.

These choices are specific to the cited report versions. The project does not claim to reconcile all differences between report summaries, preliminary releases, later restatements or accounting frameworks.

## Annual field dictionary

| JSON field | Meaning | Typical VAS code |
| --- | --- | --- |
| revenue | Net sales/service revenue after deductions | Income statement 10 |
| grossProfit | Revenue less cost of sales | Income statement 20 |
| netProfit | Total consolidated profit after tax, including NCI | Income statement 60 |
| assets | Total year-end assets | Balance sheet 270 |
| liabilities | Total year-end liabilities | Balance sheet 300 |
| equity | Total year-end equity, including NCI | Balance sheet 400 |
| currentAssets | Total current assets | Balance sheet 100 |
| currentLiabilities | Total current/short-term liabilities | Balance sheet 310 |
| operatingCashFlow | Net cash generated by/used in operating activities | Cash flow statement 20 |

The optional detailed fields below appear in every packaged row. Imports can omit these fields.

| JSON fields | Meaning | VAS codes in order |
| --- | --- | --- |
| sales, deductions, cost | Gross sales, revenue deductions and cost of sales | Income 01, 02, 11 |
| interest, selling | Interest expense and selling expenses | Income 23, 25 |
| operatingProfit, pretax | Operating and pre-tax profit | Income 30, 50 |
| cash, inventory | Cash and equivalents, net inventories | Balance 110, 140 |
| capex, investing, financing | Fixed and long-term asset purchases, net investing, net financing | Cash flows 21, 30, 40 |
| dividends | Cash dividends and profit distributions including minority holders | Cash flows 36 |

Signed outflows are negative. Vinamilk reports two code 36 lines for 2023 and 2024. Both are included before rounding. Free cash flow here equals operating cash plus signed code 21. Working capital equals current assets less current liabilities. These are selected lines and derived measures. Use the PDF for the complete statements.

## Supplemental research

The page map and historical profiles in `src/research.js` apply only to the bundled dataset. Annual report page numbers use PDF numbering. FPT uses pages 29 and 197 for ownership and segments. HPG uses pages 64 and 124. [Vinamilk’s 2024 annual report](https://www.vinamilk.com.vn/bao-cao-thuong-nien/bao-cao/2024/doc/en/vinamilk-ar-eng-full-layout-interactive.pdf) supplies pages 18 and 6 for shareholder and geographic data. VNM’s Other percentage is the residual after subtracting four displayed stakes. Do not compare these ownership group definitions across companies.

Each of the three archive companies’ 2025 meeting announcement is linked in Estimates. For FPT the comparison is pre-tax profit growth in percentage points. For VNM and HPG the comparisons are in VND billion, using pre-tax profit and net profit respectively. These are historical management targets. No analyst consensus is included. The Markets panel links to Vietnam’s National Statistics Office releases, TradingView and ETF providers. All are external sources.

## Legacy annual imports

Version 1 metadata requires `schemaVersion: 1`, `unit: "VND billion"`, `accountingBasis: "VAS"`, `scope: "consolidated"`, and `period: "annual"`. Data must be annual, not year-to-date quarters, parent-only statements, or forecasts. Version 1 requires all nine core fields; missing figures must be researched before adding a record, never filled with zero as a placeholder.

## Updating responsibly

Read the actual income, balance-sheet and cash-flow pages, including their units and comparative-column labels. Use the same accounting basis and consolidation scope across all fields. If a newer report restates a prior year, review all affected rows and document the change in the commit and this file. Recalculate averages with consecutive years. Check balance-sheet equality, source URLs, and output tables before publishing.

Financial ratios are descriptive and industry-dependent. The VN30 is a subset of the Vietnamese market. The observations are a dated snapshot. It contains no prices, market capitalization, P/E, future earnings or buy/sell signals.
