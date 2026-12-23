import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {discountedCashFlow,sensitivity,valuationCSV} from '../src/finance.js';
const input={sales:1000,growthRate:0,margin:10,wacc:10,terminal:0};
const calc=overrides=>discountedCashFlow({...input,...overrides});
const close=(n,target)=>assert.ok(Math.abs(n-target)<1e-7);

test('constant perpetuity is worth FCFF divided by WACC',()=>{
  const m=calc({});
  close(m.enterprise,1000);
  close(m.terminalPV,1000/1.1**5);
  close(m.forecast[0].pv,100/1.1);
  assert.equal(m.equity,null);
  assert.equal(m.perShare,null);
});
test('growth applies after the first forecast and terminal growth begins after year five',()=>{
  const m=calc({growthRate:5,terminal:5});
  close(m.enterprise,2000);
  close(m.forecast[4].revenue,1000*1.05**4);
  close(m.terminalValue,100*1.05**5/0.05);
});
test('equity bridge handles net cash, VND scales and negative residuals',()=>{
  close(calc({claims:200,shares:80}).perShare,10000);
  close(calc({claims:-200}).equity,1200);
  assert.equal(calc({claims:1500,shares:40}).perShare,null);
});
test('invalid models are rejected and undefined grid entries left blank',()=>{
  for(const changes of [{wacc:0},{wacc:2,terminal:2},{terminal:12},{sales:null},{margin:-1},
    {growthRate:-100},{shares:200},{shares:0,claims:0},{claims:NaN}])assert.throws(()=>calc(changes));
  const grid=sensitivity({...input,wacc:4,terminal:3});
  assert.equal(grid.rows[0].values[4],null);
  close(grid.rows[2].values[2],calc({wacc:4,terminal:3}).enterprise);
  assert.ok(grid.rows[4].values[2]<grid.rows[2].values[2]);
  assert.ok(grid.rows[2].values[1]<grid.rows[2].values[2]);
});
test('all eligible VN30 filings support a sourced forecast and export',()=>{
  const data=JSON.parse(readFileSync(new URL('../data/financials.json',import.meta.url)));
  const list=data.companies.filter(c=>c.interim.kind==='corporate');
  assert.equal(list.length,15);
  for(const c of list){
    const csv=valuationCSV(c,{...input,sales:c.interim.lines.revenue.value*4/3});
    assert.ok(csv.includes(c.interim.url+'#page='+c.interim.lines.revenue.page));
    assert.ok(csv.includes('Sep 2031')&&csv.includes('WACC (%) / terminal growth'));
    assert.doesNotMatch(csv,/undefined|NaN|Infinity/);
  }
});
