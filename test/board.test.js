import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {valuationBoard,sortBoard,boardCSV} from '../src/board.js';
const json=name=>JSON.parse(readFileSync(new URL('../data/'+name,import.meta.url),'utf8'));
const {companies}=json('financials.json'), valuation=json('valuation.json'), banks=json('banks.json');
const rows=valuationBoard(companies,valuation,banks), at=t=>rows.find(r=>r.ticker===t);

test('all 30 companies appear once, A to Z',()=>{
  assert.equal(rows.length,30);
  assert.deepEqual(rows.map(r=>r.ticker),companies.map(c=>c.ticker).sort());
  assert.equal(rows.filter(r=>r.model==='dcf').length,15);
});
test('values match the company pages',()=>{
  const expected={ACB:31502,BID:37379,CTG:51093,HDB:31586,LPB:34008,MBB:31877,SHB:28417,SSB:15273,SSI:12208,STB:40677,TCB:26062,
    TCX:15372,VCB:50978,VIB:20515,VPB:25381,VNM:82947,FPT:54318,BSR:38596};
  for(const [ticker,value] of Object.entries(expected))assert.equal(Math.round(at(ticker).value),value,ticker);
});
test('the gap is measured from the price, and no value means no gap',()=>{
  assert.ok(Math.abs(at('FPT').gap-(54318/45400-1)*100)<.01);
  assert.deepEqual(rows.filter(r=>r.value==null).map(r=>r.ticker),['VIC','VJC']);
  for(const r of rows){assert.ok(r.price>0);assert.equal(r.gap==null,r.value==null);}
});
test('companies without a value stay last in both directions',()=>{
  for(const up of [true,false])assert.deepEqual(sortBoard(rows,'gap',up).slice(-2).map(r=>r.ticker).sort(),['VIC','VJC']);
  assert.equal(sortBoard(rows,'ticker',false)[0].ticker,'VRE');
});
test('the export names the price date and keeps negative results readable',()=>{
  const lines=boardCSV(rows,valuation.priceDate).split('\r\n');
  assert.equal(lines.length,31);assert.match(lines[0],/2026-12-29/);
  assert.match(lines.find(l=>l.includes('VIC')),/Below zero/);
});
