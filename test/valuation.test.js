import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {discountedCashFlow,valuationCSV} from '../src/finance.js';
import {netClaims,startingPoint} from '../src/valuation.js';
const load=name=>JSON.parse(readFileSync(new URL('../data/'+name,import.meta.url)));
const data=load('financials.json'), {companies,market}=load('valuation.json');
const issuers=data.companies.filter(c=>c.interim.kind==='corporate');
const near=(a,b,gap=1e-6)=>assert.ok(Math.abs(a-b)<=gap,`${a} is not close to ${b}`);

test('every company with a DCF has a valuation record that agrees with its filing',()=>{
  assert.deepEqual(Object.keys(companies).sort(),issuers.map(c=>c.ticker).sort());
  for(const c of issuers){
    const row=companies[c.ticker], lines=c.interim.lines, claims=netClaims(row.bridge);
    near(row.bridge.cash.value,lines.cash.value,1);
    assert.ok(claims.debt<lines.liabilities.value,c.ticker+' debt');
    assert.ok(claims.cash+claims.investments<lines.assets.value,c.ticker+' cash and investments');
    assert.ok(claims.minority<lines.equity.value,c.ticker+' minority interests');
    for(const part of [...Object.values(row.bridge),row.shares])assert.ok(Number.isInteger(part.page)&&part.page>0,c.ticker);
    const latest=row.periods.at(-1);
    assert.equal(latest.period,'9M 2026');
    for(const [mine,theirs] of [['revenue','revenue'],['gross','grossProfit'],['operatingCash','operatingCashFlow'],['capex','capex']])
      near(latest[mine],lines[theirs].value,1);
    for(const p of row.periods.filter(p=>p.period.startsWith('FY'))){
      const year=c.financials.find(f=>f.year===Number(p.period.slice(3)));
      if(year)assert.deepEqual([p.revenue,p.gross,p.capex,p.operatingCash],[year.revenue,year.grossProfit,year.capex,year.operatingCashFlow]);
    }
  }
});

test('claims subtract cash and investments, and add debt and minority interests',()=>{
  const v=value=>({value});
  const c=netClaims({shortDebt:v(60),longDebt:v(40),cash:v(10),deposits:v(20),minority:v(5),investments:v(15)});
  assert.deepEqual([c.debt,c.cash,c.netDebt,c.claims],[100,30,70,60]);
});

// Worked by hand from the Vinamilk figures in data/valuation.json.
test('Vinamilk follows the published rules step by step',()=>{
  const row=companies.VNM, c=issuers.find(c=>c.ticker==='VNM');
  const {inputs,basis}=startingPoint(c,row,market);
  const [y24,y25,m26]=row.periods, sales=y25.revenue+m26.revenue-c.interim.lines.revenue.prior;
  near(basis.recentSales,sales);
  near(basis.recentGrowth,((sales/y24.revenue)**(12/21)-1)*100);
  assert.equal(inputs.growthRate,Math.round((basis.recentGrowth+3)/2*2)/2);
  const profit=[y24,y25,m26].reduce((s,p)=>s+p.gross-p.selling-p.admin,0), sold=y24.revenue+y25.revenue+m26.revenue;
  near(basis.afterTax,profit/sold*80);
  near(inputs.margin,basis.afterTax*(1-inputs.growthRate/basis.returns),.0501);
  assert.equal(inputs.sales,Math.round(sales*(1+inputs.growthRate/100)));
  assert.equal(inputs.claims,netClaims(row.bridge).claims);
});

test('starting assumptions are valid for every company and ignore the share price except as a weight',()=>{
  for(const c of issuers){
    const row=companies[c.ticker], {inputs}=startingPoint(c,row,market);
    const m=discountedCashFlow(inputs);
    assert.ok(m.enterprise>0&&Number.isFinite(m.equity),c.ticker);
    assert.ok(inputs.growthRate>=3&&inputs.growthRate<=9&&inputs.terminal===3&&inputs.wacc>=8,c.ticker);
    if(m.equity>=0)near(m.perShare*inputs.shares/1000,m.enterprise-inputs.claims);
    else assert.equal(m.perShare,null);
    const dearer=startingPoint(c,{...row,price:row.price*2},market).inputs;
    for(const key of ['sales','growthRate','margin','terminalMargin','claims'])assert.equal(dearer[key],inputs[key]);
    assert.doesNotMatch(valuationCSV(c,inputs,row),/undefined|NaN|Infinity/);
  }
});

test('a separate later-year margin changes only the terminal value',()=>{
  const base={sales:1000,growthRate:0,margin:10,wacc:10,terminal:0};
  const plain=discountedCashFlow(base), higher=discountedCashFlow({...base,terminalMargin:20});
  assert.equal(plain.enterprise,discountedCashFlow({...base,terminalMargin:10}).enterprise);
  near(higher.explicitPV,plain.explicitPV);
  near(higher.terminalPV,2*plain.terminalPV);
  assert.throws(()=>discountedCashFlow({...base,terminalMargin:0}));
});
