# FinSight

[Launch the terminal](https://definitelynotcrizoh-svg.github.io/fin-sight/#market/FPT) · [Explore the homepage](https://definitelynotcrizoh-svg.github.io/fin-sight/)

FinSight is an independent financial intelligence project founded by Chris Lam. The homepage features an interactive portfolio demonstration. The terminal lets you research Vietnamese listed companies.

[Compare all 30 VN30 companies](https://definitelynotcrizoh-svg.github.io/fin-sight/#compare) using September 2026 filings. Switch between nine-month and Q3 earnings, read the balance sheet and cash flows, and follow links to the corresponding PDF pages.

Built as a first-year university fintech project using **HTML, CSS, and plain JavaScript**. No API keys, database, paid data feed, or npm dependencies are needed.

## What it does

- Company dashboard with nine-month earnings, assets and unannualized returns. Banks show net interest income and brokers show operating revenue.
- Source-linked income statements, balance sheets, cash flows, ratios, segment summaries and custom ratios.
- Historical ownership, annual meetings, segments, modeling and management targets for FPT, VNM and HPG. Dividend lines appear when captured.
- Company search with / or Cmd/Ctrl + K, a screener, watchlist and saved notes.
- Three-year user scenarios, interactive annual charts and links to market and ETF providers.
- Side-by-side comparisons, sortable by revenue, growth, margin and ROE.
- Transparent formulas and source links for each company-year.
- CSV export, JSON dataset download, and validated custom JSON import.
- Responsive layout, keyboard navigation, and readable tables alongside charts.
- Filtered screen exports include matching companies. The interim CSV has paired reporting periods, raw figures and calculated metrics. The annual company CSV includes all available fiscal years.
- Automated tests for accounting calculations, edge cases and data quality.

The [September 2026 snapshot](docs/VN30.md) covers 30 companies in the July HOSE review. It contains selected statement lines and their 2025 comparatives. LPB and TCX use issuer-level reports. The other 28 use consolidated statements. FPT's treatment of FPT Telecom changed during 2026, limiting comparability.

The **annual archive** contains nine company-year records for FPT, Vinamilk (VNM) and Hòa Phát (HPG) from FY2023 through FY2025. Amounts are rounded to whole **VND billions**. The archive is a fixed snapshot. For current provider data, use **Price & quarters**. Check the [data notes](docs/DATA.md) and original PDFs before relying on a transcription.

## Price & quarters

**Open terminal** launches [Live Market](https://definitelynotcrizoh-svg.github.io/fin-sight/#market/FPT). Select a ticker for its candlestick chart, use **Expand** for the full window, or open **Price & quarters** for filings summaries. Scroll sideways inside wide panels on phones. **Market breadth** shows broad sectors by traded value with **Sector detail** for the industry table. On small screens **Sector map** opens FireAnt directly. **VN30 members** shows the index table. **VN30 earnings** displays Q3 2026 net profit growth versus Q3 2025 for all 30 bundled issuers, with equal tile sizes and stronger color up to ±100%. These are historical earnings, separate from daily price moves. Select a tile to open the issuer’s income statement. **Gainers** and **Losers** share the watchlist panel. FireAnt supplies session status and updates. Reduced motion hides the moving tape.

The default watchlist shows a sample of companies with the selected ticker first. **Use bookmarks** asks before sending bookmarked symbols to FireAnt for that view. Changing the chart ticker resets the list. Importing custom data disables the market widgets.

Open [FPT’s market view](https://definitelynotcrizoh-svg.github.io/fin-sight/#updates/FPT) or select **Price & quarters** in the terminal. Choose a ticker to load the latest price panel and rolling quarterly income statement and balance sheet summaries. **Refresh** reloads the three panels. The displayed reporting dates depend on FireAnt’s coverage. Prices may be delayed. See [FireAnt’s units guide](https://help.fireant.vn/fireant-web/cong-cu/bang-gia/doc-bang-gia/).

The [FireAnt Widget Builder](https://fireant.vn/widgets/builder) supplies the iframe format. The panels load from FireAnt when opened, require an internet connection and send the selected bundled ticker to FireAnt. No API key is stored. Custom imports cannot open these panels. If blocked, use the provider links below them. The embeds do not write to the bundled dataset, feed the DCF or screener, or become part of CSV exports.

## Five-year discounted cash flow model

[Open the Vinamilk example](https://definitelynotcrizoh-svg.github.io/fin-sight/?v=5#dcf/VNM). Select any of the 15 non-financial issuers in the September snapshot. Banks and securities firms require different valuation assumptions.

1. Start at 30 September 2026. The first 12 months of sales default to nine-month reported sales multiplied by 4/3, rounded to VND billion. Replace this rough estimate if sales are seasonal or the business has changed.
2. Set sales growth for years 2–5, the free cash flow to the firm (FCFF) margin, the weighted average cost of capital (WACC) and terminal growth. The example rates of 6%, 8%, 11% and 3% are hypothetical across all companies. They are neither historical measurements nor management forecasts.
3. Each September cash flow equals projected sales times the assumed positive FCFF margin. Discount each at WACC, starting one year ahead. Add the discounted terminal value, calculated at year 5 as year 6 FCFF divided by WACC less perpetual growth. See [NYU Stern’s valuation notes](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/lectures/fcff.html).
4. Try a cell in the sensitivity grid. Rows vary WACC by one percentage point per step. Columns vary terminal growth by half a point. A blank result means the inputs violate the model assumptions.
5. To estimate equity value, enter net claims in VND billion. Include debt, minority interests and other senior claims less excess cash and non-operating assets. Supply diluted shares in millions for an amount per share in VND. A negative equity residual suppresses the per-share result.
6. Export CSV from the DCF tab to save the inputs, source, five forecasts, valuation and matrix. The app keeps each company’s last valid inputs until reload, dataset change or reset.

## Opening page

[Explore Vinamilk’s three statements](https://definitelynotcrizoh-svg.github.io/fin-sight/#statements) by scrolling or selecting a statement button. The 3D preview draws selected figures from the terminal’s bundled September 2026 filing. It is hidden when a custom dataset is active. Select **View in terminal** to open the corresponding statement with page-level source links. The bars compare absolute amounts within each statement. Gold bars indicate current-period outflows.

The homepage uses an SVG wealth horizon, a portfolio breakdown, a cost comparison, scenario curves and a compounding simulator. The methodology slides horizontally on desktop and stacks on small screens. The operating system’s reduced-motion setting disables pinning and scroll animation.

All portfolio amounts, rates and the example clarity score are illustrative. The horizon starts with $100,000 at 9% annual growth. The simulator compares 6% gross growth less 0.40 or 1.25 percentage points in annual costs. Neither uses personal holdings or live market data.

The [access form](https://definitelynotcrizoh-svg.github.io/fin-sight/#briefing) prepares an editable Instagram message in the browser. Visitors must copy it and send it to @finsight_ai_fsa themselves. The site stores no signups and sends no automatic messages.

Use [the direct financials link](https://definitelynotcrizoh-svg.github.io/fin-sight/#financials) to skip the introduction.

## Run locally

**Quickest option:** double-click `index.html`. The browser bundle includes the dataset, so the dashboard also works directly from your files. No server is required to view it.

For development, install Node.js 22 or newer, open a terminal in this folder, and run:

```sh
npm start
```

Open **http://localhost:4173**. No `npm install` is required.

```sh
npm test
```

After editing `src/` or `data/financials.json`, regenerate the browser bundle:

```sh
node scripts/build.mjs
```

Commit `bundle.js` together with your source changes. The test command checks that the bundle matches its source. If npm is unavailable, run `node scripts/serve.mjs`, `node --test`, and `node scripts/build.mjs --check` directly.

Alternative if you have Python but not Node:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

## Project structure

```text
index.html             Page shell and local bundle loader
garden.jpg             Legacy artwork, unused by the homepage
src/research.js        Filing page map and supplemental issuer research
src/motion.js          Editorial sections, charts, simulator and scroll behavior
styles.css             Responsive visual design
src/app.js             UI rendering, navigation, chart and import/export
src/finance.js         Financial calculations and dataset validation
data/financials.json   Sourced historical company data
bundle.js              Generated browser code and data; also works with file://
test/finance.test.js   Annual calculations and data-quality tests
test/home.test.js      Portfolio illustrations and scroll behavior
test/dcf.test.js       Perpetuity, equity bridge, sensitivity and export tests
test/interim.test.js   VN30 membership, period handling, sources and exports
docs/VN30.md           September 2026 source register
scripts/serve.mjs      Small local development server
scripts/build.mjs      Dependency-free browser bundle generation
docs/DATA.md           Sources, units and transcription decisions
docs/PROJECT_GUIDE.md  How to explain and extend the project
```

The data flow is **report → reviewed JSON → validation → ratio calculations → dashboard**. Financial functions are independent of the page, making them easier to test and understand.

## Financial conventions

| Metric | Formula |
| --- | --- |
| Revenue growth | (Current net revenue − previous net revenue) / previous net revenue |
| Net margin | Profit after tax / net revenue |
| Gross margin | Gross profit / net revenue |
| ROA | Profit after tax / average total assets |
| ROE | Profit after tax / average total equity |
| Liabilities / equity | Total liabilities / total equity |
| Current ratio | Current assets / current liabilities |
| Operating cash / profit | Operating cash flow / profit after tax |

Nine-month returns use average balances at 31 December 2025 and 30 September 2026 without annualizing. Annual returns use consecutive year-end observations. Unavailable or non-positive denominators return `null`, displayed as “—”; ROE requires positive opening and closing equity. The 2023 growth, ROA and ROE are unavailable because 2022 is not bundled. For consolidated reports, profit and equity both include non-controlling interests. Liabilities/equity is not the same as interest-bearing debt/equity. Ratios exported to CSV are fractions, e.g. `0.15` means 15%.

## Add data

1. Download the JSON from **Data & sources**, or edit `data/financials.json`.
2. Use the version 2 schema for September 2026. Keep annual records separate. Version 1 remains supported for annual-only imports.
3. Use VND billion for every numeric field. Keep negative profit/cash flow as negative numbers.
4. Include HTTPS source links with report names and page numbers.
5. Load the JSON in the app to preview it. Custom imports remain in the current tab only.
6. Rebuild with `node scripts/build.mjs`, run `npm test`, review the source documents, and commit both the reviewed data and bundle.

The importer checks types, unique tickers/years, source URLs, totals and balance-sheet consistency within 2 VND billion of rounding. Validation cannot establish whether a source is genuine or a figure was transcribed correctly. See [DATA.md](docs/DATA.md) for review requirements.

## Publish on GitHub Pages

This is a static app and supports a repository subpath without configuration.

1. Push this folder to a GitHub repository.
2. In **Settings → Pages**, choose **Deploy from a branch**.
3. Select **main** and **/(root)**, then save.
4. Wait for the Pages deployment to finish and open the address GitHub displays.

The `.nojekyll` file disables Jekyll processing. The GitHub Actions test workflow validates pushes and pull requests; branch-based Pages publishing is separate and is not gated by that test workflow. [GitHub’s publishing documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Limits and next steps

This release is a browser-based analysis application, with a manually maintained public dataset. Notes and watchlists use local browser storage. Scenarios are hypothetical. Coverage excludes automated market feeds, cloud accounts, transcripts, analyst consensus, private AI models and complete statement reproduction. Quotes and ETF data open on external sites. The fonts are optionally loaded from Google Fonts; system fonts work when unavailable. Custom financial data is processed locally and is not uploaded.

Good next milestones are adding 2022 statements, extending annual coverage to more VN30 issuers, a Vietnamese interface, and a licensed data-provider integration with a Python/SQLite backend. Keep each milestone small enough to explain and test. See the [student project guide](docs/PROJECT_GUIDE.md).

## License

The application code is released under the [MIT License](LICENSE). Company reports, names and third-party source materials remain the property of their respective owners; the code license does not relicense those materials. The repository contains selected factual financial figures and source links, not copies of the reports.

### Motion design

The opening zoom, staggered type and progressive reading effects take inspiration from [Mohammad Khakshoor’s scroll-driven-motion](https://github.com/mohammadkhakshoor/scroll-driven-motion). FinSight implements them with its own Canvas, CSS and JavaScript. Pause the orbit with the control beside the globe. The system reduced-motion setting skips the animation and shows the projection directly.
