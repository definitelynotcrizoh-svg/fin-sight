import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateDataset, interimRows, interimCSV, INCOME } from '../src/finance.js';

const data=JSON.parse(await readFile(new URL('../data/financials.json',import.meta.url),'utf8'));
const byTicker=t=>data.companies.find(c=>c.ticker===t);

test('September data matches the July 2026 HOSE VN30 list',()=>{
  validateDataset(data);
  const tickers='ACB BID BSR CTG FPT GAS GVR HDB HPG LPB MBB MCH MSN MWG SAB SHB SSB SSI STB TCB TCX VCB VHM VIB VIC VJC VNM VPB VPL VRE';
  assert.equal(data.companies.map(c=>c.ticker).sort().join(' '),tickers);
  assert.deepEqual(data.companies.filter(c=>c.interim.scope==='issuer').map(c=>c.ticker),['LPB','TCX']);
  assert.equal(new Set(data.companies.map(c=>c.interim.url)).size,30);
  assert.deepEqual(data.companies.filter(c=>c.financials.length).map(c=>c.ticker),['FPT','VNM','HPG']);
});

test('all companies have comparative Q3 earnings, nine-month flows and reconciled balances',()=>{
  for(const c of data.companies){
    const [r,p]=interimRows(c);
    const [q,prevQ]=interimRows(c,true);
    for(const k of INCOME[c.interim.kind])
      for(const entry of [r,p,q,prevQ])assert.ok(Number.isFinite(entry[k]),c.ticker+' '+k);
    for(const entry of [r,p]){
      assert.ok(Math.abs(entry.assets-entry.liabilities-entry.equity)<=2,c.ticker);
      assert.ok(Math.abs(entry.cashChange-entry.operatingCashFlow-entry.investing-entry.financing)<=2,c.ticker);
    }
    assert.equal(q.assets,undefined);
    assert.equal(q.operatingCashFlow,undefined);
    assert.equal(q.roe,null);
    assert.equal(p.roa,null);
    assert.equal(r.roe,r.netProfit/((r.equity+p.equity)/2));
    assert.equal(r.profitGrowth,(r.netProfit-p.netProfit)/p.netProfit);
  }
});

test('banks and brokers use their own filing lines',()=>{
  const [r]=interimRows(byTicker('VCB'));
  assert.deepEqual([r.netInterest,r.netProfit,r.assets],[57179,33054,2682409]);
  assert.equal(interimRows(byTicker('VCB'),true)[0].netProfit,9041);
  assert.equal(r.revenue,undefined);
  assert.equal(r.netMargin,null);
  assert.equal(r.workingCapital,null);
  assert.ok(byTicker('BID').interim.lines.liabilities.derived);
  const [broker]=interimRows(byTicker('TCX'));
  assert.equal(broker.tradingRevenue,10062);
  assert.equal(broker.grossMargin,null);
});

test('FPT uses figures as filed and compares like reporting periods',()=>{
  const [r,p]=interimRows(byTicker('FPT'));
  assert.deepEqual([r.revenue,p.revenue,r.netProfit,p.netProfit,p.assets],[40023,49887,7776,8237,88142]);
  assert.equal(r.revenueGrowth,(40023-49887)/49887);
  assert.equal(r.freeCashFlow,r.operatingCashFlow-2029);
  assert.equal(interimRows(byTicker('FPT'),true)[0].netProfit,2729);
});

test('interim export separates date, quarter, year-to-date and computed fields',()=>{
  const csv=interimCSV([byTicker('VCB'),byTicker('BID')]);
  assert.ok(csv.includes('"assets","2026-09-30","2682409","2025-12-31","2442324"'));
  assert.ok(csv.includes('"netProfit","Q3 2026","9041","Q3 2025","9026"'));
  assert.ok(csv.includes('"netProfit","9M 2026","33054","9M 2025","26565"'));
  assert.ok(csv.includes('"fraction","roe","9M 2026"'));
  assert.ok(csv.includes('#page=20'));
  assert.ok(csv.includes('Assets less equity'));
  assert.ok(!/NaN|Infinity|undefined|"FPT"/.test(csv));
});

test('invalid comparative amounts and unsafe interim links fail import',()=>{
  for(const corrupt of [
    r=>r.lines.assets.prior+=100,
    r=>r.lines.investing.value+=20,
    r=>r.lines.grossProfit.q3Prior-=40,
    r=>r.lines.revenue.page=0,
    r=>delete r.lines.netProfit.q3,
    r=>r.lines.netProfit.derived=true,
    r=>r.url='javascript:alert(1)',
    r=>r.kind='other'
  ]){
    const sample=structuredClone(data);
    corrupt(sample.companies[0].interim);
    assert.throws(()=>validateDataset(sample));
  }
});

test('annual-only version 1 JSON remains importable',()=>{
  const company=structuredClone(byTicker('FPT'));
  delete company.interim;
  const legacy={schemaVersion:1,unit:'VND billion',accountingBasis:'VAS',scope:'consolidated',period:'annual',companies:[company]};
  assert.equal(validateDataset(legacy),legacy);
  legacy.companies.push(byTicker('VCB'));
  assert.throws(()=>validateDataset(legacy));
});
