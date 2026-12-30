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
    workingCapital: Number.isFinite(row.currentAssets) && Number.isFinite(row.currentLiabilities)
      ? row.currentAssets - row.currentLiabilities : null,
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
  const interim = data?.schemaVersion === 2;
  if (!data || (!interim && data.schemaVersion !== 1) || data.unit !== 'VND billion'
      || !Array.isArray(data.companies) || data.companies.length < 1 || data.companies.length > 100) {
    throw new Error('Use schemaVersion 1 or 2, unit "VND billion", and 1–100 companies.');
  }
  if (interim && (data.period !== '2026-09-30' || data.accountingBasis !== 'VAS'))
    throw new Error('Version 2 requires the 30 September 2026 VAS snapshot.');
  if (!interim && (data.accountingBasis !== 'VAS' || data.scope !== 'consolidated' || data.period !== 'annual'))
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
    if (interim) validateInterim(company);
    else if (company.interim) throw new Error('Use version 2 for interim statements.');
    if (!Array.isArray(company.financials) || (!interim && !company.financials.length) || company.financials.length > 50)
      throw new Error(`${company.ticker}: provide 1–50 annual records.`);
    const years = new Set();
    for (const row of company.financials) {
      if (interim && row.year >= 2026) throw new Error('Only completed years before 2026 belong in the annual archive.');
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

export function csvCell(value) {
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

// The September filing presents separate comparative periods for flows and balances.
export const BALANCES = ['assets','liabilities','equity','currentAssets','currentLiabilities','cash','inventory','loans','deposits'];
export const INCOME = {
  bank: ['netInterest','fees','pretax','netProfit'],
  broker: ['tradingRevenue','pretax','netProfit'],
  corporate: ['revenue','cost','grossProfit','operatingProfit','pretax','netProfit']
};
export const CASH = ['operatingCashFlow','investing','financing','cashChange','capex','dividends'];
export const SNAPSHOT = '9M 2026';

function validateInterim(c) {
  const report = c.interim;
  if (!report || typeof report.kind!=='string' || !Object.hasOwn(INCOME,report.kind) || !['issuer','consolidated'].includes(report.scope))
    throw new Error(c.ticker+' needs an interim statement type and scope.');
  const url = new URL(report.url);
  if (typeof report.url !== 'string' || url.protocol!=='https:' || url.username || url.password || url.hash)
    throw new Error('Use an HTTPS filing URL without a page fragment.');
  const income=INCOME[report.kind];
  const required=[...income,...CASH.slice(0,4),'assets','liabilities','equity'];
  if (report.kind==='bank') required.push('loans','deposits');
  else required.push('currentAssets','currentLiabilities','cash');
  if (report.kind==='corporate') required.push('inventory','capex');
  const fields=report.lines;
  if (!fields||typeof fields!=='object'||Array.isArray(fields)) throw new Error('Missing statement lines.');
  for (const k of required) if (!Object.hasOwn(fields,k)) throw new Error(c.ticker+' is missing '+k);
  for (const [k,line] of Object.entries(fields)) {
    if (![...required,'dividends'].includes(k) || !Number.isInteger(line.page) || line.page<1 || line.page>2000)
      throw new Error('Unrecognized line or invalid PDF page for '+k);
    if (line.derived!==undefined && (line.derived!==true || k!=='liabilities'))
      throw new Error('Only liabilities may be derived from assets less equity.');
    const keys=income.includes(k)?['value','prior','q3','q3Prior']:['value','prior'];
    for (const key of keys) if (!Number.isSafeInteger(line[key]) || Math.abs(line[key])>1e9)
      throw new Error('Invalid '+key+' amount for '+k);
  }
  for (const col of ['value','prior','q3','q3Prior']) {
    const amount=k=>fields[k][col];
    const check=(a,b)=>{ if (Math.abs(a-b)>2) throw new Error(c.ticker+' totals do not reconcile for '+col); };
    if (report.kind==='corporate') check(amount('revenue')-amount('cost'),amount('grossProfit'));
    if (col.startsWith('q3')) continue;
    check(amount('assets'),amount('liabilities')+amount('equity'));
    check(amount('cashChange'),amount('operatingCashFlow')+amount('investing')+amount('financing'));
    if (amount('assets')<0 || amount('liabilities')<0 || (report.kind!=='bank' &&
        (amount('currentAssets')<0 || amount('currentLiabilities')<0 ||
         amount('currentAssets')>amount('assets') || amount('currentLiabilities')>amount('liabilities'))))
      throw new Error('Check the balance sheet for '+c.ticker);
  }
}

// The prior balance is the opening balance for 2026. Prior-period returns
// require other opening balances, so we leave them unavailable.
export function interimRows(company,quarter=false) {
  const {kind,lines}=company.interim;
  const columns=quarter?['q3','q3Prior']:['value','prior'];
  const rows=columns.map((col,index)=>{
    const row={year:2026-index};
    for (const [k,line] of Object.entries(lines)) {
      if (!quarter || INCOME[kind].includes(k)) row[k]=line[col];
    }
    return row;
  });
  return rows.map((row,i)=>{
    const prior=rows[i+1];
    const calculated=metrics(row,prior);
    if (quarter) calculated.roe=calculated.roa=null;
    return {...row,...calculated};
  });
}

export function interimCSV(companies) {
  const rows=[['ticker','company','sector','scope','unit','field','period','value','comparisonPeriod','comparisonValue','source','calculation']];
  for (const c of companies) {
    const r=c.interim;
    for (const [k,line] of Object.entries(r.lines)) {
      const balance=BALANCES.includes(k);
      const common=[c.ticker,c.name,c.sector,r.scope,'VND billion',k];
      const source=r.url+'#page='+line.page;
      rows.push([...common,balance?'2026-09-30':'9M 2026',line.value,balance?'2025-12-31':'9M 2025',line.prior,source,
        line.derived?'Assets less equity':'']);
      if (INCOME[r.kind].includes(k)) rows.push([...common,'Q3 2026',line.q3,'Q3 2025',line.q3Prior,source,'']);
    }
    const [current,previous]=interimRows(c);
    for(const k of Object.keys(metrics({}))){
      if (!Number.isFinite(current[k]))continue;
      const balance=['currentRatio','liabilitiesToEquity','workingCapital'].includes(k);
      const unit=['workingCapital','freeCashFlow'].includes(k)?'VND billion':
        ['currentRatio','liabilitiesToEquity','cashConversion'].includes(k)?'multiple':'fraction';
      const prior=Number.isFinite(previous[k]);
      rows.push([c.ticker,c.name,c.sector,r.scope,unit,k,balance?'2026-09-30':'9M 2026',current[k],
        prior?(balance?'2025-12-31':'9M 2025'):'',prior?previous[k]:'',r.url,'Calculated from rounded filing lines']);
    }
  }
  return rows.map(r=>r.map(csvCell).join(',')).join('\r\n');
}

// Five year-end cash flows followed by a growing perpetuity. The margin can differ after year
// five, because slower growth needs less reinvestment.
// Rates are entered in percentage points. All monetary values use VND billion.
export function discountedCashFlow({sales,growthRate,margin,terminalMargin=margin,wacc,terminal,claims,shares}) {
  const rates=[growthRate,margin,terminalMargin,wacc,terminal];
  if(!Number.isFinite(sales)||sales<=0||sales>1e9)throw Error('Enter positive first-year sales up to 1 billion VND bn.');
  if(!rates.every(Number.isFinite))throw Error('Fill in every rate.');
  if(growthRate<=-100||growthRate>100||margin<=0||margin>100||terminalMargin<=0||terminalMargin>100)
    throw Error('Growth must exceed −100% and be at most 100%. The model requires a positive cash flow margin up to 100%.');
  if(wacc<=0||wacc>100||terminal<=-100||terminal>=wacc)
    throw Error('Use a positive WACC up to 100% and a terminal growth rate above −100% and below WACC.');
  if(claims!=null&&(!Number.isFinite(claims)||Math.abs(claims)>1e9))
    throw Error('Enter net claims in VND billion.');
  if(shares!=null&&(claims==null||!Number.isFinite(shares)||shares<0.001||shares>1e9))
    throw Error('For per-share value, enter net claims and diluted shares in millions (at least 0.001).');
  const forecast=Array.from({length:5},(_,i)=>{
    const revenue=sales*(1+growthRate/100)**i;
    const fcff=revenue*margin/100;
    const factor=(1+wacc/100)**(-i-1);
    return {year:i+1,revenue,fcff,factor,pv:fcff*factor};
  });
  const last=forecast.at(-1);
  const terminalValue=last.revenue*terminalMargin/100*(1+terminal/100)*100/(wacc-terminal);
  const terminalPV=terminalValue*last.factor;
  const explicitPV=forecast.reduce((sum,y)=>sum+y.pv,0);
  const enterprise=explicitPV+terminalPV;
  const equity=claims==null?null:enterprise-claims;
  const perShare=shares==null||equity<0?null:equity*1000/shares;
  if(!Number.isFinite(enterprise)||enterprise>Number.MAX_SAFE_INTEGER)
    throw Error('Check the scale of sales and the spread between WACC and growth.');
  return {forecast,terminalValue,terminalPV,explicitPV,enterprise,equity,perShare};
}

export function sensitivity(inputs) {
  const offsets=[-2,-1,0,1,2];
  const growths=offsets.map(n=>inputs.terminal+n*0.5);
  const rows=offsets.map(n=>{
    const wacc=inputs.wacc+n;
    const values=growths.map(terminal=>{
      try { return discountedCashFlow({...inputs,wacc,terminal}).enterprise; }
      catch { return null; }
    });
    return {wacc,values};
  });
  return {growths,rows};
}

// `row` is the company's record in data/valuation.json. It adds the filed figure and its page.
export function valuationCSV(company,inputs,row) {
  const m=discountedCashFlow(inputs), grid=sensitivity(inputs);
  const line=company.interim.lines.revenue;
  const filed=(...keys)=>{
    if(!row)return [];
    const parts=keys.map(k=>k==='shares'?row.shares:row.bridge[k]);
    return ['In filing',parts.reduce((sum,p)=>sum+p.value,0),...new Set(parts.map(p=>company.interim.url+'#page='+p.page))];
  };
  const rows=[
    [company.ticker,'Illustrative DCF at 30 Sep 2026','VND billion unless specified'],
    ['Reported 9M 2026 net revenue',line.value,company.interim.url+'#page='+line.page],
    ['Year 1 revenue',inputs.sales],['Growth years 2-5 (%)',inputs.growthRate],
    ['FCFF margin years 1-5 (%)',inputs.margin],['FCFF margin after year 5 (%)',inputs.terminalMargin??inputs.margin],['WACC (%)',inputs.wacc],['Terminal growth (%)',inputs.terminal],
    ['Year ending','Revenue','FCFF','Discount factor','Present value'],
    ...m.forecast.map(r=>['Sep '+(2026+r.year),r.revenue,r.fcff,r.factor,r.pv]),
    ['PV of 5 years',m.explicitPV],['Terminal value at year 5',m.terminalValue],
    ['PV of terminal value',m.terminalPV],['Enterprise value',m.enterprise],
    ['Debt',inputs.debt,...filed('shortDebt','longDebt')],['Cash and deposits',inputs.cash,...filed('cash','deposits')],
    ['Minority interests',inputs.minority,...filed('minority')],['Long-term investments',inputs.investments,...filed('investments')],
    ['Net claims',inputs.claims],['Equity value',m.equity],['Shares (millions)',inputs.shares,...filed('shares')],
    ['Value per share (VND)',m.perShare],['Share price entered (VND)',inputs.price],[],
    ['Enterprise value sensitivity'],['WACC (%) / terminal growth (%)',...grid.growths],
    ...grid.rows.map(r=>[r.wacc,...r.values])
  ];
  if(m.perShare!=null)rows.push([],['Value per share sensitivity (VND)'],['WACC (%) / terminal growth (%)',...grid.growths],
    ...grid.rows.map(r=>[r.wacc,...r.values.map(v=>v==null||v<inputs.claims?null:(v-inputs.claims)*1000/inputs.shares)]));
  return rows.map(row=>row.map(csvCell).join(',')).join('\r\n');
}
