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

## Valuation inputs

`data/valuation.json` feeds the starting values in the DCF tab. It holds figures at 30 September 2026 for the 15 non-financial companies, in VND billion, checked on 29 December 2026. Each balance has its PDF page in the file.

| Company | Debt | Cash and deposits | Minority interests | Long-term investments | Shares, millions | Price, VND | Balances | Past costs |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| BSR | 13,525 | 58,651 | 32 | 9 | 5,007.300 | 17,900 | [Q3 2026](https://staticfile.hsx.vn/Uploads/UploadDocuments/2510023/20261030%20-%20BSR%20-%20Bao%20cao%20tai%20chinh%20hop%20nhat%20Quy%203%20nam%202026.pdf) | [2025](https://cdn.simplize.vn/simplizevn/report/BSR/Bao_cao_thuong_nien_nam_2025_.pdf#page=43), p. 43 and 43 |
| FPT | 16,596 | 28,827 | 1,166 | 12,175 | 1,885.728 | 45,400 | [Q3 2026](https://staticfile.hsx.vn/Uploads/UploadDocuments/2508914/20261028%20-%20FPT%20-%20BCTC%20hop%20nhat%20Quy%203%20nam%202026.pdf) | None used |
| GAS | 4,261 | 50,811 | 1,410 | 410 | 2,412.950 | 68,000 | [Q3 2026](https://cdn.simplize.vn/simplizevn/report/GAS/Bao_cao_tai_chinh_Hop_nhat_quy_3_nam_2026_.pdf) | [2025](https://cdn.simplize.vn/simplizevn/report/GAS/Bao_cao_thuong_nien_nam_2025_.pdf#page=76), p. 76 and 77 |
| GVR | 2,670 | 33,992 | 6,482 | 2,476 | 4,000.000 | 24,100 | [Q3 2026](https://staticfile.hsx.vn/Uploads/UploadDocuments/2510027/20261030%20-%20GVR%20-%20Bao%20cao%20tai%20chinh%20hop%20nhat%20quy%203%20nam%202026%20%28kem%20Giai%20trinh%29.pdf) | [2025](https://cdn.simplize.vn/simplizevn/report/GVR/Bao_cao_thuong_nien_nam_2025_.pdf#page=82), p. 82 and 83 |
| HPG | 105,737 | 46,127 | 773 | 12,666 | 8,442.965 | 18,250 | [Q3 2026](https://cdn.simplize.vn/simplizevn/report/HPG/Bao_cao_tai_chinh_Hop_nhat_quy_3_nam_2026_.pdf) | [2025](https://file.hoaphat.com.vn/hoaphat-com-vn/2026/05/annual-report-2025.pdf#page=99), p. 99 and 100 |
| MCH | 9,591 | 10,801 | 642 | 10,017 | 1,307.405 | 122,800 | [Q3 2026](https://staticfile.hsx.vn/Uploads/UploadDocuments/2506905/20261022%20-%20MCH%20-%20BCTC%20hop%20nhat%20quy%203.2026%20-%20signed.pdf) | [2025](https://cdn.simplize.vn/simplizevn/report/MCH/Bao_cao_thuong_nien_nam_2025_.pdf#page=69), p. 69 and 70 |
| MSN | 69,657 | 21,268 | 9,904 | 53,218 | 1,534.951 | 61,900 | [Q3 2026](https://cdn.simplize.vn/simplizevn/report/MSN/Bao_cao_tai_chinh_Hop_nhat_quy_3_nam_2026_.pdf) | [2025](https://cdn.simplize.vn/simplizevn/report/MSN/Bao_cao_thuong_nien_nam_2025_.pdf#page=69), p. 69 and 70 |
| MWG | 27,774 | 59,771 | 5,181 | 3,795 | 1,475.694 | 65,000 | [Q3 2026](https://staticfile.hsx.vn/Uploads/UploadDocuments/2509350/20261029%20-%20MWG%20-%20CBTT%20Dinh%20Chinh%20BCTC%20Hop%20Nhat%20Quy%203%20Nam%202026.pdf) | [2025](https://cdn.simplize.vn/simplizevn/report/MWG/Bao_cao_thuong_nien_nam_2025_.pdf#page=85), p. 85 and 88 |
| SAB | 275 | 18,526 | 1,913 | 3,198 | 1,282.562 | 40,500 | [Q3 2026](https://cdn.simplize.vn/simplizevn/report/SAB/Bao_cao_tai_chinh_Hop_nhat_quy_3_nam_2026_.pdf) | [2025, zip](https://cdn.simplize.vn/simplizevn/report/SAB/Bao_cao_thuong_nien_nam_2025_.zip), p. 69 and 70 |
| VHM | 240,622 | 55,451 | 21,044 | 60,337 | 8,214.824 | 48,000 | [Q3 2026](https://cdn.simplize.vn/simplizevn/report/VHM/Bao_cao_tai_chinh_Hop_nhat_quy_3_nam_2026_.pdf) | [2025](https://cdn.simplize.vn/simplizevn/report/VHM/Bao_cao_thuong_nien_nam_2025_.pdf#page=92), p. 92 and 93 |
| VIC | 389,900 | 106,845 | 43,167 | 51,987 | 7,762.186 | 244,000 | [Q3 2026](https://cdn.simplize.vn/simplizevn/report/VIC/Bao_cao_tai_chinh_Hop_nhat_quy_3_nam_2026_.pdf) | [2025](https://cdn.simplize.vn/simplizevn/report/VIC/Bao_cao_thuong_nien_nam_2025_.pdf#page=110), p. 110 and 110 |
| VJC | 70,543 | 10,500 | 49 | 1,044 | 769.093 | 143,900 | [Q3 2026](https://staticfile.hsx.vn/Uploads/UploadDocuments/2510612/20261030%20%E2%80%93%20VJC%20%E2%80%93%20Bao%20cao%20tai%20chinh%20hop%20nhat%20Q3.2026%20sealed.pdf) | [2025, zip](https://cdn.simplize.vn/simplizevn/report/VJC/Bao_cao_thuong_nien_nam_2025_.zip), p. 90 and 90 |
| VNM | 8,482 | 26,538 | 3,793 | 1,117 | 2,089.955 | 54,900 | [Q3 2026](https://cdn.simplize.vn/simplizevn/report/VNM/Bao_cao_tai_chinh_Hop_nhat_Soat_xet_quy_3_nam_2026_.pdf) | [2025](https://staticfile.hsx.vn/Uploads/UploadDocuments/2440890/20260227%20-%20VNM%20-%20BCTC%20HOP%20NHAT%202025%20-%20DA%20KIEM%20TOAN.pdf#page=10), p. 10 and 12 |
| VPL | 22,119 | 24,132 | 3 | 9,999 | 1,877.450 | 93,400 | [Q3 2026](https://cdn.simplize.vn/simplizevn/report/VPL/Bao_cao_tai_chinh_Hop_nhat_quy_3_nam_2026_.pdf) | [2025](https://cdn.simplize.vn/simplizevn/report/VPL/Bao_cao_thuong_nien_nam_2025_.pdf#page=69), p. 69 and 69 |
| VRE | 6,360 | 5,115 | 0 | 0 | 2,272.318 | 22,100 | [Q3 2026](https://cdn.simplize.vn/simplizevn/report/VRE/Bao_cao_tai_chinh_Hop_nhat_quy_3_nam_2026_.pdf) | [2025](https://cdn.simplize.vn/simplizevn/report/VRE/Bao_cao_thuong_nien_nam_2025_.pdf#page=255), p. 255 and 256 |

- **Codes:** under Circular 43/2026, debt is codes 321 and 339, cash 110, short-term investments 120, long-term investments 260 and minority interests 429. Balances are book values, so listed stakes may be worth more or less.
- **Shares:** MSN includes 74.6 million preference shares that convert one for one. VPL includes 84.2 million preference shares whose conversion terms were not found. MWG and VRE exclude treasury shares. VIC's count is ordinary share capital divided by the VND 10,000 par value, before treasury shares.
- **FPT:** FPT Telecom left the consolidated accounts in 2026. The margin uses nine months of 2026 only, and growth is the like-for-like rate on page 9 of the filing.
- **SAB and VJC:** their 2025 annual reports are zip files on Simplize. Download and open the PDF inside to reach the page.
- **MCH, MSN and VRE:** purchases and sales of trading securities are taken out of operating cash. VHM's and VIC's are taken out where the filing shows them.
- **VRE:** use pages 255–256 of the 2025 report. Earlier statements in it cover the parent company alone.
- **Market inputs:** 10-year bond yield 4.33% from the auctions of 30 November to 4 December 2026 ([Thời báo Tài chính](https://thoibaotaichinhvietnam.vn/thi-truong-trai-phieu-chinh-phu-duy-tri-suc-hut-o-ky-han-10-nam-208122.html)). Equity risk premium 8.13% for Vietnam and US industry betas, January 2026 ([premium](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/ctryprem.html), [betas](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/Betas.html)). BSR, MSN and VIC use the average for all non-financial companies because no single industry fits.
- **Prices:** closing prices on 29 December 2026 from [Simplize](https://simplize.vn/). They go out of date the next trading day. Update `price` and `priceDate` together.

## Bank valuation inputs

`data/banks.json` feeds the Valuation tab for 13 banks and two securities firms. Amounts are in VND billion, shares in millions and prices in VND. September 2026 equity, minority interests and nine-month profit were read from the filing pages. Profit belongs to shareholders of the parent, after minority interests. The rules and results are in [the bank model](BANKS.md).

`data/bank-backtest.json` holds the past inputs for [the bank backtest](BANKS_BACKTEST.md), in the same units. `node scripts/backtest-banks.mjs --save` turns it into `data/bank-record.json`, which the Valuation tab shows.

| Company | Equity Sep 2026 | Minority interests | Changes since | Profit 2024 / 2025 / 9M 2026 | Shareholders' equity Dec 2023 / 2024 / 2025 | Shares | Price | Filing |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| ACB | 104,013 | 0 | 0 | 16,790 / 15,625 / 13,312 | 70,956 / 83,462 / 94,520 | 5,804.422 | 19,000 | [Q3 2026](https://staticfile.hsx.vn/Uploads/UploadDocuments/2508608/20261027%20-%20ACB%20-%20BCTC%20hop%20nhat%20Quy%203%20nam%202026.pdf), p. 4 and 6 |
| BID | 203,020 | 5,857 | 0 | 25,140 / 29,904 / 23,278 | 117,951 / 139,677 / 167,990 | 9,175.440 | 23,050 | [Q3 2026](https://staticfile.hsx.vn/Uploads/UploadDocuments/2510745/20261030%20-%20BID%20-%20CBTT%20BCTC%20HN%20giua%20nien%20do%20Q3.pdf), p. 5 and 7 |
| CTG | 207,466 | 1,294 | 0 | 25,348 / 34,604 / 31,492 | 125,011 / 147,534 / 178,449 | 7,766.945 | 27,850 | [Q3 2026](https://staticfile.hsx.vn/Uploads/UploadDocuments/2510436/20261030%20-%20CTG%20-%20BCTC%20hop%20nhat%20Quy%20III.2026%20va%20giai%20trinh%20bien%20dong%20loi%20nhuan_signed.pdf), p. 5 and 8 |
| HDB | 94,304 | 4,593 | 0 | 12,763 / 16,524 / 14,177 | 42,537 / 54,491 / 75,570 | 6,506.859 | 20,250 | [Q3 2026](https://cdn.simplize.vn/simplizevn/report/HDB/Bao_cao_tai_chinh_Hop_nhat_quy_3_nam_2026_.pdf), p. 4 and 6 |
| LPB | 46,592 | 0 | 0 | 9,721 / 11,422 / 8,361 | 34,117 / 43,338 / 47,192 | 2,987.282 | 31,550 | [Q3 2026](https://cdn.simplize.vn/simplizevn/report/LPB/Bao_cao_tai_chinh_quy_3_nam_2026_.pdf), p. 4 and 7 |
| MBB | 164,142 | 7,125 | 3,016 | 22,634 / 26,779 / 23,784 | 92,738 / 112,149 / 136,136 | 10,268.631 | 16,950 | [Q3 2026](https://staticfile.hsx.vn/Uploads/UploadDocuments/2510179/20261030%20-%20MBB%20-%20Bao%20cao%20tai%20chinh%20hop%20nhat%20Q3.2026.pdf), p. 4 and 6 |
| SHB | 79,200 | 0 | 6,541 | 9,322 / 11,960 / 11,447 | 50,098 / 58,067 / 68,131 | 5,322.307 | 9,320 | [Q3 2026](https://staticfile.hsx.vn/Uploads/UploadDocuments/2510172/20261030%20-%20SHB%20-%20Bao%20cao%20tai%20chinh%20Q3.2026%20Hop%20nhat.pdf), p. 5 and 7 |
| SSB | 43,249 | 0 | 400 | 4,816 / 5,510 / 3,154 | 30,297 / 35,003 / 40,373 | 3,468.800 | 14,350 | [Q3 2026](https://staticfile.hsx.vn/Uploads/UploadDocuments/2510607/20261030%20-%20SSB%20-%20BCTC%20hop%20nhat%20Q3.2026%20va%20Giai%20trinh%20bien%20dong%20LNST.pdf), p. 7 and 9 |
| SSI | 39,352 | 231 | 0 | 2,835 / 4,106 / 3,634 | 23,100 / 26,676 / 31,936 | 3,000.501 | 16,650 | [Q3 2026](https://cafefnew.mediacdn.vn/Images/Uploaded/DuLieuDownload/BCTC/SSI_202610302020SSI2020Bao20cao20tai20chinh20hop20nhat20Quy20320nam202026_signed_06112026160959.pdf?v=1793956201011), p. 6 and 13 |
| STB | 64,137 | 0 | 0 | 10,087 / 5,939 / 4,278 | 45,734 / 54,972 / 59,867 | 1,885.216 | 66,100 | [Q3 2026](https://cdn.simplize.vn/simplizevn/report/STB/Bao_cao_tai_chinh_Hop_nhat_quy_3_nam_2026_.pdf), p. 4 and 5 |
| TCB | 197,325 | 10,238 | 296 | 21,523 / 25,290 / 21,964 | 128,982 / 145,419 / 170,045 | 10,659.001 | 18,150 | [Q3 2026](https://staticfile.hsx.vn/Uploads/UploadDocuments/2505924/20261020%20-%20TCB%20-%20BCTC%20hop%20nhat%20Q3%20nam%202026%20%28VAS%29.pdf), p. 8 and 10 |
| TCX | 47,406 | 0 | 0 | 3,850 / 5,683 / 4,587 | 23,630 / 26,297 / 44,100 | 3,329.340 | 22,900 | [Q3 2026](https://staticfile.hsx.vn/Uploads/UploadDocuments/2506073/20261020%20-%20TCX%20-%20Bao%20cao%20tai%20chinh%20va%20Giai%20trinh%20KQKD%20Q3.2026.pdf), p. 11 and 16 |
| VCB | 253,761 | 92 | 0 | 33,831 / 35,178 / 33,032 | 164,919 / 196,113 / 224,487 | 8,355.675 | 44,500 | [Q3 2026](https://staticfile.hsx.vn/Uploads/UploadDocuments/2510515/20261030%20-%20VCB%20-%20BCTC%20Hop%20nhat%20Q3%202026.pdf), p. 17 and 20 |
| VIB | 49,766 | 0 | 0 | 7,204 / 7,285 / 6,071 | 37,940 / 41,862 / 46,905 | 3,735.386 | 13,450 | [Q3 2026](https://staticfile.hsx.vn/Uploads/UploadDocuments/2509243/20261028%20-%20VIB%20-%20BCTC%20hop%20nhat%20soat%20xet%20Quy%203%202026.pdf), p. 9 and 12 |
| VPB | 200,078 | 13,115 | 0 | 15,779 / 23,990 / 23,227 | 134,631 / 141,905 / 167,903 | 10,000.000 | 18,150 | [Q3 2026](https://staticfile.hsx.vn/Uploads/UploadDocuments/2505255/20261019%20-%20VPB%20-%20BCTC%20hop%20nhat%20quy%203%20nam%202026.pdf), p. 6 and 8 |

- **MBB:** [199.9 million shares sold privately, after costs](https://www.tinnhanhchungkhoan.vn/mb-phan-phoi-gan-het-200-trieu-co-phieu-thu-hon-3016-ty-dong-post402889.html), 3,016.
- **SHB:** [459.3 million shares sold to shareholders at VND 12,500](https://vtv.vn/shb-nang-von-dieu-le-len-53228-ty-dong-100261211150958641.htm), 5,742. [200 million shares sold privately, after costs](https://antt.nguoiduatin.vn/shb-tang-von-dieu-le-vuot-47900-ty-dong-sau-dot-chao-ban-co-phieu-205260428100216149.htm), 3,300. [69.2 million shares sold to staff](https://index.vn/tin-tuc/shb-dieu-chinh-ket-qua-esop-hoan-tra-gan-214-ty-dong-cho-nguoi-lao-dong), 692. [Cash dividend of VND 600 a share, 29 December](https://www.vietnam.vn/shb-huy-dong-lien-tiep-1-800-ty-dong-trai-phieu-rieng-le-chot-lich-chi-khoang-3-193-ty-dong-tra-co-tuc), -3,193.
- **SSB:** [40 million shares sold to staff](https://antt.nguoiduatin.vn/seabank-chot-ngay-phat-hanh-co-phieu-esop-cho-684-can-bo-nhan-vien-205260723193620158.htm), 400.
- **TCB:** [29.6 million shares sold to staff](https://www.tinnhanhchungkhoan.vn/techcombank-tcb-411-nhan-vien-chi-gan-2965-ty-dong-mua-co-phieu-esop-voi-gia-10000-dongco-phieu-post403308.html), 296.

- **2023 to 2025:** yearly profit and equity come from [CafeF](https://cafef.vn/). December 2025 equity matches the comparative column of all 15 filings within VND 30 billion. Earlier years were not read from the original reports.
- **VCB 2025 profit:** CafeF's yearly row shows shareholders' profit above total profit, which cannot be right. The file uses the sum of the four quarters, 35,178.
- **Shares:** the latest count on [Simplize](https://simplize.vn/), checked on 30 December 2026. BID, HDB, TCB, VIB and VPB registered bonus shares after their September balance sheets, so the filing's count no longer matches the price.
- **SHB:** its filing holds the money from 2026 share sales outside equity, because the central bank had not yet approved the new capital. Other payables rose by about VND 10,000 billion in the same period.
- **Risk:** Damodaran's January 2026 US industry betas, 0.76 for Bank (Money Center) and 1.17 for Brokerage & Investment Banking.

## Supplemental research

The page map and historical profiles in `src/research.js` apply only to the bundled dataset. Annual report page numbers use PDF numbering. FPT uses pages 29 and 197 for ownership and segments. HPG uses pages 64 and 124. [Vinamilk’s 2024 annual report](https://www.vinamilk.com.vn/bao-cao-thuong-nien/bao-cao/2024/doc/en/vinamilk-ar-eng-full-layout-interactive.pdf) supplies pages 18 and 6 for shareholder and geographic data. VNM’s Other percentage is the residual after subtracting four displayed stakes. Do not compare these ownership group definitions across companies.

Each of the three archive companies’ 2025 meeting announcement is linked in Estimates. For FPT the comparison is pre-tax profit growth in percentage points. For VNM and HPG the comparisons are in VND billion, using pre-tax profit and net profit respectively. These are historical management targets. No analyst consensus is included. The Markets panel links to Vietnam’s National Statistics Office releases, TradingView and ETF providers. All are external sources.

## Legacy annual imports

Version 1 metadata requires `schemaVersion: 1`, `unit: "VND billion"`, `accountingBasis: "VAS"`, `scope: "consolidated"`, and `period: "annual"`. Data must be annual, not year-to-date quarters, parent-only statements, or forecasts. Version 1 requires all nine core fields; missing figures must be researched before adding a record, never filled with zero as a placeholder.

## Updating responsibly

Read the actual income, balance-sheet and cash-flow pages, including their units and comparative-column labels. Use the same accounting basis and consolidation scope across all fields. If a newer report restates a prior year, review all affected rows and document the change in the commit and this file. Recalculate averages with consecutive years. Check balance-sheet equality, source URLs, and output tables before publishing.

Financial ratios are descriptive and industry-dependent. The VN30 is a subset of the Vietnamese market. The observations are a dated snapshot. It contains no P/E, future earnings or buy/sell signals. The only prices are the dated ones listed under Valuation inputs and the past prices in `data/backtest.json`, described in [the backtest](BACKTEST.md).
