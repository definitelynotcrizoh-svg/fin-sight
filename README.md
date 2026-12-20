# Fin Sight

[Launch the terminal](https://definitelynotcrizoh-svg.github.io/fin-sight/#financials) · [Explore the homepage](https://definitelynotcrizoh-svg.github.io/fin-sight/)

Fin Sight is an independent student project. The visual design draws on the [Fiscal Terminal product page](https://fiscal.ai/products/terminal/). The code, generated garden artwork and research dataset were assembled separately. There is no Fiscal integration or affiliation.

A financial statement analysis web app for Vietnamese listed companies. Explore FPT, Vinamilk (VNM), and Hòa Phát (HPG), compare their fundamentals, and trace the figures back to company reports.

Built as a first-year university fintech project using **HTML, CSS, and plain JavaScript**. No API keys, database, paid data feed, or npm dependencies are needed.

## What it does

- Company dashboard with annual revenue, profit, margins and return on equity.
- Source-linked income statements, balance sheets, cash flows, ratios, segment summaries and custom ratios.
- Historical ownership, annual meeting announcements, dividend cash flows and management targets versus actuals.
- Company search with / or Cmd/Ctrl + K, a screener, watchlist and saved notes.
- Three-year user scenarios, interactive annual charts and links to market and ETF providers.
- Side-by-side comparisons, sortable by revenue, growth, margin and ROE.
- Transparent formulas and source links for each company-year.
- CSV export, JSON dataset download, and validated custom JSON import.
- Responsive layout, keyboard navigation, and readable tables alongside charts.
- Filtered screen exports include only the selected year and matching companies. Company exports include all years.
- Automated tests for accounting calculations, edge cases and data quality.

**Data scope:** nine company-year records covering **2023–2025**, each with 22 consolidated VAS figures from 2024 and 2025 filings. Values are rounded to whole **VND billions**. This is historical data, not the latest available reporting period. There is no automatic refresh or live stock-price feed. See [data provenance](docs/DATA.md).

## Opening page

Scroll to move the garden and the terminal preview. The pause button saves your animation preference on this device. The page also honors the operating system’s reduced-motion setting. The terminal itself stays static. Use [the direct financials link](https://definitelynotcrizoh-svg.github.io/fin-sight/#financials) to skip the introduction.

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
garden.jpg             Generated homepage artwork
src/research.js        Filing page map and supplemental issuer research
src/motion.js          Scroll effects, ambient lighting and reduced-motion handling
styles.css             Responsive visual design
src/app.js             UI rendering, navigation, chart and import/export
src/finance.js         Financial calculations and dataset validation
data/financials.json   Sourced historical company data
bundle.js              Generated browser code and data; also works with file://
test/finance.test.js   Calculation and data-quality tests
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
| Net margin | Consolidated profit after tax / net revenue |
| Gross margin | Gross profit / net revenue |
| ROA | Consolidated profit after tax / average total assets |
| ROE | Consolidated profit after tax / average total equity |
| Liabilities / equity | Total liabilities / total equity |
| Current ratio | Current assets / current liabilities |
| Operating cash / profit | Operating cash flow / consolidated profit after tax |

Average balances use consecutive year-end observations. Unavailable or non-positive denominators return `null`, displayed as “—”; ROE requires positive opening and closing equity. The 2023 growth, ROA and ROE are unavailable because 2022 is not bundled. Total profit and equity both include non-controlling interests. Liabilities/equity is not the same as interest-bearing debt/equity. Ratios exported to CSV are fractions, e.g. `0.15` means 15%.

## Add data

1. Download the JSON from **Data & sources**, or edit `data/financials.json`.
2. Add a company or annual record using the existing schema and consolidated VAS basis.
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

Good next milestones are adding 2022 statements, expanding one industry for more meaningful peer comparisons, a Vietnamese interface, and a licensed data-provider integration with a Python/SQLite backend. Keep each milestone small enough to explain and test. See the [student project guide](docs/PROJECT_GUIDE.md).

## License

The application code is released under the [MIT License](LICENSE). Company reports, names and third-party source materials remain the property of their respective owners; the code license does not relicense those materials. The repository contains selected factual financial figures and source links, not copies of the reports.
