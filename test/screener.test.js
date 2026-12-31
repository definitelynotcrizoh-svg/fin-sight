import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { valuationBoard } from '../src/board.js';
import { cleanScreen, cleanTyped, passes, readPrice, screenCriteria, screenCSV, screenExamples, screenMatches, screenRows, screenStops, sortScreen } from '../src/screener.js';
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

test('prices are read however people write them',()=>{
  for(const text of ['54.9','54,9','54.90','54.900','54,900','54900',' 54 900 ','54.900đ'])assert.equal(readPrice(text),54900,text);
  assert.equal(readPrice('244'),244000);assert.equal(readPrice('9.32'),9320);assert.equal(readPrice('9320'),9320);
  assert.equal(readPrice('122.8'),122800);assert.equal(readPrice('1.250.000'),1250000);
  for(const text of ['','abc','-5','0','1.2.3','5e3','99999999','<b>'])assert.equal(readPrice(text),null,text);
});
test('a typed price changes only the figures that depend on it',()=>{
  const board=valuationBoard(data.companies,valuation,banks);
  const typed=screenRows(data.companies,valuation,banks,profits,board,{VNM:[60000,'2027-01-05']}), before=get('VNM'), after=typed.find(r=>r.ticker==='VNM');
  for(const key of ['pe','pb','cap'])assert.ok(Math.abs(after[key]/before[key]-60000/54900)<1e-9,key);
  assert.ok(Math.abs((100+after.gap)*60000-(100+before.gap)*54900)<1e-6);
  for(const key of ['roe','profit','netMargin','debt','profitGrowth'])assert.equal(after[key],before[key]);
  assert.deepEqual(typed.filter(r=>r.ticker!=='VNM'),rows.filter(r=>r.ticker!=='VNM'));
  assert.match(screenCSV([after],'2026-12-29'),/2027-01-05","Typed by you"/);
});
test('without typed prices the gap equals the Valuations page',()=>{
  for(const b of valuationBoard(data.companies,valuation,banks))b.gap==null?assert.equal(get(b.ticker).gap,null):assert.ok(Math.abs(get(b.ticker).gap-b.gap)<1e-9,b.ticker);
});
test('stored prices are cleaned, and ones older than the saved prices are dropped',()=>{
  assert.deepEqual(cleanTyped({VNM:[60000,'2027-01-05'],FPT:[1,'2027-01-05'],HPG:[20000,'2026-12-01'],XXX:[5000,'2027-01-05'],VCB:'<b>'},['VNM','FPT','HPG','VCB'],'2026-12-29'),{VNM:[60000,'2027-01-05']});
  assert.deepEqual(cleanTyped(null,[],''),{});
});
