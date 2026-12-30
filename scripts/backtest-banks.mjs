// Runs the bank rules at the same four past dates as the DCF backtest and compares the results with later prices.
// The tests were fixed before any result was seen. Usage: node scripts/backtest-banks.mjs [--save]
// --save writes data/bank-record.json, the short version shown in the Valuation tab.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { bankStart, excessReturns } from '../src/banks.js';
import { level, signal } from './backtest.mjs';

export function bankValuations(file){
  const years=Object.keys(file.dates), rows=[];
  for(const [ticker,company] of Object.entries(file.companies))for(const year of years){
    const test=company.tests[year]; if(!test)continue;
    const day=file.dates[year], v=value=>({value});
    const {inputs}=bankStart({...test,equity:v(test.books[3]),minority:v(0),books:test.books.map(v),since:[v(test.since)]},
      {governmentYield:day.governmentYield,equityPremium:day.equityPremium,longRunGrowth:3});
    const value=excessReturns(inputs).perShare, bookValue=inputs.book*1000/test.shares;
    const next=years[years.indexOf(year)+1], later=next&&company.tests[next];
    rows.push({ticker,year,inputs,price:test.price,value,bookValue,model:value==null?-1:value/test.price,book:bookValue/test.price,
      earnings:test.profits[2].value*1e3/(test.price*test.shares),
      oneYear:later?(later.adjusted/test.adjusted-file.dates[next].index/day.index)*100:null,
      toEnd:(company.adjustedEnd/test.adjusted-file.indexEnd/day.index)*100});
  }
  return rows;
}

export function bankRecord(file){
  const rows=bankValuations(file), all=level(rows,'value'), later=signal(rows,'model','oneYear');
  const known=rows.filter(r=>r.oneYear!=null), up=known.filter(r=>r.model>1), down=known.filter(r=>r.model<=1), beat=list=>list.filter(r=>r.oneYear>0).length;
  return {end:file.end,valuations:rows.length,miss:Math.round(all.miss),close:all.close,over:rows.filter(r=>r.model>1).length,
    correlation:Number(later.average.toFixed(2)),bookCorrelation:Number(signal(rows,'book','oneYear').average.toFixed(2)),above:up.length,aboveBeat:beat(up),below:down.length,belowBeat:beat(down),
    companies:Object.fromEntries(Object.entries(file.companies).map(([ticker,company])=>[ticker,rows.filter(r=>r.ticker===ticker).map(r=>({
      date:file.dates[r.year].date,value:r.value==null?null:Math.round(r.value),price:r.price,
      // Adding 0 turns a rounded −0 into 0.
      change:Math.round((company.adjustedEnd/company.tests[r.year].adjusted-1)*100)+0,index:Math.round((file.indexEnd/file.dates[r.year].index-1)*100)}))]))};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const file=JSON.parse(await readFile(new URL('../data/bank-backtest.json',import.meta.url),'utf8'));
  if(process.argv.includes('--save')){await writeFile(new URL('../data/bank-record.json',import.meta.url),JSON.stringify(bankRecord(file))+'\n');console.log('Saved data/bank-record.json.');process.exit();}
  const rows=bankValuations(file), n=(v,d=0)=>v==null?'—':v.toFixed(d);
  for(const r of rows)console.log(r.ticker.padEnd(4),r.year,`price ${r.price}`.padEnd(14),`value ${n(r.value)}`.padEnd(14),`ratio ${n(r.model,2)}`,`book ${n(r.book,2)}`,
    `next year ${n(r.oneYear)}`.padEnd(15),`to end ${n(r.toEnd)}`.padEnd(12),`roe ${r.inputs.roe}/${r.inputs.laterRoe} g ${r.inputs.growthRate} cost ${r.inputs.cost}`);
  console.log('\nHow close was the value to the price that day?');
  for(const year of [...Object.keys(file.dates),'all']){
    const g=year==='all'?rows:rows.filter(r=>r.year===year), a=level(g,'value'), b=level(g,'bookValue');
    console.log(year,`rules: typical miss ${n(a.miss)}%, typical ratio ${n(a.ratio,2)}, ${a.close} of ${g.length} close, ${g.filter(r=>r.model>1).length} above price`,`| equity alone: ${n(b.miss)}%, ${n(b.ratio,2)}, ${b.close} close`);
  }
  console.log('\nDid cheaper stocks do better afterwards? Points above or below the VN-Index.');
  for(const horizon of ['oneYear','toEnd']){
    for(const score of ['model','book','earnings']){
      const s=signal(rows,score,horizon);
      console.log(horizon.padEnd(8),score.padEnd(9),`correlation ${n(s.average,2)} [${s.correlations.map(c=>n(c,2)).join(', ')}]`,`luck does as well ${n(s.luck*100)}%`,`| cheap minus dear ${n(s.gap)} [${s.gaps.map(g=>n(g)).join(', ')}]`,`(${s.pairs} pairs)`);
    }
    const g=rows.filter(r=>r[horizon]!=null), beat=list=>`${list.filter(r=>r[horizon]>0).length} of ${list.length}`;
    console.log(horizon,`beat the index: value above price ${beat(g.filter(r=>r.model>1))}, value below price ${beat(g.filter(r=>r.model<=1))}`);
  }
}
