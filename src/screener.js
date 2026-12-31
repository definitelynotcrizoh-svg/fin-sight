import { csvCell, interimRows } from './finance.js';
import { say } from './language.js';
// The stock filter. Every figure comes from the September 2026 filings and the closing prices the
// valuations use. A criterion that does not apply to a company is null, and a filter on it leaves
// that company out instead of guessing.

// Profit over the latest twelve months: last year, plus this year so far, minus the same months last year.
export const lastTwelve=p=>p.year+p.now-p.before;

// typed: the visitor's own prices, as {ticker: [price, date]}. They replace the saved closing price.
export function screenRows(companies,valuation,banks,profits,board,typed={}){
  const estimates=new Map(board.map(r=>[r.ticker,r]));
  return companies.flatMap(company=>{
    const t=company.ticker, bank=banks.companies[t], firm=valuation.companies[t], row=bank??firm, p=profits.companies[t];
    if(!row||!p)return [];
    const r=interimRows(company)[0], q=interimRows(company,true)[0];
    const shares=bank?bank.shares:firm.shares.value, minority=(bank?bank.minority:firm.bridge.minority).value;
    const own=typed[t], price=own?own[0]:row.price, value=estimates.get(t)?.value??null;
    const cap=price*shares/1000, equity=r.equity-minority, profit=lastTwelve(p);
    const debt=firm?firm.bridge.shortDebt.value+firm.bridge.longDebt.value:null;
    const over=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&b>0?a/b:null, percent=x=>x==null?null:x*100;
    return [{company,ticker:t,sector:company.sector,price,savedPrice:row.price,typedOn:own?.[1]??null,cap,
      pe:over(cap,profit),pb:over(cap,equity),gap:value==null?null:(value/price-1)*100,
      profitGrowth:percent(r.profitGrowth),quarterGrowth:percent(q.profitGrowth),revenueGrowth:firm?percent(r.revenueGrowth):null,
      roe:percent(over(profit,equity)),netMargin:firm?percent(over(r.netProfit,r.revenue)):null,grossMargin:firm?percent(over(r.grossProfit,r.revenue)):null,
      profit,debt:firm?over(debt,r.equity):null,cashShare:firm?percent(over(r.cash+firm.bridge.deposits.value,cap)):null,
      current:firm?over(r.currentAssets,r.currentLiabilities):null,cashFlow:firm?percent(over(r.operatingCashFlow,r.netProfit)):null}];
  });
}

// Reads a price the way people write it. Trading boards quote thousands of dong, so 54.9, 54,9 and
// 54.90 mean 54,900, and so do 54.900, 54,900 and 54900. Returns null when it cannot be a price.
export function readPrice(text){
  const clean=String(text).replace(/[\s₫đ]/gi,'');
  if(!/^\d+([.,]\d+)*$/.test(clean))return null;
  const parts=clean.split(/[.,]/), grouped=parts.length>1&&parts.slice(1).every(x=>x.length===3);
  if(parts.length>2&&!grouped)return null;
  let price=grouped?Number(parts.join('')):Number(parts.join('.'));
  if(!grouped&&(parts.length===2||price<1000))price*=1000;
  price=Math.round(price);
  return price>=100&&price<=1e7?price:null;
}
// Typed prices come from browser storage. One older than the saved prices is dropped.
export function cleanTyped(saved,tickers,priceDate){
  const list=saved&&typeof saved==='object'?Object.entries(saved):[];
  return Object.fromEntries(list.filter(([t,v])=>tickers.includes(t)&&Array.isArray(v)&&Number.isFinite(v[0])&&v[0]>=100&&v[0]<=1e7
    &&/^\d{4}-\d\d-\d\d$/.test(v[1])&&v[1]>=priceDate).map(([t,v])=>[t,[v[0],v[1]]]));
}

// unit: dong, billion, times or percent. step: how finely the slider moves.
export const screenGroups=()=>[
  {key:'price',name:say('Price and size','Giá và quy mô')},{key:'value',name:say('Valuation','Định giá')},
  {key:'growth',name:say('Growth','Tăng trưởng')},{key:'return',name:say('Profitability','Sinh lời')},{key:'safety',name:say('Financial strength','Sức khỏe tài chính')}];
export const screenCriteria=()=>[
  {key:'price',group:'price',unit:'dong',step:100,name:say('Share price','Giá cổ phiếu'),text:say('Saved closing price, or the price you typed.','Giá đóng cửa đã lưu hoặc giá bạn nhập.')},
  {key:'cap',group:'price',unit:'billion',step:1000,name:say('Market value','Vốn hóa'),text:say('Share price × number of shares.','Giá × số cổ phiếu.')},
  {key:'profit',group:'price',unit:'billion',step:100,name:say('12-month profit','Lợi nhuận 12 tháng'),text:say('Profit that belongs to the company’s own shareholders over the latest 12 months.','Lợi nhuận thuộc về cổ đông công ty mẹ trong 12 tháng gần nhất.')},
  {key:'pe',group:'value',unit:'times',step:.1,name:'P/E',text:say('Market value ÷ 12-month profit.','Vốn hóa ÷ lợi nhuận 12 tháng.')},
  {key:'pb',group:'value',unit:'times',step:.1,name:'P/B',text:say('Market value ÷ shareholders’ equity.','Vốn hóa ÷ vốn chủ sở hữu.')},
  {key:'gap',group:'value',unit:'percent',step:1,name:say('FinSight estimate against price','Ước tính FinSight so với giá'),text:say('Above 0% means the estimate is higher than the price. It does not mean the share is cheap.','Trên 0% nghĩa là ước tính cao hơn giá. Không có nghĩa là cổ phiếu rẻ.')},
  {key:'profitGrowth',group:'growth',unit:'percent',step:1,name:say('Profit growth, 9 months','Tăng trưởng lợi nhuận 9 tháng'),text:say('Against the same nine months of 2025.','So với 9 tháng năm 2025.')},
  {key:'quarterGrowth',group:'growth',unit:'percent',step:1,name:say('Profit growth, Q3','Tăng trưởng lợi nhuận quý 3'),text:say('Against Q3 2025.','So với quý 3/2025.')},
  {key:'revenueGrowth',group:'growth',unit:'percent',step:1,name:say('Revenue growth, 9 months','Tăng trưởng doanh thu 9 tháng'),text:say('Against the same nine months of 2025. Not used for banks and brokers.','So với 9 tháng năm 2025. Không dùng cho ngân hàng và chứng khoán.')},
  {key:'roe',group:'return',unit:'percent',step:.5,name:'ROE',text:say('12-month profit ÷ shareholders’ equity.','Lợi nhuận 12 tháng ÷ vốn chủ sở hữu.')},
  {key:'netMargin',group:'return',unit:'percent',step:.5,name:say('Net margin','Biên lợi nhuận ròng'),text:say('Net profit ÷ revenue, nine months. Not used for banks and brokers.','Lợi nhuận sau thuế ÷ doanh thu, 9 tháng. Không dùng cho ngân hàng và chứng khoán.')},
  {key:'grossMargin',group:'return',unit:'percent',step:.5,name:say('Gross margin','Biên lợi nhuận gộp'),text:say('Gross profit ÷ revenue, nine months. Not used for banks and brokers.','Lợi nhuận gộp ÷ doanh thu, 9 tháng. Không dùng cho ngân hàng và chứng khoán.')},
  {key:'debt',group:'safety',unit:'times',step:.05,name:say('Debt ÷ equity','Nợ vay ÷ vốn chủ'),text:say('Loans and bonds only. Not used for banks and brokers.','Chỉ tính các khoản vay. Không dùng cho ngân hàng và chứng khoán.')},
  {key:'cashShare',group:'safety',unit:'percent',step:.5,name:say('Cash ÷ market value','Tiền mặt ÷ vốn hóa'),text:say('Cash and short-term investments. Not used for banks and brokers.','Tiền và đầu tư ngắn hạn. Không dùng cho ngân hàng và chứng khoán.')},
  {key:'current',group:'safety',unit:'times',step:.05,name:say('Current ratio','Khả năng trả nợ ngắn hạn'),text:say('Current assets ÷ current liabilities. Not used for banks and brokers.','Tài sản ngắn hạn ÷ nợ ngắn hạn. Không dùng cho ngân hàng và chứng khoán.')},
  {key:'cashFlow',group:'safety',unit:'percent',step:1,name:say('Operating cash ÷ profit','Tiền kinh doanh ÷ lợi nhuận'),text:say('Above 100% means more cash came in than profit, nine months. Not used for banks and brokers.','Trên 100% nghĩa là tiền thu về nhiều hơn lợi nhuận, 9 tháng. Không dùng cho ngân hàng và chứng khoán.')}];

// Ready-made examples. They show how to combine criteria and are not advice.
export const screenExamples=()=>[
  {key:'cheap',name:say('Low P/E, high ROE','P/E thấp, ROE cao'),rules:{pe:[null,8],roe:[18,null]}},
  {key:'growing',name:say('Growing profit','Lợi nhuận đang tăng'),rules:{profitGrowth:[20,null],quarterGrowth:[20,null]}},
  {key:'solid',name:say('Little debt, strong cash flow','Ít nợ, dòng tiền tốt'),rules:{debt:[null,.5],cashFlow:[80,null]}},
  {key:'banks',name:say('Banks below 1.5× book','Ngân hàng P/B dưới 1,5'),sectors:['Banking'],rules:{pb:[null,1.5]}}];

// The slider stops at each company's own figure, so one step adds or removes about one company and
// a single extreme figure cannot squeeze everyone else into a corner. The last stop is rounded up.
export function screenStops(rows,{key,step}){
  const known=rows.map(r=>r[key]).filter(x=>x!=null), tidy=x=>Number(x.toFixed(4));
  return [...new Set([...known.map(x=>tidy(Math.floor(x/step+1e-9)*step)),tidy(Math.ceil(Math.max(...known)/step-1e-9)*step)])].sort((a,b)=>a-b);
}
export const passes=(value,[low,high])=>value!=null&&(low==null||value>=low)&&(high==null||value<=high);
export function screenMatches(rows,{sectors=[],rules={}}){
  return rows.filter(r=>(!sectors.length||sectors.includes(r.sector))&&Object.entries(rules).every(([key,rule])=>passes(r[key],rule)));
}
export function sortScreen(rows,key,ascending){
  const way=ascending?1:-1;
  return [...rows].sort((a,b)=>key==='ticker'?way*a.ticker.localeCompare(b.ticker):a[key]==null?(b[key]==null?0:1):b[key]==null?-1:way*(a[key]-b[key])||a.ticker.localeCompare(b.ticker));
}
// Saved filters come from browser storage, so anything unexpected in them is dropped.
export function cleanScreen(saved,sectors){
  const keys=new Set(screenCriteria().map(c=>c.key)), edge=x=>Number.isFinite(x)?x:null, rules={};
  for(const [key,rule] of Object.entries(saved?.rules??{}))if(keys.has(key)&&Array.isArray(rule))rules[key]=[edge(rule[0]),edge(rule[1])];
  return {sectors:(Array.isArray(saved?.sectors)?saved.sectors:[]).filter(s=>sectors.includes(s)),rules};
}
export function screenCSV(rows,priceDate){
  const list=screenCriteria(), unit={dong:'VND',billion:'VND billion',times:'x',percent:'%'};
  return [['Ticker','Company','Sector',...list.map(c=>`${c.key} (${unit[c.unit]})`),'Price date','Price source'],
    ...rows.map(r=>[r.ticker,r.company.name,r.sector,...list.map(c=>r[c.key]==null?'':Number(r[c.key].toFixed(2))),r.typedOn??priceDate,r.typedOn?'Typed by you':'FinSight'])]
    .map(row=>row.map(csvCell).join(',')).join('\r\n');
}
