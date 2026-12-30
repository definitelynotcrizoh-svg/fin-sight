# Backtest of the valuation rules

Checked on 29 December 2026. Run it with `node scripts/backtest.mjs`.

## Result

The rules land closer to share prices than the fixed example rates they replaced. They show no reliable ability to pick stocks that do better later.

| How close to the price that day | These rules | Old fixed rates |
| --- | ---: | ---: |
| Typical miss | 43% | 52% |
| Close (neither figure more than 1.5 times the other) | 20 of 57 | 14 of 57 |
| Value below zero | 11 of 57 | 2 of 57 |

Values usually came out below prices. The typical value was 0.70 times the price.

| Did cheaper stocks do better one year later? (42 cases) | These rules | Old fixed rates | Profit ÷ price |
| --- | ---: | ---: | ---: |
| Rank correlation (1 is perfect, 0 is none) | 0.13 | 0.08 | 0.10 |
| Random order does at least as well | 21% of the time | 33% | 27% |
| Cheaper half less dearer half, percentage points | −6 | −11 | −8 |

- **By year:** the correlation was 0.36 from April 2023, 0.14 from April 2024 and −0.12 from April 2025.
- **Value above price:** 3 of 9 cases beat the VN-Index a year later. For values at or below the price it was 14 of 33.
- **Up to 29 December 2026 (57 cases):** the correlation was −0.04. The cheaper half trailed by 75 points, largely because Vingroup rose so much and the rules always put it below zero.

## Method

These choices were fixed before any result was seen.

1. **Dates:** 17 April 2023, 15 April 2024, 15 April 2025 and 15 April 2026, after annual results are out.
2. **Companies:** the 15 non-financial VN30 members of July 2026. Vinpearl enters in 2026 because it listed in 2025.
3. **Inputs:** the three financial years before each date and year-end balances. The live tab uses the latest nine months as well, so this is a close cousin of it, not an exact copy.
4. **Rules:** the functions in `src/valuation.js`, unchanged. Tax is 20% and later growth is 3%.
5. **Returns:** price changes adjusted for dividends and share issues, less the VN-Index over the same days.
6. **Comparisons:** the site's earlier fixed rates (6% growth, 8% margin, 11% WACC, 3% later growth), and last year's profit divided by market value.

## Sources

| Input | Source |
| --- | --- |
| Income statements, prices, VN-Index | [CafeF](https://cafef.vn/) |
| Balances, debt, minority interests, interest paid | Audited statements in the 2023 and 2025 annual reports, from [Simplize](https://simplize.vn/) |
| Vietnam risk premium: 11.13%, 9.00%, 8.35%, 8.13% | [Damodaran](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/ctryprem.html), January of each year |
| Industry betas (US) | [Damodaran](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/Betas.html), January of each year |
| 10-year bond yield: 3.28%, 2.42%, 2.96%, 4.13% | April 2023, [VnEconomy](https://vneconomy.vn/thang-3-dau-thau-trai-phieu-chinh-phu-tren-hnx-tang-15-55-so-voi-thang-truoc.htm), [Saigon Times](https://thesaigontimes.vn/?p=1067426), [Thời báo Tài chính](https://thoibaotaichinhvietnam.vn/loi-suat-trai-phieu-chinh-phu-duoc-du-bao-tiep-tuc-dao-dong-trong-bien-do-hep-195581.html) |

## Checks

- 647 figures were looked up in the official reports. 13 were not found by the search and were settled by reading the pages.
- A separate script recalculated all 57 values and got the same answers. It first caught a real mistake: prices had been passed in thousands of đồng, which distorted every cost of capital. `test/backtest.test.js` now guards against that.

## Limits

- The sample is small, and the holding periods to December 2026 overlap.
- The companies are today's VN30 members, so past losers that dropped out are missing.
- The rules were written in 2026 by people who knew how these years went.
- Opening balances come from later reports and may include restatements.
- CafeF's income figures for 2020 and 2021 were not checked against official reports. The April 2025 bond yield was read in a search result, not in the full article.
- Betas are for US industries. Trading costs and taxes are left out.
