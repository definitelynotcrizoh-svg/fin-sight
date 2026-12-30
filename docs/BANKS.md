# Bank and broker valuation

Banks borrow in order to lend, so the debt that a DCF takes off at the end is part of their business. This model values shareholders' equity directly. It follows the excess return approach in [Damodaran's paper on financial firms](https://pages.stern.nyu.edu/~adamodar/pdfiles/papers/finfirm09.pdf). The code is `src/banks.js`.

## Calculation

1. Start from shareholders' equity today.
2. For five years, add the present value of opening equity × (return on equity − required return).
3. Add later years: equity after year 5 × (later return − required return) ÷ (required return − later growth), discounted five years.
4. Divide by shares.

The answer equals the dividends the same assumptions imply, discounted at the required return. A test checks this.

## Starting values

| Input | Rule |
| --- | --- |
| Equity today | September 2026 equity less minority interests, plus money from shares sold since, less cash dividends since |
| Return on equity, years 1–5 | Shareholders' profit from January 2024 to September 2026 as a yearly rate ÷ average of four balances |
| Return on equity, later | Halfway between that return and the required return |
| Growth in equity | Halfway between recent yearly growth, kept between 3% and 15%, and 3%. Never above return on equity |
| Required return | 4.33% government bond + (1/3 + 2/3 × industry beta) × 8.13% |
| Later growth | 3% |

Return on equity is rounded to 0.1. Growth and the required return are rounded to 0.5. A company is marked rough when its yearly returns range by more than half their average.

The rules were written on 30 December 2026 before any value was worked out. Two things were changed that day, both before any value was seen. Banks moved from Damodaran's regional group (beta 0.40, mostly small US banks) to the money center group (0.76). Equity and shares were brought up to the date of the price.

## Results on 29 December 2026

| Company | Return on equity | Later | Growth | Required | Value · VND | Price · VND | Gap | Value ÷ equity | Price ÷ equity |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ACB | 18.8% | 14.9% | 8% | 11% | 31,502 | 19,000 | 66% | 1.76 | 1.06 |
| BID | 18.3% | 14.7% | 9% | 11% | 37,379 | 23,050 | 62% | 1.74 | 1.07 |
| CTG | 20.2% | 15.6% | 9% | 11% | 51,093 | 27,850 | 83% | 1.92 | 1.05 |
| HDB | 23.9% | 17.4% | 9% | 11% | 31,586 | 20,250 | 56% | 2.29 | 1.47 |
| LPB | 25.1% | 18.1% | 3.5% | 11% | 34,008 | 31,550 | 8% | 2.18 | 2.02 |
| MBB | 21.4% | 16.2% | 9% | 11% | 31,877 | 16,950 | 88% | 2.05 | 1.09 |
| SHB | 18.6% | 14.8% | 9% | 11% | 28,417 | 9,320 | 205% | 1.76 | 0.58 |
| SSB | 13.2% | 12.1% | 8% | 11% | 15,273 | 14,350 | 6% | 1.21 | 1.14 |
| SSI | 12.7% | 13.1% | 9% | 13.5% | 12,208 | 16,650 | -27% | 0.94 | 1.28 |
| STB | 13.1% | 12.1% | 6% | 11% | 40,677 | 66,100 | -38% | 1.20 | 1.94 |
| TCB | 15.8% | 13.4% | 9% | 11% | 26,062 | 18,150 | 44% | 1.48 | 1.03 |
| TCX | 14.5% | 14% | 9% | 13.5% | 15,372 | 22,900 | -33% | 1.08 | 1.61 |
| VCB | 17.7% | 14.4% | 9% | 11% | 50,978 | 44,500 | 15% | 1.68 | 1.47 |
| VIB | 16.9% | 13.9% | 6.5% | 11% | 20,515 | 13,450 | 53% | 1.54 | 1.01 |
| VPB | 14.5% | 12.8% | 9% | 11% | 25,381 | 18,150 | 40% | 1.36 | 0.97 |

Most banks come out above their price, and SHB at three times its price. This does not show that they are cheap. The rules were left alone after these results.

HDB was 32,021 at first. The backtest showed that December 2023 equity for HDB and TCB had minority interests taken off twice, and both were corrected.

## Limits

- [The backtest](BANKS_BACKTEST.md) covers only four dates, and equity ÷ price did about as well as the model.
- Reported profit and equity are taken as they are. The model does not study bad loans, provisions, capital ratios or cross-holdings.
- Every bank has the same required return, although their risks differ.
- US betas may understate the risk of Vietnamese banks. One point more on the required return lowers most values by 10% to 15%.
- Profit is before the bonus and welfare fund. Profit since September 2026 is left out.
- Convertible bonds, such as HDB's, and planned share sales are not counted.
- LPB and TCX file for the company alone.
