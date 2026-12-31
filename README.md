# FinSight

[Launch the terminal](https://definitelynotcrizoh-svg.github.io/fin-sight/#market/FPT) · [Explore the homepage](https://definitelynotcrizoh-svg.github.io/fin-sight/)

FinSight is an independent financial intelligence project founded by Chris Lam. The homepage builds a Vinamilk valuation in 3D as you scroll. The terminal lets you research Vietnamese listed companies.

[Compare all 30 VN30 companies](https://definitelynotcrizoh-svg.github.io/fin-sight/#compare) using September 2026 filings. Switch between nine-month and Q3 earnings, read the balance sheet and cash flows, and follow links to the corresponding PDF pages.

Built as a first-year university fintech project using **HTML, CSS, and plain JavaScript**. The site is in Vietnamese and English. No API keys, database, paid data feed or `npm install` are needed. The animation libraries are saved in `vendor/`.

## Stock filter

`#screener` filters the VN30 by up to 16 criteria and by sector. The calculations are in `src/screener.js`; `data/profits.json` holds the profit that belongs to each parent company's shareholders, with filing page numbers. P/E, ROE and 12-month profit use full-year 2025 plus nine months of 2026 minus the same nine months of 2025. ROE divides by equity at 30 September 2026. Prices are the dated closing prices used by the valuations, not live quotes. Visitors can type their own current prices; those stay in their browser, change only this page and are dropped once the saved prices are newer. Saved filters stay in the browser. Imported datasets keep the earlier single-metric screener.

## What it does

- Company dashboard with nine-month earnings, assets and unannualized returns. Banks show net interest income and brokers show operating revenue.
- Source-linked income statements, balance sheets, cash flows, ratios, segment summaries and custom ratios.
- Historical ownership, annual meetings, segments, modeling and management targets for FPT, VNM and HPG. Dividend lines appear when captured.
- A Valuations page with the estimate and share price of all 30 companies, listed A to Z beside the backtest results.
- A short tour on the first visit to the terminal, in both languages. **Guide** can replay it. A second tour explains the sliders on a company's valuation page, and **How to use** replays it.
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

## Vietnamese and English

The site opens in Vietnamese. **VI | EN** in the header switches every screen without reloading, and the browser remembers the choice. Add `?lang=en` or `?lang=vi` before the `#` to share a link in one language. Numbers follow the language: 157.976 in Vietnamese is 157,976 in English. CSV and JSON files stay in English so they open the same way everywhere. The FireAnt panels are asked for the same language, and FireAnt decides what it shows.

Sentences sit beside each other in the code as `say('English','Tiếng Việt')`. Repeated labels and text from the data files are in the word list in `src/language.js`. A test fails if a label has no Vietnamese.

## Price & quarters

**Open terminal** launches [Live Market](https://definitelynotcrizoh-svg.github.io/fin-sight/#market/FPT). Select a ticker for its candlestick chart, use **Expand** for the full window, or open **Price & quarters** for filings summaries. Scroll sideways inside wide panels on phones. **Market breadth** shows broad sectors by traded value with **Sector detail** for the industry table. On small screens **Sector map** opens FireAnt directly. **VN30 members** shows the index table. **VN30 earnings** displays Q3 2026 net profit growth versus Q3 2025 for all 30 bundled issuers, with equal tile sizes and stronger color up to ±100%. These are historical earnings, separate from daily price moves. Select a tile to open the issuer’s income statement. **Gainers** and **Losers** share the watchlist panel. FireAnt supplies session status and updates. Reduced motion hides the moving tape.

The default watchlist shows a sample of companies with the selected ticker first. **Use bookmarks** asks before sending bookmarked symbols to FireAnt for that view. Changing the chart ticker resets the list. Importing custom data disables the market widgets.

Open [FPT’s market view](https://definitelynotcrizoh-svg.github.io/fin-sight/#updates/FPT) or select **Price & quarters** in the terminal. Choose a ticker to load the latest price panel and rolling quarterly income statement and balance sheet summaries. **Refresh** reloads the three panels. The displayed reporting dates depend on FireAnt’s coverage. Prices may be delayed. See [FireAnt’s units guide](https://help.fireant.vn/fireant-web/cong-cu/bang-gia/doc-bang-gia/).

The [FireAnt Widget Builder](https://fireant.vn/widgets/builder) supplies the iframe format. The panels load from FireAnt when opened, require an internet connection and send the selected bundled ticker to FireAnt. No API key is stored. Custom imports cannot open these panels. If blocked, use the provider links below them. The embeds do not write to the bundled dataset, feed the DCF or screener, or become part of CSV exports.

## Five-year discounted cash flow model

[Open the Vinamilk example](https://definitelynotcrizoh-svg.github.io/fin-sight/?v=5#dcf/VNM). Select any of the 15 non-financial issuers in the September snapshot. Banks and securities firms have [their own model](#bank-valuation).

A plain sentence under the total says what has to happen for the value to hold, and it changes with the sliders. Bank pages have one too.

Drag a slider or type in its box. The total stays in view, and **Where the value comes from** shows how each year and the terminal value add up. Select a bar for its calculation.

The tab opens with starting values worked out from each company's own filings. Every value can be changed, and **Reset to filings** brings the starting values back.

1. **Year 1 sales** are the last 12 months to 30 September 2026 plus one year of growth. If the last 12 months are more than 1.5 times the average year since 2024, the average year is used.
2. **Sales growth** for years 2–5 is halfway between recent growth, kept between 3% and 15%, and 3%.
3. **Cash flow margin** is operating profit after 20% tax since January 2024, less the profit that growth has to be paid for with (growth divided by return on capital, 80% at most). Later years have their own margin because growth is slower then.
4. **Cost of capital** (WACC) uses the Vietnamese 10-year bond yield, Damodaran's January 2026 equity risk premium for Vietnam and the US industry beta, adjusted for the company's own debt. **Growth in later years** is 3% for every company.
5. **Enterprise value** is five discounted September cash flows plus the terminal value. See [NYU Stern’s valuation notes](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/lectures/fcff.html).
6. **Value per share** subtracts debt and minority interests, adds cash, deposits and long-term investments, and divides by shares. Each figure links to its PDF page. If the result is negative the tab says "Below zero".
7. The share price is a dated snapshot for comparison. It affects the starting cost of capital through the weight of debt and equity, and nothing else. No rule was adjusted to match a price.
8. The sensitivity grid varies WACC by one percentage point per row and later growth by half a point per column. Select a cell to try it. **Export CSV** saves the inputs, the filed figures with their pages, the forecast and both grids.

The rules were also run on filings from 2023 to 2026 and compared with later prices. The typical value was 43% away from the price that day, and a value above the price did not reliably lead to a better return. Each company's own results are at the bottom of its DCF tab. See [the backtest](docs/BACKTEST.md).

A note marks companies whose past sales, profit or cash flow swing too much for these rules to be reliable. Treat those as a place to start. The results are calculations for study, not advice to buy or sell. The rules are in `src/valuation.js`, the figures in `data/valuation.json` and the sources in the [data notes](docs/DATA.md).

## Bank valuation

Select a bank, SSI or TCX and open **Valuation**. The model starts from shareholders' equity and adds the profit it earns above the return shareholders require. It works like the DCF tab: sliders, a value chart, a sensitivity grid, page links and CSV export. **What the share price assumes** shows the later return on equity that would match the price.

All 15 companies go through one set of rules. Most banks come out above their price. In [a backtest](docs/BANKS_BACKTEST.md) of 57 past valuations, companies valued above their price more often beat the VN-Index a year later, but ranking them by equity ÷ price did about as well. See [the bank model](docs/BANKS.md) for the rules, results and limits. Run `node scripts/backtest-banks.mjs` to repeat the test.

## Valuations page

[All 30 companies](https://definitelynotcrizoh-svg.github.io/fin-sight/#values) in one table: estimated value per share, share price and the gap between them. It opens in alphabetical order and shows the backtest results below the table, because a value above the price is not a reason to buy. The values come from the same functions as each company's own tab and always use the starting assumptions. **Export CSV** saves the rows on screen. The code is in `src/board.js`.

## Visitor counts

Counting is **off** until a [GoatCounter](https://www.goatcounter.com/) site code is entered as `statsCode` in `src/stats.js`. Then run `node scripts/build.mjs`. Only the public address counts, so if the site moves to its own domain, change `statsHost` too.

It counts the pages opened and, once per visit, whether a tour was finished or skipped, a slider moved, a CSV exported or a sign-up message prepared. Typed numbers, notes, searches, names and imported files are never sent. It uses no cookies or third-party script and respects the browser's Global Privacy Control and Do Not Track settings. When counting is on, the Guide shows a privacy note with a button to opt out, which also keeps your own visits out of the numbers.

Share links as `?utm_source=ig&utm_campaign=ep5` before the `#` to see which post brought people in.

## Donate and packages

`#support` and `#offers` are linked from the footers and found by search. The learning kit (`#offers`) also has a homepage button and a place in both menus. Their settings are the four values at the top of `src/offers.js`; run `node scripts/build.mjs` after changing them.

- `supportQR`: save the payment code beside `index.html` as `support-qr.png` (or `.jpg`, `.svg`) and enter that name. If it is empty, the page shows an empty space.
- `supportName`: the account name people should see before they pay. This is public.
- `kitReady`: `true` puts the learning kit on sale, with the payment code and steps on the packages page. `false` shows it as coming soon.
- `kitPrice`: the kit's price in dong.

`kit-preview/` holds pictures of a few real pages from the kit. They are public. Remake them when the kit changes, and never add the kit's own files here.

The site cannot take payments or lock pages. Orders are handled by hand on Instagram.

## Opening page

The opening scene shows a pill of stone blocks with gold light behind the seams. The labels on it are real Q3 2026 net profit growth figures. Scrolling breaks the stone, and the blocks land as the DCF model in three steps. One block stands for VND 2,000 billion. Scroll, or select **Forecast**, **Discount** or **Value**.

1. **Forecast:** five stacks of gold blocks show Vinamilk's projected free cash flow.
2. **Discount:** each tower shrinks to its present value. A thin outline keeps the original height.
3. **Value:** a sixth tower adds the terminal value. Move the cost of capital slider to redraw the scene.

The figures come from the same functions and starting values as the DCF tab. Towers are drawn to scale within each labelled step. The stone pill on the first screen is decorative. The yellow band lists Q3 2026 net profit growth for the bundled VN30 companies.

[Explore Vinamilk’s three statements](https://definitelynotcrizoh-svg.github.io/fin-sight/#statements) by scrolling or selecting a statement button. The 3D preview draws selected figures from the terminal’s bundled September 2026 filing. It is hidden when a custom dataset is active. Select **View in terminal** to open the corresponding statement with page-level source links. The bars compare absolute amounts within each statement. Orange bars indicate current-period outflows.

The homepage also has a portfolio breakdown, a cost comparison, scenario curves and a compounding simulator. The methodology slides horizontally on desktop and stacks on small screens. The operating system’s reduced-motion setting disables pinning and scroll animation.

All portfolio amounts and rates are illustrative. The simulator compares 6% gross growth less 0.40 or 1.25 percentage points in annual costs. Neither uses personal holdings or live market data.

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

After editing `src/` or `data/`, regenerate the browser bundle:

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
src/motion.js          Homepage sections, valuation story, charts and simulator
src/blocks.js          Opening 3D scene: stone pill, DCF block towers, frost effect
src/particles.js       Closing scene: gold dust that changes shape for each link
src/effects.js         Shared motion: headings, counting numbers, menus and dialogs
styles.css             Shared colours and terminal design
home.css               Homepage design
logo.svg, favicon.svg  Brand marks
preview.jpg            Picture shown when the site link is shared (1200 × 630)
skyline.svg            Still skyline shown when 3D is unavailable
fonts/                 Inter Tight and JetBrains Mono, with Vietnamese characters
vendor/                Animation libraries and their licences
src/app.js             UI rendering, navigation, chart and import/export
src/finance.js         Financial calculations and dataset validation
src/valuation.js       Rules for each company's starting DCF values
src/banks.js           Model and starting rules for banks and brokers
src/offers.js          Donate and packages pages
src/stats.js           Visitor counts, off until a site code is added
src/plain.js           One plain sentence that explains each value
src/tour.js            Terminal and slider tours: their stops, text and placement
src/board.js           Rows and export for the Valuations page
data/financials.json   Sourced historical company data
data/valuation.json    Debt, cash, shares, past costs and prices for the DCF
data/banks.json        Equity, profit, shares and prices for banks and brokers
data/bank-backtest.json  Past inputs for the bank backtest
data/bank-record.json  Short version shown in the Valuation tab
bundle.js              Generated browser code and data; also works with file://
test/finance.test.js   Annual calculations and data-quality tests
test/home.test.js      Valuation story, tower scale and portfolio illustrations
test/dcf.test.js       Perpetuity, equity bridge, sensitivity and export tests
test/offers.test.js    Payment code and kit checks
test/stats.test.js     What a visitor count may contain
test/plain.test.js     Sentences for all 30 companies and unusual inputs
test/tour.test.js      Tour stops, languages and page targets
test/board.test.js     Valuations page rows, order and export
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

This release is a browser-based analysis application, with a manually maintained public dataset. Notes and watchlists use local browser storage. Scenarios are hypothetical. Coverage excludes automated market feeds, cloud accounts, transcripts, analyst consensus, private AI models and complete statement reproduction. Quotes and ETF data open on external sites. Fonts load from this folder. Custom financial data is processed locally and is not uploaded.

Good next milestones are adding 2022 statements, extending annual coverage to more VN30 issuers, a Vietnamese interface, and a licensed data-provider integration with a Python/SQLite backend. Keep each milestone small enough to explain and test. See the [student project guide](docs/PROJECT_GUIDE.md).

## License

The application code is released under the [MIT License](LICENSE). Company reports, names and third-party source materials remain the property of their respective owners; the code license does not relicense those materials. The libraries in `vendor/` and the fonts in `fonts/` keep their own licences. The repository contains selected factual financial figures and source links, not copies of the reports.

### Motion design

| Library | Used for | Licence |
| --- | --- | --- |
| [GSAP 3.15.1](https://github.com/greensock/GSAP) with ScrollTrigger and SplitText | Headings, counting numbers, panels | [GreenSock standard licence](https://gsap.com/standard-license), free to use here |
| [Lenis 1.3.32](https://github.com/darkroomengineering/lenis) | Smooth homepage scrolling | MIT |
| [three.js 0.188.0](https://github.com/mrdoob/three.js) | Opening and closing 3D scenes | MIT |
| [Inter Tight](https://github.com/rsms/inter-tight) | Headings, text and figures | SIL Open Font License |
| [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) | Small labels and notes | SIL Open Font License |

`vendor/three.custom.min.js` holds only the parts of three.js that the scene uses. The command to rebuild it is in `vendor/three.entry.js`. The scenes load only on the homepage.

Colours are set once at the top of `styles.css`: black, white and the logo's yellow. Losses use coral and always carry a minus sign. FireAnt's panels keep their own green and red.

The pause button in the opening bar stops the 3D scene. The system reduced-motion setting removes the scroll animation and shows the finished valuation. If a library does not load, the text, figures and controls still work.

The look of the 3D scenes, frost transition, measuring lines and small labels takes inspiration from [igloo.inc](https://www.igloo.inc) by Abeto. All models, shaders and code here are original to FinSight. The scroll-led storytelling also takes inspiration from [Mohammad Khakshoor's scroll-driven-motion](https://github.com/mohammadkhakshoor/scroll-driven-motion).
