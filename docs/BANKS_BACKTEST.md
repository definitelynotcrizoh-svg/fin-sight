# Backtest of the bank and broker rules

Checked on 30 December 2026. Run it with `node scripts/backtest-banks.mjs`.

## Result

Companies the rules called cheap did better a year later. Ranking the same shares by equity ÷ price, or by profit ÷ price, worked about as well, so the test does not show that the model adds anything to those simpler measures.

| How close to the price that day | These rules | Equity alone |
| --- | ---: | ---: |
| Typical miss | 35% | 29% |
| Close (neither figure more than 1.5 times the other) | 36 of 57 | 34 of 57 |

The rules valued 35 of the 57 above their price. The typical value was 1.15 times the price.

| Did cheaper stocks do better one year later? (42 cases) | These rules | Equity ÷ price | Profit ÷ price |
| --- | ---: | ---: | ---: |
| Rank correlation (1 is perfect, 0 is none) | 0.47 | 0.46 | 0.47 |
| Cheaper half less dearer half, percentage points | 24 | 21 | 23 |

- **By year:** the correlation was 0.47 from April 2023, 0.57 from April 2024 and 0.35 from April 2025.
- **Value above price:** 18 of 26 cases beat the VN-Index a year later. For values at or below the price it was 6 of 16.
- **Up to 29 December 2026 (57 cases):** the correlation was 0.43, against 0.57 for equity ÷ price. Of the 35 valued above their price, 18 beat the index. Of the other 22, 3 did.
- **Without one company:** leaving out any one company gives a one-year correlation between 0.38 and 0.53. Leaving out the three state-controlled banks (VCB, BID, CTG) gives 0.30.

Random orders almost never did as well. That overstates the evidence, because banks move together and the same companies appear every year. There are really only three one-year periods.

## Method

These choices were fixed before any past value or return was calculated.

1. **Dates, bond yields, premiums and index:** the same as [the DCF backtest](BACKTEST.md).
2. **Companies:** the 13 banks, SSI and TCX. TCX enters in 2026 because it listed in 2025.
3. **Inputs:** the three financial years before each date and four year-end balances. The live tab uses 33 months to September 2026, so this is a close cousin of it, not an exact copy.
4. **Equity on the day:** December equity, plus money from shares issued since, less cash dividends since.
5. **Rules:** `bankStart` and `excessReturns` in `src/banks.js`. Only the number of months became adjustable. Live results did not change because of it.
6. **Returns:** price changes adjusted for dividends and share issues, less the VN-Index over the same days.

## Sources

| Input | Source |
| --- | --- |
| Profit, equity, prices | [CafeF](https://cafef.vn/), compared with [VNDirect](https://dstock.vndirect.com.vn/) |
| Shares on each date | VNDirect market value ÷ price, compared with year-end capital |
| Industry betas (US), 2023 to 2026 | [Damodaran](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/Betas.html), January of each year. Money center banks: 1.08, 1.06, 0.88, 0.76. Brokers: 1.20, 1.12, 0.95, 1.17 |

Money added to December equity, or taken off, in VND billion:

- **BID:** [4,752 in 2025](https://www.vietnamplus.vn/bidv-phat-hanh-rieng-le-gan-124-trieu-co-phieu-voi-gia-38800-dong-post1015494.vnp) and [10,064 in 2026](https://vneconomy.vn/bidv-hoan-tat-chao-ban-co-phieu-rieng-le-tang-von-len-hon-72800-ty-dong.htm).
- **MBB:** [1,165 in 2024](https://vietstock.vn/2024/03/mb-tang-von-dieu-le-len-52871-ty-sau-khi-chao-ban-73-trieu-cp-cho-viettel-va-scic-757-1166610.htm).
- **SHB:** [435 in 2024](https://stockbiz.vn/tin-tuc/bau-hien-va-nguoi-nha-dang-so-huu-bao-nhieu-co-phieu-shb/24046485), and 5,742 in 2026 for the rights issue that went ex on 3 April (459 million shares at 12,500 đồng).
- **SSB:** [100 in 2025](https://tapchicongthuong.vn/seabank-tang-von-dieu-le-len-28-450-ty-dong-thong-qua-phat-hanh-co-phieu-esop-141326.htm).
- **SSI:** 100 in 2023, matching the rise in capital that quarter, and [6,228 in 2026](https://vneconomy.vn/ssi-chao-ban-xong-hon-415-trieu-co-phieu-tang-von-len-gan-25000-ty-dong.htm).
- **Dividends:** VIB −3,162 in 2023 and −1,522 in 2024, TCX −1,156 in 2026.

## Checks

- 388 yearly figures were compared between CafeF and VNDirect, and 19 differed. Four were zeros in CafeF, filled from VNDirect. Two were December 2023 equity for HDB and TCB, already net of minority interests in CafeF. The other 13 are small differences, and CafeF was kept.
- A separate program recalculated all 57 values. They agree, apart from ten that differ by less than 1% because it rounds exact halves up.
- Three input mistakes were found after the first run and fixed. SSI's 2025 share count left out a paid rights issue, HDB's 2024 staff shares were counted twice, and CafeF's adjusted LPB prices missed the May 2025 dividend (VNDirect's are used). The one-year correlation went from 0.50 to 0.47.

## Limits

- The sample is small, and the holding periods to December 2026 overlap.
- The companies are today's VN30 members, so past losers that dropped out are missing.
- The rules were written in 2026 by people who knew how these years went.
- Yearly figures were not checked against the original reports, and may include later restatements.
- MBB's 2024 money and SHB's 2024 and 2026 money were not yet in equity at the end of March. They are counted because the new shares are in the share count.
- Trading costs and taxes are left out.
