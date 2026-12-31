import { cashGap, startingPoint } from './valuation.js';
import { endTour, modelStops, refreshTour, startTour, tourOpen, tourSteps } from './tour.js';
import { kitPeek, offerLinks, offersPage, supportPage } from './offers.js';
import { countAction, countPage, refuseStats, statsCode, statsPath, statsRefused } from './stats.js';
import { plainBank, plainDCF } from './plain.js';
import { boardCSV, sortBoard, valuationBoard } from './board.js';
import { cleanScreen, cleanTyped, passes, readPrice, screenCriteria, screenCSV, screenExamples, screenGroups, screenMatches, screenRows, screenStops, sortScreen } from './screener.js';
import { bankStart, excessReturns, bankSensitivity, bankCSV } from './banks.js';
import { say, tell, when, inVietnamese, setLanguage, languages, words } from './language.js';
import { discountedCashFlow, sensitivity, valuationCSV, BALANCES, INCOME, CASH, SNAPSHOT, interimRows, interimCSV, analyze, annualRows, growth, ratio, scenario, toCSV, validateDataset } from './finance.js';

// The build script supplies packagedData and the reviewed issuer profiles.
const root = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const repo = 'https://github.com/definitelynotcrizoh-svg/fin-sight';
const escapeHTML = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const external = (url, label) => `<a class="external" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(label)} ↗</a>`;
const join = (items, fn) => items.map(fn).join('');
const num = (v, d=0) => Number.isFinite(v) ? v.toLocaleString(inVietnamese()?'vi-VN':'en-US',{minimumFractionDigits:d, maximumFractionDigits:d}) : '—';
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
const companyViews = {overview:'Overview',financials:'Financials',updates:'Price & quarters',dcf:'DCF valuation',value:'Valuation',ir:'Investor Relations',research:'Research',estimates:'Estimates',news:'News',ownership:'Ownership',industry:'Industry',dividends:'Dividends',modeling:'Modeling',filings:'Filings'};
const side = {market:'Markets',values:'Valuations',dashboard:'Dashboard',financials:'Analysis',charts:'Charting',compare:'Compare',screener:'Screener',watchlist:'Watchlist',calendar:'Calendar',sources:'Data',methodology:'Guide'};
// Pages without company tools or a tour. The learning kit also sits in the side menu, after Valuations.
const extras = {support:'Support FinSight',offers:'Learning kit'};
const icons = {
  dashboard:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  financials:'M5 3h10l4 4v14H5z M14 3v5h5 M9 17v-3m3 3v-6m3 6v-4',
  charts:'M3 3v18h18 M6 15l5-6 4 3 6-8',compare:'M4 20V9h4v11z M10 20V3h4v17z M16 20V6h4v14z',
  screener:'M3 6h6m4 0h8M3 12h12m4 0h2M3 18h3m4 0h11M9 4v4h4V4zM15 10v4h4v-4zM6 16v4h4v-4z',
  watchlist:'M5 3h14v18l-7-5-7 5z',calendar:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4M8 14h1m4 0h1',
  market:'M2 12h5l3-8 4 16 3-8h5',values:'M12 3v18M7 21h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z',sources:'M4 5Q12 0 20 5V19Q12 24 4 19zM4 5Q12 10 20 5M4 12Q12 17 20 12',
  offers:'M12 6q-4-3-9-2v14q5-1 9 2 4-3 9-2V4q-5-1-9 2zM12 6v14',
  methodology:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3h.01',
  search:'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0M15 15l6 6',notes:'M13 5H4v15h15v-9M9 15l1-4 9-9 3 3-9 9z',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',arrow:'M5 5v7q0 3 3 3h11m-4-4 4 4-4 4'
};
const icon = key => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[key]}"/></svg>`;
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
const scopeLabel = c => c.interim.scope==='issuer'?say('Issuer-level','Riêng lẻ'):say('Consolidated','Hợp nhất');
const archiveViews = ['estimates','ownership'];
function available(k,c=company) {
  if(k==='updates')return isBuiltIn();
  if(archiveViews.includes(k)||k==='segments') return isBuiltIn() && !!profiles[c.ticker];
  if(k==='dcf')return c.interim?.kind==='corporate';
  if(k==='value')return Boolean(bankRow(c));
  if(k==='modeling') return !!c.financials.length;
  if(k==='dividends') return interim()?!!c.interim?.lines.dividends:c.financials.some(r=>r.dividends!=null);
  return true;
}
const availableKeys = (list,keys=labels) => {
  const rows=list.flatMap(c=>interim()?interimRows(c):annualRows(c).map(r=>analyze(c,r.year)));
  return keys.filter(k=>rows.some(r=>Number.isFinite(r[k])));
};
const unitLabel = () => say('VND '+({M:'million',B:'billion',T:'trillion'})[unit],({M:'triệu',B:'tỷ',T:'nghìn tỷ'})[unit]+' đồng');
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
  catch { notify(say('Browser storage is unavailable. Changes will only last in this tab.','Trình duyệt không cho lưu. Thay đổi chỉ giữ trong thẻ này.')); return false; }
}
function notify(message) {
  const el=document.querySelector('#status');
  el.textContent=message; el.hidden=false;
  clearTimeout(notice); notice=setTimeout(()=>el.hidden=true,4000);
}
function select(id,items,value,label,names={}) {
  return `<select id="${id}" aria-label="${tell(label)}">${join(items,k=>`<option value="${escapeHTML(k)}" ${k==value?'selected':''}>${escapeHTML(tell(names[k]??k))}</option>`)}</select>`;
}
function logo(c) {
  return `<span class="logo ${isBuiltIn()?c.ticker:''}">${c.ticker.slice(0,3)}</span>`;
}
function route(key) { return '#'+key+(Object.hasOwn(extras,key)?'':'/'+company.ticker); }
function companyLink(c,tab='financials') {
  return `<a class="company-link" href="#${tab}/${c.ticker}">${logo(c)}<span>${escapeHTML(tell(c.name))}<small>${c.ticker} · ${escapeHTML(tell(c.sector))}</small></span></a>`;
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
  return external(file.split('#')[0]+'#page='+page,label+say(' · p. ',' · tr. ')+page);
}
function simpleTable(c,keys) {
  if(c.interim){
    const rows=interimRows(c);
    const income=INCOME[c.interim.kind];
    const fields=keys.startsWith('sales')?income:[income[0],'netProfit','operatingCashFlow','investing','financing','cashChange'];
    return `<table><thead><tr><th>${c.ticker}</th><th>${when('9M 2026')}</th><th>${when('9M 2025')}</th></tr></thead><tbody>
    ${join(fields,k=>`<tr><td>${tell(titles[k])}</td>${join(rows,r=>`<td>${fmt(k,r[k])}</td>`)}</tr>`)}</tbody></table>`;
  }
  const rows=annualRows(c).slice(-3).reverse();
  return `<table><thead><tr><th>${say(`Fiscal year`,`Năm tài chính`)}</th>${join(rows,r=>`<th>${r.year}</th>`)}</tr></thead><tbody>
  ${join(keys.split(' '),k=>`<tr><td>${tell(titles[k])}</td>${join(rows,r=>`<td>${fmt(k,r[k])}</td>`)}</tr>`)}</tbody></table>`;
}
function bookmark(c) {
  const saved=watch.includes(c.ticker);
  return `<button class="plain ${saved?'saved':''}" data-watch="${c.ticker}" aria-pressed="${saved}" title="${saved?say('Remove from watchlist','Bỏ theo dõi'):say('Add to watchlist','Thêm vào theo dõi')}" aria-label="${say('Bookmark','Theo dõi')} ${c.ticker}">${icon('watchlist')}</button>`;
}
const privacyLink=()=>statsCode?` <a href="#methodology">${say('Privacy','Quyền riêng tư')}</a>`:'';
function shell() {
  const analysis=Object.hasOwn(companyViews,view);
  const isQuarter=interim()&&quarter&&view==='financials'&&statement==='Income Statement';
  const r=isQuarter?interimRows(company,true)[0]:row();
  const sideKey=analysis?'financials':view;
  return `<div class="terminal"><nav class="rail" aria-label="${say('Workspace','Khu vực làm việc')}"><a href="#home" aria-label="${say('FinSight home','Trang chủ FinSight')}"><img width="36" height="45" src="./logo.svg?v=1" alt=""><small>v3.1</small></a>
    ${join(Object.entries(side).flatMap(e=>e[0]==='values'?[e,['offers',extras.offers]]:[e]),([k,t])=>`<a href="${route(k)}" class="${sideKey===k?'active':''}">${icon(k)}${tell(t)}</a>`)}</nav>
    <main><header class="bar"><button id="search">${icon('search')} ${isBuiltIn()?say('Search VN30 or tools','Tìm mã VN30 hoặc công cụ'):say('Search companies or tools','Tìm doanh nghiệp hoặc công cụ')} <kbd>/</kbd></button>
    <a title="${tell('How it works')}" aria-label="${tell('How it works')}" href="#methodology">${icon('methodology')}</a>
    <a title="${tell('Watchlist')}" aria-label="${say('My watchlist','Danh sách theo dõi')}" href="#watchlist">${icon('watchlist')}</a>
    ${languageSwitch()}
    ${view==='updates'||view==='market'||Object.hasOwn(extras,view)?'':`<button class="gold" data-export>${icon('download')} ${say('Export CSV','Xuất CSV')}</button>`}</header>
    ${!isBuiltIn()?`<p class="notice">${say('Custom data · This tab only','Dữ liệu riêng · Chỉ trong thẻ này')} <button data-reset>${say('Restore bundled data','Khôi phục dữ liệu gốc')}</button></p>`:''}
    ${analysis?`<div class="issuer"><div class="identity"><button class="plain" data-search>${logo(company)}<span>${escapeHTML(tell(company.name))}<small>${isBuiltIn()?'HOSE · ':''}${company.ticker} &nbsp;⌄</small></span></button>
    ${bookmark(company)}<a href="${route('research')}" title="${say('Research notes','Ghi chú')}" aria-label="${say('Research notes','Ghi chú')}">${icon('notes')}</a></div>
    ${view==='updates'?`<div class="headline"><small>${say('FireAnt · Provider updates','FireAnt · Dữ liệu trực tiếp')}</small></div>`:`<div class="headline"><strong>${fmt('netProfit',r.netProfit)}</strong> ${delta(r.profitGrowth)} <small>${say('','LNST ')}${when(isQuarter?'Q3 2026':interim()?SNAPSHOT:'FY'+r.year)}${say(' net profit','')} · ${unitLabel()} · ${say('YoY','so với cùng kỳ')}</small></div>`}
    <a class="report" href="${route('filings')}">${icon('financials')} ${say(`${interim()?'Q3 2026':'FY'+r.year} filings`,`Tài liệu ${when(interim()?'Q3 2026':'FY'+r.year).toLowerCase()}`)} &nbsp;⌄</a></div>
    <nav class="tabs" aria-label="${say('Company research','Phân tích doanh nghiệp')}">${join(Object.entries(companyViews).filter(([k])=>available(k)),([k,t])=>`<a class="${k===view?'active':''}" href="${route(k)}">${tell(t)}</a>`)}</nav>`:''}
    <section class="panel">${content()}</section>
    <footer>FinSight &nbsp;·&nbsp; ${view==='updates'||(view==='market'&&isBuiltIn())?say('FireAnt · Units as displayed','FireAnt · Đơn vị như hiển thị'):`${isBuiltIn()?say('Historical','Dữ liệu lịch sử'):say('Imported','Dữ liệu nhập')} VAS · ${view==='values'?say('VND per share','Đồng mỗi cổ phiếu'):unitLabel()}`} <a href="#sources">${tell('Data & sources')} ↗</a> <a href="#methodology">${say('Methodology','Phương pháp')}</a>${privacyLink()}${offerLinks()} ${say('Educational use only','Chỉ dùng để học tập')}</footer>
    </main></div>`;
}
// Each language names itself, so it can be found from either side.
function languageSwitch(){
  return `<span class="languages" role="group" aria-label="${say('Language','Ngôn ngữ')}">${join(Object.entries(languages),([key,name])=>
    `<button data-language="${key}" lang="${key}" title="${name}" aria-label="${name}" aria-pressed="${(key==='vi')===inVietnamese()}">${key.toUpperCase()}</button>`)}</span>`;
}
function useLanguage(next){
  document.documentElement.lang=setLanguage(next);
}
function switchLanguage(next){
  if((next==='vi')===inVietnamese())return;
  // Notes being typed and the reader's place on the page survive the redraw. Sentences differ in
  // length, so the place is kept as a point inside the current section rather than in pixels.
  const draft=document.querySelector('#notes')?.value;
  const parts=()=>[...root.querySelectorAll('.home section')], edge=part=>part.getBoundingClientRect();
  const index=parts().findIndex(part=>edge(part).bottom>1), part=parts()[index];
  const inside=part?-edge(part).top/edge(part).height:0, place=scrollY;
  const scroll=top=>window.scrollTo({top,behavior:'instant'});
  useLanguage(next);save('language',next);
  // Scroll effects have to be created from the top of the page.
  scroll(0);render();
  if(draft!=null&&document.querySelector('#notes'))document.querySelector('#notes').value=draft;
  const same=parts()[index];
  scroll(same?scrollY+edge(same).top+inside*edge(same).height:place);
  root.querySelector(`[data-language="${next}"]`)?.focus({preventScroll:true});
}
function units() {
  return `<span class="toggle">VND ${join(['M','B','T'],u=>`<button data-unit="${u}" class="${u===unit?'on':''}">${say(u,({M:'Triệu',B:'Tỷ',T:'Nghìn tỷ'})[u])}</button>`)}</span>`;
}
function yearControl(all=false) {
  const options=(all?years():annualRows(company).map(r=>r.year)).reverse();
  if(company.interim)options.unshift(SNAPSHOT);
  const names=Object.fromEntries(options.map(y=>[y,when(y===SNAPSHOT?y:'FY'+y)+(all?' · '+data.companies.filter(c=>y===SNAPSHOT||analyze(c,y)).length+say(' companies',' doanh nghiệp'):'')]));
  return `<label>${say('Period','Kỳ')} ${select('year',options,year,'Reporting period',names)}</label>`;
}
function heading(title,controls='') {
  return `<div class="wrap"><h2>${tell(title)}</h2>${controls}</div>`;
}
function statementsPanel() {
  if(interim())return interimPanel();
  const dates=annualRows(company).map(r=>r.year);
  const rows=dates.filter(y=>y>=firstYear&&y<=lastYear).map(y=>analyze(company,y));
  if(!reverse) rows.reverse();
  const findYear=(y,offset)=>dates.indexOf(y)/(dates.length-1||1)*100+offset;
  return `${company.interim?`<div class="tools"><button data-period="interim">← ${when('9M 2026')}</button><span class="tag">${say('Annual archive','Dữ liệu năm')}</span></div>`:''}<div class="timeline" ${statement==='Segments & KPIs'?'hidden':''}>${select('from',dates,Math.min(...rows.map(r=>r.year)),'First year')}
    <div class="line"><div style="left:${findYear(Math.max(dates[0],firstYear),0)}%;right:${100-findYear(Math.min(dates.at(-1),lastYear),0)}%"></div>
    ${join(dates,y=>`<button style="left:${findYear(y,0)}%" data-date="${y}" class="${y>=firstYear&&y<=lastYear?'in':''}" title="${say(`Show FY${y} only`,`Chỉ xem năm ${y}`)}"><i></i>${dates.length<9?y:''}</button>`)}</div>
    ${select('to',dates,Math.max(...rows.map(r=>r.year)),'Last year')}<button data-all>${say('All years','Mọi năm')}</button></div>
    <div class="tools" ${statement==='Segments & KPIs'?'hidden':''}><input ${statement==='Custom Metrics'?'hidden':''} id="filter" placeholder="${say('Search metrics','Tìm chỉ tiêu')}" aria-label="${say('Search metrics','Tìm chỉ tiêu')}" value="${escapeHTML(filter)}">
    <span class="toggle">${join([0,1,2],d=>`<button class="${d===decimals?'on':''}" data-precision="${d}">${['0',say('.0',',0'),say('.00',',00')][d]}</button>`)}</span>
    ${units()} <span class="tag">${say('Annual','Theo năm')}</span> <span class="tag">${say('Consolidated VAS','VAS hợp nhất')}</span>
    <label><input id="reverse" type="checkbox" ${reverse?'checked':''}> ${say(`Reverse dates`,`Đảo thứ tự năm`)}</label>
    <button data-export title="${say('Download all company years','Tải mọi năm của doanh nghiệp')}" aria-label="${say('Download company CSV','Tải CSV doanh nghiệp')}">${icon('download')}</button></div>
    <nav class="tabs subtabs">${join(Object.keys(statements),s=>`<button data-tab="${s}" class="${s===statement?'active':''}">${tell(s)}</button>`)}</nav>
    ${statement==='Segments & KPIs'?breakdown(false):statement==='Custom Metrics'?custom(rows):grid(rows, statements[statement].split(' '))}`;
}
function grid(rows,keys) {
  const money = k=>!multiple(k)&&!percentKey(k);
  return `<div class="scroll"><table class="sheet"><thead><tr><th>${unitLabel()}</th>${join(rows,r=>`<th>${say(`Dec ’${String(r.year).slice(-2)}`,`12/${r.year}`)}</th>`)}<th>${say('Trend','Xu hướng')}</th></tr></thead><tbody>
  ${join(keys,k=>{
    const values=rows.map(r=>r[k]);
    const scale=Math.max(...values.map(v=>Math.abs(v||0)),1e-9);
    return `<tr data-metric="${k}" class="${money(k)?'':'calculated'}"><td><button class="plain" data-chart="${k}">${tell(titles[k])} ${icon('charts')}</button></td>
    ${join(rows,r=>`<td>${Number.isFinite(r[k])?`<button class="plain" data-audit="${k}" data-y="${r.year}" title="${say(`View source or calculation`,`Xem nguồn hoặc cách tính`)}">${fmt(k,r[k])}</button>`:'—'}</td>`)}
    <td><div class="spark">${join([...rows].sort((a,b)=>a.year-b.year),r=>`<i title="${r.year} · ${fmt(k,r[k])}" style="height:${r[k]==null?0:Math.max(2,Math.abs(r[k])/scale*100)}%;background:${r[k]<0?'var(--loss)':'var(--gold)'}"></i>`)}</div></td></tr>`;
  })}</tbody></table></div><p id="no-metrics" hidden>${say(`No matching metrics in this statement.`,`Không có chỉ tiêu phù hợp trong báo cáo này.`)}</p>
  <p class="hint">${say(`Select a value to see its source or formula. Select a metric to chart it. Trends run oldest to newest. A dash means unavailable.`,`Chọn một con số để xem nguồn hoặc công thức. Chọn chỉ tiêu để vẽ biểu đồ. Xu hướng đi từ cũ đến mới. Dấu gạch ngang nghĩa là chưa có số liệu.`)}</p>`;
}
function custom(rows) {
  const keys=labels.filter(k=>!multiple(k)&&!percentKey(k)&&rows.some(r=>Number.isFinite(r[k])));
  if(!keys.includes(numerator))numerator='netProfit';
  if(!keys.includes(denominator))denominator='assets';
  return `<div class="tools">${select('numerator',keys,numerator,'Numerator',titles)} ÷ ${select('denominator',keys,denominator,'Denominator',titles)}</div>
    <div class="cards">${join(rows,r=>`<article>${when((interim()?'9M ':'FY')+r.year)}<strong>${fmt('custom',ratio(r[numerator],r[denominator]))}</strong>${fmt(numerator,r[numerator])} ÷ ${fmt(denominator,r[denominator])}</article>`)}</div><p>${say(`Only positive denominators produce a ratio.`,`Tỷ lệ chỉ tính được khi mẫu số lớn hơn 0.`)}</p>`;
}
function chart(cList,k) {
  const entries=interim()?cList.flatMap(c=>interimRows(c).map((r,i)=>({name:c.ticker,year:periods(k)[i],value:r[k]}))
    .filter((e,i)=>Number.isFinite(e.value)&&(cList.length===1||i===0)))
    :cList.flatMap(c=>annualRows(c).map(r=>({name:c.ticker, year:r.year, value:analyze(c,r.year)[k]})));
  if(!entries.length)return `<p>${say('No figures available for this selection.','Chưa có số liệu cho lựa chọn này.')}</p>`;
  const max=Math.max(...entries.map(e=>Math.abs(e.value||0)),1e-9);
  return `<div class="chart">${join(entries,e=>`<div><span>${e.name} · ${when(e.year)}</span><div><i class="${e.value<0?'loss':''}" style="width:${100*Math.abs(e.value||0)/max}%"></i></div><b>${fmt(k,e.value)}</b></div>`)}</div>
    <p class="hint">${say(`Bar length shows magnitude. Negative values appear in coral.`,`Thanh càng dài, giá trị càng lớn. Số âm có màu cam.`)} ${!multiple(k)&&!percentKey(k)?unitLabel():''}</p>`;
}
function breakdown(owners) {
  const p=profile();
  if(!p) return `<p>${say('Segment details are available for the bundled companies.','Mảng kinh doanh chỉ có cho các doanh nghiệp kèm sẵn.')}</p>`+documents();
  const entries=Object.entries(owners?p.owners:p.segments);
  return `${heading(owners?tell('Ownership')+' · '+tell(p.asOf):say('Revenue breakdown · FY2024','Cơ cấu doanh thu · Năm 2024'))}
  <div class="chart">${join(entries,([key,v])=>`<div><span>${tell(key)}</span><div><i class="${v<0?'loss':''}" style="width:${owners?v:100*Math.abs(v)/analyze(company,2024).revenue}%"></i></div><b>${owners?num(v,2)+'%':fmt('revenue',v)}</b></div>`)}</div>
  <p>${owners?say('Reported ownership snapshot. Categories vary by issuer.','Cơ cấu cổ đông theo báo cáo. Cách phân nhóm khác nhau giữa các doanh nghiệp.'):unitLabel()+say('. Figures are rounded individually. Eliminations remove sales within the group.','. Từng số được làm tròn riêng. Loại trừ nội bộ là doanh thu giữa các công ty trong tập đoàn.')}</p>
  ${annualLink(owners?p.ownershipPage:p.segmentPage,say('2024 annual report','Báo cáo thường niên 2024'))}`;
}
function overview() {
  if(interim())return interimOverview();
  const r=row();
  return `${heading('Company overview',yearControl()+units())}<p>${escapeHTML(tell(company.sector))} · ${when('FY'+r.year)} · ${unitLabel()}</p>
  <div class="cards">${join(['revenue','netProfit','netMargin','roe'],k=>`<article>${tell(titles[k])}<strong>${fmt(k,r[k])}</strong>${k==='revenue'?delta(r.revenueGrowth):k==='netProfit'?delta(r.profitGrowth):tell(formulas[k])}</article>`)}</div>
  <div class="pair"><article>${heading('Net revenue')}${chart([company],'revenue')}</article><article>${heading('Operating cash flow')}${chart([company],'operatingCashFlow')}</article></div>
  ${grid([r],['assets','liabilities','equity','roa','currentRatio','cashConversion'])}`;
}
function comparePanel() {
  const screen=view==='screener', saved=view==='watchlist', industry=view==='industry';
  const headingText=industry?tell('Industry')+' · '+escapeHTML(tell(company.sector)):side[view];
  const base=interim()?['netProfit','profitGrowth','pretax','assets','equity','roe']:['revenue','revenueGrowth','netProfit','netMargin','roe','currentRatio'];
  const keys=availableKeys(data.companies);
  if(!keys.includes(testKey))testKey='netProfit';
  const col=[...new Set([...base,...(screen?[testKey]:[])])];
  if(!col.includes(sortKey)){sortKey='netProfit';ascending=false;}
  const sectors=[...new Set(data.companies.map(c=>c.sector))];
  return `${heading(headingText,yearControl(true)+units())}
  ${screen?`<form class="tools" id="criteria">${select('sector',['All sectors',...sectors],sector,'Sector')}
  ${select('testKey',keys,testKey,'Screen metric',titles)}
  <label>${say('Minimum','Tối thiểu')} (${percentKey(testKey)?'%':multiple(testKey)?'×':say('VND billion','tỷ đồng')}) <input id="threshold" type="number" step="any" placeholder="${percentKey(testKey)?'%':multiple(testKey)?'×':say('VND billion','tỷ đồng')}" value="${threshold}"></label>
  <button class="gold">${say('Apply','Áp dụng')}</button><button type="button" data-clear>${say('Reset','Đặt lại')}</button></form>`:''}
  ${interim()?`<p class="hint">${say(`January–September 2026 · Growth vs. 9M 2025 · Assets and equity at 30 September · Returns are unannualized.`,`Tháng 1–9/2026 · Tăng trưởng so với 9T 2025 · Tài sản và vốn tại 30/9 · ROE, ROA chưa quy đổi theo năm.`)}${isBuiltIn()?say(' LPB and TCX report at issuer level. FPT changed its consolidation scope.',' LPB và TCX dùng báo cáo riêng lẻ. FPT đã thay đổi phạm vi hợp nhất.'):''}</p>`:''}
  <p>${industry?say('Only companies in this sector are shown.','Chỉ hiển thị doanh nghiệp cùng ngành.'):saved?say('Use the bookmark beside a company name to manage your list.','Dùng dấu trang cạnh tên doanh nghiệp để quản lý danh sách.'):say('Compare companies across sectors with care. Select a column to sort.','Cẩn thận khi so sánh khác ngành. Chọn một cột để sắp xếp.')}</p>
  <div class="scroll"><table class="peers"><thead><tr><th>${say('Company','Doanh nghiệp')}</th>${join(col,k=>`<th><button class="plain" data-sort="${k}">${tell(titles[k])} ${k===sortKey?ascending?'↑':'↓':'↕'}</button></th>`)}</tr></thead><tbody>
  ${join(data.companies.filter(c=>(!industry||company.sector===c.sector)&&(!saved||watch.includes(c.ticker))&&(!screen||sector==='All sectors'||sector===c.sector))
    .map(c=>({c,r:reportFor(c)})).filter(({r})=>r&&(!screen||threshold===''||(r[testKey]!=null&&r[testKey]>=Number(threshold)/(percentKey(testKey)?100:1))))
    .sort((a,b)=>a.r[sortKey]==null?1:b.r[sortKey]==null?-1:(ascending?1:-1)*(a.r[sortKey]-b.r[sortKey])),
    ({c,r})=>`<tr><td><div class="wrap">${companyLink(c,'overview')}${bookmark(c)}</div></td>${join(col,k=>`<td>${k.endsWith('Growth')?delta(r[k]):fmt(k,r[k])}</td>`)}</tr>`)}
  </tbody></table></div><p class="empty">${say('No matching companies for this period.','Không có doanh nghiệp phù hợp trong kỳ này.')} <a href="#compare">${say('Browse companies','Xem doanh nghiệp')} ↗</a></p>
  ${industry&&profile()?breakdown(false):''}`;
}
let sector='All sectors';

function documents(companies=[company]) {
  return join(companies,c=>{
    const docs = new Map();
    if(c.interim)docs.set(c.interim.url,say('Q3 and 9M 2026 · '+scopeLabel(c)+' financial statements','BCTC '+scopeLabel(c).toLowerCase()+' · Quý 3 và 9T 2026'));
    for(const r of annualRows(c).reverse()) for(const s of r.sources) docs.set(s.url,tell(s.label));
    return `<article class="document">${companyLink(c)}${join([...docs],([url,label])=>external(url,label))}</article>`;
  });
}
function eventCard(c) {
  const p=profiles[c.ticker];
  return `<article><small>${say(p.date,p.date.split('-').reverse().map(Number).join('/'))} · ${c.ticker} · ${say('Annual general meeting','Đại hội cổ đông thường niên')}</small><h3>${tell(p.event)}</h3>
  <p>${say('Management target for FY2025','Kế hoạch năm 2025')} · ${tell(p.guidance)}${say(' of ',': ')}${num(p.target)}${p.growth?'%':say(' VND billion',' tỷ đồng')}</p>${external(p.article,say('Company announcement','Công bố của doanh nghiệp'))}</article>`;
}
function resultsCard(c) {
  if(c.interim){
    const [r]=interimRows(c);
    return `<article><small>${c.ticker} · ${when('9M 2026')} · ${say(scopeLabel(c)+' results','Kết quả '+scopeLabel(c).toLowerCase())}</small><h3>${say(`${escapeHTML(c.name)} reports ${fmt('netProfit',r.netProfit)} ${unitLabel()} in net profit`,`${escapeHTML(tell(c.name))} ghi nhận lợi nhuận sau thuế ${fmt('netProfit',r.netProfit)} ${unitLabel()}`)}</h3>
      <p>${say('Profit growth vs. 9M 2025','Tăng trưởng lợi nhuận so với 9T 2025')} ${delta(r.profitGrowth)}</p>
      ${external(pageURL(c,'netProfit'),say('Read the income statement','Đọc báo cáo kết quả kinh doanh'))}</article>${fptNote()}`;
  }
  const r=latest(c);
  return `<article><small>${c.ticker} · ${when('FY'+r.year)} · ${say('Annual results','Kết quả cả năm')}</small><h3>${say(`${escapeHTML(c.name)} reports ${fmt('netProfit',r.netProfit)} ${unitLabel()} in net profit`,`${escapeHTML(tell(c.name))} ghi nhận lợi nhuận sau thuế ${fmt('netProfit',r.netProfit)} ${unitLabel()}`)}</h3>
    <p>${say('Annual revenue growth','Tăng trưởng doanh thu')} ${delta(r.revenueGrowth)} &nbsp; ${say('Profit growth','Tăng trưởng lợi nhuận')} ${delta(r.profitGrowth)}</p>
    ${external(source(r,'netProfit'),say('Read the income statement','Đọc báo cáo kết quả kinh doanh'))}</article>`;
}
function guidance() {
  const p=profile(), r=latest(company);
  const value=p.growth?growth(r[p.measure],analyze(company,2024)[p.measure])*100:r[p.measure];
  const format=v=>num(v,p.growth?2:0)+(p.growth?'%':say(' bn',' tỷ'));
  return `${heading('FY2025 estimates vs. actuals')}<p>${tell(p.guidance)} · ${say('Company guidance from the annual meeting, compared with the consolidated filing.','Kế hoạch tại đại hội cổ đông, so với báo cáo hợp nhất.')}</p>
  <div class="cards"><article>${say('Management target','Kế hoạch')}<strong>${format(p.target)}</strong></article>
  <article>${say('Actual','Thực tế')}<strong>${format(value)}</strong>${external(source(r,p.measure),say('Open filing','Mở báo cáo'))}</article>
  <article>${say('Difference','Chênh lệch')}<strong>${p.growth?num(value-p.target,2)+say(' pp',' điểm %'):format(value-p.target)}</strong></article></div>
  ${eventCard(company)}<p>${say('These targets came from management. For your own assumptions,','Đây là kế hoạch của ban lãnh đạo. Để thử giả định riêng,')} <a href="${route('modeling')}">${say('open Modeling','mở Kịch bản')} ↗</a></p>`;
}
function projection() {
  return `${heading('Three-year scenario')}<p>${say(`Start from FY${latest(company).year} actuals and change the assumptions. This illustration assumes constant revenue growth and net margin.`,`Bắt đầu từ số liệu thực tế năm ${latest(company).year} rồi thay đổi giả định. Ví dụ này giữ nguyên tăng trưởng doanh thu và biên lợi nhuận ròng.`)}</p>
    <div class="tools"><label>${say('Annual growth (%)','Tăng trưởng mỗi năm (%)')} <input id="rate" type="number" min="-100" max="100" step="any" value="5"></label>
    <label>${say('Net margin (%)','Biên lợi nhuận ròng (%)')} <input id="margin" type="number" min="-100" max="100" step="any" value="${Math.round((latest(company).netMargin??0)*1000)/10}"></label></div>
    <div id="projection"></div><p>${say(`Figures are hypothetical. Revenue compounds each year. Projected profit equals projected revenue times the margin.`,`Số liệu giả định. Doanh thu tăng lũy kế mỗi năm. Lợi nhuận dự phóng bằng doanh thu dự phóng nhân với biên lợi nhuận.`)}</p>`;
}
function project() {
  const rate=document.querySelector('#rate').valueAsNumber, margin=document.querySelector('#margin').valueAsNumber;
  const el=document.querySelector('#projection'), base=latest(company);
  if(![rate,margin].every(x=>Number.isFinite(x)&&Math.abs(x)<=100)) {el.textContent=say('Enter two percentages between −100 and 100.','Nhập hai tỷ lệ từ −100 đến 100.');return;}
  el.innerHTML=`<div class="scroll"><table><thead><tr><th>${unitLabel()}</th><th>${tell('Net revenue')}</th><th>${tell('Net profit')}</th></tr></thead><tbody>
    ${join([base,...scenario(base,rate,margin)],(r,i)=>`<tr><td>${r.year} · ${i?say('Scenario','Kịch bản'):say('Actual','Thực tế')}</td><td>${fmt('revenue',r.revenue)}</td><td>${fmt('netProfit',r.netProfit)}</td></tr>`)}
    </tbody></table></div>`;
}
const noteKey=()=>'notes:'+(isBuiltIn()?'reviewed:':'imported:')+company.ticker;
// Public, provider-hosted widgets. Only bundled tickers may leave this page.
function feedURL(widget,options={}){
  return 'https://fireant.vn/embed?'+new URLSearchParams({widget,theme:'dark',locale:say('en','vi'),...options});
}

function marketFrame(widget,title,options={},lazy=false){
  return `<iframe title="${title} · FireAnt" src="${escapeHTML(feedURL(widget,options))}" ${lazy?'loading="lazy"':''} referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
}

function earningsMap(){
  const cells=[...data.companies].sort((a,b)=>a.ticker.localeCompare(b.ticker));
  return `<div class="earn-grid">${join(cells,c=>{
    const v=interimRows(c,true)[0].profitGrowth;
    const label=Number.isFinite(v)?(v>0?'+':'')+num(100*v,1)+'%':'—';
    const tone=!v?'flat':v>0?'gain':'loss';
    const level=Math.min(1,Math.sqrt(Math.abs(v||0)));
    return `<a class="${tone} ${level>.54?'strong':''}" style="--strength:${Math.round(18+level*65)}%" href="#financials/${c.ticker}/income/q3" title="${escapeHTML(tell(c.name))} · ${say('Q3 net profit YoY','LNST quý 3 so với cùng kỳ')}"><b>${c.ticker}</b>${label}</a>`;
  })}</div>`;
}

function mapCaption(key){
  return key==='earnings'?say('Q3 2026 · Net profit vs Q3 2025 · Select a company for statements','Quý 3/2026 · LNST so với quý 3/2025 · Chọn doanh nghiệp để xem báo cáo'):say('Sector change · Tile size shows traded value','Biến động ngành · Ô lớn là giá trị giao dịch lớn');
}

function deskPanel(key){
  const symbol=company.ticker;
  switch(key){
    case 'watch': {
      const symbols=[...new Set([symbol,'FPT','VCB','HPG','VNM','MWG','TCB','VIC','SSI','GAS','MBB'])].slice(0,10).join(',');
      return marketFrame('watchlist',tell('Watchlist'),{symbols,showHeader:0});
    }
    case 'gainers':case 'losers':return marketFrame('top-movers','HOSE '+(key==='gainers'?say('gainers','tăng giá'):say('losers','giảm giá')),{top:key,showHeader:0});
    case 'sectors':return marketFrame('sector-heatmap',say('Sector heatmap','Bản đồ nhiệt ngành'),{level:1,height:600,showHeader:0},true);
    case 'table':return marketFrame('sector-table',say('Sector detail','Chi tiết ngành'));
    case 'members':return marketFrame('index-constituents',say('VN30 members','Danh sách VN30'));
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
    <div class="desk-title"><div><small>${say('VIETNAM','VIỆT NAM')} &nbsp; / &nbsp; HOSE</small><h2>${say('Live Market','Thị trường trực tiếp')}</h2></div>
      <div class="desk-credit">${external('https://fireant.vn/thi-truong','FireAnt')} · ${say('Quotes may be delayed','Giá có thể trễ')}</div>
      <button data-feed-refresh>↻ &nbsp; ${say('Refresh','Làm mới')}</button></div>
    ${reduced?'':marketFrame('ticker-tape',say('Market ticker','Bảng giá chạy'))}
    <div class="desk-grid">
      <article class="desk-chart">
        <div class="desk-head">${select('desk-company',tickers,symbol,'Chart ticker')}${bookmark(company)}
          <a href="${route('updates')}">${tell('Price & quarters')} →</a><button data-expand>${say('Expand','Mở rộng')}</button></div>
        <div class="desk-scroll">${marketFrame('technical-chart',say(symbol+' chart','Biểu đồ '+symbol),{symbol})}</div>
      </article>
      <article class="desk-list" data-view="watch">
        <div class="desk-head">${switches({watch:tell('Watchlist'),gainers:say('Gainers','Tăng giá'),losers:say('Losers','Giảm giá')},'watch')}<button data-saved>${say(say('Use bookmarks','Dùng dấu trang'),'Dùng dấu trang')}</button></div>
        <div class="desk-scroll">${deskPanel('watch')}</div>
      </article>
    </div>
    <article class="desk-map" data-view="${initialMap}">
      <div class="desk-head"><h3>${say(`Market breadth`,`Độ rộng thị trường`)}</h3>
        ${switches({sectors:say('Heatmap','Bản đồ nhiệt'),table:say('Sector detail','Chi tiết ngành'),members:say('VN30 members','Danh sách VN30'),earnings:say('VN30 earnings','Lợi nhuận VN30')},initialMap)}
        <a class="mobile-map" href="${escapeHTML(feedURL('sector-heatmap',{level:1,height:600}))}" target="_blank" rel="noopener noreferrer">${say('Sector map','Bản đồ ngành')} ↗</a>
        <button data-expand>${say('Expand','Mở rộng')}</button></div>
      <div class="desk-key"><span>${mapCaption(initialMap)}</span><b>− ${say('Decline','Giảm')}</b><b>+ ${say('Gain','Tăng')}</b></div>
      <div class="desk-scroll">${deskPanel(initialMap)}</div>
    </article>
    ${marketFrame('market-status',say('HOSE session','Phiên HOSE'),{},true)}
    <p class="hint">${say('Missing quotes?','Không thấy giá?')} ${external('https://fireant.vn/thi-truong',say('Check FireAnt','Xem trên FireAnt'))} ${say('or','hoặc')} <a href="${route('financials')}">${say('open saved financial statements','mở báo cáo tài chính đã lưu')} →</a></p>
  </div>`;
}

function marketUpdates(){
  if(!isBuiltIn())return `<p>${say('Market updates require the bundled VN30 list.','Dữ liệu trực tiếp chỉ có cho danh sách VN30 kèm sẵn.')}</p>`;
  const ticker=company.ticker;
  const page='https://fireant.vn/ma-chung-khoan/'+ticker;
  const issuers=[...packagedData.companies].sort((a,b)=>a.ticker.localeCompare(b.ticker));
  const widget=(id,title,balance=false)=>{
    const src=feedURL(id,{symbol:ticker,...(balance?{report:'BS'}:{})});
    return `<article class="feed-card"><div class="feed-head"><h3>${title}</h3>${external(src,say('Expand','Mở rộng'))}</div>
      <div class="feed-frame"><iframe src="${escapeHTML(src)}" title="${ticker} · ${title} · FireAnt" referrerpolicy="strict-origin-when-cross-origin"></iframe></div></article>`;
  };
  return `<div class="feed">
    ${heading('Price & quarters',select('feed-company',issuers.map(c=>c.ticker),ticker,'Company ticker')+`<button data-feed-refresh>${say('Refresh','Làm mới')}</button>`)}
    <p class="feed-info">${say(`Provided by FireAnt · Quotes may be delayed. The headline price is in thousands of đồng per share. Quarterly panels show the latest periods available from FireAnt.`,`Dữ liệu từ FireAnt · Giá có thể trễ. Giá hiển thị tính bằng nghìn đồng mỗi cổ phiếu. Các bảng quý là những kỳ mới nhất có trên FireAnt.`)}</p>
    <div class="feed-grid">
      ${widget('symbol-overview',say('Price · ₫1,000/share','Giá · nghìn đồng/cổ phiếu'))}
      ${widget('financial-summary',say('Quarterly income','Kết quả theo quý'))}
      ${widget('financial-summary',say('Quarterly balance sheet','Cân đối kế toán theo quý'),true)}
    </div>
    <details class="feed-guide"><summary>${say(`How to read prices and quarterly results`,`Cách đọc giá và kết quả quý`)}</summary>
      <p>${say(`A displayed share price of 50.00 means ₫50,000. In the financial tables, M means million, B billion and T trillion VND. On small screens, swipe the table sideways for the latest quarter.`,`Giá hiển thị 50,00 nghĩa là 50.000 đồng. Trong các bảng của FireAnt, N là nghìn, Tr là triệu, T là tỷ và NT là nghìn tỷ đồng. Trên màn hình nhỏ, vuốt ngang bảng để xem quý mới nhất.`)}</p>
      <p>${say(`DT thuần means net revenue, LN gộp means gross profit and LNST means profit after tax. Tài sản means assets, Tổng nợ means liabilities and Nguồn VCSH means equity. Banks use different line items.`,`DT thuần là doanh thu thuần, LN gộp là lợi nhuận gộp, LNST là lợi nhuận sau thuế và Nguồn VCSH là vốn chủ sở hữu. Ngân hàng dùng các chỉ tiêu khác.`)}</p>
      <p>${say(`Q3 is July through September. FinSight’s 9M view combines the first three quarters. Balance sheet figures are measured at the end of the period.`,`Quý 3 là tháng 7 đến tháng 9. Mục 9T của FinSight cộng ba quý đầu năm. Số liệu cân đối kế toán tính tại cuối kỳ.`)}</p>
      ${external('https://help.fireant.vn/fireant-web/cong-cu/bang-gia/doc-bang-gia/',say('FireAnt price guide','Hướng dẫn đọc bảng giá FireAnt'))}
    </details>
    <p class="hint">${say('FireAnt supplies these panels directly. Its updates do not change FinSight’s saved figures, exports or DCF inputs.','FireAnt cung cấp trực tiếp các bảng này. Chúng không làm thay đổi số liệu đã lưu, tệp xuất hay mô hình DCF của FinSight.')} <a href="${route('filings')}">${say('Check original filings','Xem báo cáo gốc')} ↗</a></p>
    <p class="hint">${say('Missing data?','Thiếu dữ liệu?')} ${external(page,say('Open '+ticker+' on FireAnt','Mở '+ticker+' trên FireAnt'))} · ${external(marketUrl(company),say('Check price history on TradingView','Xem lịch sử giá trên TradingView'))}</p>
  </div>`;
}

function content() {
  if(!isBuiltIn() && ['news','calendar','ownership','estimates','values'].includes(view)) return heading('Imported dataset')+`<p>${say('Supplemental research is only available with the bundled companies.','Phần nghiên cứu bổ sung chỉ có cho các doanh nghiệp kèm sẵn.')}</p>`+documents();
  switch(view) {
    case 'updates':return marketUpdates();
    case 'financials':return statementsPanel();
    case 'overview':return overview();
    case 'charts':return chartPanel();
    case 'screener':return isBuiltIn()?screenPanel():comparePanel();
    case 'industry':case 'dashboard':case 'compare':case 'watchlist':
      return comparePanel()+(view==='dashboard'?heading('Net profit by company')+chart(data.companies,'netProfit'):'');
    case 'estimates':return guidance();
    case 'news':return heading('Company results')+resultsCard(company)+(profile()?eventCard(company):'')+`<p>${external(marketUrl(company),say('More company updates on TradingView','Thêm tin doanh nghiệp trên TradingView'))}</p>`;
    case 'calendar':return heading('Events calendar · 2025 archive')+join(data.companies.filter(c=>profiles[c.ticker]).sort((a,b)=>profiles[a.ticker].date.localeCompare(profiles[b.ticker].date)),eventCard);
    case 'ir':return heading('Investor relations')+(profile()?eventCard(company)+`<p>${annualLink(1,say('Annual report 2024','Báo cáo thường niên 2024'))}</p>`:'')+documents();
    case 'filings':return heading('Filings',`<input type="search" id="docs" placeholder="${say('Find reports','Tìm báo cáo')}" aria-label="${say('Find reports','Tìm báo cáo')}">`)+documents()+`<p hidden id="no-docs">${say('No matching reports.','Không có báo cáo phù hợp.')}</p>`;
    case 'ownership':return breakdown(true);
    case 'research':return heading(say('Research notes','Ghi chú')+' · '+company.ticker)+
      `<p>${say(`Saved only in this browser. Use this space to record questions and observations.`,`Chỉ lưu trong trình duyệt này. Dùng khung này để ghi câu hỏi và nhận xét.`)}</p>
      <textarea id="notes" aria-label="${say('Research notes','Ghi chú')}" placeholder="${say('Which line in the report helps explain the change in profit?','Dòng nào trong báo cáo giải thích được thay đổi của lợi nhuận?')}">${escapeHTML(read(noteKey()))}</textarea>
      <div class="tools"><button class="gold" data-save>${say('Save notes','Lưu ghi chú')}</button><button data-text>${say('Download notes','Tải ghi chú')}</button></div>${documents()}`;
    case 'dcf':return valuationPanel();
    case 'value':return bankPanel();
    case 'values':return boardPanel();
    case 'support':return supportPage();
    case 'offers':return offersPage();
    case 'modeling':return projection();
    case 'dividends':if(interim())return heading('Cash distributions',yearControl()+units())+interimGrid(['dividends','financing'])+`<p>${say('Cash paid is shown as an outflow. Figures are totals for the reporting entity.','Tiền đã trả là dòng tiền ra. Số liệu là tổng của đơn vị báo cáo.')}</p>`;
      return heading('Dividends and distributions')+`<p>${say(`Consolidated financing cash flows, including distributions to non-controlling holders. Negative amounts are outflows. These are group totals in ${unitLabel()}.`,`Dòng tiền tài chính hợp nhất, gồm cả phần chia cho cổ đông không kiểm soát. Số âm là tiền ra. Đây là tổng của cả tập đoàn, đơn vị ${unitLabel()}.`)}</p>`+
      grid(annualRows(company).reverse(),['dividends','financing'])+chart([company],'dividends');
    case 'market':return marketBoard()+`<details class="desk-more"><summary>${say('Macro data, funds &amp; price history','Số liệu vĩ mô, quỹ &amp; lịch sử giá')}</summary>`+heading('Vietnam · Macro data & funds')+`<div class="cards">${join(resources,([t,v,u])=>`<article>${tell(t)}<strong>${v.endsWith('%')?say(v,v.replace('.',',')):tell(v)}</strong>${external(u,say('View source','Xem nguồn'))}</article>`)}</div>`+
      (isBuiltIn()?heading('Quotes & price history')+join(data.companies,c=>`<article>${external(marketUrl(c),say(c.name+' on TradingView',tell(c.name)+' trên TradingView'))}</article>`):'')+'</details>';
    case 'sources':return heading('Data & sources')+`<p>${isBuiltIn()?tell(packagedData.coverageNote):say('Custom dataset loaded in this tab.','Đang dùng dữ liệu riêng trong thẻ này.')} ${say('Imports replace the current view until reload. Files stay on your device.','Dữ liệu nhập thay thế màn hình hiện tại đến khi tải lại trang. Tệp không rời khỏi máy của bạn.')}</p>
      ${isBuiltIn()?`<p>${external(packagedData.membershipUrl,say('HOSE · VN30 constituents','HOSE · Danh sách VN30'))} · ${say('28 consolidated reports and two issuer-level filings (LPB and TCX). Figures were transcribed from PDFs, including scans. Check the linked pages before relying on them.','28 báo cáo hợp nhất và hai báo cáo riêng lẻ (LPB và TCX). Số liệu được chép từ PDF, gồm cả bản quét. Hãy xem trang gốc trước khi dùng.')}</p>`:''}
      ${yearControl(true)}
      <div class="tools"><button data-json>${say('Download JSON','Tải JSON')}</button><button data-import>${say('Import JSON','Nhập JSON')}</button><input hidden type="file" accept=".json" id="file"><button data-export>${say('Export CSV','Xuất CSV')}</button></div>
      ${documents(data.companies)}<p>${external(repo+'/blob/main/docs/DATA.md',say('Data dictionary and review notes','Giải thích dữ liệu và ghi chú kiểm tra'))}</p>`;
    case 'methodology':return heading('How it works',`<button data-tour="main">${say('Replay the tour','Xem lại hướng dẫn nhanh')}</button>`)+`${say(`<p>Press / to search. Select a company, choose a statement, then select any number to check its source.
      Annual rows follow consolidated Vietnamese Accounting Standards. Profit and equity include non-controlling interests.</p>
      <p>For 9M 2026, income and cash flow cover January through September. Q3 covers July through September. Each is compared with the same period in 2025. Balance sheets compare 30 September 2026 with 31 December 2025. Nine-month returns use the average of those balances and are unannualized. Banks show net interest income, brokers show operating revenue and other issuers show net sales. Compare like businesses when interpreting these figures.</p>
      <p>Annual returns use consecutive year-end balances. A missing baseline or non-positive denominator produces a dash. Display units change scale only. Inputs are rounded to whole VND billions.</p>`,`<p>Nhấn / để tìm kiếm. Chọn doanh nghiệp, chọn báo cáo, rồi chọn một con số để xem nguồn.
      Số liệu năm theo chuẩn mực kế toán Việt Nam, báo cáo hợp nhất. Lợi nhuận và vốn gồm cả phần của cổ đông không kiểm soát.</p>
      <p>Với 9T 2026, kết quả kinh doanh và dòng tiền tính từ tháng 1 đến tháng 9. Quý 3 tính từ tháng 7 đến tháng 9. Cả hai được so với cùng kỳ 2025. Bảng cân đối so 30/9/2026 với 31/12/2025. ROE và ROA chín tháng dùng số bình quân của hai mốc đó và chưa quy đổi theo năm. Ngân hàng dùng thu nhập lãi thuần, công ty chứng khoán dùng doanh thu hoạt động, các doanh nghiệp khác dùng doanh thu thuần. Nên so sánh những doanh nghiệp giống nhau.</p>
      <p>ROE và ROA cả năm dùng số dư cuối hai năm liên tiếp. Thiếu số gốc hoặc mẫu số không dương sẽ hiện dấu gạch ngang. Đơn vị hiển thị chỉ thay đổi cách viết số. Số đầu vào làm tròn đến tỷ đồng.</p>`)}
      ${join(Object.entries(formulas),([k,f])=>`<article><b>${tell(titles[k])}</b> &nbsp; ${tell(f)}</article>`)}
      <p>${say('Use the figures for historical analysis. Compare sectors with care.','Dùng số liệu để phân tích quá khứ. Cẩn thận khi so sánh khác ngành.')} ${external(repo,say('Project source','Mã nguồn dự án'))}</p>${privacyNote()}`;
  }
}
function modal(html) {
  dialog.innerHTML='<button class="close" aria-label="'+say('Close','Đóng')+'" data-close>×</button>'+html;
  dialog.showModal();
  dialogMotion(dialog);
}
// The kit's pictures share one dialog. Moving between them keeps it open and keeps the keyboard's place.
function peek(index,step) {
  if(!dialog.open||!dialog.querySelector('.peek'))return modal(kitPeek(index));
  dialog.querySelector('.peek').outerHTML=kitPeek(index);
  dialog.querySelectorAll('.peek-move button')[step].focus({preventScroll:true});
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
    `<p>${external(source(item,key),when('FY'+item.year)+' · '+tell(titles[key])+' · '+fmt(key,item[key])+' '+unitLabel())}</p>`)).join(''):external(source(r,k),say('Open filing','Mở báo cáo')+' · '+tell(r.sources[0].label));
  modal(`<small>${company.ticker} / ${when('FY'+y)}</small><h2>${tell(titles[k])}</h2><h3>${fmt(k,r[k])} ${multiple(k)||percentKey(k)?'':unitLabel()}</h3>
    <p>${calc?tell(calc):say('Consolidated VAS figure, rounded to whole VND billions.','Số liệu hợp nhất theo VAS, làm tròn đến tỷ đồng.')}</p>${links}<p><button data-chart="${k}">${say(`Chart metric`,`Vẽ biểu đồ`)} ↗</button></p>`);
}
const normalized=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d');
function results(value='') {
  const match=s=>normalized(s).includes(normalized(value.trim()));
  document.querySelector('#results').innerHTML=(join(data.companies.filter(c=>match([c.name,tell(c.name),c.ticker,c.sector,tell(c.sector)].join(' '))),c=>companyLink(c, Object.hasOwn(companyViews,view)&&available(view,c)?view:'financials'))+
    join(Object.entries({...side,...extras,...companyViews}).filter(([k,t])=>available(k)&&match(t+' '+tell(t))),([k,t])=>`<a href="${route(k)}">${tell(t)} ↗</a>`))||`<p>${say('No matching companies or tools.','Không tìm thấy doanh nghiệp hoặc công cụ.')}</p>`;
}
function search() {
  const hint=say('Search companies or tools','Tìm doanh nghiệp hoặc công cụ');
  modal(`<input id="query" placeholder="${hint}" aria-label="${hint}"><div id="results"></div>`);
  results(); document.querySelector('#query').focus();
}
let stopMotion=()=>{}, glideTo=y=>window.scrollTo(0,y);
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
  rememberNav();
  stopMotion=()=>{};
  root.innerHTML=view==='home'?landing():shell();
  document.title=(view==='home'?say('Financial intelligence & portfolio clarity','Hiểu tài chính, rõ danh mục'):tell(companyViews[view]||side[view]||extras[view])+(view==='values'||Object.hasOwn(extras,view)?'':' · '+company.ticker))+' | FinSight';
  if(view==='home') stopMotion=startMotion(root.querySelector('.home'));
  updateValuation();
  if(view==='modeling') project();
  if(view==='financials') filterRows();
  if(view==='screener'&&isBuiltIn()) screenPasses();
  for(const active of document.querySelectorAll('.tabs .active, .rail .active')){
    const nav=active.parentElement;
    if(active.offsetLeft+active.offsetWidth>nav.clientWidth) nav.scrollLeft=active.offsetLeft-14;
  }
  tourVisit();
  workspaceMotion(root,view==='home'?'home|':[view,company.ticker,statement,metric,year,quarter,comparison].join('|'));
}
// The first tour opens on the first visit to the terminal, whichever page that is. The second opens on
// the next company valuation, unless the first was skipped. Each opens by itself once per browser.
const tours={main:tourSteps,model:modelStops}, toured={};
let touring, touredAt;
const tourState=name=>toured[name]||read('tour-'+name);
const onModel=()=>isBuiltIn()&&['dcf','value'].includes(view);
function openTour(name){
  touring=name;
  startTour({stops:tours[name],languages:languageSwitch,onLeave(finished){
    // Skipping a replay does not undo a tour that was finished before.
    if(tourState(name)!=='done'){
      toured[name]=finished?'done':'skipped';
      try{localStorage.setItem('fs:tour-'+name,toured[name]);}catch{/* It then shows again next time. */}
    }
    act(`tour-${name}-${finished?'done':'skipped'}`);
    touredAt=location.hash;
    root.querySelector('.rail .active')?.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});
  }});
}
// Imported files are private, so nothing is counted while one is open.
const act=name=>{if(isBuiltIn())countAction(name);};
function privacyNote(){
  if(!statsCode)return '';
  const off=statsRefused();
  return `<article id="privacy"><h3>${say('Privacy and visitor counts','Quyền riêng tư và lượt truy cập')}</h3>
    <p>${say('FinSight counts which pages are opened and whether the tours, sliders, CSV export and sign-up message are used. The count includes your country, browser, device type, screen width, language and the site you came from. It uses no cookies. Your IP address is held in memory for up to 8 hours so that you are not counted twice, and it is not stored.','FinSight đếm những trang được mở và việc sử dụng hướng dẫn, thanh trượt, xuất CSV và tin nhắn đăng ký. Số liệu gồm quốc gia, trình duyệt, loại thiết bị, độ rộng màn hình, ngôn ngữ và trang web dẫn bạn đến đây. Không dùng cookie. Địa chỉ IP chỉ nằm trong bộ nhớ tối đa 8 giờ để tránh đếm trùng và không được lưu lại.')}</p>
    <p>${say('Numbers you type, notes, searches, names and imported files are never sent. The counts are kept by','Số bạn nhập, ghi chú, nội dung tìm kiếm, tên và tệp nhập vào không bao giờ được gửi đi. Số liệu do')} ${external('https://www.goatcounter.com/help/privacy','GoatCounter')} ${say('on servers in Finland and Germany. Live market panels load directly from FireAnt, which has its own rules.','lưu trên máy chủ ở Phần Lan và Đức. Các bảng thị trường trực tiếp tải từ FireAnt và theo quy định riêng của họ.')}</p>
    <button data-count="${off?'on':'off'}">${off?say('Count this browser again','Đếm lại trình duyệt này'):say('Do not count this browser','Không đếm trình duyệt này')}</button></article>`;
}
function tourVisit(){
  if(view==='home'||(tourOpen()&&touring==='model'&&!onModel()))return endTour();
  if(tourOpen())return refreshTour(languageSwitch);
  // Someone who came to give or buy should not meet a tour first.
  if(Object.hasOwn(extras,view))return;
  if(!tourState('main'))return openTour('main');
  if(onModel()&&tourState('main')==='done'&&!tourState('model')&&location.hash!==touredAt)openTour('model');
}
function navigate() {
  let [key,ticker,reportSlug,period]=location.hash.slice(1).split('/');
  const next=data.companies.find(c=>c.ticker===ticker);
  if(next&&next!==company) {company=next;quarter=false;}
  if(!row()&&(Object.hasOwn(companyViews,key)||key==='custom'||key==='segments'||(key==='charts'&&!comparison)))year=defaultPeriod(company);
  // Both valuation tabs answer to one address, so #dcf/VCB opens the bank model.
  if(['dcf','value'].includes(key)&&!available(key)){const other=key==='dcf'?'value':'dcf';if(available(other))key=other;}
  if(['dcf','value'].includes(key)&&available(key))year=SNAPSHOT;
  if(key==='financials'&&next?.interim){
    const report=reports.find(r=>r.slug===reportSlug);
    if(report){statement=report.title;year=SNAPSHOT;quarter=period==="q3"&&reportSlug==="income";}
  }
  if(!available(key)){
    if(!ticker&&['segments','modeling',...archiveViews].includes(key)&&isBuiltIn()){company=data.companies[0];year=defaultPeriod(company);}
    else key='financials';
  }
  if(['segments','custom'].includes(key)) {statement=key==='segments'?'Segments & KPIs':'Custom Metrics';key='financials';}
  view=Object.hasOwn(companyViews,key)||Object.hasOwn(side,key)||Object.hasOwn(extras,key)?key:'home';
  if(statement==='Segments & KPIs'&&!profile())statement='Income Statement';
  if(view!=='financials')quarter=false;
  firstYear=0;lastYear=9999;filter='';
  render();
  if(view==='home'&&homeAnchors.includes('#'+key)) (document.getElementById(key)||root).scrollIntoView();
  else window.scrollTo(0,0);
  if(isBuiltIn())countPage(statsPath(view,Object.hasOwn(companyViews,view)?company.ticker:''));
}
function filterRows() {
  let count=0;
  for(const tr of document.querySelectorAll('[data-metric]')) {
    tr.hidden=!normalized(titles[tr.dataset.metric]+' '+tell(titles[tr.dataset.metric])).includes(normalized(filter));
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
  document.querySelectorAll('details[open]:not(.pick-box,.price-box)').forEach(d=>{if(!d.contains(e.target)||el)d.open=false;});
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
    const offset=dest.matches('.showcase,.stage')||dest===root?0:parseFloat(getComputedStyle(dest).scrollMarginTop)||0;
    glideTo(dest===root?0:dest.getBoundingClientRect().top+scrollY-offset);
    return;
  }
  if(el.tagName==='A') {if(dialog.open)dialog.close();if(el.hash===location.hash&&el.getAttribute('href').startsWith('#'))navigate();return;}
  const d=el.dataset;
  if(view==='market'&&isBuiltIn()){
    if('expand'in d){
      const wide=el.closest('article').classList.toggle('expanded');
      el.textContent=wide?say('Close','Đóng'):say('Expand','Mở rộng');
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
      if(saved)saved.textContent=say('Use bookmarks','Dùng dấu trang');
      return;
    }
    if('saved'in d){
      const symbols=data.companies.map(c=>c.ticker).filter(t=>watch.includes(t));
      if(!symbols.length)return notify(say('Bookmark a ticker next to the chart first.','Hãy đánh dấu một mã cạnh biểu đồ trước.'));
      if(!confirm(say('Show bookmarked tickers on FireAnt? This sends '+symbols.join(', ')+' to FireAnt for quotes.','Hiển thị các mã đã đánh dấu trên FireAnt? Thao tác này gửi '+symbols.join(', ')+' tới FireAnt để lấy giá.')))return;
      el.closest('article').querySelector('iframe').src=feedURL('watchlist',{symbols:symbols.join(','),showHeader:0});
      el.textContent=say('Bookmarks ✓','Dấu trang ✓');
      return;
    }
  }
  if('feedRefresh'in d){
    for(const frame of root.querySelectorAll('.feed iframe,.desk iframe'))frame.src=frame.src;
    notify(say('Requesting the latest panels from FireAnt…','Đang lấy dữ liệu mới nhất từ FireAnt…'));
    return;
  }
  if(d.language)return switchLanguage(d.language);
  if('close'in d)return dialog.close();
  if(d.jump)return glideTo(document.getElementById(d.jump).getBoundingClientRect().top+scrollY-84);
  if(d.peek)return peek(Number(d.peek),d.peek>+(dialog.querySelector('.peek')?.dataset.at??0)?1:0);
  if(d.tour)return openTour(d.tour);
  if(d.count){
    if(refuseStats(d.count==='off')){render();root.querySelector('[data-count]')?.focus({preventScroll:true});}
    return notify(statsRefused()?say('This browser is no longer counted.','Trình duyệt này không còn được đếm.'):d.count==='off'?say('Your browser did not save this choice.','Trình duyệt không lưu được lựa chọn này.'):say('This browser is counted again.','Trình duyệt này được đếm lại.'));
  }
  if(el.id==='search'||'search'in d)return search();
  if('audit'in d)return audit(d.audit,Number(d.y));
  if('chart'in d) {
    metric=d.chart;comparison=false;dialog.close();location.hash=route('charts');return;
  }
  if('dcfReset'in d){dcfDrafts.delete(company.ticker);return render();}
  if(d.cell){
    const [i,j]=d.cell.split(',').map(Number);
    const set=(key,value)=>document.querySelector(`[data-dcf="${key}"]`).value=value, draft=dcfDrafts.get(company.ticker);
    if(view==='value'){const grid=bankSensitivity(draft);set('cost',grid.rows[i].cost);set('laterRoe',grid.returns[j]);}
    else{const grid=sensitivity(draft);set('wacc',grid.rows[i].wacc);set('terminal',grid.growths[j]);}
    return updateValuation();
  }
  if(screenClick(d))return;
  if(d.boardGroup){boardGroup=d.boardGroup;render();return root.querySelector(`[data-board-group="${boardGroup}"]`)?.focus({preventScroll:true});}
  if(d.boardSort){
    boardUp=d.boardSort===boardKey?!boardUp:d.boardSort==='ticker';boardKey=d.boardSort;
    render();return root.querySelector(`[data-board-sort="${boardKey}"]`)?.focus({preventScroll:true});
  }
  if('export'in d) {
    act('csv');
    if(view==='values'&&isBuiltIn())return download('valuations.csv',boardCSV(boardRows(),packagedValuation.priceDate),'text/csv;charset=utf-8');
    if(['dcf','value'].includes(view)){
      if(document.querySelector('#dcf-result [role=alert]'))return notify(say('Check the valuation inputs before exporting.','Kiểm tra lại số liệu định giá trước khi xuất.'));
      if(view==='value')return download(company.ticker+'-valuation.csv',bankCSV(company,dcfDrafts.get(company.ticker),bankRow(company)),'text/csv;charset=utf-8');
      return download(company.ticker+'-DCF.csv',valuationCSV(company,dcfDrafts.get(company.ticker),valuationRow(company)),'text/csv;charset=utf-8');
    }
    if(view==='screener'&&isBuiltIn()){
      const list=screenFound();
      if(!list.length)return notify(say('No company passes this filter.','Không có doanh nghiệp nào qua bộ lọc này.'));
      return download('stock-filter.csv',screenCSV(list,packagedValuation.priceDate),'text/csv;charset=utf-8');
    }
    if(['screener','watchlist','industry','compare','dashboard'].includes(view)){
      const list=[...document.querySelectorAll('.panel tbody [data-watch]')].map(el=>data.companies.find(c=>c.ticker===el.dataset.watch));
      if(!list.length)return notify(say('There are no companies in this selection.','Lựa chọn này không có doanh nghiệp nào.'));
      return download(view+'-'+year+'.csv',interim()?interimCSV(list):toCSV(list,year),'text/csv;charset=utf-8');
    }
    const one=Object.hasOwn(companyViews,view);
    const list=one?[company]:data.companies;
    return download((one?company.ticker:'fin-sight')+(interim()?'-2026-09':'')+'.csv',interim()?interimCSV(list):toCSV(list),'text/csv;charset=utf-8');
  }
  if('json'in d)return download('financials.json',JSON.stringify(data,null,2),'application/json');
  if('import'in d)return document.querySelector('#file').click();
  if('reset'in d)return changeData(packagedData);
  if('save'in d) {if(save(noteKey(),document.querySelector('#notes').value))notify(say('Notes saved in this browser.','Đã lưu ghi chú trong trình duyệt này.'));return;}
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
  if(el.dataset.edge)return screenSlide(el);
  if(el.dataset.dcfRange||el.dataset.dcf)act(view==='value'?'slider-bank':'slider-dcf');
  if(el.dataset.dcfRange){document.querySelector(`[data-dcf="${el.dataset.dcfRange}"]`).value=el.value;return updateValuation();}
  if(el.dataset.dcf)return updateValuation();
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
  if(e.target.id==='request')act('signup-message');
  if(e.target.id==='screen-save'){e.preventDefault();return saveScreen(e.target.elements.name.value);}
  if(e.target.id!=='criteria')return;
  e.preventDefault();threshold=document.querySelector('#threshold').value;render();
});
document.addEventListener('change',async({target:el})=>{
  const value=el.value;
  if(el.dataset.exact)return screenType(el);
  if(el.dataset.price)return typePrice(el);
  switch(el.id){
    case 'file':try {
      const file=el.files[0];if(!file)return;
      if(file.size>5000000)throw new Error('Maximum file size is 5 MB.');
      return changeData(validateDataset(JSON.parse(await file.text())));
    } catch(err){el.value='';notify(say(err.message,Object.hasOwn(words,err.message)?words[err.message]:'Không đọc được tệp. Chi tiết: '+err.message));return;}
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
  const shown=dialog.open&&dialog.querySelector('.peek');
  if(shown&&(e.key==='ArrowLeft'||e.key==='ArrowRight')&&!e.target.matches('.peek-view')){const step=e.key==='ArrowRight'?1:0;return peek(+shown.dataset.at+(step||-1),step);}
  if(e.target.matches('input,select,textarea')||dialog.open||tourOpen())return;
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
  return `<p class="scope-note">${say(`FPT changed how it accounts for FPT Telecom in 2026. Reported figures use different consolidation scopes in 2025 and 2026.`,`FPT thay đổi cách hạch toán FPT Telecom từ 2026. Số liệu 2025 và 2026 có phạm vi hợp nhất khác nhau.`)} ${external('https://fpt.com/en/news/fpt-s-9-months-2026-revenue-and-pbt-increase-12-4-and-17-0',say('FPT’s explanation','Giải thích của FPT'))}</p>`;
}
function interimGrid(keys,q3=false) {
  const rows=interimRows(company,q3);
  const fields=keys.filter(k=>rows.some(r=>Number.isFinite(r[k])));
  if(!fields.length)return `<p>${say('No figures are available in this statement.','Báo cáo này chưa có số liệu.')}</p>`;
  // On money-only statements, compare both periods on one magnitude scale.
  const money=fields.every(k=>!multiple(k)&&!percentKey(k));
  const max=money?Math.max(...fields.flatMap(k=>rows.map(r=>Math.abs(r[k]||0)))):0;
  const dates=periods(fields[0],q3);
  const mixed=fields.some(k=>periods(k,q3)[0]!==dates[0]);
  const [now,then]=mixed?[say('Current','Kỳ này'),say('Comparative','Kỳ so sánh')]:dates.map(when);
  return `<div class="scroll"><table class="sheet interim">${max?'<colgroup><col class="metric-col"><col span="2"><col class="change-col"><col class="source-col"></colgroup>':''}<thead><tr><th>${unitLabel()}</th>
    <th>${now}</th><th>${then}</th><th>${say('Change','Thay đổi')}</th><th>${say('Source','Nguồn')}</th></tr></thead><tbody>
    ${join(fields,k=>{
      const line=company.interim.lines[k];
      const [current,prior]=rows.map(r=>r[k]);
      const diff=Number.isFinite(prior)&&Number.isFinite(current)?current-prior:null;
      const change=diff===null?'—':(diff>0?'+':'')+(percentKey(k)?num(diff*100,2)+say(' pp',' điểm %'):fmt(k,diff));
      const label=q3?tell(titles[k]):`<button class="plain" data-chart="${k}">${tell(titles[k])} ${icon('charts')}</button>`;
      const note=line?.derived?say('Assets less equity','Tài sản trừ vốn chủ sở hữu'):tell(formulas[k]);
      return `<tr data-metric="${k}" class="${line?'':'calculated'}"><td>${label}
        ${mixed?`<small>${periods(k).map(when).join(' / ')}</small>`:''}${note?`<small>${note}</small>`:''}</td>
        ${join(rows,r=>`<td>${max&&Number.isFinite(r[k])?`<i aria-hidden="true" class="amount-line" style="--size:${Math.abs(r[k])/max*100}%"></i>`:''}${line?`<a class="amount" href="${escapeHTML(pageURL(company,k))}" target="_blank" rel="noopener noreferrer">${fmt(k,r[k])}</a>`:fmt(k,r[k])}</td>`)}
        <td class="${diff>0?'rise':diff<0?'fall':''}">${change}</td><td>${line?external(pageURL(company,k),say('p. ','tr. ')+line.page):`<a class="external" href="#methodology">${say('Formula','Công thức')}</a>`}</td></tr>`;
    })}</tbody></table></div><p id="no-metrics" hidden>${say(`No matching metrics in this statement.`,`Không có chỉ tiêu phù hợp trong báo cáo này.`)}</p>
    <p class="hint">${max?say('Bars show absolute amounts on a shared scale. ','Các thanh thể hiện giá trị tuyệt đối trên cùng một thang. '):''}${say('Change equals current less comparative. Percentages change in percentage points (pp). A dash means unavailable.','Thay đổi bằng kỳ này trừ kỳ so sánh. Tỷ lệ thay đổi tính bằng điểm phần trăm. Dấu gạch ngang nghĩa là chưa có số liệu.')} ${q3?'':say('Select a metric to chart it. ','Chọn chỉ tiêu để vẽ biểu đồ. ')}${say('PDF links open the source pages.','Liên kết PDF mở đúng trang nguồn.')}</p>`;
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
    <div class="toggle"><button data-flow="nine" class="${!q3?'on':''}">${when('9M 2026')}</button>
    ${income?`<button data-flow="quarter" class="${q3?'on':''}">${when('Q3 2026')}</button>`:''}</div>
    ${company.financials.length?`<button data-period="annual">${say('Annual archive','Dữ liệu năm')} ↗</button>`:''}
    <span class="tag">${say(scopeLabel(company)+' VAS','VAS '+scopeLabel(company).toLowerCase())}</span>
    ${external(report.url,say('Open filing','Mở báo cáo'))}${units()}
    ${!isCustom&&!isSegment?`<input id="filter" placeholder="${say('Search metrics','Tìm chỉ tiêu')}" aria-label="${say('Search metrics','Tìm chỉ tiêu')}" value="${escapeHTML(filter)}">`:''}</div>
    <nav class="tabs subtabs">${join(tabs,s=>`<button data-tab="${s}" class="${s===statement?'active':''}">${tell(s)}</button>`)}</nav>
    ${isSegment?breakdown(false):`${fptNote()}
    ${statement==='Ratios'?`<p class="hint">${say('Nine-month returns use average December and September balances and are unannualized.','ROE và ROA chín tháng dùng bình quân số dư tháng 12 và tháng 9, chưa quy đổi theo năm.')}</p>`:''}
    ${isCustom?custom(interimRows(company).slice(0,1)):interimGrid(groups[statement],q3)}`}`;
}
function interimOverview() {
  const r=row(), key=INCOME[company.interim.kind][0];
  return `${heading('Company overview',yearControl()+units())}
  <p>${escapeHTML(tell(company.sector))} · ${scopeLabel(company)} · ${say('January–September 2026','Tháng 1–9/2026')} · ${unitLabel()} · ${external(company.interim.url,say('Open filing','Mở báo cáo'))}</p>
  ${fptNote()}
  <div class="cards">${join([key,'netProfit','assets','roe'],k=>`<article>${tell(titles[k])}<strong>${fmt(k,r[k])}</strong>
    ${k==='roe'?say('9 months · unannualized','9 tháng · chưa quy đổi theo năm'):k==='assets'?say('30 September 2026','30/9/2026'):`${delta(growth(r[k],company.interim.lines[k].prior))} ${say('vs. 9M 2025','so với 9T 2025')}`}</article>`)}</div>
  <div class="pair"><article>${heading(titles[key])}${chart([company],key)}</article><article>${heading('Operating cash flow')}${chart([company],'operatingCashFlow')}</article></div>
  ${interimGrid(BALANCES)}
  <div class="tools"><a class="external" href="${route('financials')}">${say(`View all statements`,`Xem mọi báo cáo`)} ↗</a></div>`;
}
function chartPanel(){
  const list=comparison?data.companies:[company];
  const keys=availableKeys(list);
  if(!keys.includes(metric))metric='netProfit';
  const mode=company.interim&&(comparison?years().length:company.financials.length)
    ?`<button data-period="${interim()?'annual':'interim'}">${interim()?say('Annual archive','Dữ liệu năm'):when('9M 2026')}</button>`:'';
  return heading('Charting',mode+select('metric',keys,metric,'Chart metric',titles)+units())+
    `<label><input type="checkbox" id="comparison" ${comparison?'checked':''}> ${say(`Compare all companies`,`So sánh mọi doanh nghiệp`)}</label>
    <p class="hint">${interim()?say('September 2026 · Only reported or calculable figures appear. Returns are unannualized.','Tháng 9/2026 · Chỉ hiện số liệu có trong báo cáo hoặc tính được. ROE, ROA chưa quy đổi theo năm.'):say('Annual history · Available years only.','Số liệu theo năm · Chỉ các năm đã có.')}</p>
    ${interim()&&list.some(c=>c.ticker==='FPT')&&isBuiltIn()?`<p class="hint">${say('FPT changed its consolidation scope in 2026.','FPT thay đổi phạm vi hợp nhất từ 2026.')}</p>`:''}
    ${chart(list,metric)}${companyLink(company)}<p>${isBuiltIn()?external(marketUrl(company),say('Stock price & chart on TradingView','Giá & biểu đồ trên TradingView')):''}</p>`;
}


const dcfDrafts=new Map();
const valuationRow=c=>isBuiltIn()?packagedValuation.companies[c.ticker]:null;
const dcfBasis=c=>{const row=valuationRow(c);return row&&{row,...startingPoint(c,row,packagedValuation.market)};};
// Imported data has no valuation record, so it starts from general example rates.
function dcfStart(c=company){
  const start=dcfBasis(c);
  if(!start)return {sales:Math.round(c.interim.lines.revenue.value*4/3),growthRate:6,margin:8,terminalMargin:8,wacc:11,terminal:3,
    debt:null,cash:null,minority:null,investments:null,claims:null,shares:null,price:null};
  const {debt,cash,minority,investments}=start.basis;
  return {...start.inputs,debt,cash,minority,investments,price:start.row.price};
}
// Slider ranges cover common inputs. The number box accepts anything the model allows.
const dcfRanges={growthRate:[-10,25,.5],margin:[.5,40,.1],terminalMargin:[.5,40,.1],wacc:[5,20,.25],terminal:[0,6,.25]};
const priceDay=()=>new Date(packagedValuation.priceDate+'T00:00Z').toLocaleDateString(say('en-GB','vi-VN'),{day:'numeric',month:say('short','numeric'),year:'numeric',timeZone:'UTC'});
function valuationPanel(){
  const values=dcfDrafts.get(company.ticker)??dcfStart(), start=dcfBasis(company), row=start?.row;
  const box=(key,label)=>`<input type="number" step="any" data-dcf="${key}" value="${values[key]??''}" placeholder="${say('Optional','Tùy chọn')}"${label?` aria-label="${label}"`:''}>`;
  const field=(key,label)=>{
    const range=dcfRanges[key];
    return `<div class="dcf-field"><label>${label}${box(key)}</label>
      ${range?`<input type="range" data-dcf-range="${key}" aria-label="${label}, ${say('slider','thanh trượt')}" min="${range[0]}" max="${range[1]}" step="${range[2]}" value="${values[key]}">`:''}</div>`;
  };
  // Links to every filing page behind a figure, without repeating a page.
  const pages=keys=>row?join([...new Set(keys.map(k=>(k==='shares'?row.shares:row.bridge[k]).page))],p=>external(company.interim.url+'#page='+p,say('p. ','tr. ')+p)+' '):'';
  const line=(sign,label,key,keys)=>`<tr><td><i>${sign}</i>${label}</td><td>${box(key,label)}</td><td>${pages(keys)}</td></tr>`;
  return `<div class="dcf">
    ${heading('Discounted cash flow',select('dcf-company',valued(),company.ticker,'Valuation company')+modelHelp()+`<button data-dcf-reset>${row?say('Reset to filings','Đặt lại theo báo cáo'):say('Reset to example','Đặt lại ví dụ')}</button>`)}
    <p>${say(`30 Sep 2026 · VND billion · Non-financial companies`,`30/9/2026 · tỷ đồng · Doanh nghiệp phi tài chính`)}${allValues()}</p>
    <div class="dcf-layout"><article class="dcf-inputs">
      <h3>${say('Assumptions','Giả định')}</h3>
      <p class="hint">${row?say(`Worked out from ${escapeHTML(company.name)}’s filings. Change any of them.`,`Tính từ báo cáo của ${escapeHTML(tell(company.name))}. Bạn có thể thay đổi từng mục.`):say('Example rates. Replace them with your own.','Tỷ lệ ví dụ. Hãy thay bằng số của bạn.')}</p>
      ${field('sales',say('Year 1 sales · VND bn','Doanh thu năm 1 · tỷ đồng'))}
      ${field('growthRate',say('Sales growth · years 2–5 (%)','Tăng trưởng doanh thu · năm 2–5 (%)'))}
      ${field('margin',say('Cash flow margin · years 1–5 (%)','Biên dòng tiền · năm 1–5 (%)'))}
      ${field('terminalMargin',say('Cash flow margin · later years (%)','Biên dòng tiền · các năm sau (%)'))}
      ${field('wacc',say('Cost of capital · WACC (%)','Chi phí vốn · WACC (%)'))}
      ${field('terminal',say('Growth in later years (%)','Tăng trưởng các năm sau (%)'))}
    </article>
    <div id="dcf-result"><div id="dcf-error"></div>
      <p id="dcf-spoken" class="spoken" aria-live="polite"></p>
      <div id="dcf-live">
        <article class="dcf-total"><div class="dcf-heads">
            <div><small><span class="dcf-who">${company.ticker} &nbsp; / &nbsp; </span>${say('Enterprise value · VND bn','Giá trị doanh nghiệp · tỷ đồng')}</small><strong id="dcf-value"></strong></div>
            <div><small>${say('Value per share · VND','Giá trị mỗi cổ phiếu · đồng')}</small><strong id="dcf-share"></strong><span id="dcf-versus"></span></div></div>
          <div class="dcf-split"><i></i></div>
          <div class="dcf-legend"><span></span><span></span></div></article>
        <p id="dcf-plain"></p>
        ${start?cautionNote(start):''}
        <article class="value-bridge"><h3>${say(`From company value to share value`,`Từ giá trị doanh nghiệp đến giá trị cổ phiếu`)}</h3>
          <div class="scroll"><table class="stacked"><tbody>
            <tr><td><i></i>${say('Enterprise value','Giá trị doanh nghiệp')}</td><td data-bridge="enterprise"></td><td></td></tr>
            ${line('−',say('Debt','Nợ vay'),'debt',['shortDebt','longDebt'])}
            ${line('+',say('Cash and deposits','Tiền và tiền gửi'),'cash',['cash','deposits'])}
            ${line('−',say('Minority interests','Cổ đông không kiểm soát'),'minority',['minority'])}
            ${line('+',say('Long-term investments','Đầu tư dài hạn'),'investments',['investments'])}
            <tr class="sum"><td><i>=</i>${say('Equity value','Giá trị vốn chủ sở hữu')}</td><td data-bridge="equity"></td><td></td></tr>
            ${line('÷',say('Shares · millions','Số cổ phiếu · triệu'),'shares',['shares'])}
            <tr class="sum"><td><i>=</i>${say('Value per share · VND','Giá trị mỗi cổ phiếu · đồng')}</td><td data-bridge="share"></td><td></td></tr>
            <tr><td><i></i>${say('Share price','Giá cổ phiếu')}${row?' · '+priceDay():''} · ${say('VND','đồng')}</td><td>${box('price',say('Share price','Giá cổ phiếu'))}</td><td>${row?external('https://simplize.vn/co-phieu/'+company.ticker,'Simplize'):''}</td></tr>
          </tbody></table></div>
          <p class="hint">${say('Net debt is debt less cash and deposits:','Nợ ròng bằng nợ vay trừ tiền và tiền gửi:')} <b data-bridge="net"></b>. ${escapeHTML(tell(row?.notes?.shares??''))}</p></article>
        <article class="value-steps"><h3>${say('Where the value comes from','Giá trị đến từ đâu')}</h3>
          <div class="step-plot">${join([1,2,3,4,5,6,7],n=>`<div class="step ${n===6?'after':n===7?'whole':''}" data-step-bar="${n-1}" tabindex="0"><div class="step-lane"><b></b><i></i></div><span>${n<6?when('Sep '+(2026+n)):n===6?say('Terminal','Về sau'):say('Total','Tổng')}</span></div>`)}</div>
          <p class="hint" id="step-note"></p></article>
        <div id="dcf-tables"></div>
      </div></div></div>
    ${start?basisTables(start):''}
    <details class="dcf-guide"><summary>${say('How the valuation works','Cách định giá')}</summary>
      <p>${say(`Every forecast covers 12 months ending in September. The model ignores seasonal changes.`,`Mỗi dự báo gồm 12 tháng, kết thúc vào tháng 9. Mô hình bỏ qua yếu tố mùa vụ.`)}</p>
      <p>${say(`Free cash flow to the firm (FCFF) is cash available to lenders and owners after operating taxes and reinvestment. Here it is a percentage of sales. Each year’s cash flow is discounted at the weighted average cost of capital (WACC) using year-end timing.`,`Dòng tiền tự do của doanh nghiệp (FCFF) là tiền còn lại cho chủ nợ và chủ sở hữu sau thuế và tái đầu tư. Ở đây FCFF tính theo phần trăm doanh thu. Dòng tiền mỗi năm được chiết khấu theo chi phí vốn bình quân (WACC), tính tại cuối năm.`)}</p>
      <p>${say(`Terminal value = year 5 sales × later-year margin × (1 + later growth) ÷ (WACC − later growth). Discount that value back five years and add the present value of the five cash flows. Small changes in the spread can have a large effect.`,`Giá trị về sau = doanh thu năm 5 × biên dòng tiền về sau × (1 + tăng trưởng về sau) ÷ (WACC − tăng trưởng về sau). Chiết khấu số đó về năm năm rồi cộng với giá trị hiện tại của năm dòng tiền đầu. Khoảng cách này thay đổi nhỏ cũng có thể ảnh hưởng lớn.`)}</p>
      <p>${say(`Enterprise value belongs to lenders, minority holders and shareholders together. Subtract debt and minority interests, then add cash, deposits and long-term investments at their value in the filing. Divide by shares to get value per share.`,`Giá trị doanh nghiệp thuộc về chủ nợ, cổ đông không kiểm soát và cổ đông. Trừ nợ vay và phần của cổ đông không kiểm soát, rồi cộng tiền, tiền gửi và đầu tư dài hạn theo giá trị trong báo cáo. Chia cho số cổ phiếu để ra giá trị mỗi cổ phiếu.`)}</p>
      <p>${say(`The result depends on the assumptions. It is a calculation to test, and it does not tell you to buy or sell.`,`Kết quả phụ thuộc vào giả định. Đây là một phép tính để thử, và nó không khuyên bạn mua hay bán.`)}</p>
      ${external('https://pages.stern.nyu.edu/~adamodar/New_Home_Page/lectures/fcff.html',say('NYU Stern · Firm valuation','NYU Stern · Định giá doanh nghiệp'))}
    </details></div>`;
}
const share=n=>num(n,1)+'%';
// Says so when past results give the starting values little to stand on.
function cautionNote({inputs,basis:b}){
  const reasons=[];
  if(b.uneven)reasons.push(say(`Sales in the last 12 months were ${num(b.recentSales/b.averageSales,1)} times the average year, so year 1 starts from the average.`,`Doanh thu 12 tháng qua gấp ${num(b.recentSales/b.averageSales,1)} lần năm bình quân, nên năm 1 tính từ mức bình quân.`));
  if(b.swings)reasons.push(say(`Operating margin ranged from ${share(b.lowest)} to ${share(b.highest)}, and the forecast uses the average.`,`Biên lợi nhuận kinh doanh dao động từ ${share(b.lowest)} đến ${share(b.highest)}, dự báo dùng mức bình quân.`));
  if(cashGap({inputs,basis:b}))reasons.push(say(`Cash flow statements show a margin of ${share(b.actual)} for the months used here, compared with ${share(inputs.margin)} in this forecast.`,`Báo cáo lưu chuyển tiền tệ cho biên dòng tiền ${share(b.actual)} trong các tháng này, so với ${share(inputs.margin)} trong dự báo.`));
  return reasons.length?`<p class="scope-note"><b>${say(`Rough starting point.`,`Điểm khởi đầu còn thô.`)}</b> ${reasons.join(' ')}</p>`:'';
}
function basisTables({row,inputs,basis}){
  const {market}=packagedValuation, tax=market.taxRate/100, b=basis;
  const was=share(b.recentGrowth), like=row.notes?.growth;
  const recent=b.recentGrowth>15?say(`recent growth, limited to 15% (it was ${was})`,`tăng trưởng gần đây, tối đa 15% (thực tế ${was})`)
    :b.recentGrowth<3?say(`recent growth, raised to 3% (it was ${was})`,`tăng trưởng gần đây, tối thiểu 3% (thực tế ${was})`)
    :say(`recent ${like?'like-for-like ':''}growth of ${was} a year`,`tăng trưởng ${like?'so sánh tương đương ':'gần đây '}${was} mỗi năm`);
  const cost=g=>g/b.returns>.8?say('less 80%, the most this rule sets aside for growth','trừ 80%, mức tối đa dành cho tăng trưởng')
    :say(`less the ${num(100*g/b.returns)}% of profit that ${num(g,1)}% growth needs at a ${share(b.returns)} return on capital`,`trừ ${num(100*g/b.returns)}% lợi nhuận cần tái đầu tư để tăng ${num(g,1)}% khi lợi nhuận trên vốn là ${share(b.returns)}`);
  const pageOf=n=>say('p. ','tr. ')+n;
  const rules=[
    [say('Year 1 sales','Doanh thu năm 1'),num(inputs.sales),say(`${b.uneven?'Average year':'Last 12 months'} of ${num(b.baseSales)}, plus ${share(inputs.growthRate)} growth`,`${b.uneven?'Năm bình quân':'12 tháng gần nhất'} ${num(b.baseSales)}, cộng tăng trưởng ${share(inputs.growthRate)}`)],
    [say('Sales growth','Tăng trưởng doanh thu'),share(inputs.growthRate),say(`Halfway between ${recent} and ${market.longRunGrowth}%`,`Trung bình của ${recent} và ${market.longRunGrowth}%`)+(like?' '+external(company.interim.url+'#page='+like[1],pageOf(like[1])):'')],
    [say('Cash flow margin, years 1–5','Biên dòng tiền, năm 1–5'),share(inputs.margin),say(`Operating margin after ${market.taxRate}% tax of ${share(b.afterTax)}, ${cost(inputs.growthRate)}`,`Biên lợi nhuận kinh doanh sau thuế ${market.taxRate}% là ${share(b.afterTax)}, ${cost(inputs.growthRate)}`)],
    [say('Cash flow margin, later years','Biên dòng tiền, các năm sau'),share(inputs.terminalMargin),say(`The same margin, ${cost(market.longRunGrowth)}`,`Cùng biên lợi nhuận đó, ${cost(market.longRunGrowth)}`)],
    [say('Cost of capital','Chi phí vốn'),share(inputs.wacc),say(`Equity at ${share(b.equityCost)}: ${market.governmentYield}% government bond + ${num(b.beta,2)} × ${market.equityPremium}% market premium. Debt at ${share(b.debtCost)} after tax. Weighted ${num(100*b.equityShare)}% equity, ${num(100-100*b.equityShare)}% debt`,
      `Vốn cổ phần ${share(b.equityCost)}: trái phiếu chính phủ ${num(market.governmentYield,2)}% + ${num(b.beta,2)} × phần bù rủi ro ${num(market.equityPremium,2)}%. Nợ vay ${share(b.debtCost)} sau thuế. Tỷ trọng ${num(100*b.equityShare)}% vốn cổ phần, ${num(100-100*b.equityShare)}% nợ`)],
    [say('Growth in later years','Tăng trưởng các năm sau'),share(market.longRunGrowth),say('The same for every company','Giống nhau cho mọi doanh nghiệp')]];
  const profit=p=>p.gross-p.selling-p.admin, cashFlow=p=>p.operatingCash-p.securities+p.capex+p.interest*(1-tax);
  const figures=[[say('Sales','Doanh thu'),p=>num(p.revenue)],[say('Operating profit','Lợi nhuận kinh doanh'),p=>num(profit(p))],[say('Operating margin after tax','Biên lợi nhuận kinh doanh sau thuế'),p=>share(100*profit(p)*(1-tax)/p.revenue)],
    [say('Free cash flow to the firm','Dòng tiền tự do của doanh nghiệp'),p=>num(cashFlow(p))],[say('Cash flow margin','Biên dòng tiền'),p=>share(100*cashFlow(p)/p.revenue)]];
  return `<section class="dcf-basis"><h3>${say('Where the starting values come from','Các giá trị ban đầu đến từ đâu')}</h3>
    <p>${say('Every company goes through the same rules.','Mọi doanh nghiệp dùng chung một bộ quy tắc.')} ${escapeHTML(tell(row.notes?.text??''))}</p>
    <div class="scroll"><table class="stacked"><thead><tr><th>${say('Assumption','Giả định')}</th><th>${say('Start','Ban đầu')}</th><th>${say('How it is worked out','Cách tính')}</th></tr></thead>
      <tbody>${join(rules,([label,value,how])=>`<tr><td>${label}</td><td>${value}</td><td>${how}</td></tr>`)}</tbody></table></div>
    <div class="scroll"><table><thead><tr><th>${say('VND billion','Tỷ đồng')}</th>${join(row.periods,p=>`<th>${when(p.period)}</th>`)}</tr></thead>
      <tbody>${join(figures,([label,draw])=>`<tr><td>${label}</td>${join(row.periods,p=>`<td>${draw(p)}</td>`)}</tr>`)}</tbody></table></div>
    <p class="hint">${say(`Operating profit is gross profit less selling and administration costs. It leaves out interest and investment income. Free cash flow is operating cash less purchases of long-term assets, with after-tax interest added back and trading in securities left out.`,`Lợi nhuận kinh doanh bằng lợi nhuận gộp trừ chi phí bán hàng và quản lý, không gồm lãi vay và thu nhập đầu tư. Dòng tiền tự do bằng dòng tiền kinh doanh trừ chi mua tài sản dài hạn, cộng lại lãi vay sau thuế và bỏ phần mua bán chứng khoán.`)}</p>
    <p class="hint">${external(pageURL(company,'revenue'),say('9M 2026 filing, p. ','Báo cáo 9T 2026, tr. ')+company.interim.lines.revenue.page)} ${row.annual?external(row.annual.url+'#page='+row.annual.income,say('2025 report, p. ','Báo cáo 2025, tr. ')+row.annual.income):''}
      ${external('https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/ctryprem.html',say('Market premium, Damodaran, Jan 2026','Phần bù rủi ro, Damodaran, 1/2026'))} ${external('https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/Betas.html',say('Industry risk, ','Rủi ro ngành: ')+tell(row.industry))}
      ${external('https://thoibaotaichinhvietnam.vn/thi-truong-trai-phieu-chinh-phu-duy-tri-suc-hut-o-ky-han-10-nam-208122.html',say('10-year bond auction, Dec 2026','Đấu thầu trái phiếu 10 năm, 12/2026'))}</p></section>${pastResults()}`;
}
// The same rules run on older filings. Built by scripts/backtest.mjs.
function pastResults(){
  const record=packagedRecord;
  return pastSection(record,`<p>${say(`Across ${record.valuations} past valuations of these 15 companies, the typical value was ${record.miss}% away from the price that day, and ${record.close} came close. A value above the price did not reliably lead to a better result: ${record.aboveBeat} of ${record.above} beat the VN-Index a year later.`,
      `Trong ${record.valuations} lần định giá quá khứ của 15 doanh nghiệp này, giá trị thường lệch ${record.miss}% so với giá ngày đó, và ${record.close} lần cho kết quả gần giá. Giá trị cao hơn giá không đồng nghĩa với kết quả tốt hơn: chỉ ${record.aboveBeat} trong ${record.above} lần vượt VN-Index sau một năm.`)}</p>`,
    `<p class="hint">${say('Each value uses only annual figures published by that date. Prices are from CafeF, and changes are adjusted for dividends and share issues. “Close” means neither figure is more than 1.5 times the other. The sample is small and covers only companies that are in the VN30 today.','Mỗi giá trị chỉ dùng số liệu năm đã công bố trước ngày đó. Giá lấy từ CafeF, mức thay đổi đã điều chỉnh cổ tức và phát hành cổ phiếu. “Gần giá” nghĩa là số lớn không quá 1,5 lần số nhỏ. Mẫu còn nhỏ và chỉ gồm các doanh nghiệp đang thuộc VN30.')}</p>`);
}
function pastBankResults(){
  const record=packagedBankRecord;
  return pastSection(record,`<p>${say(`Across ${record.valuations} past valuations of these 13 banks and two securities firms, the typical value was ${record.miss}% away from the price that day, and ${record.close} came close. When the value was above the price, ${record.aboveBeat} of ${record.above} beat the VN-Index a year later. When it was not, ${record.belowBeat} of ${record.below} did.`,
      `Trong ${record.valuations} lần định giá quá khứ của 13 ngân hàng và hai công ty chứng khoán này, giá trị thường lệch ${record.miss}% so với giá ngày đó, và ${record.close} lần cho kết quả gần giá. Khi giá trị cao hơn giá, ${record.aboveBeat} trong ${record.above} lần vượt VN-Index sau một năm. Khi không cao hơn, con số là ${record.belowBeat} trong ${record.below}.`)}</p>
    <p>${say('That is not proof the model works. Simply ranking the same shares by equity ÷ price did about as well, and the test covers only three one-year periods.','Điều này chưa chứng minh mô hình hiệu quả. Chỉ xếp hạng các cổ phiếu này theo vốn chủ sở hữu ÷ giá cũng cho kết quả tương đương, và phép thử mới có ba giai đoạn một năm.')}</p>`,
    `<p class="hint">${say('Each value uses only annual figures for years that had ended by that date. Changes are adjusted for dividends and share issues. “Close” means neither figure is more than 1.5 times the other. Prices are from CafeF and VNDirect. Only companies that are in the VN30 today are covered.','Mỗi giá trị chỉ dùng số liệu của các năm đã kết thúc trước ngày đó. Mức thay đổi đã điều chỉnh cổ tức và phát hành cổ phiếu. “Gần giá” nghĩa là số lớn không quá 1,5 lần số nhỏ. Giá lấy từ CafeF và VNDirect. Mẫu chỉ gồm các doanh nghiệp đang thuộc VN30.')}</p>`);
}
// Past values of the open company, between an introduction and a note on the method.
function pastSection(record,intro,note){
  const rows=record.companies[company.ticker]??[];
  if(!rows.length)return '';
  const day=text=>new Date(text+'T00:00:00').toLocaleDateString(say('en-GB','vi-VN'),{day:'numeric',month:say('short','numeric'),year:'numeric'});
  const change=v=>(v>0?'+':'')+num(v)+'%';
  return `<section class="dcf-basis"><h3>${say('How the rules did on past filings','Bộ quy tắc này từng cho kết quả ra sao')}</h3>
    ${intro}
    <div class="scroll"><table class="past"><thead><tr><th>${say('Date','Ngày')}</th><th>${say('Value · VND','Giá trị · đồng')}</th><th>${say('Price · VND','Giá · đồng')}</th><th>${say('Change to','Thay đổi đến')} ${day(record.end)}</th><th>VN-Index</th></tr></thead>
      <tbody>${join(rows,r=>`<tr><td>${day(r.date)}</td><td>${r.value==null?say('Below zero','Dưới 0'):num(r.value)}</td><td>${num(r.price)}</td><td>${change(r.change)}</td><td>${change(r.index)}</td></tr>`)}</tbody></table></div>
    ${note}</section>`;
}
const stepHelp=()=>say('Each bar starts where the previous one ends. Select a bar for its calculation.','Mỗi cột bắt đầu từ chỗ cột trước kết thúc. Chọn một cột để xem cách tính.');
let stepNotes=[], spokenTimer;
function showStep(el){
  const note=document.querySelector('#step-note');
  if(note)note.textContent=el?stepNotes[Number(el.dataset.stepBar)]:stepHelp();
}
document.addEventListener('pointerover',e=>{if(['dcf','value'].includes(view))showStep(e.target.closest?.('[data-step-bar]'));});
document.addEventListener('focusin',e=>{if(['dcf','value'].includes(view))showStep(e.target.closest?.('[data-step-bar]'));});

const updateValuation=()=>view==='dcf'?updateDCF():view==='value'?updateBank():undefined;
// Reads every box and moves its slider to match.
function readInputs(){
  const inputs=Object.fromEntries([...document.querySelectorAll('[data-dcf]')].map(el=>
    [el.dataset.dcf,el.validity.badInput?NaN:el.value===''?null:el.valueAsNumber]));
  for(const slider of document.querySelectorAll('[data-dcf-range]')){
    if(Number.isFinite(inputs[slider.dataset.dcfRange]))slider.value=inputs[slider.dataset.dcfRange];
    slider.style.setProperty('--fill',100*(slider.valueAsNumber-slider.min)/(slider.max-slider.min)+'%');
  }
  return inputs;
}
const againstPrice=(gap,price)=>Math.abs(gap)<.5?say(`In line with the price of ${num(price)}`,`Bằng giá thị trường ${num(price)}`)
  :say(`${num(Math.abs(gap))}% ${gap>0?'above':'below'} the price of ${num(price)}`,`${gap>0?'Cao':'Thấp'} hơn giá ${num(price)} là ${num(Math.abs(gap))}%`);
function updateDCF(){
  const inputs=readInputs(), get=s=>document.querySelector(s), live=get('#dcf-live');
  const known=['debt','cash','minority','investments'].every(k=>inputs[k]!=null);
  inputs.claims=known?inputs.debt-inputs.cash+inputs.minority-inputs.investments:null;
  let model;
  try { model=discountedCashFlow({...inputs,shares:known?inputs.shares:null}); }
  catch(error){get('#dcf-error').innerHTML=`<p role="alert" class="scope-note">${escapeHTML(tell(error.message))}</p>`;live.hidden=true;return;}
  get('#dcf-error').innerHTML='';live.hidden=false;
  dcfDrafts.set(company.ticker,inputs);
  const {forecast,enterprise,explicitPV,terminalPV,equity,perShare}=model;
  const weight=100*terminalPV/enterprise;
  get('#dcf-plain').textContent=plainDCF(tell(company.name),inputs,model);
  const {growths,rows}=sensitivity(inputs);
  const rate=n=>Number(n.toFixed(5)).toLocaleString(inVietnamese()?'vi-VN':'en-US')+'%';
  const peak=Math.max(...forecast.map(r=>r.fcff));

  const total=get('#dcf-value'), shown=Number(total.textContent.replace(/[.,]/g,'')||0);
  countTotal(total,shown,enterprise);
  get('.dcf-split i').style.width=100-weight+'%';
  const legend=document.querySelectorAll('.dcf-legend span');
  legend[0].textContent=say('Years 1–5','Năm 1–5')+' · '+num(explicitPV);
  legend[1].textContent=`${say('Terminal','Về sau')} · ${num(terminalPV)} (${num(weight,1)}%)`;
  const owned=equity==null||inputs.shares==null?say('Not set','Chưa nhập'):equity<0?say('Below zero','Dưới 0'):num(perShare);
  get('#dcf-share').textContent=owned;
  const gap=perShare!=null&&inputs.price>0?100*(perShare/inputs.price-1):null;
  get('#dcf-versus').textContent=equity<0?say('Debt and minority interests are larger than the business, cash and investments together.','Nợ vay và phần của cổ đông không kiểm soát lớn hơn tổng giá trị kinh doanh, tiền và đầu tư.')
    :gap==null?'':againstPrice(gap,inputs.price);
  const steps={enterprise:num(enterprise),equity:equity==null?say('Not set','Chưa nhập'):num(equity),share:owned,
    net:inputs.debt==null||inputs.cash==null?say('not set','chưa nhập'):num(inputs.debt-inputs.cash)+say(' bn',' tỷ đồng')+(inputs.debt<inputs.cash?say(' (net cash)',' (tiền ròng)'):'')};
  for(const cell of document.querySelectorAll('[data-bridge]'))cell.textContent=steps[cell.dataset.bridge];
  clearTimeout(spokenTimer);
  spokenTimer=setTimeout(()=>{const el=get('#dcf-spoken');if(el)el.textContent=say(`Enterprise value ${num(enterprise)} billion VND. Value per share ${owned}`,`Giá trị doanh nghiệp ${num(enterprise)} tỷ đồng. Giá trị mỗi cổ phiếu ${owned}`);},700);

  let base=0;
  const parts=[...forecast.map(r=>r.pv),terminalPV,enterprise];
  document.querySelectorAll('[data-step-bar]').forEach((el,i)=>{
    const from=i===6?0:base;
    if(i<6)base+=parts[i];
    el.style.setProperty('--from',100*from/enterprise+'%');
    el.style.setProperty('--size',100*parts[i]/enterprise+'%');
    el.querySelector('b').textContent=num(parts[i]);
    if(i===6)el.style.setProperty('--early',100-weight+'%');
  });
  stepNotes=[...forecast.map(r=>say(`Sep ${2026+r.year}: ${num(r.fcff)} of free cash flow × ${num(r.factor,4)} = ${num(r.pv)} today.`,`9/${2026+r.year}: dòng tiền tự do ${num(r.fcff)} × ${num(r.factor,4)} = ${num(r.pv)} theo giá hôm nay.`)),
    say(`Terminal value discounted to today: ${num(terminalPV)}, or ${num(weight,1)}% of the total.`,`Giá trị về sau quy về hôm nay: ${num(terminalPV)}, bằng ${num(weight,1)}% tổng giá trị.`),
    say(`Enterprise value: ${num(explicitPV)} from years 1–5 plus ${num(terminalPV)} from later years.`,`Giá trị doanh nghiệp: ${num(explicitPV)} từ năm 1–5 cộng ${num(terminalPV)} từ các năm sau.`)];
  showStep(document.activeElement?.closest?.('[data-step-bar]'));

  get('#dcf-tables').innerHTML=`<h3>${say('Cash flow forecast','Dự báo dòng tiền')}</h3>
    <div class="scroll"><table><thead><tr><th>${say('Year end','Kỳ kết thúc')}</th><th>${say('Sales','Doanh thu')}</th><th>FCFF</th><th>${say('PV factor','Hệ số chiết khấu')}</th><th>${say('PV of FCFF','Giá trị hiện tại')}</th></tr></thead>
    <tbody>${join(forecast,r=>`<tr><td>${when('Sep '+(2026+r.year))}</td><td>${num(r.revenue)}</td>
    <td class="dcf-bar" style="--bar:${r.fcff/peak*100}%">${num(r.fcff)}</td>
    <td>${num(r.factor,4)}</td><td>${num(r.pv)}</td></tr>`)}</tbody></table></div>
    <h3>${perShare!=null?say('Value per share sensitivity · VND','Độ nhạy giá trị mỗi cổ phiếu · đồng'):say('Enterprise value sensitivity · VND billion','Độ nhạy giá trị doanh nghiệp · tỷ đồng')}</h3>
    <div class="scroll"><table class="heat"><thead><tr><th>WACC ↓ &nbsp; ${say('Later growth','Tăng trưởng về sau')} →</th>${join(growths,g=>`<th>${rate(g)}</th>`)}</tr></thead>
    <tbody>${join(rows,({wacc,values},i)=>`<tr><td>${rate(wacc)}</td>${join(values,(v,j)=>`<td class="${i===2&&j===2?'center':''}">
      ${v==null?'—':`<button data-cell="${i},${j}" title="WACC ${rate(wacc)} · ${say('terminal growth','tăng trưởng về sau')} ${rate(growths[j])}" style="background:rgba(${v>=enterprise?'255,212,42':'243,237,223'},${Math.min(.5,.06+Math.abs(v/enterprise-1)*.8)})">${perShare==null?num(v):v<inputs.claims?say('Below 0','Dưới 0'):num((v-inputs.claims)*1000/inputs.shares)}</button>`}</td>`)}</tr>`)}</tbody></table></div>
    <p class="hint">${say(`Gold cells are above your estimate and grey cells are below it. Select a cell to try its rates. The outlined cell uses your inputs. A dash marks an invalid combination. Export CSV saves this model and grid.`,`Ô vàng cao hơn ước tính của bạn, ô xám thấp hơn. Chọn một ô để thử tỷ lệ đó. Ô có viền dùng số bạn nhập. Dấu gạch ngang là kết hợp không hợp lệ. Xuất CSV lưu cả mô hình và bảng này.`)}</p>`;
}
const modelHelp=()=>isBuiltIn()?`<button data-tour="model">${say('How to use','Cách dùng')}</button>`:'';
const allValues=()=>isBuiltIn()?` · <a href="#values">${say('See all 30 companies','Xem cả 30 doanh nghiệp')} →</a>`:'';
// The Valuations page: every company's starting estimate beside its price.
let boardKey='ticker', boardUp=true, boardGroup='all';
const boardRows=()=>sortBoard(valuationBoard(data.companies,packagedValuation,packagedBanks).filter(r=>boardGroup==='all'||r.model===boardGroup),boardKey,boardUp);
function boardPanel(){
  const all=valuationBoard(data.companies,packagedValuation,packagedBanks), rows=boardRows();
  const count=test=>all.filter(test).length, above=count(r=>r.gap>0), below=count(r=>r.gap!=null&&r.gap<=0), none=count(r=>r.gap==null);
  const head=(key,label)=>`<th aria-sort="${key!==boardKey?'none':boardUp?'ascending':'descending'}"><button class="plain" data-board-sort="${key}">${label} ${key===boardKey?boardUp?'↑':'↓':'↕'}</button></th>`;
  const group=(key,label)=>`<button data-board-group="${key}" class="${key===boardGroup?'on':''}" aria-pressed="${key===boardGroup}">${label}</button>`;
  // The bar runs from a quarter of the price to four times the price, with the price in the middle.
  const bar=r=>{const reach=Math.min(50,25*Math.abs(Math.log2(r.value/r.price)));return `<i class="gap-bar ${r.gap<0?'under':''}" aria-hidden="true"><b style="width:${reach.toFixed(1)}%"></b></i>`;};
  const kind=r=>r.model==='dcf'?say('Cash flow','Dòng tiền'):say('Equity','Vốn chủ');
  const past=(title,r,extra)=>`<article><h3>${title}</h3><p>${say(`Across ${r.valuations} past valuations, the typical value was ${r.miss}% away from the price. When it was above the price, ${r.aboveBeat} of ${r.above} beat the VN-Index a year later.`,`Trong ${r.valuations} lần định giá quá khứ, giá trị thường lệch ${r.miss}% so với giá. Khi cao hơn giá, ${r.aboveBeat} trong ${r.above} lần vượt VN-Index sau một năm.`)} ${extra}</p></article>`;
  return `<div class="board">${heading(say('VN30 valuations','Định giá VN30'),`<span class="toggle" role="group" aria-label="${say('Company type','Loại doanh nghiệp')}">${group('all',say('All','Tất cả'))}${group('dcf',say('Non-financial','Phi tài chính'))}${group('equity',say('Banks & brokers','Ngân hàng & chứng khoán'))}</span>`)}
    <p>${say('What each share would be worth if FinSight’s assumptions held, beside its price. Select a company to see the assumptions and change them.','Mỗi cổ phiếu đáng giá bao nhiêu nếu các giả định của FinSight đúng, đặt cạnh giá thị trường. Chọn một doanh nghiệp để xem và thay đổi giả định.')}</p>
    <p class="scope-note"><b>${say('An estimate above the price does not mean a share is cheap.','Ước tính cao hơn giá không có nghĩa là cổ phiếu rẻ.')}</b> ${say('One set of rules cannot see everything about 30 companies, and past tests of these rules had mixed results.','Một bộ quy tắc không thể thấy hết mọi điều về 30 doanh nghiệp, và các phép thử trên quá khứ cho kết quả lẫn lộn.')}</p>
    <p class="hint">${say(`September 2026 filings · Prices on ${priceDay()} · VND per share · ${above} above the price, ${below} at or below it, ${none} without a value`,`Báo cáo tháng 9/2026 · Giá ngày ${priceDay()} · đồng mỗi cổ phiếu · ${above} mã cao hơn giá, ${below} mã bằng hoặc thấp hơn, ${none} mã không ra giá trị`)}</p>
    <div class="scroll"><table class="peers"><thead><tr>${head('ticker',say('Company','Doanh nghiệp'))}${head('value',say('Estimate','Ước tính'))}${head('price',say('Price','Giá'))}${head('gap',say('Gap','Chênh lệch'))}</tr></thead><tbody>
    ${join(rows,r=>`<tr><td><a class="company-link" href="#${r.model==='dcf'?'dcf':'value'}/${r.ticker}">${logo(r.company)}<span><b>${r.ticker}</b> <em>${escapeHTML(tell(r.company.name))}</em><small>${kind(r)}${r.rough?` · <u>${say('Rough','Còn thô')}</u>`:''}</small></span></a></td>
      <td>${r.value==null?say('Below zero','Dưới 0'):`<strong>${num(r.value)}</strong>`}</td><td>${num(r.price)}</td><td>${r.gap==null?'—':`<span>${r.gap>0?'+':''}${num(r.gap)}%</span>${bar(r)}`}</td></tr>`)}
    </tbody></table></div>
    <p class="hint">${say('Cash flow: a discounted cash flow model. Equity: shareholders’ equity plus the profit it earns above the required return, used for banks and brokers. Rough: past results give the assumptions little to stand on. Below zero: debt and minority interests are larger than the estimated business. Changes you make on a company’s page do not alter this table.','Dòng tiền: mô hình chiết khấu dòng tiền. Vốn chủ: vốn chủ sở hữu cộng phần lợi nhuận vượt mức yêu cầu, dùng cho ngân hàng và công ty chứng khoán. Còn thô: kết quả quá khứ chưa đủ chắc để làm cơ sở cho giả định. Dưới 0: nợ vay và phần của cổ đông không kiểm soát lớn hơn giá trị kinh doanh ước tính. Thay đổi bạn nhập ở trang từng doanh nghiệp không làm đổi bảng này.')}</p>
    <h2 class="board-past">${say('How these rules did before','Bộ quy tắc này từng cho kết quả ra sao')}</h2>
    <div class="cards">${past(say('Non-financial companies','Doanh nghiệp phi tài chính'),packagedRecord,say('That is too few to trust.','Như vậy là quá ít để tin cậy.'))}
      ${past(say('Banks and brokers','Ngân hàng và chứng khoán'),packagedBankRecord,say('Simply ranking them by equity ÷ price did about as well.','Chỉ xếp hạng theo vốn chủ sở hữu ÷ giá cũng cho kết quả tương đương.'))}</div>
  </div>`;
}
// The stock filter. The figures and rules are in src/screener.js. A slider at either end sets no limit.
let screenData, screenSort='cap', screenUp=false;
const screenAll=()=>screenData??=screenRows(data.companies,packagedValuation,packagedBanks,packagedProfits,valuationBoard(data.companies,packagedValuation,packagedBanks),typedPrices());
const screenSectors=()=>[...new Set(screenAll().map(r=>r.sector))];
const parsed=text=>{try{return JSON.parse(text);}catch{return null;}};
let screenNow, typedNow;
const typedPrices=()=>typedNow??=cleanTyped(parsed(read('prices')),data.companies.map(c=>c.ticker),packagedValuation.priceDate);
const shortDay=day=>new Date(day+'T00:00Z').toLocaleDateString(say('en-GB','vi-VN'),{day:'numeric',month:say('short','numeric'),timeZone:'UTC'});
const screenState=()=>screenNow??=cleanScreen(parsed(read('screen'))??screenExamples()[0],screenSectors());
const savedScreens=()=>{const list=parsed(read('screens'));return (Array.isArray(list)?list:[]).filter(s=>typeof s?.name==='string').slice(0,12);};
const screenFound=()=>sortScreen(screenMatches(screenAll(),screenState()),screenSort,screenUp);
const screenUnit=u=>({dong:say('VND','đồng'),billion:say('VND billion','tỷ đồng'),times:say('times','lần'),percent:'%'})[u];
const screenDigits=c=>c.unit==='dong'||c.unit==='billion'?0:c.step<.1?2:1;
const screenValue=(c,v)=>v==null?'—':num(v,screenDigits(c))+({times:'×',percent:'%'}[c.unit]??'');
function screenRule(c){
  const rule=screenState().rules[c.key], stops=screenStops(screenAll(),c), last=stops.length-1;
  // A typed limit may fall between two stops. The handle then rests on the nearest stop inside it.
  const low=rule[0]==null?0:Math.max(0,stops.findIndex(x=>x>=rule[0])<0?last:stops.findIndex(x=>x>=rule[0]));
  const high=rule[1]==null?last:Math.max(0,stops.findLastIndex(x=>x<=rule[1]));
  const slide=(edge,at,label)=>`<input type="range" min="0" max="${last}" step="1" value="${at}" data-edge="${edge}" data-rule="${c.key}" aria-label="${c.name}: ${label}" aria-valuetext="${screenValue(c,stops[at])}">`;
  const type=(edge,label)=>`<label>${label}<input type="number" step="any" data-exact="${edge}" data-rule="${c.key}" value="${rule[edge]??''}" placeholder="${say('Any','Tất cả')}" aria-label="${c.name}: ${label}"></label>`;
  return `<article class="rule" data-rule-card="${c.key}"><div class="rule-head"><h3>${c.name}</h3><span data-passes></span><button class="plain" data-screen-remove="${c.key}" aria-label="${say('Remove','Bỏ')} ${c.name}">×</button></div>
    <p>${c.text}</p>
    <div class="rule-range" style="--a:${low/last};--b:${1-high/last}">${slide(0,low,say('from','từ'))}${slide(1,high,say('to','đến'))}</div>
    <div class="rule-ends"><span>${screenValue(c,stops[0])}</span><span>${screenValue(c,stops[last])}</span></div>
    <div class="rule-exact">${type(0,say('From','Từ'))}${type(1,say('To','Đến'))}<em>${screenUnit(c.unit)}</em></div></article>`;
}
function screenResults(){
  const state=screenState(), list=screenFound(), all=screenAll(), chosen=screenCriteria().filter(c=>Object.hasOwn(state.rules,c.key));
  const base=['price','cap','pe','pb','roe'], columns=[...chosen,...screenCriteria().filter(c=>base.includes(c.key)&&!Object.hasOwn(state.rules,c.key))];
  const head=(key,label,used)=>`<th class="${used?'used':''}" aria-sort="${key!==screenSort?'none':screenUp?'ascending':'descending'}"><button class="plain" data-screen-sort="${key}">${label} ${key===screenSort?screenUp?'↑':'↓':'↕'}</button></th>`;
  // When nothing passes, name the criterion whose removal would bring back the most companies.
  const loosen=()=>chosen.map(c=>{const rules={...state.rules};delete rules[c.key];return {c,n:screenMatches(all,{...state,rules}).length};}).sort((a,b)=>b.n-a.n)[0];
  const way=list.length?null:loosen();
  return `<div class="screen-count" role="status"><strong>${list.length}</strong><span>${say(`of ${all.length} companies pass`,`trong ${all.length} doanh nghiệp đạt`)}</span></div>
  ${list.length?`<div class="scroll"><table class="peers"><thead><tr>${head('ticker',say('Company','Doanh nghiệp'))}${join(columns,c=>head(c.key,c.name+(c.unit==='billion'?` (${say('VND bn','tỷ')})`:''),chosen.includes(c)))}</tr></thead><tbody>
    ${join(list,r=>`<tr><td><div class="wrap"><a class="company-link" href="#${available('dcf',r.company)?'dcf':'value'}/${r.ticker}">${logo(r.company)}<span><b>${r.ticker}</b><small>${escapeHTML(tell(r.company.name))}</small></span></a>${bookmark(r.company)}</div></td>${join(columns,c=>`<td class="${chosen.includes(c)?'used':''}">${c.key==='price'?`<button class="plain price-link" data-price-open="${r.ticker}" title="${say('Change this price','Đổi giá này')}">${num(r.price)}${r.typedOn?`<small>${say('yours','bạn nhập')} ${shortDay(r.typedOn)}</small>`:''}</button>`:screenValue(c,r[c.key])}</td>`)}</tr>`)}</tbody></table></div>`
  :`<div class="screen-none"><h3>${say('No company passes every criterion.','Không có doanh nghiệp nào đạt mọi tiêu chí.')}</h3>${way?.n?`<p>${say(`Without “${way.c.name}”, ${way.n} would pass.`,`Nếu bỏ “${way.c.name}”, sẽ có ${way.n} doanh nghiệp đạt.`)}</p><button data-screen-remove="${way.c.key}">${say('Remove it','Bỏ tiêu chí này')}</button>`:`<p>${say('Widen a range or remove a criterion.','Hãy nới khoảng hoặc bỏ bớt tiêu chí.')}</p>`}</div>`}`;
}
// The visitor's own prices. They stay in this browser and change only this page.
function priceNote(r){
  if(!r.typedOn)return '';
  const move=(r.price/r.savedPrice-1)*100;
  // A large move is usually a typing slip or new shares, and new shares make the saved share count wrong.
  const change=`${move>0?'+':''}${num(move,Math.abs(move)>40?0:1)}%`;
  return Math.abs(move)>40?`<b>${change} · ${say('check it','xem lại')}</b>`:change;
}
const typedCount=()=>{const n=Object.keys(typedPrices()).length;return n?say(`${n} typed`,`đã nhập ${n} mã`):say(`saved prices from ${priceDay()}`,`đang dùng giá ngày ${priceDay()}`);};
function priceBoxes(){
  return `<details class="price-box"><summary>${say('Type today’s prices','Nhập giá hôm nay')}<span data-typed-count>${typedCount()}</span></summary>
    <p>${say('Fill in only the companies you follow; grey numbers are the saved prices. You can type 54.9 or 54,900. P/E, P/B, market value and the gap to the estimate change at once.','Chỉ cần nhập những mã bạn quan tâm, số mờ là giá đã lưu. Gõ 54,9 hay 54.900 đều được. P/E, P/B, vốn hóa và chênh lệch với ước tính đổi ngay.')} <a href="${route('market')}">${say('See current prices','Xem giá hiện tại')} →</a></p>
    <div class="price-grid">${join([...screenAll()].sort((a,b)=>a.ticker.localeCompare(b.ticker)),r=>`<label data-price-card="${r.ticker}" class="${r.typedOn?'own':''}"><b>${r.ticker}</b><input inputmode="decimal" autocomplete="off" enterkeyhint="next" data-price="${r.ticker}" value="${r.typedOn?num(r.price):''}" placeholder="${num(r.savedPrice)}" aria-label="${say('Price of','Giá')} ${r.ticker}, ${say('VND','đồng')}"><small>${priceNote(r)}</small></label>`)}</div>
    <div class="price-foot"><button data-prices-clear ${Object.keys(typedPrices()).length?'':'hidden'}>${say('Clear my prices','Xóa giá đã nhập')}</button><small>${say('After a bonus issue or split, these figures are wrong until FinSight updates the share count. Your prices are saved only in this browser and do not change the Valuations page.','Nếu công ty vừa phát hành cổ phiếu thưởng hoặc chia tách, các chỉ số này sẽ sai cho đến khi FinSight cập nhật số cổ phiếu. Giá bạn nhập chỉ lưu trong trình duyệt này và không làm đổi trang Định giá.')}</small></div></details>`;
}
function typePrice(el){
  const t=el.dataset.price, text=el.value.trim(), price=text?readPrice(text):null;
  if(text&&price==null){
    notify(say(`That does not look like a price for ${t}. Try 54.9 or 54,900.`,`Giá ${t} chưa đúng. Hãy thử 54,9 hoặc 54.900.`));
    const own=typedPrices()[t];el.value=own?num(own[0]):'';return;
  }
  if(price==null)delete typedPrices()[t];
  // sv-SE writes the visitor's local date as year-month-day.
  else typedPrices()[t]=[price,new Date().toLocaleDateString('sv-SE')];
  pricesChanged();
}
// Only the numbers are redrawn, so the keyboard can move on to the next box.
function pricesChanged(){
  save('prices',JSON.stringify(typedPrices()));
  screenData=null;
  const grid=document.querySelector('.rule-grid'), criteria=screenCriteria().filter(c=>Object.hasOwn(screenState().rules,c.key));
  if(grid)grid.innerHTML=join(criteria,screenRule);
  for(const r of screenAll()){
    const card=document.querySelector(`[data-price-card="${r.ticker}"]`);
    card.classList.toggle('own',!!r.typedOn);
    card.querySelector('input').value=r.typedOn?num(r.price):'';
    card.querySelector('small').innerHTML=priceNote(r);
  }
  document.querySelector('[data-typed-count]').textContent=typedCount();
  document.querySelector('[data-prices-clear]').hidden=!Object.keys(typedPrices()).length;
  screenRefresh();
}
function screenPanel(){
  const state=screenState(), criteria=screenCriteria(), chosen=criteria.filter(c=>Object.hasOwn(state.rules,c.key)), saved=savedScreens();
  const same=s=>JSON.stringify(cleanScreen(s,screenSectors()))===JSON.stringify(state);
  const chip=(attribute,label,on)=>`<button ${attribute} class="chip ${on?'on':''}" aria-pressed="${on}">${label}</button>`;
  return `<div class="screen">${heading(say('Stock filter','Bộ lọc cổ phiếu'),`<button data-screen-clear>${say('Start over','Làm lại')}</button>`)}
  <p>${say('Choose criteria, then drag the range. The list updates as you drag.','Chọn tiêu chí rồi kéo khoảng giá trị. Danh sách đổi ngay khi bạn kéo.')}</p>
  <p class="hint">${say(`VN30 companies · September 2026 filings · Saved prices from ${priceDay()}, not live`,`Doanh nghiệp VN30 · Báo cáo tháng 9/2026 · Giá đã lưu ngày ${priceDay()}, không phải giá trực tiếp`)}</p>
  <div class="chips"><b>${say('Examples','Bộ lọc mẫu')}</b>${join(screenExamples(),s=>chip(`data-screen-example="${s.key}"`,s.name,same(s)))}</div>
  ${saved.length?`<div class="chips"><b>${say('Your filters','Bộ lọc của bạn')}</b>${join(saved.map((s,i)=>({s,i})),({s,i})=>`<span class="chip-pair">${chip(`data-screen-saved="${i}"`,escapeHTML(s.name),same(s))}<button class="chip" data-screen-forget="${i}" aria-label="${say('Delete','Xóa')} ${escapeHTML(s.name)}">×</button></span>`)}</div>`:''}
  <div class="screen-body"><section class="screen-pick"><details class="pick-box" ${matchMedia('(max-width:900px)').matches?'':'open'}><summary>${say('Add criteria','Thêm tiêu chí')}</summary>
    ${join(screenGroups(),g=>`<h4>${g.name}</h4><div class="chips">${join(criteria.filter(c=>c.group===g.key),c=>chip(`data-screen-toggle="${c.key}"`,c.name,Object.hasOwn(state.rules,c.key)))}</div>`)}
    <h4>${say('Sector','Ngành')}</h4><div class="chips">${join(screenSectors(),s=>chip(`data-screen-sector="${escapeHTML(s)}"`,escapeHTML(tell(s)),state.sectors.includes(s)))}</div></details></section>
  <section class="screen-rules"><h3>${say('Your criteria','Tiêu chí đang dùng')}<span data-total></span></h3>${chosen.length?`<div class="rule-grid">${join(chosen,screenRule)}</div>`:`<p class="empty-rules">${say('No criteria yet. Add one to start filtering.','Chưa có tiêu chí nào. Thêm một tiêu chí để bắt đầu lọc.')}</p>`}
    ${priceBoxes()}
    <div id="screen-results">${screenResults()}</div>
    <form id="screen-save"><input name="name" maxlength="40" required placeholder="${say('Name this filter','Đặt tên bộ lọc')}" aria-label="${say('Filter name','Tên bộ lọc')}"><button class="gold">${say('Save','Lưu')}</button></form></section></div>
  <p class="scope-note"><b>${say('A company that passes is not a recommendation to buy.','Doanh nghiệp đạt bộ lọc không phải là khuyến nghị mua.')}</b> ${say('A dash means the figure is unavailable or does not apply, and a filter on it leaves the company out. FPT stopped consolidating FPT Telecom in 2026, so its growth is not like for like. Filters are saved only in this browser.','Dấu gạch nghĩa là không có số liệu hoặc không áp dụng, và lọc theo tiêu chí đó sẽ loại doanh nghiệp này. FPT ngừng hợp nhất FPT Telecom từ 2026 nên tăng trưởng không cùng cơ sở so sánh. Bộ lọc chỉ được lưu trong trình duyệt này.')}</p></div>`;
}
function screenRefresh(){
  const state=screenState();
  save('screen',JSON.stringify(state));
  document.querySelector('#screen-results').innerHTML=screenResults();
  screenPasses();
}
// Beside each criterion: how many companies pass it alone.
function screenPasses(){
  document.querySelector('[data-total]').textContent=say(`${screenFound().length} of ${screenAll().length} pass`,`${screenFound().length}/${screenAll().length} mã đạt`);
  for(const card of document.querySelectorAll('[data-rule-card]')){
    const key=card.dataset.ruleCard, n=screenAll().filter(r=>passes(r[key],screenState().rules[key])).length;
    card.querySelector('[data-passes]').textContent=say(`${n} pass`,`${n} mã đạt`);
  }
}
function screenRedraw(focus){
  save('screen',JSON.stringify(screenState()));
  const boxes=['.pick-box','.price-box'], open=boxes.map(b=>document.querySelector(b)?.open), y=scrollY;
  render();
  boxes.forEach((b,i)=>{if(open[i]!=null)document.querySelector(b).open=open[i];});
  scrollTo({top:y,behavior:'instant'});
  if(focus)document.querySelector(focus)?.focus({preventScroll:true});
}
function screenSlide(el){
  const key=el.dataset.rule, edge=Number(el.dataset.edge), c=screenCriteria().find(x=>x.key===key), stops=screenStops(screenAll(),c), last=stops.length-1;
  const box=el.parentElement, both=[...box.querySelectorAll('input')];
  // The handles may touch but not cross.
  el.value=edge?Math.max(Number(el.value),Number(both[0].value)):Math.min(Number(el.value),Number(both[1].value));
  const at=Number(el.value), limit=at===(edge?last:0)?null:stops[at];
  screenState().rules[key][edge]=limit;
  el.setAttribute('aria-valuetext',screenValue(c,stops[at]));
  box.style.setProperty(edge?'--b':'--a',edge?1-at/last:at/last);
  // At the right end both handles sit on top of each other: keep the one that can still move in front.
  both[0].style.zIndex=Number(both[0].value)===last?3:'';
  box.parentElement.querySelector(`[data-exact="${edge}"]`).value=limit??'';
  screenRefresh();
}
function screenType(el){
  const value=el.value.trim()===''?null:Number(el.value), rule=screenState().rules[el.dataset.rule];
  rule[Number(el.dataset.exact)]=Number.isFinite(value)?value:null;
  // A range typed the wrong way round is turned the right way.
  if(rule[0]!=null&&rule[1]!=null&&rule[0]>rule[1])rule.reverse();
  screenRedraw();
}
function saveScreen(name){
  const label=name.trim();if(!label)return;
  const list=savedScreens().filter(s=>s.name!==label);
  if(list.length>=12)return notify(say('You can keep up to 12 filters. Delete one first.','Bạn có thể lưu tối đa 12 bộ lọc. Hãy xóa bớt một bộ lọc.'));
  if(save('screens',JSON.stringify([...list,{name:label,...screenState()}]))){notify(say('Filter saved in this browser.','Đã lưu bộ lọc trong trình duyệt này.'));screenRedraw();}
}
function screenClick(d){
  const state=view==='screener'&&isBuiltIn()?screenState():null;
  if(!state)return false;
  if(d.screenSort){
    screenUp=d.screenSort===screenSort?!screenUp:d.screenSort==='ticker';screenSort=d.screenSort;
    screenRefresh();document.querySelector(`[data-screen-sort="${screenSort}"]`)?.focus({preventScroll:true});
  }
  else if(d.screenToggle){
    const key=d.screenToggle;
    if(Object.hasOwn(state.rules,key))delete state.rules[key];else state.rules[key]=[null,null];
    screenRedraw(`[data-screen-toggle="${key}"]`);
  }
  else if(d.screenRemove){delete state.rules[d.screenRemove];screenRedraw('.pick-box summary');}
  else if(d.screenSector!=null){
    state.sectors=state.sectors.includes(d.screenSector)?state.sectors.filter(s=>s!==d.screenSector):[...state.sectors,d.screenSector];
    screenRedraw(`[data-screen-sector="${CSS.escape(d.screenSector)}"]`);
  }
  else if(d.screenExample){screenNow=cleanScreen(screenExamples().find(s=>s.key===d.screenExample),screenSectors());screenRedraw(`[data-screen-example="${d.screenExample}"]`);}
  else if(d.screenSaved){screenNow=cleanScreen(savedScreens()[d.screenSaved],screenSectors());screenRedraw(`[data-screen-saved="${d.screenSaved}"]`);}
  else if(d.screenForget){save('screens',JSON.stringify(savedScreens().filter((s,i)=>i!==Number(d.screenForget))));screenRedraw();}
  else if(d.priceOpen){
    document.querySelector('.price-box').open=true;
    const box=document.querySelector(`[data-price="${d.priceOpen}"]`);
    box.scrollIntoView({block:'center'});box.focus({preventScroll:true});box.select();
  }
  else if('pricesClear'in d){typedNow={};pricesChanged();document.querySelector('.price-box summary').focus({preventScroll:true});}
  else if('screenClear'in d){screenNow={sectors:[],rules:{}};screenRedraw('[data-screen-clear]');}
  else return false;
  return true;
}
// Banks and securities firms: the Valuation tab. The model is in src/banks.js.
const bankRow=c=>isBuiltIn()?packagedBanks.companies[c.ticker]:null;
const bankBasis=c=>{const row=bankRow(c);return {row,...bankStart(row,packagedValuation.market)};};
const bankRanges={roe:[0,35,.1],laterRoe:[0,35,.1],growthRate:[0,20,.5],cost:[6,20,.25],terminal:[0,6,.25]};
const valued=()=>data.companies.filter(c=>available('dcf',c)||available('value',c)).map(c=>c.ticker).sort();
const pageLink=p=>external(company.interim.url+'#page='+p,say('p. ','tr. ')+p);
function bankPanel(){
  const start=bankBasis(company), {row,basis:b}=start, values=dcfDrafts.get(company.ticker)??start.inputs, broker=company.interim.kind==='broker';
  const box=(key,label)=>`<input type="number" step="any" data-dcf="${key}" value="${values[key]??''}"${label?` aria-label="${label}"`:''}>`;
  const field=(key,label)=>{const [low,high,step]=bankRanges[key];return `<div class="dcf-field"><label>${label}${box(key)}</label>
      <input type="range" data-dcf-range="${key}" aria-label="${label}, ${say('slider','thanh trượt')}" min="${low}" max="${high}" step="${step}" value="${values[key]}"></div>`;};
  const fixed=(sign,label,value,source)=>`<tr><td><i>${sign}</i>${label}</td><td>${num(Math.abs(value))}</td><td>${source}</td></tr>`;
  return `<div class="dcf">
    ${heading(broker?'Securities firm valuation':'Bank valuation',select('dcf-company',valued(),company.ticker,'Valuation company')+modelHelp()+`<button data-dcf-reset>${say('Reset to filings','Đặt lại theo báo cáo')}</button>`)}
    <p>${say('30 Sep 2026 · VND billion · Equity plus the profit it earns above the required return','30/9/2026 · tỷ đồng · Vốn chủ sở hữu cộng phần lợi nhuận vượt mức yêu cầu')}${allValues()}</p>
    <div class="dcf-layout"><article class="dcf-inputs">
      <h3>${say('Assumptions','Giả định')}</h3>
      <p class="hint">${say(`Worked out from ${escapeHTML(company.name)}’s filings. Change any of them.`,`Tính từ báo cáo của ${escapeHTML(tell(company.name))}. Bạn có thể thay đổi từng mục.`)}</p>
      ${field('roe',say('Return on equity · years 1–5 (%)','ROE · năm 1–5 (%)'))}
      ${field('laterRoe',say('Return on equity · later years (%)','ROE · các năm sau (%)'))}
      ${field('growthRate',say('Growth in equity · years 1–5 (%)','Tăng trưởng vốn · năm 1–5 (%)'))}
      ${field('cost',say('Required return · cost of equity (%)','Mức sinh lời yêu cầu · chi phí vốn cổ phần (%)'))}
      ${field('terminal',say('Growth in later years (%)','Tăng trưởng các năm sau (%)'))}
    </article>
    <div id="dcf-result"><div id="dcf-error"></div>
      <p id="dcf-spoken" class="spoken" aria-live="polite"></p>
      <div id="dcf-live">
        <article class="dcf-total"><div class="dcf-heads">
            <div><small><span class="dcf-who">${company.ticker} &nbsp; / &nbsp; </span>${say('Equity value · VND bn','Giá trị vốn chủ sở hữu · tỷ đồng')}</small><strong id="dcf-value"></strong></div>
            <div><small>${say('Value per share · VND','Giá trị mỗi cổ phiếu · đồng')}</small><strong id="dcf-share"></strong><span id="dcf-versus"></span></div></div>
          <div class="dcf-split"><i></i></div>
          <div class="dcf-legend"><span></span><span></span></div></article>
        <p id="dcf-plain"></p>
        ${b.swings?`<p class="scope-note"><b>${say('Rough starting point.','Điểm khởi đầu còn thô.')}</b> ${say(`Return on equity ranged from ${share(b.lowest)} to ${share(b.highest)} since 2024, and the forecast uses the average.`,`ROE dao động từ ${share(b.lowest)} đến ${share(b.highest)} kể từ 2024, dự báo dùng mức bình quân.`)}</p>`:''}
        <article class="price-view"><h3>${say('What the share price assumes','Giá cổ phiếu đang giả định điều gì')}</h3><p id="price-note"></p></article>
        <article class="value-bridge"><h3>${say('From the balance sheet to share value','Từ bảng cân đối đến giá trị cổ phiếu')}</h3>
          <div class="scroll"><table class="stacked"><tbody>
            ${fixed('',say('Equity in the filing','Vốn chủ sở hữu trong báo cáo'),row.equity.value,pageLink(row.equity.page))}
            ${row.minority.value?fixed('−',say('Minority interests','Cổ đông không kiểm soát'),row.minority.value,pageLink(row.minority.page)):''}
            ${join(row.since??[],s=>fixed(s.value<0?'−':'+',escapeHTML(tell(s.text)),s.value,external(s.url,new URL(s.url).hostname.replace('www.',''))))}
            <tr class="sum"><td><i>=</i>${say('Shareholders’ equity today','Vốn của cổ đông hiện nay')}</td><td>${box('book',say('Shareholders’ equity today','Vốn của cổ đông hiện nay'))}</td><td></td></tr>
            <tr><td><i data-sign="years"></i>${say('Extra profit, years 1–5','Lợi nhuận vượt mức, năm 1–5')}</td><td data-bridge="years"></td><td></td></tr>
            <tr><td><i data-sign="later"></i>${say('Extra profit, later years','Lợi nhuận vượt mức, các năm sau')}</td><td data-bridge="later"></td><td></td></tr>
            <tr class="sum"><td><i>=</i>${say('Equity value','Giá trị vốn chủ sở hữu')}</td><td data-bridge="value"></td><td></td></tr>
            <tr><td><i>÷</i>${say('Shares · millions','Số cổ phiếu · triệu')}</td><td>${box('shares',say('Shares · millions','Số cổ phiếu · triệu'))}</td><td>${external('https://simplize.vn/co-phieu/'+company.ticker,'Simplize')}</td></tr>
            <tr class="sum"><td><i>=</i>${say('Value per share · VND','Giá trị mỗi cổ phiếu · đồng')}</td><td data-bridge="share"></td><td></td></tr>
            <tr><td><i></i>${say('Share price','Giá cổ phiếu')} · ${priceDay()} · ${say('VND','đồng')}</td><td>${box('price',say('Share price','Giá cổ phiếu'))}</td><td>${external('https://simplize.vn/co-phieu/'+company.ticker,'Simplize')}</td></tr>
          </tbody></table></div>
          <p class="hint">${say('The share count is the latest one, so it matches the price.','Số cổ phiếu là số mới nhất, nên khớp với giá.')} ${escapeHTML(tell(row.notes?.shares??''))}</p></article>
        <article class="value-steps"><h3>${say('Where the value comes from','Giá trị đến từ đâu')}</h3>
          <div class="step-plot four">${join([say('Equity today','Vốn hiện nay'),say('Years 1–5','Năm 1–5'),say('Later','Về sau'),say('Total','Tổng')],(label,i)=>`<div class="step ${i===3?'whole plain':i?'after':''}" data-step-bar="${i}" tabindex="0"><div class="step-lane"><b></b><i></i></div><span>${label}</span></div>`)}</div>
          <p class="hint" id="step-note"></p></article>
        <div id="dcf-tables"></div>
      </div></div></div>
    ${bankSources(start)}
    <details class="dcf-guide"><summary>${say('How the valuation works','Cách định giá')}</summary>
      <p>${say('A bank borrows from depositors in order to lend, so its debt is part of the business. The DCF for other companies takes debt off at the end, which does not work here. This model starts from shareholders’ equity.','Ngân hàng huy động tiền gửi để cho vay, nên nợ là một phần của hoạt động kinh doanh. Mô hình DCF cho doanh nghiệp khác trừ nợ ở bước cuối, cách đó không dùng được ở đây. Mô hình này bắt đầu từ vốn chủ sở hữu.')}</p>
      <p>${say('Shareholders require a return for the risk they take. Profit above that adds value, and profit below it takes value away. Each year’s extra profit = opening equity × (return on equity − required return). It is then discounted to today.','Cổ đông yêu cầu một mức sinh lời cho rủi ro họ chịu. Lợi nhuận cao hơn mức đó tạo thêm giá trị, thấp hơn thì làm giảm giá trị. Lợi nhuận vượt mức mỗi năm = vốn đầu năm × (ROE − mức sinh lời yêu cầu), rồi chiết khấu về hôm nay.')}</p>
      <p>${say('Later years = equity after year 5 × (later return − required return) ÷ (required return − later growth), discounted five years. Profit that is not kept to grow equity is assumed to be paid out.','Các năm sau = vốn sau năm 5 × (ROE về sau − mức sinh lời yêu cầu) ÷ (mức sinh lời yêu cầu − tăng trưởng về sau), chiết khấu năm năm. Phần lợi nhuận không giữ lại để tăng vốn được giả định là chia cho cổ đông.')}</p>
      <p>${say('The model trusts reported profit and equity. If loans turn out worse than the bank has allowed for, both are too high and so is the value. It does not study bad loans or capital rules.','Mô hình tin vào lợi nhuận và vốn được báo cáo. Nếu nợ xấu cao hơn mức ngân hàng đã trích lập, cả hai số đó đều quá cao và giá trị cũng vậy. Mô hình không xét nợ xấu hay quy định an toàn vốn.')}</p>
      <p>${say('The result depends on the assumptions. It is a calculation to test, and it does not tell you to buy or sell.','Kết quả phụ thuộc vào giả định. Đây là một phép tính để thử, và nó không khuyên bạn mua hay bán.')}</p>
      ${external('https://pages.stern.nyu.edu/~adamodar/pdfiles/papers/finfirm09.pdf',say('NYU Stern · Valuing financial firms','NYU Stern · Định giá doanh nghiệp tài chính'))}
    </details></div>`;
}
function bankSources({row,inputs,basis:b}){
  const {market}=packagedValuation, was=share(b.recentGrowth);
  const recent=b.recentGrowth>15?say(`recent growth, limited to 15% (it was ${was})`,`tăng trưởng gần đây, tối đa 15% (thực tế ${was})`)
    :b.recentGrowth<3?say(`recent growth, raised to 3% (it was ${was})`,`tăng trưởng gần đây, tối thiểu 3% (thực tế ${was})`)
    :say(`recent growth of ${was} a year`,`tăng trưởng gần đây ${was} mỗi năm`);
  const rules=[
    [say('Return on equity, years 1–5','ROE, năm 1–5'),share(inputs.roe),say(`Yearly profit of ${num(b.profit)} since January 2024 ÷ average equity of ${num(b.averageBook)}`,`Lợi nhuận mỗi năm ${num(b.profit)} từ tháng 1/2024 ÷ vốn bình quân ${num(b.averageBook)}`)],
    [say('Return on equity, later years','ROE, các năm sau'),share(inputs.laterRoe),say('Halfway between that return and the required return, because competition wears away high returns','Trung bình của ROE trên và mức sinh lời yêu cầu, vì cạnh tranh làm giảm mức sinh lời cao')],
    [say('Growth in equity','Tăng trưởng vốn'),share(inputs.growthRate),say(`Halfway between ${recent} and ${market.longRunGrowth}%`,`Trung bình của ${recent} và ${market.longRunGrowth}%`)],
    [say('Required return','Mức sinh lời yêu cầu'),share(inputs.cost),say(`${market.governmentYield}% government bond + ${num(b.beta,2)} × ${market.equityPremium}% market premium = ${share(b.cost)}`,`Trái phiếu chính phủ ${num(market.governmentYield,2)}% + ${num(b.beta,2)} × phần bù rủi ro ${num(market.equityPremium,2)}% = ${share(b.cost)}`)],
    [say('Growth in later years','Tăng trưởng các năm sau'),share(market.longRunGrowth),say('The same for every company','Giống nhau cho mọi doanh nghiệp')]];
  const lastBook=i=>row.books[i+1];
  const figures=[[say('Profit for shareholders','Lợi nhuận của cổ đông'),p=>num(p.value)],[say('Shareholders’ equity at the end','Vốn của cổ đông cuối kỳ'),(p,i)=>num(lastBook(i).value)],
    [say('Return on equity, yearly rate','ROE, tính theo năm'),(p,i)=>share(b.yearly[i])]];
  return `<section class="dcf-basis"><h3>${say('Where the starting values come from','Các giá trị ban đầu đến từ đâu')}</h3>
    <p>${say('All 13 banks and two securities firms go through the same rules, set before any result was compared with a share price.','Cả 13 ngân hàng và hai công ty chứng khoán dùng chung một bộ quy tắc, được chốt trước khi so sánh với giá cổ phiếu.')} ${escapeHTML(tell(row.notes?.text??''))}</p>
    <div class="scroll"><table class="stacked"><thead><tr><th>${say('Assumption','Giả định')}</th><th>${say('Start','Ban đầu')}</th><th>${say('How it is worked out','Cách tính')}</th></tr></thead>
      <tbody>${join(rules,([label,value,how])=>`<tr><td>${label}</td><td>${value}</td><td>${how}</td></tr>`)}</tbody></table></div>
    <div class="scroll"><table><thead><tr><th>${say('VND billion','Tỷ đồng')}</th>${join(row.profits,p=>`<th>${when(p.period)}</th>`)}</tr></thead>
      <tbody>${join(figures,([label,draw])=>`<tr><td>${label}</td>${row.profits.map((p,i)=>`<td>${draw(p,i)}</td>`).join('')}</tr>`)}</tbody></table></div>
    <p class="hint">${say('Profit is before the bonus and welfare fund, which Vietnamese companies set aside from it. Profit since September 2026 is not included.','Lợi nhuận chưa trừ quỹ khen thưởng, phúc lợi. Lợi nhuận sau tháng 9/2026 chưa được tính.')}</p>
    <p class="hint">${external(pageURL(company,'netProfit'),say('9M 2026 filing, p. ','Báo cáo 9T 2026, tr. ')+company.interim.lines.netProfit.page)} ${external('https://cafef.vn/',say('2023–2025 figures, CafeF','Số liệu 2023–2025, CafeF'))}
      ${external('https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/ctryprem.html',say('Market premium, Damodaran, Jan 2026','Phần bù rủi ro, Damodaran, 1/2026'))} ${external('https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/Betas.html',say('Industry risk, ','Rủi ro ngành: ')+tell(row.industry))}
      ${external('https://thoibaotaichinhvietnam.vn/thi-truong-trai-phieu-chinh-phu-duy-tri-suc-hut-o-ky-han-10-nam-208122.html',say('10-year bond auction, Dec 2026','Đấu thầu trái phiếu 10 năm, 12/2026'))}</p></section>${pastBankResults()}`;
}
function updateBank(){
  const inputs=readInputs(), get=s=>document.querySelector(s), live=get('#dcf-live');
  let model;
  try{model=excessReturns(inputs);}
  catch(error){get('#dcf-error').innerHTML=`<p role="alert" class="scope-note">${escapeHTML(tell(error.message))}</p>`;live.hidden=true;return;}
  get('#dcf-error').innerHTML='';live.hidden=false;
  dcfDrafts.set(company.ticker,inputs);
  const {book,cost,laterRoe,shares,price}=inputs, {forecast,explicitPV,laterPV,value,perShare}=model, extra=explicitPV+laterPV;
  get('#dcf-plain').textContent=plainBank(company.ticker,inputs,model);
  const total=get('#dcf-value');
  countTotal(total,Number(total.textContent.replace(/[.,]/g,'')||0),value);
  const owned=shares==null?say('Not set','Chưa nhập'):value<0?say('Below zero','Dưới 0'):num(perShare);
  get('#dcf-share').textContent=owned;
  const gap=perShare!=null&&price>0?100*(perShare/price-1):null;
  get('#dcf-versus').textContent=gap==null?'':againstPrice(gap,price);
  get('.dcf-split i').style.width=Math.max(0,Math.min(100,100*(extra<0?value/book:book/value)))+'%';
  const legend=document.querySelectorAll('.dcf-legend span');
  legend[0].textContent=extra<0?`${say('Value','Giá trị')} · ${num(value)}`:`${say('Equity today','Vốn hiện nay')} · ${num(book)}`;
  legend[1].textContent=`${extra<0?say('Shortfall in profit','Phần lợi nhuận thiếu hụt'):say('Extra profit','Lợi nhuận vượt mức')} · ${num(Math.abs(extra))}`;
  const cells={years:num(Math.abs(explicitPV)),later:num(Math.abs(laterPV)),value:num(value),share:owned};
  for(const cell of document.querySelectorAll('[data-bridge]'))cell.textContent=cells[cell.dataset.bridge];
  get('[data-sign=years]').textContent=explicitPV<0?'−':'+';get('[data-sign=later]').textContent=laterPV<0?'−':'+';
  // The value moves in a straight line with the later return, so the return behind a price can be solved for.
  const paid=price*shares/1000, perPoint=(excessReturns({...inputs,laterRoe:cost+1}).laterPV), implied=cost+(paid-book-explicitPV)/perPoint;
  get('#price-note').textContent=!(paid>0)?say('Enter a share price and a share count.','Nhập giá và số cổ phiếu.')
    :say(`The price is ${num(paid/book,2)} times shareholders’ equity, and this estimate is ${num(value/book,2)} times. With your other assumptions unchanged, the price matches a later return on equity of ${share(implied)}, compared with ${share(laterRoe)} here and a required ${share(cost)}.`,
      `Giá bằng ${num(paid/book,2)} lần vốn của cổ đông, còn ước tính này là ${num(value/book,2)} lần. Giữ nguyên các giả định khác, mức giá này ứng với ROE về sau ${share(implied)}, so với ${share(laterRoe)} ở đây và mức yêu cầu ${share(cost)}.`)
      +(value>paid*1.5||paid>value*1.5?' '+say('A gap this large can mean that investors doubt the reported profit or equity, or that these simple rules miss something. It is not a forecast of the price.','Khoảng cách lớn như vậy có thể do nhà đầu tư nghi ngờ lợi nhuận hoặc vốn được báo cáo, hoặc do bộ quy tắc đơn giản này bỏ sót điều gì đó. Đây không phải dự báo giá.'):'');
  clearTimeout(spokenTimer);
  spokenTimer=setTimeout(()=>{const el=get('#dcf-spoken');if(el)el.textContent=say(`Equity value ${num(value)} billion VND. Value per share ${owned}`,`Giá trị vốn chủ sở hữu ${num(value)} tỷ đồng. Giá trị mỗi cổ phiếu ${owned}`);},700);

  const top=Math.max(book,book+explicitPV,value), bars=[[0,book],[book,explicitPV],[book+explicitPV,laterPV],[0,value]];
  document.querySelectorAll('[data-step-bar]').forEach((el,i)=>{
    const [from,size]=bars[i];
    el.style.setProperty('--from',100*Math.max(0,Math.min(from,from+size))/top+'%');
    el.style.setProperty('--size',100*Math.abs(size)/top+'%');
    el.classList.toggle('loss',size<0);
    el.querySelector('b').textContent=(size<0?'−':'')+num(Math.abs(size));
  });
  const years=forecast.map(r=>num(r.pv)).join(inVietnamese()?'; ':', ');
  stepNotes=[say(`Shareholders’ equity today: ${num(book)}.`,`Vốn của cổ đông hiện nay: ${num(book)}.`),
    say(`Extra profit in years 1–5, in today’s money: ${years}.`,`Lợi nhuận vượt mức năm 1–5 theo giá hôm nay: ${years}.`),
    say(`Equity after year 5 of ${num(model.closing)} earns ${share(laterRoe)} against a required ${share(cost)}. That is worth ${num(laterPV)} today.`,`Vốn sau năm 5 là ${num(model.closing)}, sinh lời ${share(laterRoe)} so với mức yêu cầu ${share(cost)}. Hôm nay phần này đáng giá ${num(laterPV)}.`),
    say(`Equity value: ${num(value)}.`,`Giá trị vốn chủ sở hữu: ${num(value)}.`)];
  showStep(document.activeElement?.closest?.('[data-step-bar]'));

  const {returns,rows}=bankSensitivity(inputs), rate=n=>Number(n.toFixed(5)).toLocaleString(inVietnamese()?'vi-VN':'en-US')+'%';
  get('#dcf-tables').innerHTML=`<h3>${say('Profit forecast','Dự báo lợi nhuận')}</h3>
    <div class="scroll"><table><thead><tr><th>${say('Year end','Kỳ kết thúc')}</th><th>${say('Opening equity','Vốn đầu kỳ')}</th><th>${say('Profit','Lợi nhuận')}</th><th>${say('Required','Mức yêu cầu')}</th><th>${say('Extra','Vượt mức')}</th><th>${say('Value today','Giá trị hiện tại')}</th></tr></thead>
    <tbody>${join(forecast,r=>`<tr><td>${when('Sep '+(2026+r.year))}</td><td>${num(r.opening)}</td><td>${num(r.profit)}</td><td>${num(r.required)}</td><td>${num(r.extra)}</td><td>${num(r.pv)}</td></tr>`)}</tbody></table></div>
    <h3>${shares==null?say('Equity value sensitivity · VND billion','Độ nhạy giá trị vốn chủ sở hữu · tỷ đồng'):say('Value per share sensitivity · VND','Độ nhạy giá trị mỗi cổ phiếu · đồng')}</h3>
    <div class="scroll"><table class="heat"><thead><tr><th>${say('Required ↓ &nbsp; Later ROE →','Yêu cầu ↓ &nbsp; ROE về sau →')}</th>${join(returns,r=>`<th>${rate(r)}</th>`)}</tr></thead>
    <tbody>${rows.map((row,i)=>`<tr><td>${rate(row.cost)}</td>${row.values.map((v,j)=>`<td class="${i===2&&j===2?'center':''}">
      ${v==null?'—':`<button data-cell="${i},${j}" title="${say('Required return','Mức yêu cầu')} ${rate(row.cost)} · ${say('later return on equity','ROE về sau')} ${rate(returns[j])}" style="background:rgba(${v>=value?'255,212,42':'243,237,223'},${Math.min(.5,.06+Math.abs(v/value-1)*.8)})">${shares==null?num(v):v<0?say('Below 0','Dưới 0'):num(v*1000/shares)}</button>`}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="hint">${say('Gold cells are above your estimate and grey cells are below it. Select a cell to try its rates. The outlined cell uses your inputs. A dash marks an invalid combination. Export CSV saves this model and grid.','Ô vàng cao hơn ước tính của bạn, ô xám thấp hơn. Chọn một ô để thử tỷ lệ đó. Ô có viền dùng số bạn nhập. Dấu gạch ngang là kết hợp không hợp lệ. Xuất CSV lưu cả mô hình và bảng này.')}</p>`;
}
let totalTween;
function countTotal(el,from,to){
  totalTween?.kill();
  if(calm()){el.textContent=num(to);return;}
  const state={n:from};
  totalTween=gsap.to(state,{n:to,duration:from?.45:1,ease:'power3.out',onUpdate(){el.textContent=num(state.n);},onComplete(){el.textContent=num(to);}});
}

// A link ending in ?lang=en or ?lang=vi opens in that language.
const linked=new URLSearchParams(location.search).get('lang');
useLanguage(Object.hasOwn(languages,linked)?linked:read('language')||'vi');
navigate();
