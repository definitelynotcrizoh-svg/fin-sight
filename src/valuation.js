// Starting assumptions for the DCF tab. Every company goes through the same rules, and every
// input comes from data/valuation.json, which records the filing page behind each figure.
// Money is in VND billion, shares in millions, rates in percent.
const total=(rows,pick)=>rows.reduce((sum,row)=>sum+pick(row),0);
const within=(value,low,high)=>Math.min(high,Math.max(low,value));
const toStep=(value,step)=>Number((Math.round(value/step)*step).toFixed(6));
const monthsIn=period=>period.period.startsWith('9M')?9:12;

// Debt and minority holders rank ahead of shareholders. Cash and investments belong to them.
export function netClaims(bridge){
  const v=key=>bridge[key].value;
  const debt=v('shortDebt')+v('longDebt'), cash=v('cash')+v('deposits');
  return {debt,cash,netDebt:debt-cash,minority:v('minority'),investments:v('investments'),
    claims:debt-cash+v('minority')-v('investments')};
}

// Gathers one company's record at the latest filing and hands it to the rules.
export function startingPoint(company,row,market){
  const {revenue,equity}=company.interim.lines, year=name=>row.periods.find(p=>p.period===name);
  const last=year('FY 2025'), first=year('FY 2024');
  // Sales in the last 12 months: the full year, plus this year's nine months, less last year's.
  const recentSales=last?last.revenue+revenue.value-revenue.prior:revenue.value*4/3;
  const recentGrowth=row.notes?.growth?.[0]??(first
    ?yearlyGrowth(first.revenue,recentSales,21)
    :yearlyGrowth(revenue.prior,revenue.value,12));
  return assumptions({...row,recentSales,recentGrowth,equity:equity.value,shares:row.shares.value},market);
}
export function yearlyGrowth(before,after,months){return ((after/before)**(12/months)-1)*100;}

// The rules themselves. They work for any reporting date, which is what lets them be backtested.
export function assumptions({periods,recentSales,recentGrowth,equity,bridge:balances,shares,price,beta:industryRisk},market){
  const months=total(periods,monthsIn), sold=total(periods,p=>p.revenue);
  const tax=market.taxRate/100, longRun=market.longRunGrowth;

  // Sales: the last 12 months, or the average year when the last 12 months are far above it.
  const averageSales=sold/months*12;
  const uneven=recentSales>averageSales*1.5;
  const baseSales=uneven?averageSales:recentSales;

  // Growth: halfway between recent growth (3% to 15%) and the long-run rate.
  const growthRate=toStep((within(recentGrowth,longRun,15)+longRun)/2,.5);

  // Margin: operating profit after tax, less the share of it that growth has to be paid for with.
  const operating=total(periods,p=>p.gross-p.selling-p.admin)/sold*100;
  const afterTax=operating*(1-tax);
  const bridge=netClaims(balances);
  const invested=equity+bridge.debt-bridge.cash-bridge.investments;
  const returns=afterTax*baseSales/invested;
  const reinvested=growth=>within(growth/returns,0,.8);
  const margin=toStep(afterTax*(1-reinvested(growthRate)),.1);
  const terminalMargin=toStep(afterTax*(1-reinvested(longRun)),.1);

  // Cost of capital: industry risk, adjusted for this company's own borrowing.
  const marketCap=price*shares/1000, leverage=bridge.debt/marketCap;
  const geared=industryRisk*(1+(1-tax)*leverage), beta=1/3+geared*2/3;
  const equityCost=market.governmentYield+beta*market.equityPremium;
  const interest=periods.at(-1).interest*12/monthsIn(periods.at(-1));
  const debtCost=bridge.debt?within(interest/bridge.debt*100,market.governmentYield,12)*(1-tax):0;
  const equityShare=marketCap/(marketCap+bridge.debt);
  const wacc=toStep(equityCost*equityShare+debtCost*(1-equityShare),.5);

  // Profit is called uneven when its range is wider than the average margin itself.
  const margins=periods.map(p=>(p.gross-p.selling-p.admin)/p.revenue*100);
  const lowest=Math.min(...margins), highest=Math.max(...margins);
  const swings=highest-lowest>operating;

  // What the cash flow statements show for the same months, for comparison only.
  const actual=total(periods,p=>p.operatingCash-p.securities+p.capex+p.interest*(1-tax))/sold*100;

  return {
    inputs:{sales:Math.round(baseSales*(1+growthRate/100)),growthRate,margin,terminalMargin,wacc,terminal:longRun,
      claims:bridge.claims,shares},
    basis:{recentSales,averageSales,uneven,baseSales,recentGrowth,operating,lowest,highest,swings,afterTax,returns,actual,
      invested,marketCap,beta,equityCost,debtCost,equityShare,months,...bridge}
  };
}

// Past results give the starting values little to stand on.
export const cashGap=({inputs,basis})=>Math.abs(basis.actual-inputs.margin)>5;
export const shakyStart=start=>start.basis.uneven||start.basis.swings||cashGap(start);
