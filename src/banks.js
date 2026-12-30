import { csvCell } from './finance.js';
// The model for banks and securities firms. Lending and borrowing are their business, so debt
// cannot be taken off at the end the way the DCF does it. Shareholders' equity is valued instead:
// what they own today, plus the profit it earns above the return they require.
// Money is in VND billion, shares in millions, rates in percent. Figures come from data/banks.json.
const keepWithin=(value,low,high)=>Math.min(high,Math.max(low,value));
const nearest=(value,step)=>Number((Math.round(value/step)*step).toFixed(6));
const sumOf=rows=>rows.reduce((sum,row)=>sum+row.value,0);
const monthsOf=period=>period.period.startsWith('9M')?9:12;

// The rules were written down before any result was compared with a share price.
// scripts/backtest-banks.mjs runs the same function on past years.
export function bankStart(row,market){
  const filed=row.equity.value-row.minority.value, since=sumOf(row.since??[]);
  const lengths=row.profits.map(monthsOf), months=lengths.reduce((a,b)=>a+b,0);
  // Return on equity: 33 months of profit as a yearly rate, over the average of four balance sheets.
  const profit=sumOf(row.profits)/months*12, averageBook=sumOf(row.books)/row.books.length;
  const pastRoe=profit/averageBook*100;
  const cost=market.governmentYield+(1/3+row.beta*2/3)*market.equityPremium;
  const roe=nearest(pastRoe,.1), equityCost=nearest(cost,.5);
  // Extra profit attracts competition, so half of it is assumed to be gone after year 5.
  const laterRoe=nearest((roe+equityCost)/2,.1);
  const recentGrowth=((filed/row.books[1].value)**(12/(months-lengths[0]))-1)*100;
  const growthRate=Math.min(nearest((keepWithin(recentGrowth,market.longRunGrowth,15)+market.longRunGrowth)/2,.5),roe);
  // Each period on its own, to show how steady the return has been.
  const yearly=row.profits.map((p,i)=>p.value*12/lengths[i]/((row.books[i].value+row.books[i+1].value)/2)*100);
  const lowest=Math.min(...yearly), highest=Math.max(...yearly);
  return {
    inputs:{book:filed+since,roe,laterRoe,growthRate,cost:equityCost,terminal:market.longRunGrowth,shares:row.shares,price:row.price},
    basis:{filed,since,profit,averageBook,pastRoe,beta:1/3+row.beta*2/3,cost,recentGrowth,yearly,lowest,highest,
      swings:highest-lowest>(yearly[0]+yearly[1]+yearly[2])/6}
  };
}

export function excessReturns({book,roe,laterRoe,growthRate,cost,terminal,shares}){
  if(!Number.isFinite(book)||book<=0||book>1e9)throw Error('Enter positive book equity in VND billion.');
  if(![roe,laterRoe,growthRate,cost,terminal].every(Number.isFinite))throw Error('Fill in every rate.');
  if(Math.abs(roe)>100||Math.abs(laterRoe)>100||growthRate<=-100||growthRate>100)throw Error('Use rates between −100% and 100%.');
  if(cost<=0||cost>100||terminal<=-100||terminal>=cost)throw Error('Use a positive cost of equity up to 100%, above the growth rate for later years.');
  if(shares!=null&&(!Number.isFinite(shares)||shares<.001||shares>1e9))throw Error('Enter shares in millions (at least 0.001).');
  const forecast=Array.from({length:5},(_,i)=>{
    const opening=book*(1+growthRate/100)**i, profit=opening*roe/100, required=opening*cost/100;
    const factor=(1+cost/100)**(-i-1);
    return {year:i+1,opening,profit,required,extra:profit-required,factor,pv:(profit-required)*factor};
  });
  const last=forecast.at(-1), closing=last.opening*(1+growthRate/100);
  const laterPV=closing*(laterRoe-cost)/(cost-terminal)*last.factor;
  const explicitPV=forecast.reduce((sum,y)=>sum+y.pv,0);
  const value=book+explicitPV+laterPV;
  return {forecast,closing,explicitPV,laterPV,value,perShare:shares==null||value<0?null:value*1000/shares};
}

// Rows change the cost of equity by one point. Columns change the later return by one point.
export function bankSensitivity(inputs){
  const offsets=[-2,-1,0,1,2], returns=offsets.map(n=>Number((inputs.laterRoe+n).toFixed(6)));
  return {returns,rows:offsets.map(n=>{
    const cost=inputs.cost+n;
    return {cost,values:returns.map(laterRoe=>{try{return excessReturns({...inputs,cost,laterRoe}).value;}catch{return null;}})};
  })};
}

export function bankCSV(company,inputs,row){
  const m=excessReturns(inputs), grid=bankSensitivity(inputs), page=p=>company.interim.url+'#page='+p;
  const filed=row?[
    ['Total equity in filing',row.equity.value,page(row.equity.page)],['Minority interests in filing',row.minority.value,page(row.minority.page)],
    ...(row.since??[]).map(s=>[s.text,s.value,s.url]),
    ...row.profits.map(p=>['Shareholders profit '+p.period,p.value,p.page?page(p.page):'https://cafef.vn/']),
    ...row.books.map(b=>['Shareholders equity '+b.date,b.value]),[]]:[];
  return [
    [company.ticker,'Illustrative excess return model','VND billion unless specified'],...filed,
    ['Book equity',inputs.book],['Return on equity years 1-5 (%)',inputs.roe],['Return on equity after year 5 (%)',inputs.laterRoe],
    ['Book growth years 1-5 (%)',inputs.growthRate],['Cost of equity (%)',inputs.cost],['Growth after year 5 (%)',inputs.terminal],
    ['Year','Opening book','Profit','Required profit','Extra profit','Discount factor','Present value'],
    ...m.forecast.map(r=>[r.year,r.opening,r.profit,r.required,r.extra,r.factor,r.pv]),
    ['PV of extra profit years 1-5',m.explicitPV],['PV of extra profit after year 5',m.laterPV],['Equity value',m.value],
    ['Shares (millions)',inputs.shares],['Value per share (VND)',m.perShare],['Share price entered (VND)',inputs.price],[],
    [inputs.shares==null?'Equity value sensitivity':'Value per share sensitivity (VND)'],['Cost of equity (%) / return on equity after year 5 (%)',...grid.returns],
    ...grid.rows.map(r=>[r.cost,...r.values.map(v=>v==null||inputs.shares==null?v:v<0?null:v*1000/inputs.shares)])
  ].map(line=>line.map(csvCell).join(',')).join('\r\n');
}
