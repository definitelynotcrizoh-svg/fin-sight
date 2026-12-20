// Pure functions: the same calculations run in the browser and in Node tests.
export function ratio(numerator, denominator) {
  return Number.isFinite(numerator) && Number.isFinite(denominator) && denominator > 0
    ? numerator / denominator : null;
}

export function growth(current, previous) {
  // A zero or negative baseline does not produce a meaningful conventional growth rate.
  return previous > 0 && Number.isFinite(current) ? (current - previous) / previous : null;
}

export function metrics(row, previous) {
  const prior = previous?.year === row.year - 1 ? previous : null;
  return {
    revenueGrowth: prior ? growth(row.revenue, prior.revenue) : null,
    profitGrowth: prior ? growth(row.netProfit, prior.netProfit) : null,
    netMargin: ratio(row.netProfit, row.revenue),
    grossMargin: ratio(row.grossProfit, row.revenue),
    roa: prior ? ratio(row.netProfit, (row.assets + prior.assets) / 2) : null,
    roe: prior && row.equity > 0 && prior.equity > 0
      ? ratio(row.netProfit, (row.equity + prior.equity) / 2) : null,
    liabilitiesToEquity: ratio(row.liabilities, row.equity),
    currentRatio: ratio(row.currentAssets, row.currentLiabilities),
    workingCapital: row.currentAssets - row.currentLiabilities,
    freeCashFlow: Number.isFinite(row.capex) ? row.operatingCashFlow + row.capex : null,
    operatingMargin: ratio(row.operatingProfit, row.revenue),
    cashConversion: ratio(row.operatingCashFlow, row.netProfit)
  };
}

export const FIELDS = ['revenue', 'grossProfit', 'netProfit', 'assets', 'liabilities',
  'equity', 'currentAssets', 'currentLiabilities', 'operatingCashFlow'];

export const DETAIL = ['sales', 'deductions', 'cost', 'interest', 'selling', 'operatingProfit',
  'pretax', 'cash', 'inventory', 'capex', 'investing', 'financing', 'dividends'];

export function validateDataset(data) {
  if (!data || data.schemaVersion !== 1 || data.unit !== 'VND billion'
      || !Array.isArray(data.companies) || data.companies.length < 1 || data.companies.length > 100) {
    throw new Error('Use schemaVersion 1, unit "VND billion", and 1–100 companies.');
  }
  if (data.accountingBasis !== 'VAS' || data.scope !== 'consolidated' || data.period !== 'annual')
    throw new Error('Version 1 requires accountingBasis "VAS", scope "consolidated", and period "annual".');
  const tickers = new Set();
  for (const company of data.companies) {
    if (typeof company.ticker !== 'string' || !/^[A-Z0-9]{2,8}$/.test(company.ticker) || tickers.has(company.ticker))
      throw new Error('Each company needs a unique ticker of 2–8 uppercase letters or digits.');
    tickers.add(company.ticker);
    for (const key of ['name', 'sector']) {
      if (typeof company[key] !== 'string' || !company[key].trim() || company[key].length > 100)
        throw new Error(`${company.ticker}: ${key} must contain 1–100 characters.`);
    }
    if (!Array.isArray(company.financials) || !company.financials.length || company.financials.length > 50)
      throw new Error(`${company.ticker}: provide 1–50 annual records.`);
    const years = new Set();
    for (const row of company.financials) {
      const label = `${company.ticker} ${row.year}`;
      if (!Number.isInteger(row.year) || row.year < 2000 || row.year > 2100 || years.has(row.year))
        throw new Error(`${company.ticker}: years must be unique integers from 2000 to 2100.`);
      years.add(row.year);
      for (const key of [...FIELDS, ...DETAIL.filter(key => key in row)]) {
        if (!Number.isFinite(row[key]) || Math.abs(row[key]) > 1e9)
          throw new Error(`${label}: ${key} must be a finite number, at most 1 billion in magnitude.`);
      }
      for (const key of ['revenue', 'assets', 'liabilities', 'currentAssets', 'currentLiabilities']) {
        if (row[key] < 0) throw new Error(`${label}: ${key} cannot be negative.`);
      }
      // The packaged data is rounded to whole VND billions. Allow rounding of three line items.
      if (Math.abs(row.assets - row.liabilities - row.equity) > 2)
        throw new Error(`${label}: assets must equal liabilities + equity (tolerance: 2 VND bn).`);
      if (row.currentAssets > row.assets || row.currentLiabilities > row.liabilities)
        throw new Error(`${label}: current balances cannot exceed total balances.`);
      if (row.grossProfit > row.revenue)
        throw new Error(`${label}: gross profit cannot exceed net revenue.`);
      if (!Array.isArray(row.sources) || !row.sources.length || row.sources.length > 10)
        throw new Error(`${label}: include at least one source.`);
      for (const source of row.sources) {
        let url;
        try { url = new URL(source.url); } catch { throw new Error(`${label}: invalid source URL.`); }
        if (url.protocol !== 'https:' || url.username || url.password)
          throw new Error(`${label}: sources must be public HTTPS URLs.`);
        if (typeof source.label !== 'string' || !source.label.trim() || source.label.length > 250)
          throw new Error(`${label}: each source needs a label of 1–250 characters.`);
      }
    }
  }
  return data;
}

export function annualRows(company) {
  return [...company.financials].sort((a, b) => a.year - b.year);
}

export function analyze(company, year) {
  const row = company.financials.find(item => item.year === Number(year));
  if (!row) return null;
  const previous = company.financials.find(item => item.year === row.year - 1);
  return { ...row, ...metrics(row, previous) };
}

function csvCell(value) {
  let text = String(value ?? '');
  // Text beginning with spreadsheet formula characters is exported as literal text.
  if (typeof value === 'string' && /^[\s]*[=+\-@]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}

export function toCSV(companies, year) {
  const headers = ['ticker', 'company', 'sector', 'year', 'unit', ...FIELDS, ...DETAIL,
    ...Object.keys(metrics({})), 'sourceURLs'];
  const rows = companies.flatMap(company => annualRows(company).filter(row => year == null || row.year === year).map(row => {
    const calculated = analyze(company, row.year);
    return [company.ticker, company.name, company.sector, row.year, 'VND billion',
      ...[...FIELDS, ...DETAIL].map(key => row[key]),
      ...Object.keys(metrics({})).map(key => calculated[key]),
      row.sources.map(source => source.url).join(' | ')];
  }));
  return [headers, ...rows].map(row => row.map(csvCell).join(',')).join('\r\n');
}

// A scenario starts with actual revenue. Inputs are percentages, not fractions.
export function scenario(base, rate, margin, years = 3) {
  if (![rate, margin].every(x => Number.isFinite(x) && Math.abs(x) <= 100)
    || !Number.isInteger(years) || years < 1 || years > 10) throw new Error('Invalid scenario inputs.');
  return Array.from({ length: years }, (_, i) => {
    const revenue = base.revenue * (1 + rate / 100) ** (i + 1);
    return {year: base.year + i + 1, revenue, netProfit: revenue * margin / 100};
  });
}
