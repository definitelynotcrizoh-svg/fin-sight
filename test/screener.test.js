import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { valuationBoard } from '../src/board.js';
import { cleanScreen, passes, screenCriteria, screenCSV, screenExamples, screenMatches, screenRows, screenStops, sortScreen } from '../src/screener.js';
const load=async name=>JSON.parse(await readFile(new URL(`../data/${name}.json`,import.meta.url),'utf8'));
const [data,valuation,banks,profits]=await Promise.all(['financials','valuation','banks','profits'].map(load));
const rows=screenRows(data.companies,valuation,banks,profits,valuationBoard(data.companies,valuation,banks));
const get=t=>rows.find(r=>r.ticker===t);
test('every VN30 company has a row and the figures match a hand calculation',()=>{
  assert.equal(rows.length,30);
  const v=get('VNM');
  assert.equal(v.profit,9410+8560-6570);
  assert.ok(Math.abs(v.pe-54900*2089.955/1000/11400)<1e-9);
  assert.ok(Math.abs(get('VCB').pb-44500*8355.675/1000/253669)<1e-9);
});
test('profits agree with the filings already in the library',()=>{
  for(const c of data.companies){
    const p=profits.companies[c.ticker], line=c.interim.lines.netProfit, bank=banks.companies[c.ticker];
    if(bank){assert.equal(p.year,bank.profits[1].value,c.ticker);assert.equal(p.now,bank.profits[2].value,c.ticker);}
    // Outside shareholders take part of the total, or carry part of a small loss.
    for(const [own,total] of [[p.now,line.value],[p.before,line.prior]])assert.ok(own>total*.58&&own<total*1.01,`${c.ticker} ${own} ${total}`);
  }
});
test('a criterion that does not apply leaves the company out',()=>{
  assert.equal(get('VCB').debt,null);
  assert.equal(passes(null,[null,null]),false);
  assert.ok(screenMatches(rows,{rules:{debt:[null,null]}}).every(r=>!banks.companies[r.ticker]));
});
test('limits include their own value and combine',()=>{
  assert.ok(passes(12,[12,12]));
  const found=screenMatches(rows,{rules:{pe:[null,12],roe:[15,null]}});
  assert.ok(found.length&&found.every(r=>r.pe<=12&&r.roe>=15));
  assert.equal(found.length,rows.filter(r=>r.pe<=12&&r.roe>=15).length);
  assert.ok(screenMatches(rows,{sectors:['Banking']}).every(r=>r.sector==='Banking'));
});
test('slider ends hold every company, and each example finds some',()=>{
  for(const c of screenCriteria()){
    const stops=screenStops(rows,c), known=rows.map(r=>r[c.key]).filter(x=>x!=null);
    assert.ok(stops[0]<=Math.min(...known)&&stops.at(-1)>=Math.max(...known),c.key);
    assert.ok(stops.every((x,i)=>!i||x>stops[i-1]),c.key);
  }
  for(const s of screenExamples()){const n=screenMatches(rows,s).length;assert.ok(n>0&&n<30,s.key+n);}
});
test('missing figures sort last both ways, and saved filters are cleaned',()=>{
  assert.equal(sortScreen(rows,'debt',true).at(-1).debt,null);
  assert.equal(sortScreen(rows,'debt',false).at(-1).debt,null);
  assert.deepEqual(cleanScreen({sectors:['Banking','<b>'],rules:{pe:['x',9],bad:[1,2]}},['Banking']),{sectors:['Banking'],rules:{pe:[null,9]}});
  assert.deepEqual(cleanScreen(null,[]),{sectors:[],rules:{}});
});
test('the export has one line per company',()=>assert.equal(screenCSV(rows,'2026-12-29').split('\r\n').length,31));
