import { discountedCashFlow, sensitivity, valuationCSV, BALANCES, INCOME, CASH, SNAPSHOT, interimRows, interimCSV, analyze, annualRows, growth, ratio, scenario, toCSV, validateDataset } from './finance.js';

// The build script supplies packagedData and the reviewed issuer profiles.
const root = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const repo = 'https://github.com/definitelynotcrizoh-svg/fin-sight';
const escapeHTML = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const external = (url, label) => `<a class="external" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(label)} ↗</a>`;
const join = (items, fn) => items.map(fn).join('');
const num = (v, d=0) => Number.isFinite(v) ? v.toLocaleString('en-US',{minimumFractionDigits:d, maximumFractionDigits:d}) : '—';
const pct = v => Number.isFinite(v) ? num(v*100,2)+'%' : '—';
const titles = {
  netInterest:'Net interest income', fees:'Net fee income', loans:'Net customer loans', deposits:'Customer deposits',
  tradingRevenue:'Operating revenue', cashChange:'Net cash flow before FX',
  sales:'Gross sales', deductions:'Revenue deductions', revenue:'Net revenue', cost:'Cost of sales', grossProfit:'Gross profit',
  interest:'Interest expense', selling:'Selling expenses', operatingProfit:'Operating profit', pretax:'Profit before tax', netProfit:'Net profit',
  cash:'Cash & equivalents', inventory:'Inventories', currentAssets:'Current assets', assets:'Total assets', currentLiabilities:'Current liabilities',
  liabilities:'Total liabilities', equity:'Total equity', workingCapital:'Working capital', operatingCashFlow:'Operating cash flow',
  capex:'Long-term asset purchases', investing:'Investing cash flow', dividends:'Cash distributions', financing:'Financing cash flow',
  freeCashFlow:'Free cash flow', revenueGrowth:'Revenue growth', profitGrowth:'Net profit growth', netMargin:'Net margin',
  grossMargin:'Gross margin', operatingMargin:'Operating margin', roe:'Return on equity', roa:'Return on assets',
  currentRatio:'Current ratio', cashConversion:'Cash conversion', liabilitiesToEquity:'Liabilities / equity'
};
const formulas = {
  revenueGrowth:'Net revenue ÷ prior-year revenue − 1', profitGrowth:'Net profit ÷ prior-year profit − 1',
  netMargin:'Net profit ÷ net revenue', grossMargin:'Gross profit ÷ net revenue', operatingMargin:'Operating profit ÷ net revenue',
  roe:'Net profit ÷ average equity', roa:'Net profit ÷ average assets', currentRatio:'Current assets ÷ current liabilities',
  cashConversion:'Operating cash flow ÷ net profit', liabilitiesToEquity:'Total liabilities ÷ equity',
  workingCapital:'Current assets − current liabilities', freeCashFlow:'Operating cash flow + signed purchases of fixed and other long-term assets'
};
const statements = {
  'Income Statement':'sales deductions revenue revenueGrowth cost grossProfit grossMargin interest selling operatingProfit operatingMargin pretax netProfit profitGrowth netMargin',
  'Balance Sheet':'cash inventory currentAssets assets currentLiabilities liabilities equity workingCapital currentRatio liabilitiesToEquity',
  'Cash Flow Statement':'operatingCashFlow capex investing dividends financing freeCashFlow cashConversion',
  Ratios:'revenueGrowth profitGrowth grossMargin operatingMargin netMargin roe roa currentRatio liabilitiesToEquity cashConversion',
  'Segments & KPIs':'', 'Custom Metrics':''
};
const companyViews = {overview:'Overview',financials:'Financials',updates:'Price & quarters',dcf:'DCF valuation',ir:'Investor Relations',research:'Research',estimates:'Estimates',news:'News',ownership:'Ownership',industry:'Industry',dividends:'Dividends',modeling:'Modeling',filings:'Filings'};
const side = {market:'Markets',dashboard:'Dashboard',financials:'Analysis',charts:'Charting',compare:'Compare',screener:'Screener',watchlist:'Watchlist',calendar:'Calendar',sources:'Data',methodology:'Guide'};
const icons = {
  dashboard:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  financials:'M5 3h10l4 4v14H5z M14 3v5h5 M9 17v-3m3 3v-6m3 6v-4',
  charts:'M3 3v18h18 M6 15l5-6 4 3 6-8',compare:'M4 20V9h4v11z M10 20V3h4v17z M16 20V6h4v14z',
  screener:'M3 6h6m4 0h8M3 12h12m4 0h2M3 18h3m4 0h11M9 4v4h4V4zM15 10v4h4v-4zM6 16v4h4v-4z',
  watchlist:'M5 3h14v18l-7-5-7 5z',calendar:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4M8 14h1m4 0h1',
  market:'M2 12h5l3-8 4 16 3-8h5',sources:'M4 5Q12 0 20 5V19Q12 24 4 19zM4 5Q12 10 20 5M4 12Q12 17 20 12',
  methodology:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3h.01',
  search:'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0M15 15l6 6',notes:'M13 5H4v15h15v-9M9 15l1-4 9-9 3 3-9 9z',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',arrow:'M5 5v7q0 3 3 3h11m-4-4 4 4-4 4'
};
const icon = key => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[key]}"/></svg>`;
const brand = '<a href="#home" class="brand"><img alt="" src="./favicon.svg?v=6">FinSight</a>';
const labels = Object.keys(titles);
let data = packagedData, company = data.companies[0], year = SNAPSHOT, quarter = false;
let view, statement = 'Income Statement', metric = 'netProfit', unit = 'B', reverse = false, decimals = 0;
let firstYear = 0, lastYear = 9999, filter = '', threshold = '', testKey = 'profitGrowth', sortKey = 'netProfit', ascending = false;
let numerator = 'cash', denominator = 'currentLiabilities', comparison = true;
let watch = read('watch').split(','), notice;
const isBuiltIn = () => data === packagedData;
const profile = () => isBuiltIn() ? profiles[company.ticker] : null;
const years = () => [...new Set(data.companies.flatMap(c=>c.financials.map(r=>r.year)))].sort();
const latest = c => analyze(c, annualRows(c).at(-1)?.year);
const interim = () => year===SNAPSHOT;
const reportFor = c => interim() ? interimRows(c)[0] : analyze(c,year);
const row = () => reportFor(company);
const defaultPeriod = c => c.interim ? SNAPSHOT : latest(c).year;
const scopeLabel = c => c.interim.scope==='issuer'?'Issuer-level':'Consolidated';
const archiveViews = ['estimates','ownership'];
function available(k,c=company) {
  if(k==='updates')return isBuiltIn();
  if(archiveViews.includes(k)||k==='segments') return isBuiltIn() && !!profiles[c.ticker];
  if(k==='dcf')return c.interim?.kind==='corporate';
  if(k==='modeling') return !!c.financials.length;
  if(k==='dividends') return interim()?!!c.interim?.lines.dividends:c.financials.some(r=>r.dividends!=null);
  return true;
}
const availableKeys = (list,keys=labels) => {
  const rows=list.flatMap(c=>interim()?interimRows(c):annualRows(c).map(r=>analyze(c,r.year)));
  return keys.filter(k=>rows.some(r=>Number.isFinite(r[k])));
};
const unitLabel = () => 'VND '+({M:'million',B:'billion',T:'trillion'})[unit];
const percentKey = k => /Growth|Margin|^roe$|^roa$/.test(k);
const multiple = k => ['currentRatio','liabilitiesToEquity','cashConversion','custom'].includes(k);
function fmt(key,v) {
  if (!Number.isFinite(v)) return '—';
  if (percentKey(key)) return pct(v);
  if (multiple(key)) return num(v,2)+'×';
  return num(v*({M:1000,B:1,T:0.001})[unit], unit==='T'?3:decimals);
}
function read(key) { try { return localStorage.getItem('fs:'+key)||''; } catch { return ''; } }
function save(key,value) {
  try { localStorage.setItem('fs:'+key,value); return true; }
  catch { notify('Browser storage is unavailable. Changes will only last in this tab.'); return false; }
}
function notify(message) {
  const el=document.querySelector('#status');
  el.textContent=message; el.hidden=false;
  clearTimeout(notice); notice=setTimeout(()=>el.hidden=true,4000);
}
function select(id,items,value,label,names={}) {
  return `<select id="${id}" aria-label="${label}">${join(items,k=>`<option value="${escapeHTML(k)}" ${k==value?'selected':''}>${escapeHTML(names[k]??k)}</option>`)}</select>`;
}
function logo(c) {
  return `<span class="logo ${isBuiltIn()?c.ticker:''}">${c.ticker.slice(0,3)}</span>`;
}
function route(key) { return '#'+key+'/'+company.ticker; }
function companyLink(c,tab='financials') {
  return `<a class="company-link" href="#${tab}/${c.ticker}">${logo(c)}<span>${escapeHTML(c.name)}<small>${c.ticker} · ${escapeHTML(c.sector)}</small></span></a>`;
}
function delta(v) {
  return v==null?'—':`<span class="delta ${v<0?'red':''}">${v>0?'+':''}${pct(v)}</span>`;
}
function source(r,key) {
  const url=r.sources[0].url;
  if(!profile()) return url;
  const group=['currentAssets cash inventory','assets','liabilities currentLiabilities','equity',
    'sales deductions revenue cost grossProfit interest selling operatingProfit pretax netProfit','operatingCashFlow','capex','investing','financing dividends']
    .findIndex(keys=>keys.split(' ').includes(key));
  return group<0?url:url.split('#')[0]+'#page='+profile().pages[Number(r.year===2025)][group];
}
function annualLink(page,label) {
  const file=profile().annual || analyze(company,2024).sources[0].url;
  return external(file.split('#')[0]+'#page='+page,label+' · p. '+page);
}
function simpleTable(c,keys) {
  if(c.interim){
    const rows=interimRows(c);
    const income=INCOME[c.interim.kind];
    const fields=keys.startsWith('sales')?income:[income[0],'netProfit','operatingCashFlow','investing','financing','cashChange'];
    return `<table><thead><tr><th>${c.ticker}</th><th>9M 2026</th><th>9M 2025</th></tr></thead><tbody>
    ${join(fields,k=>`<tr><td>${titles[k]}</td>${join(rows,r=>`<td>${fmt(k,r[k])}</td>`)}</tr>`)}</tbody></table>`;
  }
  const rows=annualRows(c).slice(-3).reverse();
  return `<table><thead><tr><th>Fiscal year</th>${join(rows,r=>`<th>${r.year}</th>`)}</tr></thead><tbody>
  ${join(keys.split(' '),k=>`<tr><td>${titles[k]}</td>${join(rows,r=>`<td>${fmt(k,r[k])}</td>`)}</tr>`)}</tbody></table>`;
}
function bookmark(c) {
  const saved=watch.includes(c.ticker);
  return `<button class="plain ${saved?'saved':''}" data-watch="${c.ticker}" aria-pressed="${saved}" title="${saved?'Remove from':'Add to'} watchlist" aria-label="Bookmark ${c.ticker}">${icon('watchlist')}</button>`;
}
function shell() {
  const analysis=Object.hasOwn(companyViews,view);
  const isQuarter=interim()&&quarter&&view==='financials'&&statement==='Income Statement';
  const r=isQuarter?interimRows(company,true)[0]:row();
  const sideKey=analysis?'financials':view;
  return `<div class="terminal"><nav class="rail" aria-label="Workspace"><a href="#home" aria-label="FinSight home"><img width="35" src="./favicon.svg?v=6" alt=""><small>v3.0</small></a>
    ${join(Object.entries(side),([k,t])=>`<a href="${route(k)}" class="${sideKey===k?'active':''}">${icon(k)}${t}</a>`)}</nav>
    <main><header class="bar"><button id="search">${icon('search')} ${isBuiltIn()?'Search VN30 or tools':'Search companies or tools'} <kbd>/</kbd></button>
    <a title="How it works" aria-label="How it works" href="#methodology">${icon('methodology')}</a>
    <a title="Watchlist" aria-label="My watchlist" href="#watchlist">${icon('watchlist')}</a>
    ${view==='updates'||view==='market'?'':`<button class="green" data-export>${icon('download')} Export CSV</button>`}</header>
    ${!isBuiltIn()?'<p class="notice">Custom data · This tab only <button data-reset>Restore bundled data</button></p>':''}
    ${analysis?`<div class="issuer"><div class="identity"><button class="plain" data-search>${logo(company)}<span>${escapeHTML(company.name)}<small>${isBuiltIn()?'HOSE · ':''}${company.ticker} &nbsp;⌄</small></span></button>
    ${bookmark(company)}<a href="${route('research')}" title="Research notes" aria-label="Research notes">${icon('notes')}</a></div>
    ${view==='updates'?'<div class="headline"><small>FireAnt · Provider updates</small></div>':`<div class="headline"><strong>${fmt('netProfit',r.netProfit)}</strong> ${delta(r.profitGrowth)} <small>${isQuarter?'Q3 2026':interim()?SNAPSHOT:'FY'+r.year} net profit · ${unitLabel()} · YoY</small></div>`}
    <a class="report" href="${route('filings')}">${icon('financials')} ${interim()?'Q3 2026':'FY'+r.year} filings &nbsp;⌄</a></div>
    <nav class="tabs" aria-label="Company research">${join(Object.entries(companyViews).filter(([k])=>available(k)),([k,t])=>`<a class="${k===view?'active':''}" href="${route(k)}">${t}</a>`)}</nav>`:''}
    <section class="panel">${content()}</section>
    <footer>FinSight &nbsp;·&nbsp; ${view==='updates'||(view==='market'&&isBuiltIn())?'FireAnt · Units as displayed':`${isBuiltIn()?'Historical':'Imported'} VAS · ${unitLabel()}`} <a href="#sources">Data & sources ↗</a> <a href="#methodology">Methodology</a> Educational use only</footer>
    </main></div>`;
}
function units() {
  return `<span class="toggle">VND ${join(['M','B','T'],u=>`<button data-unit="${u}" class="${u===unit?'on':''}">${u}</button>`)}</span>`;
}
function yearControl(all=false) {
  const options=(all?years():annualRows(company).map(r=>r.year)).reverse();
  if(company.interim)options.unshift(SNAPSHOT);
  const names=Object.fromEntries(options.map(y=>[y,(y===SNAPSHOT?y:'FY'+y)+(all?' · '+data.companies.filter(c=>y===SNAPSHOT||analyze(c,y)).length+' companies':'')]));
  return `<label>Period ${select('year',options,year,'Reporting period',names)}</label>`;
}
function heading(title,controls='') {
  return `<div class="wrap"><h2>${title}</h2>${controls}</div>`;
}
function statementsPanel() {
  if(interim())return interimPanel();
  const dates=annualRows(company).map(r=>r.year);
  const rows=dates.filter(y=>y>=firstYear&&y<=lastYear).map(y=>analyze(company,y));
  if(!reverse) rows.reverse();
  const findYear=(y,offset)=>dates.indexOf(y)/(dates.length-1||1)*100+offset;
  return `${company.interim?`<div class="tools"><button data-period="interim">← 9M 2026</button><span class="tag">Annual archive</span></div>`:''}<div class="timeline" ${statement==='Segments & KPIs'?'hidden':''}>${select('from',dates,Math.min(...rows.map(r=>r.year)),'First year')}
    <div class="line"><div style="left:${findYear(Math.max(dates[0],firstYear),0)}%;right:${100-findYear(Math.min(dates.at(-1),lastYear),0)}%"></div>
    ${join(dates,y=>`<button style="left:${findYear(y,0)}%" data-date="${y}" class="${y>=firstYear&&y<=lastYear?'in':''}" title="Show FY${y} only"><i></i>${dates.length<9?y:''}</button>`)}</div>
    ${select('to',dates,Math.max(...rows.map(r=>r.year)),'Last year')}<button data-all>All years</button></div>
    <div class="tools" ${statement==='Segments & KPIs'?'hidden':''}><input ${statement==='Custom Metrics'?'hidden':''} id="filter" placeholder="Search metrics" aria-label="Search metrics" value="${escapeHTML(filter)}">
    <span class="toggle">${join([0,1,2],d=>`<button class="${d===decimals?'on':''}" data-precision="${d}">${['0','.0','.00'][d]}</button>`)}</span>
    ${units()} <span class="tag">Annual</span> <span class="tag">Consolidated VAS</span>
    <label><input id="reverse" type="checkbox" ${reverse?'checked':''}> Reverse dates</label>
    <button data-export title="Download all company years" aria-label="Download company CSV">${icon('download')}</button></div>
    <nav class="tabs subtabs">${join(Object.keys(statements),s=>`<button data-tab="${s}" class="${s===statement?'active':''}">${s}</button>`)}</nav>
    ${statement==='Segments & KPIs'?breakdown(false):statement==='Custom Metrics'?custom(rows):grid(rows, statements[statement].split(' '))}`;
}
function grid(rows,keys) {
  const money = k=>!multiple(k)&&!percentKey(k);
  return `<div class="scroll"><table class="sheet"><thead><tr><th>${unitLabel()}</th>${join(rows,r=>`<th>Dec ’${String(r.year).slice(-2)}</th>`)}<th>Trend</th></tr></thead><tbody>
  ${join(keys,k=>{
    const values=rows.map(r=>r[k]);
    const scale=Math.max(...values.map(v=>Math.abs(v||0)),1e-9);
    return `<tr data-metric="${k}" class="${money(k)?'':'calculated'}"><td><button class="plain" data-chart="${k}">${titles[k]} ${icon('charts')}</button></td>
    ${join(rows,r=>`<td>${Number.isFinite(r[k])?`<button class="plain" data-audit="${k}" data-y="${r.year}" title="View source or calculation">${fmt(k,r[k])}</button>`:'—'}</td>`)}
    <td><div class="spark">${join([...rows].sort((a,b)=>a.year-b.year),r=>`<i title="${r.year} · ${fmt(k,r[k])}" style="height:${r[k]==null?0:Math.max(2,Math.abs(r[k])/scale*100)}%;background:${r[k]<0?'#fc8981':'#72ceab'}"></i>`)}</div></td></tr>`;
  })}</tbody></table></div><p id="no-metrics" hidden>No matching metrics in this statement.</p>
  <p class="hint">Select a value to see its source or formula. Select a metric to chart it. Trends run oldest to newest. A dash means unavailable.</p>`;
}
function custom(rows) {
  const keys=labels.filter(k=>!multiple(k)&&!percentKey(k)&&rows.some(r=>Number.isFinite(r[k])));
  if(!keys.includes(numerator))numerator='netProfit';
  if(!keys.includes(denominator))denominator='assets';
  return `<div class="tools">${select('numerator',keys,numerator,'Numerator',titles)} ÷ ${select('denominator',keys,denominator,'Denominator',titles)}</div>
    <div class="cards">${join(rows,r=>`<article>${interim()?'9M ':'FY'}${r.year}<strong>${fmt('custom',ratio(r[numerator],r[denominator]))}</strong>${fmt(numerator,r[numerator])} ÷ ${fmt(denominator,r[denominator])}</article>`)}</div><p>Only positive denominators produce a ratio.</p>`;
}
function chart(cList,k) {
  const entries=interim()?cList.flatMap(c=>interimRows(c).map((r,i)=>({name:c.ticker,year:periods(k)[i],value:r[k]}))
    .filter((e,i)=>Number.isFinite(e.value)&&(cList.length===1||i===0)))
    :cList.flatMap(c=>annualRows(c).map(r=>({name:c.ticker, year:r.year, value:analyze(c,r.year)[k]})));
  if(!entries.length)return '<p>No figures available for this selection.</p>';
  const max=Math.max(...entries.map(e=>Math.abs(e.value||0)),1e-9);
  return `<div class="chart">${join(entries,e=>`<div><span>${e.name} · ${e.year}</span><div><i class="${e.value<0?'loss':''}" style="width:${100*Math.abs(e.value||0)/max}%"></i></div><b>${fmt(k,e.value)}</b></div>`)}</div>
    <p class="hint">Bar length shows magnitude. Negative values appear in red. ${!multiple(k)&&!percentKey(k)?unitLabel():''}</p>`;
}
function breakdown(owners) {
  const p=profile();
  if(!p) return '<p>Segment details are available for the bundled companies.</p>'+documents();
  const entries=Object.entries(owners?p.owners:p.segments);
  return `${heading(owners?'Ownership · '+p.asOf:'Revenue breakdown · FY2024')}
  <div class="chart">${join(entries,([key,v])=>`<div><span>${key}</span><div><i class="${v<0?'loss':''}" style="width:${owners?v:100*Math.abs(v)/analyze(company,2024).revenue}%"></i></div><b>${owners?num(v,2)+'%':fmt('revenue',v)}</b></div>`)}</div>
  <p>${owners?'Reported ownership snapshot. Categories vary by issuer.':unitLabel()+'. Figures are rounded individually. Eliminations remove sales within the group.'}</p>
  ${annualLink(owners?p.ownershipPage:p.segmentPage,'2024 annual report')}`;
}
function overview() {
  if(interim())return interimOverview();
  const r=row();
  return `${heading('Company overview',yearControl()+units())}<p>${escapeHTML(company.sector)} · FY${r.year} · ${unitLabel()}</p>
  <div class="cards">${join(['revenue','netProfit','netMargin','roe'],k=>`<article>${titles[k]}<strong>${fmt(k,r[k])}</strong>${k==='revenue'?delta(r.revenueGrowth):k==='netProfit'?delta(r.profitGrowth):formulas[k]}</article>`)}</div>
  <div class="pair"><article>${heading('Net revenue')}${chart([company],'revenue')}</article><article>${heading('Operating cash flow')}${chart([company],'operatingCashFlow')}</article></div>
  ${grid([r],['assets','liabilities','equity','roa','currentRatio','cashConversion'])}`;
}
function comparePanel() {
  const screen=view==='screener', saved=view==='watchlist', industry=view==='industry';
  const headingText=industry?'Industry · '+escapeHTML(company.sector):side[view];
  const base=interim()?['netProfit','profitGrowth','pretax','assets','equity','roe']:['revenue','revenueGrowth','netProfit','netMargin','roe','currentRatio'];
  const keys=availableKeys(data.companies);
  if(!keys.includes(testKey))testKey='netProfit';
  const col=[...new Set([...base,...(screen?[testKey]:[])])];
  if(!col.includes(sortKey)){sortKey='netProfit';ascending=false;}
  const sectors=[...new Set(data.companies.map(c=>c.sector))];
  return `${heading(headingText,yearControl(true)+units())}
  ${screen?`<form class="tools" id="criteria">${select('sector',['All sectors',...sectors],sector,'Sector')}
  ${select('testKey',keys,testKey,'Screen metric',titles)}
  <label>Minimum (${percentKey(testKey)?'%':multiple(testKey)?'×':'VND billion'}) <input id="threshold" type="number" step="any" placeholder="${percentKey(testKey)?'%':multiple(testKey)?'×':'VND billion'}" value="${threshold}"></label>
  <button class="green">Apply</button><button type="button" data-clear>Reset</button></form>`:''}
  ${interim()?`<p class="hint">January–September 2026 · Growth vs. 9M 2025 · Assets and equity at 30 September · Returns are unannualized.${isBuiltIn()?' LPB and TCX report at issuer level. FPT changed its consolidation scope.':''}</p>`:''}
  <p>${industry?'Only companies in this sector are shown.':saved?'Use the bookmark beside a company name to manage your list.':'Compare companies across sectors with care. Select a column to sort.'}</p>
  <div class="scroll"><table class="peers"><thead><tr><th>Company</th>${join(col,k=>`<th><button class="plain" data-sort="${k}">${titles[k]} ${k===sortKey?ascending?'↑':'↓':'↕'}</button></th>`)}</tr></thead><tbody>
  ${join(data.companies.filter(c=>(!industry||company.sector===c.sector)&&(!saved||watch.includes(c.ticker))&&(!screen||sector==='All sectors'||sector===c.sector))
    .map(c=>({c,r:reportFor(c)})).filter(({r})=>r&&(!screen||threshold===''||(r[testKey]!=null&&r[testKey]>=Number(threshold)/(percentKey(testKey)?100:1))))
    .sort((a,b)=>a.r[sortKey]==null?1:b.r[sortKey]==null?-1:(ascending?1:-1)*(a.r[sortKey]-b.r[sortKey])),
    ({c,r})=>`<tr><td><div class="wrap">${companyLink(c,'overview')}${bookmark(c)}</div></td>${join(col,k=>`<td>${k.endsWith('Growth')?delta(r[k]):fmt(k,r[k])}</td>`)}</tr>`)}
  </tbody></table></div><p class="empty">No matching companies for this period. <a href="#compare">Browse companies ↗</a></p>
  ${industry&&profile()?breakdown(false):''}`;
}
let sector='All sectors';

function documents(companies=[company]) {
  return join(companies,c=>{
    const docs = new Map();
    if(c.interim)docs.set(c.interim.url,'Q3 and 9M 2026 · '+scopeLabel(c)+' financial statements');
    for(const r of annualRows(c).reverse()) for(const s of r.sources) docs.set(s.url,s.label);
    return `<article class="document">${companyLink(c)}${join([...docs],([url,label])=>external(url,label))}</article>`;
  });
}
function eventCard(c) {
  const p=profiles[c.ticker];
  return `<article><small>${p.date} · ${c.ticker} · Annual general meeting</small><h3>${p.event}</h3>
  <p>Management target for FY2025 · ${p.guidance} of ${num(p.target)}${p.growth?'%':' VND billion'}</p>${external(p.article,'Company announcement')}</article>`;
}
function resultsCard(c) {
  if(c.interim){
    const [r]=interimRows(c);
    return `<article><small>${c.ticker} · 9M 2026 · ${scopeLabel(c)} results</small><h3>${escapeHTML(c.name)} reports ${fmt('netProfit',r.netProfit)} ${unitLabel()} in net profit</h3>
      <p>Profit growth vs. 9M 2025 ${delta(r.profitGrowth)}</p>
      ${external(pageURL(c,'netProfit'),'Read the income statement')}</article>${fptNote()}`;
  }
  const r=latest(c);
  return `<article><small>${c.ticker} · FY${r.year} · Annual results</small><h3>${escapeHTML(c.name)} reports ${fmt('netProfit',r.netProfit)} ${unitLabel()} in net profit</h3>
    <p>Annual revenue growth ${delta(r.revenueGrowth)} &nbsp; Profit growth ${delta(r.profitGrowth)}</p>
    ${external(source(r,'netProfit'),'Read the income statement')}</article>`;
}
function guidance() {
  const p=profile(), r=latest(company);
  const value=p.growth?growth(r[p.measure],analyze(company,2024)[p.measure])*100:r[p.measure];
  const format=v=>num(v,p.growth?2:0)+(p.growth?'%':' bn');
  return `${heading('FY2025 estimates vs. actuals')}<p>${p.guidance} · Company guidance from the annual meeting, compared with the consolidated filing.</p>
  <div class="cards"><article>Management target<strong>${format(p.target)}</strong></article>
  <article>Actual<strong>${format(value)}</strong>${external(source(r,p.measure),'Open filing')}</article>
  <article>Difference<strong>${p.growth?num(value-p.target,2)+' pp':format(value-p.target)}</strong></article></div>
  ${eventCard(company)}<p>These targets came from management. For your own assumptions, <a href="${route('modeling')}">open Modeling ↗</a></p>`;
}
function projection() {
  return `${heading('Three-year scenario')}<p>Start from FY${latest(company).year} actuals and change the assumptions. This illustration assumes constant revenue growth and net margin.</p>
    <div class="tools"><label>Annual growth (%) <input id="rate" type="number" min="-100" max="100" step="any" value="5"></label>
    <label>Net margin (%) <input id="margin" type="number" min="-100" max="100" step="any" value="${Math.round((latest(company).netMargin??0)*1000)/10}"></label></div>
    <div id="projection"></div><p>Figures are hypothetical. Revenue compounds each year. Projected profit equals projected revenue times the margin.</p>`;
}
function project() {
  const rate=document.querySelector('#rate').valueAsNumber, margin=document.querySelector('#margin').valueAsNumber;
  const el=document.querySelector('#projection'), base=latest(company);
  if(![rate,margin].every(x=>Number.isFinite(x)&&Math.abs(x)<=100)) {el.textContent='Enter two percentages between −100 and 100.';return;}
  el.innerHTML=`<div class="scroll"><table><thead><tr><th>${unitLabel()}</th><th>Net revenue</th><th>Net profit</th></tr></thead><tbody>
    ${join([base,...scenario(base,rate,margin)],(r,i)=>`<tr><td>${r.year} · ${i?'Scenario':'Actual'}</td><td>${fmt('revenue',r.revenue)}</td><td>${fmt('netProfit',r.netProfit)}</td></tr>`)}
    </tbody></table></div>`;
}
const noteKey=()=>'notes:'+(isBuiltIn()?'reviewed:':'imported:')+company.ticker;
// Public, provider-hosted widgets. Only bundled tickers may leave this page.
function feedURL(widget,options={}){
  return 'https://fireant.vn/embed?'+new URLSearchParams({widget,theme:'dark',locale:'en',...options});
}

function marketFrame(widget,title,options={},lazy=false){
  return `<iframe title="${title} · FireAnt" src="${escapeHTML(feedURL(widget,options))}" ${lazy?'loading="lazy"':''} referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
}

function earningsMap(){
  const cells=[...data.companies].sort((a,b)=>a.ticker.localeCompare(b.ticker));
  return `<div class="earn-grid">${join(cells,c=>{
    const v=interimRows(c,true)[0].profitGrowth;
    const label=Number.isFinite(v)?(v>0?'+':'')+(100*v).toFixed(1)+'%':'—';
    const tone=!v?'flat':v>0?'gain':'loss';
    const level=Math.min(1,Math.sqrt(Math.abs(v||0)));
    return `<a class="${tone}" style="--strength:${Math.round(18+level*65)}%" href="#financials/${c.ticker}/income/q3" title="${escapeHTML(c.name)} · Q3 net profit YoY"><b>${c.ticker}</b>${label}</a>`;
  })}</div>`;
}

function mapCaption(key){
  return key==='earnings'?'Q3 2026 · Net profit vs Q3 2025 · Select a company for statements':'Sector change · Tile size shows traded value';
}

function deskPanel(key){
  const symbol=company.ticker;
  switch(key){
    case 'watch': {
      const symbols=[...new Set([symbol,'FPT','VCB','HPG','VNM','MWG','TCB','VIC','SSI','GAS','MBB'])].slice(0,10).join(',');
      return marketFrame('watchlist','Watchlist',{symbols,showHeader:0});
    }
    case 'gainers':case 'losers':return marketFrame('top-movers','HOSE '+key,{top:key,showHeader:0});
    case 'sectors':return marketFrame('sector-heatmap','Sector heatmap',{level:1,height:600,showHeader:0},true);
    case 'table':return marketFrame('sector-table','Sector detail');
    case 'members':return marketFrame('index-constituents','VN30 members');
    case 'earnings':return earningsMap();
  }
}

function marketBoard(){
  if(!isBuiltIn())return '';
  const symbol=company.ticker;
  const tickers=data.companies.map(c=>c.ticker).sort();
  const initialMap=matchMedia('(max-width: 900px)').matches?'earnings':'sectors';
  const switches=(choices,active)=>`<div class="desk-switch">${join(Object.entries(choices),([k,t])=>`<button data-panel="${k}" aria-pressed="${k===active}">${t}</button>`)}</div>`;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  return `<div class="desk">
    <div class="desk-title"><div><small>VIETNAM &nbsp; / &nbsp; HOSE</small><h2>Live Market</h2></div>
      <div class="desk-credit">${external('https://fireant.vn/thi-truong','FireAnt')} · Quotes may be delayed</div>
      <button data-feed-refresh>↻ &nbsp; Refresh</button></div>
    ${reduced?'':marketFrame('ticker-tape','Market ticker')}
    <div class="desk-grid">
      <article class="desk-chart">
        <div class="desk-head">${select('desk-company',tickers,symbol,'Chart ticker')}${bookmark(company)}
          <a href="${route('updates')}">Price & quarters →</a><button data-expand>Expand</button></div>
        <div class="desk-scroll">${marketFrame('technical-chart',symbol+' chart',{symbol})}</div>
      </article>
      <article class="desk-list" data-view="watch">
        <div class="desk-head">${switches({watch:'Watchlist',gainers:'Gainers',losers:'Losers'},'watch')}<button data-saved>Use bookmarks</button></div>
        <div class="desk-scroll">${deskPanel('watch')}</div>
      </article>
    </div>
    <article class="desk-map" data-view="${initialMap}">
      <div class="desk-head"><h3>Market breadth</h3>
        ${switches({sectors:'Heatmap',table:'Sector detail',members:'VN30 members',earnings:'VN30 earnings'},initialMap)}
        <a class="mobile-map" href="${escapeHTML(feedURL('sector-heatmap',{level:1,height:600}))}" target="_blank" rel="noopener noreferrer">Sector map ↗</a>
        <button data-expand>Expand</button></div>
      <div class="desk-key"><span>${mapCaption(initialMap)}</span><b>− Decline</b><b>+ Gain</b></div>
      <div class="desk-scroll">${deskPanel(initialMap)}</div>
    </article>
    ${marketFrame('market-status','HOSE session',{},true)}
    <p class="hint">Missing quotes? ${external('https://fireant.vn/thi-truong','Check FireAnt')} or <a href="${route('financials')}">open saved financial statements →</a></p>
  </div>`;
}

function marketUpdates(){
  if(!isBuiltIn())return '<p>Market updates require the bundled VN30 list.</p>';
  const ticker=company.ticker;
  const page='https://fireant.vn/ma-chung-khoan/'+ticker;
  const issuers=[...packagedData.companies].sort((a,b)=>a.ticker.localeCompare(b.ticker));
  const widget=(id,title,balance=false)=>{
    const src=feedURL(id,{symbol:ticker,...(balance?{report:'BS'}:{})});
    return `<article class="feed-card"><div class="feed-head"><h3>${title}</h3>${external(src,'Expand')}</div>
      <div class="feed-frame"><iframe src="${escapeHTML(src)}" title="${ticker} · ${title} from FireAnt" referrerpolicy="strict-origin-when-cross-origin"></iframe></div></article>`;
  };
  return `<div class="feed">
    ${heading('Price & quarters',select('feed-company',issuers.map(c=>c.ticker),ticker,'Company ticker')+'<button data-feed-refresh>Refresh</button>')}
    <p class="feed-info">Provided by FireAnt · Quotes may be delayed. The headline price is in thousands of đồng per share. Quarterly panels show the latest periods available from FireAnt.</p>
    <div class="feed-grid">
      ${widget('symbol-overview','Price · ₫1,000/share')}
      ${widget('financial-summary','Quarterly income')}
      ${widget('financial-summary','Quarterly balance sheet',true)}
    </div>
    <details class="feed-guide"><summary>How to read prices and quarterly results</summary>
      <p>A displayed share price of 50.00 means ₫50,000. In the financial tables, M means million, B billion and T trillion VND. On small screens, swipe the table sideways for the latest quarter.</p>
      <p>DT thuần means net revenue, LN gộp means gross profit and LNST means profit after tax. Tài sản means assets, Tổng nợ means liabilities and Nguồn VCSH means equity. Banks use different line items.</p>
      <p>Q3 is July through September. FinSight’s 9M view combines the first three quarters. Balance sheet figures are measured at the end of the period.</p>
      ${external('https://help.fireant.vn/fireant-web/cong-cu/bang-gia/doc-bang-gia/','FireAnt price guide')}
    </details>
    <p class="hint">FireAnt supplies these panels directly. Its updates do not change FinSight’s saved figures, exports or DCF inputs. <a href="${route('filings')}">Check original filings ↗</a></p>
    <p class="hint">Missing data? ${external(page,'Open '+ticker+' on FireAnt')} · ${external(marketUrl(company),'Check price history on TradingView')}</p>
  </div>`;
}

function content() {
  if(!isBuiltIn() && ['news','calendar','ownership','estimates'].includes(view)) return heading('Imported dataset')+'<p>Supplemental research is only available with the bundled companies.</p>'+documents();
  switch(view) {
    case 'updates':return marketUpdates();
    case 'financials':return statementsPanel();
    case 'overview':return overview();
    case 'charts':return chartPanel();
    case 'industry':case 'dashboard':case 'compare':case 'screener':case 'watchlist':
      return comparePanel()+(view==='dashboard'?heading('Net profit by company')+chart(data.companies,'netProfit'):'');
    case 'estimates':return guidance();
    case 'news':return heading('Company results')+resultsCard(company)+(profile()?eventCard(company):'')+`<p>${external(marketUrl(company),'More company updates on TradingView')}</p>`;
    case 'calendar':return heading('Events calendar · 2025 archive')+join(data.companies.filter(c=>profiles[c.ticker]).sort((a,b)=>profiles[a.ticker].date.localeCompare(profiles[b.ticker].date)),eventCard);
    case 'ir':return heading('Investor relations')+(profile()?eventCard(company)+`<p>${annualLink(1,'Annual report 2024')}</p>`:'')+documents();
    case 'filings':return heading('Filings','<input type="search" id="docs" placeholder="Find reports" aria-label="Find reports">')+documents()+'<p hidden id="no-docs">No matching reports.</p>';
    case 'ownership':return breakdown(true);
    case 'research':return heading('Research notes · '+company.ticker)+
      `<p>Saved only in this browser. Use this space to record questions and observations.</p>
      <textarea id="notes" aria-label="Research notes" placeholder="Which line in the report helps explain the change in profit?">${escapeHTML(read(noteKey()))}</textarea>
      <div class="tools"><button class="green" data-save>Save notes</button><button data-text>Download notes</button></div>${documents()}`;
    case 'dcf':return valuationPanel();
    case 'modeling':return projection();
    case 'dividends':if(interim())return heading('Cash distributions',yearControl()+units())+interimGrid(['dividends','financing'])+'<p>Cash paid is shown as an outflow. Figures are totals for the reporting entity.</p>';
      return heading('Dividends and distributions')+`<p>Consolidated financing cash flows, including distributions to non-controlling holders. Negative amounts are outflows. These are group totals in ${unitLabel()}.</p>`+
      grid(annualRows(company).reverse(),['dividends','financing'])+chart([company],'dividends');
    case 'market':return marketBoard()+'<details class="desk-more"><summary>Macro data, funds &amp; price history</summary>'+heading('Vietnam · Macro data & funds')+`<div class="cards">${join(resources,([t,v,u])=>`<article>${t}<strong>${v}</strong>${external(u,'View source')}</article>`)}</div>`+
      (isBuiltIn()?heading('Quotes & price history')+join(data.companies,c=>`<article>${external(marketUrl(c),c.name+' on TradingView')}</article>`):'')+'</details>';
    case 'sources':return heading('Data & sources')+`<p>${isBuiltIn()?packagedData.coverageNote:'Custom dataset loaded in this tab.'} Imports replace the current view until reload. Files stay on your device.</p>
      ${isBuiltIn()?`<p>${external(packagedData.membershipUrl,'HOSE · VN30 constituents')} · 28 consolidated reports and two issuer-level filings (LPB and TCX). Figures were transcribed from PDFs, including scans. Check the linked pages before relying on them.</p>`:''}
      ${yearControl(true)}
      <div class="tools"><button data-json>Download JSON</button><button data-import>Import JSON</button><input hidden type="file" accept=".json" id="file"><button data-export>Export CSV</button></div>
      ${documents(data.companies)}<p>${external(repo+'/blob/main/docs/DATA.md','Data dictionary and review notes')}</p>`;
    case 'methodology':return heading('How it works')+`<p>Press / to search. Select a company, choose a statement, then select any number to check its source.
      Annual rows follow consolidated Vietnamese Accounting Standards. Profit and equity include non-controlling interests.</p>
      <p>For 9M 2026, income and cash flow cover January through September. Q3 covers July through September. Each is compared with the same period in 2025. Balance sheets compare 30 September 2026 with 31 December 2025. Nine-month returns use the average of those balances and are unannualized. Banks show net interest income, brokers show operating revenue and other issuers show net sales. Compare like businesses when interpreting these figures.</p>
      <p>Annual returns use consecutive year-end balances. A missing baseline or non-positive denominator produces a dash. Display units change scale only. Inputs are rounded to whole VND billions.</p>
      ${join(Object.entries(formulas),([k,f])=>`<article><b>${titles[k]}</b> &nbsp; ${f}</article>`)}
      <p>Use the figures for historical analysis. Compare sectors with care. ${external(repo,'Project source')}</p>`;
  }
}
function modal(html) {
  dialog.innerHTML='<button class="close" aria-label="Close" data-close>×</button>'+html;
  dialog.showModal();
}
function audit(k,y) {
  const r=analyze(company,y), calc=formulas[k];
  const inputs={
    roe:['netProfit','equity'],roa:['netProfit','assets'],revenueGrowth:['revenue'],profitGrowth:['netProfit'],
    netMargin:['netProfit','revenue'],operatingMargin:['operatingProfit','revenue'],grossMargin:['grossProfit','revenue'],
    cashConversion:['operatingCashFlow','netProfit'],currentRatio:['currentAssets','currentLiabilities'],
    workingCapital:['currentAssets','currentLiabilities'],freeCashFlow:['operatingCashFlow','capex'],
    liabilitiesToEquity:['liabilities','equity']
  };
  const links=calc?[r,...(/Growth|^ro[ae]$/.test(k)?[analyze(company,y-1)]:[])].filter(Boolean).map(item=>join(inputs[k].filter(key=>item===r||key!=='netProfit'||k==='profitGrowth'),key=>
    `<p>${external(source(item,key),'FY'+item.year+' · '+titles[key]+' · '+fmt(key,item[key])+' '+unitLabel())}</p>`)).join(''):external(source(r,k),'Open filing · '+r.sources[0].label);
  modal(`<small>${company.ticker} / FY${y}</small><h2>${titles[k]}</h2><h3>${fmt(k,r[k])} ${multiple(k)||percentKey(k)?'':unitLabel()}</h3>
    <p>${calc||'Consolidated VAS figure, rounded to whole VND billions.'}</p>${links}<p><button data-chart="${k}">Chart metric ↗</button></p>`);
}
const normalized=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d');
function results(value='') {
  const match=s=>normalized(s).includes(normalized(value.trim()));
  document.querySelector('#results').innerHTML=(join(data.companies.filter(c=>match(c.name+' '+c.ticker+' '+c.sector)),c=>companyLink(c, Object.hasOwn(companyViews,view)&&available(view,c)?view:'financials'))+
    join(Object.entries({...side,...companyViews}).filter(([k,t])=>available(k)&&match(t)),([k,t])=>`<a href="${route(k)}">${t} ↗</a>`))||'<p>No matching companies or tools.</p>';
}
function search() {
  modal('<input id="query" placeholder="Search companies or tools" aria-label="Search companies or tools"><div id="results"></div>');
  results(); document.querySelector('#query').focus();
}
let stopMotion=()=>{};
document.addEventListener('keydown',event=>{
  if(event.key==='Escape')root.querySelector('.expanded [data-expand]')?.click();
});
matchMedia('(max-width: 900px)').addEventListener('change',event=>{
  if(event.matches)root.querySelector('.desk-map[data-view=sectors] [data-panel=earnings]')?.click();
});
function render() {
  document.body.classList.remove('chart-open');
  if(dialog.open) dialog.close();
  stopMotion();
  root.innerHTML=view==='home'?landing():shell();
  document.title=(view==='home'?'Financial intelligence & portfolio clarity':(companyViews[view]||side[view])+' · '+company.ticker)+' | FinSight';
  if(view==='home') stopMotion=startMotion(root.querySelector('.home'));
  if(view==='dcf')updateDCF();
  if(view==='modeling') project();
  if(view==='financials') filterRows();
  for(const active of document.querySelectorAll('.tabs .active, .rail .active')){
    const nav=active.parentElement;
    if(active.offsetLeft+active.offsetWidth>nav.clientWidth) nav.scrollLeft=active.offsetLeft-14;
  }
}
function navigate() {
  let [key,ticker,reportSlug,period]=location.hash.slice(1).split('/');
  const next=data.companies.find(c=>c.ticker===ticker);
  if(next&&next!==company) {company=next;quarter=false;}
  if(!row()&&(Object.hasOwn(companyViews,key)||key==='custom'||key==='segments'||(key==='charts'&&!comparison)))year=defaultPeriod(company);
  if(key==='dcf'&&available(key))year=SNAPSHOT;
  if(key==='financials'&&next?.interim){
    const report=reports.find(r=>r.slug===reportSlug);
    if(report){statement=report.title;year=SNAPSHOT;quarter=period==="q3"&&reportSlug==="income";}
  }
  if(!available(key)){
    if(!ticker&&['segments','modeling',...archiveViews].includes(key)&&isBuiltIn()){company=data.companies[0];year=defaultPeriod(company);}
    else key='financials';
  }
  if(['segments','custom'].includes(key)) {statement=key==='segments'?'Segments & KPIs':'Custom Metrics';key='financials';}
  view=Object.hasOwn(companyViews,key)||Object.hasOwn(side,key)?key:'home';
  if(statement==='Segments & KPIs'&&!profile())statement='Income Statement';
  if(view!=='financials')quarter=false;
  firstYear=0;lastYear=9999;filter='';
  render();
  if(view==='home'&&homeAnchors.includes('#'+key)) (document.getElementById(key)||root).scrollIntoView();
  else window.scrollTo(0,0);
}
function filterRows() {
  let count=0;
  for(const tr of document.querySelectorAll('[data-metric]')) {
    tr.hidden=!titles[tr.dataset.metric].toLowerCase().includes(filter.toLowerCase());
    if(!tr.hidden)count++;
  }
  const empty=document.querySelector('#no-metrics');
  if(empty)empty.hidden=count>0;
}
function download(name,text,mime) {
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text],{type:mime}));
  a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function changeData(next) {
  dcfDrafts.clear();
  data=next; company=data.companies[0];year=defaultPeriod(company);sector='All sectors';quarter=false;
  threshold='';statement='Income Statement';firstYear=0;lastYear=9999;filter='';render();
}
document.addEventListener('click',e=>{
  const el=e.target.closest('button,a');
  document.querySelectorAll('details[open]').forEach(d=>{if(!d.contains(e.target)||el)d.open=false;});
  if(!el)return;

  // Launch immediately on ordinary taps. Leave new tabs and modified clicks native.
  if(view==='home'&&el.hasAttribute('data-launch')&&e.button===0&&
      !e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&location.protocol!=='file:'){
    e.preventDefault();
    history.pushState(null,'',el.hash);
    navigate();
    return;
  }
  if(view==='home'&&el.tagName==='A'&&homeAnchors.includes(el.getAttribute('href'))&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey) {
    e.preventDefault();
    if(el.hash!==location.hash)history.pushState(null,'',el.hash);
    const dest=el.hash==='#home'?root:document.getElementById(el.hash.slice(1));
    dest.scrollIntoView({behavior:!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
    return;
  }
  if(el.tagName==='A') {if(dialog.open)dialog.close();if(el.hash===location.hash&&el.getAttribute('href').startsWith('#'))navigate();return;}
  const d=el.dataset;
  if(view==='market'&&isBuiltIn()){
    if('expand'in d){
      const wide=el.closest('article').classList.toggle('expanded');
      el.textContent=wide?'Close':'Expand';
      document.body.classList.toggle('chart-open',wide);
      return;
    }
    if('panel'in d){
      const card=el.closest('article'), key=d.panel;
      if(card.dataset.view===key)return;
      card.dataset.view=key;
      for(const tab of card.querySelectorAll('[data-panel]'))tab.setAttribute('aria-pressed',tab===el);
      const area=card.querySelector('.desk-scroll');
      area.innerHTML=deskPanel(key);
      area.scrollTo(0,0);
      const legend=card.querySelector('.desk-key span');
      if(legend)legend.textContent=mapCaption(key);
      const saved=card.querySelector('[data-saved]');
      if(saved)saved.textContent='Use bookmarks';
      return;
    }
    if('saved'in d){
      const symbols=data.companies.map(c=>c.ticker).filter(t=>watch.includes(t));
      if(!symbols.length)return notify('Bookmark a ticker next to the chart first.');
      if(!confirm('Show bookmarked tickers on FireAnt? This sends '+symbols.join(', ')+' to FireAnt for quotes.'))return;
      el.closest('article').querySelector('iframe').src=feedURL('watchlist',{symbols:symbols.join(','),showHeader:0});
      el.textContent='Bookmarks ✓';
      return;
    }
  }
  if('feedRefresh'in d){
    for(const frame of root.querySelectorAll('.feed iframe,.desk iframe'))frame.src=frame.src;
    notify('Requesting the latest panels from FireAnt…');
    return;
  }
  if('close'in d)return dialog.close();
  if(el.id==='search'||'search'in d)return search();
  if('audit'in d)return audit(d.audit,Number(d.y));
  if('chart'in d) {
    metric=d.chart;comparison=false;dialog.close();location.hash=route('charts');return;
  }
  if('dcfReset'in d){dcfDrafts.delete(company.ticker);return render();}
  if(d.cell){
    const [i,j]=d.cell.split(',').map(Number);
    const grid=sensitivity(dcfDrafts.get(company.ticker));
    document.querySelector('[data-dcf="wacc"]').value=grid.rows[i].wacc;
    document.querySelector('[data-dcf="terminal"]').value=grid.growths[j];
    return updateDCF();
  }
  if('export'in d) {
    if(view==='dcf'){
      if(document.querySelector('#dcf-result [role=alert]'))return notify('Check the valuation inputs before exporting.');
      return download(company.ticker+'-DCF.csv',valuationCSV(company,dcfDrafts.get(company.ticker)),'text/csv;charset=utf-8');
    }
    if(['screener','watchlist','industry','compare','dashboard'].includes(view)){
      const list=[...document.querySelectorAll('.panel tbody [data-watch]')].map(el=>data.companies.find(c=>c.ticker===el.dataset.watch));
      if(!list.length)return notify('There are no companies in this selection.');
      return download(view+'-'+year+'.csv',interim()?interimCSV(list):toCSV(list,year),'text/csv;charset=utf-8');
    }
    const one=Object.hasOwn(companyViews,view);
    const list=one?[company]:data.companies;
    return download((one?company.ticker:'fin-sight')+(interim()?'-2026-09':'')+'.csv',interim()?interimCSV(list):toCSV(list),'text/csv;charset=utf-8');
  }
  if('json'in d)return download('financials.json',JSON.stringify(data,null,2),'application/json');
  if('import'in d)return document.querySelector('#file').click();
  if('reset'in d)return changeData(packagedData);
  if('save'in d) {if(save(noteKey(),document.querySelector('#notes').value))notify('Notes saved in this browser.');return;}
  if('text'in d)return download(company.ticker+'.txt',document.querySelector('#notes').value,'text/plain');
  if('watch'in d) {
    watch=watch.includes(d.watch)?watch.filter(t=>t!==d.watch):[...watch,d.watch];
    save('watch',watch.filter(Boolean).join(','));
    if(view!=='watchlist'){el.outerHTML=bookmark(data.companies.find(c=>c.ticker===d.watch)); return;}
  } else if(d.tab) {
    statement=d.tab;filter='';quarter=false;
    if(location.hash.startsWith(route('financials')+'/'))history.replaceState(null,'',route('financials'));
  }
  else if(d.period){year=d.period==='interim'?SNAPSHOT:(latest(company)?.year??years().at(-1));firstYear=0;lastYear=9999;quarter=false;filter='';}
  else if(d.flow)quarter=d.flow==='quarter';
  else if(d.unit)unit=d.unit;
  else if('precision'in d)decimals=Number(d.precision);
  else if('all'in d){firstYear=0;lastYear=9999;}
  else if(d.date)firstYear=lastYear=Number(d.date);
  else if(d.sort){ascending=d.sort===sortKey?!ascending:false;sortKey=d.sort;}
  else if('clear'in d){threshold='';sector='All sectors';testKey='profitGrowth';}
  else return;
  render();
});
document.addEventListener('input',({target:el})=>{
  if(el.dataset.dcf)return updateDCF();
  if(el.id==='query')results(el.value);
  if(el.id==='filter'){filter=el.value;filterRows();}
  if(el.id==='docs'){
    const links=[...document.querySelectorAll('.document .external')];
    links.forEach(a=>a.hidden=!normalized(a.textContent).includes(normalized(el.value)));
    document.querySelector('#no-docs').hidden=links.some(a=>!a.hidden);
  }
  if(['rate','margin'].includes(el.id))project();
});
document.addEventListener('submit',e=>{
  if(e.target.id!=='criteria')return;
  e.preventDefault();threshold=document.querySelector('#threshold').value;render();
});
document.addEventListener('change',async({target:el})=>{
  const value=el.value;
  switch(el.id){
    case 'file':try {
      const file=el.files[0];if(!file)return;
      if(file.size>5000000)throw new Error('Maximum file size is 5 MB.');
      return changeData(validateDataset(JSON.parse(await file.text())));
    } catch(err){el.value='';notify(err.message);return;}
    case 'desk-company':location.hash='#market/'+value;return;
    case 'feed-company':location.hash='#updates/'+value;return;
    case 'dcf-company':location.hash='#dcf/'+value;return;
    case 'year':year=value===SNAPSHOT?value:Number(value);quarter=false;filter='';break;
    case 'from':firstYear=Number(value);lastYear=Math.max(firstYear,lastYear);break;
    case 'to':lastYear=Number(value);firstYear=Math.min(firstYear,lastYear);break;
    case 'reverse':reverse=el.checked;break;
    case 'numerator':numerator=value;break;
    case 'denominator':denominator=value;break;
    case 'metric':metric=value;break;
    case 'comparison':comparison=el.checked;if(!comparison&&!row())year=defaultPeriod(company);break;
    case 'sector':sector=value;break;
    case 'testKey':testKey=value;threshold='';break;
    default:return;
  }
  render();
});
document.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.id==='query')return document.querySelector('#results a')?.click();
  if(e.target.matches('input,select,textarea')||dialog.open)return;
  if(e.key==='/'||((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')){e.preventDefault();search();}
});
window.addEventListener('hashchange',navigate);

// Interim filings have three distinct comparison periods.
function periods(k,q3=false) {
  if([...BALANCES,'currentRatio','liabilitiesToEquity','workingCapital'].includes(k))
    return ['30 Sep 2026','31 Dec 2025'];
  return q3?['Q3 2026','Q3 2025']:['9M 2026','9M 2025'];
}
function pageURL(c,k) {
  return c.interim.url+'#page='+c.interim.lines[k].page;
}
function marketUrl(c) {
  return profiles[c.ticker]?.market || 'https://www.tradingview.com/symbols/HOSE-'+c.ticker+'/';
}
function fptNote() {
  if(!isBuiltIn()||company.ticker!=='FPT')return '';
  return `<p class="scope-note">FPT changed how it accounts for FPT Telecom in 2026. Reported figures use different consolidation scopes in 2025 and 2026. ${external('https://fpt.com/en/news/fpt-s-9-months-2026-revenue-and-pbt-increase-12-4-and-17-0','FPT’s explanation')}</p>`;
}
function interimGrid(keys,q3=false) {
  const rows=interimRows(company,q3);
  const fields=keys.filter(k=>rows.some(r=>Number.isFinite(r[k])));
  if(!fields.length)return '<p>No figures are available in this statement.</p>';
  // On money-only statements, compare both periods on one magnitude scale.
  const money=fields.every(k=>!multiple(k)&&!percentKey(k));
  const max=money?Math.max(...fields.flatMap(k=>rows.map(r=>Math.abs(r[k]||0)))):0;
  const dates=periods(fields[0],q3);
  const mixed=fields.some(k=>periods(k,q3)[0]!==dates[0]);
  const [now,then]=mixed?['Current','Comparative']:dates;
  return `<div class="scroll"><table class="sheet interim">${max?'<colgroup><col class="metric-col"><col span="2"><col class="change-col"><col class="source-col"></colgroup>':''}<thead><tr><th>${unitLabel()}</th>
    <th>${now}</th><th>${then}</th><th>Change</th><th>Source</th></tr></thead><tbody>
    ${join(fields,k=>{
      const line=company.interim.lines[k];
      const [current,prior]=rows.map(r=>r[k]);
      const diff=Number.isFinite(prior)&&Number.isFinite(current)?current-prior:null;
      const change=diff===null?'—':(diff>0?'+':'')+(percentKey(k)?num(diff*100,2)+' pp':fmt(k,diff));
      const label=q3?titles[k]:`<button class="plain" data-chart="${k}">${titles[k]} ${icon('charts')}</button>`;
      const note=line?.derived?'Assets less equity':formulas[k];
      return `<tr data-metric="${k}" class="${line?'':'calculated'}"><td>${label}
        ${mixed?`<small>${periods(k).join(' / ')}</small>`:''}${note?`<small>${note}</small>`:''}</td>
        ${join(rows,r=>`<td>${max&&Number.isFinite(r[k])?`<i aria-hidden="true" class="amount-line" style="--size:${Math.abs(r[k])/max*100}%"></i>`:''}${line?`<a class="amount" href="${escapeHTML(pageURL(company,k))}" target="_blank" rel="noopener noreferrer">${fmt(k,r[k])}</a>`:fmt(k,r[k])}</td>`)}
        <td class="${diff>0?'rise':diff<0?'fall':''}">${change}</td><td>${line?external(pageURL(company,k),'p. '+line.page):'<a class="external" href="#methodology">Formula</a>'}</td></tr>`;
    })}</tbody></table></div><p id="no-metrics" hidden>No matching metrics in this statement.</p>
    <p class="hint">${max?"Bars show absolute amounts on a shared scale. ":""}Change equals current less comparative. Percentages change in percentage points (pp). A dash means unavailable. ${q3?'':'Select a metric to chart it. '}PDF links open the source pages.</p>`;
}
function interimPanel() {
  const report=company.interim;
  const income=statement==='Income Statement';
  const q3=income&&quarter;
  const groups={
    'Income Statement':INCOME[report.kind],
    'Balance Sheet':BALANCES,
    'Cash Flow Statement':CASH,
    Ratios:[...statements.Ratios.split(' '),'workingCapital','freeCashFlow']
  };
  const isSegment=statement==='Segments & KPIs', isCustom=statement==='Custom Metrics';
  const tabs=Object.keys(statements).filter(s=>s!=='Segments & KPIs'||profile());
  return `<div class="tools period-tools">
    <div class="toggle"><button data-flow="nine" class="${!q3?'on':''}">9M 2026</button>
    ${income?`<button data-flow="quarter" class="${q3?'on':''}">Q3 2026</button>`:''}</div>
    ${company.financials.length?'<button data-period="annual">Annual archive ↗</button>':''}
    <span class="tag">${scopeLabel(company)} VAS</span>
    ${external(report.url,'Open filing')}${units()}
    ${!isCustom&&!isSegment?`<input id="filter" placeholder="Search metrics" aria-label="Search metrics" value="${escapeHTML(filter)}">`:''}</div>
    <nav class="tabs subtabs">${join(tabs,s=>`<button data-tab="${s}" class="${s===statement?'active':''}">${s}</button>`)}</nav>
    ${isSegment?breakdown(false):`${fptNote()}
    ${statement==='Ratios'?'<p class="hint">Nine-month returns use average December and September balances and are unannualized.</p>':''}
    ${isCustom?custom(interimRows(company).slice(0,1)):interimGrid(groups[statement],q3)}`}`;
}
function interimOverview() {
  const r=row(), key=INCOME[company.interim.kind][0];
  return `${heading('Company overview',yearControl()+units())}
  <p>${escapeHTML(company.sector)} · ${scopeLabel(company)} · January–September 2026 · ${unitLabel()} · ${external(company.interim.url,'Open filing')}</p>
  ${fptNote()}
  <div class="cards">${join([key,'netProfit','assets','roe'],k=>`<article>${titles[k]}<strong>${fmt(k,r[k])}</strong>
    ${k==='roe'?'9 months · unannualized':k==='assets'?'30 September 2026':`${delta(growth(r[k],company.interim.lines[k].prior))} vs. 9M 2025`}</article>`)}</div>
  <div class="pair"><article>${heading(titles[key])}${chart([company],key)}</article><article>${heading('Operating cash flow')}${chart([company],'operatingCashFlow')}</article></div>
  ${interimGrid(BALANCES)}
  <div class="tools"><a class="external" href="${route('financials')}">View all statements ↗</a></div>`;
}
function chartPanel(){
  const list=comparison?data.companies:[company];
  const keys=availableKeys(list);
  if(!keys.includes(metric))metric='netProfit';
  const mode=company.interim&&(comparison?years().length:company.financials.length)
    ?`<button data-period="${interim()?'annual':'interim'}">${interim()?'Annual archive':'9M 2026'}</button>`:'';
  return heading('Charting',mode+select('metric',keys,metric,'Chart metric',titles)+units())+
    `<label><input type="checkbox" id="comparison" ${comparison?'checked':''}> Compare all companies</label>
    <p class="hint">${interim()?'September 2026 · Only reported or calculable figures appear. Returns are unannualized.':'Annual history · Available years only.'}</p>
    ${interim()&&list.some(c=>c.ticker==='FPT')&&isBuiltIn()?'<p class="hint">FPT changed its consolidation scope in 2026.</p>':''}
    ${chart(list,metric)}${companyLink(company)}<p>${isBuiltIn()?external(marketUrl(company),'Stock price & chart on TradingView'):''}</p>`;
}


const dcfDrafts=new Map();
function dcfStart(){
  return {sales:Math.round(company.interim.lines.revenue.value*4/3),growthRate:6,margin:8,wacc:11,terminal:3,claims:null,shares:null};
}
function valuationPanel(){
  const values=dcfDrafts.get(company.ticker)??dcfStart();
  const field=(key,label)=>`<label>${label}<input type="number" step="any" data-dcf="${key}" value="${values[key]??''}" placeholder="Optional"></label>`;
  const tickers=data.companies.filter(c=>available('dcf',c)).map(c=>c.ticker).sort();
  return `<div class="dcf">
    ${heading('Discounted cash flow',select('dcf-company',tickers,company.ticker,'Valuation company')+'<button data-dcf-reset>Reset example</button>')}
    <p>30 Sep 2026 · VND billion · Illustrative assumptions for non-financial companies</p>
    <div class="dcf-layout"><article class="dcf-inputs">
      <h3>Assumptions</h3>
      ${field('sales','Year 1 sales · VND bn')}
      <p class="hint">Starting estimate = ${external(pageURL(company,'revenue'),num(company.interim.lines.revenue.value)+' reported for 9M')} × 4/3. Adjust for seasonality or business changes.</p>
      ${field('growthRate','Sales growth · years 2–5 (%)')}
      ${field('margin','Free cash flow margin (%)')}
      ${field('wacc','Cost of capital · WACC (%)')}
      ${field('terminal','Terminal growth (%)')}
      <details id="bridge" ${values.claims!=null||values.shares!=null?'open':''}><summary>Equity & per-share value</summary>
      <p class="hint">Enter debt, minority interests and other senior claims less excess cash and non-operating assets. Use a negative amount for net surplus assets.</p>
      ${field('claims','Net claims · VND bn') }
      ${field('shares','Diluted shares · millions')}</details>
    </article>
    <div id="dcf-result" aria-live="polite"></div></div>
    <details class="dcf-guide"><summary>How the valuation works</summary>
      <p>Every forecast covers 12 months ending in September. Only the starting nine-month sales figure comes from the filing. All rates are editable examples shared across companies. The model ignores seasonal changes unless you adjust the sales estimate.</p>
      <p>Free cash flow to the firm (FCFF) is cash available to lenders and owners after operating taxes and reinvestment. Here you estimate it as a constant percentage of sales. Each year’s cash flow is discounted at the weighted average cost of capital (WACC) using year-end timing.</p>
      <p>Terminal value = year 5 FCFF × (1 + terminal growth) ÷ (WACC − terminal growth). Discount that value back five years and add the present value of the five cash flows. Small changes in the spread can have a large effect.</p>
      <p>Subtract net claims from enterprise value to get common equity. Divide by diluted shares and multiply by 1,000 to convert VND billions per million shares to VND per share. Check the filing for inputs. Total liabilities include operating obligations and should not be used as debt.</p>
      ${external('https://pages.stern.nyu.edu/~adamodar/New_Home_Page/lectures/fcff.html','NYU Stern · Firm valuation')}
    </details></div>`;
}
function updateDCF(){
  const inputs=Object.fromEntries([...document.querySelectorAll('[data-dcf]')].map(el=>
    [el.dataset.dcf,el.validity.badInput?NaN:el.value===''?null:el.valueAsNumber]));
  const out=document.querySelector('#dcf-result');
  let model;
  try { model=discountedCashFlow(inputs); }
  catch(error){out.innerHTML=`<p role="alert" class="scope-note">${escapeHTML(error.message)}</p>`;return;}
  dcfDrafts.set(company.ticker,inputs);
  const {forecast,enterprise,explicitPV,terminalPV,equity,perShare}=model;
  const weight=100*terminalPV/enterprise;
  const {growths,rows}=sensitivity(inputs);
  const rate=n=>Number(n.toFixed(5))+'%';
  const peak=Math.max(...forecast.map(r=>r.fcff));
  out.innerHTML=`<article class="dcf-total"><small>${company.ticker} &nbsp; / &nbsp; Enterprise value · VND bn</small>
    <strong>${num(enterprise)}</strong>
    <div class="dcf-split"><i style="width:${100-weight}%"></i></div>
    <div class="dcf-legend"><span>Years 1–5 · ${num(explicitPV)}</span><span>Terminal · ${num(terminalPV)} (${num(weight,1)}%)</span></div>
    ${equity!=null?`<p>Equity · ${num(equity)} bn &nbsp; ${perShare!=null?'Value per share · '+num(perShare)+' VND':equity<0?'Net claims exceed enterprise value.':''}</p>`:''}
    </article>
    <h3>Cash flow forecast</h3>
    <div class="scroll"><table><thead><tr><th>Year end</th><th>Sales</th><th>FCFF</th><th>PV factor</th><th>PV of FCFF</th></tr></thead>
    <tbody>${join(forecast,r=>`<tr><td>Sep ${2026+r.year}</td><td>${num(r.revenue)}</td>
    <td class="dcf-bar" style="--bar:${r.fcff/peak*100}%">${num(r.fcff)}</td>
    <td>${num(r.factor,4)}</td><td>${num(r.pv)}</td></tr>`)}</tbody></table></div>
    <h3>Enterprise value sensitivity</h3>
    <div class="scroll"><table class="heat"><thead><tr><th>WACC ↓ &nbsp; Growth →</th>${join(growths,g=>`<th>${rate(g)}</th>`)}</tr></thead>
    <tbody>${join(rows,({wacc,values},i)=>`<tr><td>${rate(wacc)}</td>${join(values,(v,j)=>`<td class="${i===2&&j===2?'center':''}">
      ${v==null?'—':`<button data-cell="${i},${j}" title="WACC ${rate(wacc)} · terminal growth ${rate(growths[j])}" style="background:rgba(${v>=enterprise?'51,190,144':'247,132,81'},${Math.min(.48,.09+Math.abs(v/enterprise-1))})">${num(v)}</button>`}</td>`)}</tr>`)}</tbody></table></div>
    <p class="hint">Select a cell to try its rates. The outlined cell uses your inputs. A dash marks an invalid combination. Export CSV saves this model and grid.</p>`;
}

navigate();
