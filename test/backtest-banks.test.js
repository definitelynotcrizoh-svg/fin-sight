import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { level, signal } from '../scripts/backtest.mjs';
import { bankRecord, bankValuations } from '../scripts/backtest-banks.mjs';
const read=async name=>JSON.parse(await readFile(new URL('../data/'+name,import.meta.url),'utf8'));
const file=await read('bank-backtest.json'), rows=bankValuations(file);

test('three full years are read as 36 months, not 33',()=>{
  // Techcombank, April 2023: average profit of 16,842 over average equity of 85,125.
  const tcb=rows.find(r=>r.ticker==='TCB'&&r.year==='2023'), {profits,books}=file.companies.TCB.tests['2023'];
  const roe=profits.reduce((s,p)=>s+p.value,0)/3/(books.reduce((s,b)=>s+b,0)/4)*100;
  assert.ok(Math.abs(tcb.inputs.roe-roe)<=.051);
});
test('past inputs come from the same dates and markets as the DCF backtest',async()=>{
  const dcf=await read('backtest.json');
  assert.deepEqual([file.dates,file.end,file.indexEnd],[dcf.dates,dcf.end,dcf.indexEnd]);
  for(const r of rows){
    assert.ok(r.price>5000&&r.price<1e6,`${r.ticker} ${r.year} ${r.price}`);
    // A wrong share count shows up as equity far above or below the price.
    assert.ok(r.book>.3&&r.book<1.3,`${r.ticker} ${r.year} ${r.book}`);
    assert.deepEqual(file.companies[r.ticker].tests[r.year].profits.map(p=>p.period),[3,2,1].map(n=>`FY ${r.year-n}`));
  }
});
test('the published bank findings match the data',async()=>{
  const all=level(rows,'value'), next=signal(rows,'model','oneYear'), book=signal(rows,'book','oneYear');
  assert.deepEqual([rows.length,Math.round(all.miss),all.close,next.pairs,next.average.toFixed(2),book.average.toFixed(2)],[57,35,36,42,'0.47','0.46']);
  assert.deepEqual(await read('bank-record.json'),bankRecord(file));
});
