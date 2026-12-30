import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { correlation, level, signal, trackRecord, valuations } from '../scripts/backtest.mjs';
const read=async name=>JSON.parse(await readFile(new URL('../data/'+name,import.meta.url),'utf8'));
const file=await read('backtest.json'), rows=valuations(file);

test('past prices reach the model in đồng, so debt and equity are weighed on one scale',()=>{
  // In thousands of đồng, equity looks a thousand times smaller and every WACC falls towards the cost of debt.
  const vnm=rows.find(r=>r.ticker==='VNM'&&r.year==='2023');
  assert.equal(Math.round(vnm.value),49864);
  for(const r of rows)assert.ok(r.price>5000&&r.price<1e6,`${r.ticker} ${r.year} ${r.price}`);
});
test('rank correlation is 1, −1 and tolerant of ties',()=>{
  assert.ok(Math.abs(correlation([1,2,3],[10,20,90])-1)<1e-12);
  assert.ok(Math.abs(correlation([1,2,3],[3,2,1])+1)<1e-12);
  assert.ok(Math.abs(correlation([1,1,2,3],[1,1,2,3])-1)<1e-12);
});
test('the published findings match the data',async()=>{
  const all=level(rows,'value'), next=signal(rows,'model','oneYear');
  assert.deepEqual([rows.length,Math.round(all.miss),all.close,all.refused,next.pairs,next.average.toFixed(2)],[57,43,20,11,42,'0.13']);
  assert.deepEqual(await read('track-record.json'),trackRecord(file));
});
