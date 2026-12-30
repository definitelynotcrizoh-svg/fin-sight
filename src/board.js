import { csvCell, discountedCashFlow } from './finance.js';
import { shakyStart, startingPoint } from './valuation.js';
import { bankStart, excessReturns } from './banks.js';
// One line per company for the Valuations page: the value from the starting assumptions beside the
// share price. It uses the same functions as each company's own page, so the two always agree.
// Values and prices are in VND. A value of null means debt and minority interests exceed the business.
export function valuationBoard(companies,valuation,banks){
  return companies.flatMap(company=>{
    const bank=banks.companies[company.ticker], row=bank??valuation.companies[company.ticker];
    if(!row)return [];
    const start=bank?bankStart(bank,valuation.market):startingPoint(company,row,valuation.market);
    const {perShare}=bank?excessReturns(start.inputs):discountedCashFlow(start.inputs);
    return [{company,ticker:company.ticker,model:bank?'equity':'dcf',value:perShare,price:row.price,
      gap:perShare==null?null:(perShare/row.price-1)*100,rough:bank?start.basis.swings:shakyStart(start)}];
  }).sort((a,b)=>a.ticker.localeCompare(b.ticker));
}
// Companies without a value stay at the bottom whichever way a column is sorted.
export function sortBoard(rows,key,ascending){
  return [...rows].sort((a,b)=>key==='ticker'?(ascending?1:-1)*a.ticker.localeCompare(b.ticker)
    :a[key]==null?1:b[key]==null?-1:(ascending?1:-1)*(a[key]-b[key]));
}
export function boardCSV(rows,priceDate){
  return [['Ticker','Company','Model','Estimated value VND per share','Price VND '+priceDate,'Gap %','Rough starting point'],
    ...rows.map(r=>[r.ticker,r.company.name,r.model==='dcf'?'Discounted cash flow':'Excess return on equity',
      r.value==null?'Below zero':Math.round(r.value),r.price,r.gap==null?'':Number(r.gap.toFixed(1)),r.rough?'Yes':'No'])]
    .map(row=>row.map(csvCell).join(',')).join('\r\n');
}
