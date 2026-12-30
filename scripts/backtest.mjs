// Runs the DCF tab's own rules at four past dates and compares the results with later prices.
// The tests were fixed before any result was seen. Usage: node scripts/backtest.mjs [--json | --save]
// --save writes data/track-record.json, the short version shown in the DCF tab.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { discountedCashFlow } from '../src/finance.js';
import { assumptions, netClaims, yearlyGrowth } from '../src/valuation.js';

const mean=list=>list.reduce((a,b)=>a+b,0)/list.length;
const median=list=>{const s=[...list].sort((a,b)=>a-b), m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2;};
// Average ranks, so companies with the same score share a place.
const ranks=list=>list.map(v=>list.filter(x=>x<v).length+(list.filter(x=>x===v).length+1)/2);
export function correlation(a,b){
  const x=ranks(a), y=ranks(b), mx=mean(x), my=mean(y);
  const cross=x.reduce((s,v,i)=>s+(v-mx)*(y[i]-my),0);
  return cross/Math.sqrt(x.reduce((s,v)=>s+(v-mx)**2,0)*y.reduce((s,v)=>s+(v-my)**2,0));
}

function price(inputs){
  // The site refuses a margin at or below zero, and shows no share value when claims exceed the business.
  try{return discountedCashFlow(inputs).perShare;}catch{return null;}
}

export function valuations(file){
  const years=Object.keys(file.dates), rows=[];
  for(const [ticker,company] of Object.entries(file.companies))for(const year of years){
    const test=company.tests[year]; if(!test)continue;
    const day=file.dates[year], [first,,last]=test.periods;
    const {inputs}=assumptions({...test,price:test.price*1000,recentSales:last.revenue,recentGrowth:yearlyGrowth(first.revenue,last.revenue,24)},
      {governmentYield:day.governmentYield,equityPremium:day.equityPremium,taxRate:20,longRunGrowth:3});
    const fixed={sales:last.revenue,growthRate:6,margin:8,wacc:11,terminal:3,claims:netClaims(test.bridge).claims,shares:test.shares};
    const next=years[years.indexOf(year)+1], later=next&&company.tests[next];
    const cap=test.price*test.shares, score=value=>value==null?-1:value/1000/test.price;
    rows.push({ticker,year,inputs,price:test.price*1000,value:price(inputs),fixedValue:price(fixed),
      model:score(price(inputs)),fixed:score(price(fixed)),earnings:test.profit>0?test.profit*1000/cap:-1,
      oneYear:later?((later.adjusted/test.adjusted)-file.dates[next].index/day.index)*100:null,
      toEnd:((company.adjustedEnd/test.adjusted)-file.indexEnd/day.index)*100});
  }
  return rows;
}

// Does a higher score go with a better later return? Shuffled returns show what luck alone gives.
export function signal(rows,score,horizon,shuffles=20000){
  const groups=Object.values(Object.groupBy(rows.filter(r=>r[horizon]!=null),r=>r.year));
  const correlations=groups.map(g=>correlation(g.map(r=>r[score]),g.map(r=>r[horizon])));
  const gaps=groups.map(g=>{
    // The cheaper half against the dearer half. A middle company, or a tie across the line, is left out.
    const cut=median(g.map(r=>r[score]));
    const cheap=g.filter(r=>r[score]>cut), dear=g.filter(r=>r[score]<cut);
    return mean(cheap.map(r=>r[horizon]))-mean(dear.map(r=>r[horizon]));
  });
  let seed=20261229; const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32;};
  const actual=mean(correlations); let beaten=0;
  const table=groups.map(g=>({x:ranks(g.map(r=>r[score])),y:ranks(g.map(r=>r[horizon]))})).map(({x,y})=>{
    const mx=mean(x), my=mean(y), spread=Math.sqrt(x.reduce((s,v)=>s+(v-mx)**2,0)*y.reduce((s,v)=>s+(v-my)**2,0));
    return {x:x.map(v=>(v-mx)/spread),y:y.map(v=>v-my)};
  });
  for(let n=0;n<shuffles;n++){
    let sum=0;
    for(const {x,y} of table){
      for(let i=y.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[y[i],y[j]]=[y[j],y[i]];}
      for(let i=0;i<x.length;i++)sum+=x[i]*y[i];
    }
    if(sum/table.length>=actual-1e-12)beaten++;
  }
  return {years:groups.map(g=>g[0].year),correlations,average:actual,luck:beaten/shuffles,gaps,gap:mean(gaps),pairs:groups.flat().length};
}

export function level(rows,key){
  const seen=rows.filter(r=>r[key]!=null), misses=seen.map(r=>Math.abs(r[key]/r.price-1)*100);
  return {priced:seen.length,refused:rows.length-seen.length,miss:median(misses),ratio:median(seen.map(r=>r[key]/r.price)),
    // Within a third both ways: neither figure is more than 1.5 times the other.
    close:seen.filter(r=>Math.max(r[key]/r.price,r.price/r[key])<=1.5).length};
}

// What the DCF tab shows: each past value beside that day's price, and what the price did afterwards.
export function trackRecord(file){
  const rows=valuations(file), all=level(rows,'value'), later=signal(rows,'model','oneYear'), round=v=>v==null?null:Math.round(v);
  const up=rows.filter(r=>r.model>1&&r.oneYear!=null);
  return {end:file.end,valuations:rows.length,miss:round(all.miss),close:all.close,correlation:Number(later.average.toFixed(2)),
    above:up.length,aboveBeat:up.filter(r=>r.oneYear>0).length,
    companies:Object.fromEntries(Object.entries(file.companies).map(([ticker,company])=>[ticker,rows.filter(r=>r.ticker===ticker).map(r=>{
      const index=(file.indexEnd/file.dates[r.year].index-1)*100, own=(company.adjustedEnd/company.tests[r.year].adjusted-1)*100;
      return {date:file.dates[r.year].date,value:round(r.value),price:round(r.price),change:round(own),index:round(index)};
    })]))};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const file=JSON.parse(await readFile(new URL('../data/backtest.json',import.meta.url),'utf8'));
  const rows=valuations(file), n=(v,d=0)=>v==null?'—':v.toFixed(d);
  if(process.argv.includes('--save')){await writeFile(new URL('../data/track-record.json',import.meta.url),JSON.stringify(trackRecord(file))+'\n');console.log('Saved data/track-record.json.');process.exit();}
  if(process.argv.includes('--json')){console.log(JSON.stringify(rows));process.exit();}
  for(const r of rows)console.log(r.ticker.padEnd(4),r.year,`price ${n(r.price)}`.padEnd(14),`value ${n(r.value)}`.padEnd(14),
    `ratio ${r.value==null?'below zero':n(r.value/r.price,2)}`.padEnd(17),`next year ${n(r.oneYear)}`.padEnd(15),`to end ${n(r.toEnd)}`.padEnd(12),
    `g ${r.inputs.growthRate} m ${r.inputs.margin}/${r.inputs.terminalMargin} w ${r.inputs.wacc}`);
  console.log('\nHow close was the value to the price that day?');
  for(const year of [...Object.keys(file.dates),'all']){
    const g=year==='all'?rows:rows.filter(r=>r.year===year), a=level(g,'value'), b=level(g,'fixedValue');
    console.log(year,`rules: typical miss ${n(a.miss)}%, typical ratio ${n(a.ratio,2)}, ${a.close} of ${g.length} close, ${a.refused} below zero`,
      `| old fixed: ${n(b.miss)}%, ${n(b.ratio,2)}, ${b.close} close, ${b.refused} below zero`);
  }
  console.log('\nDid cheaper stocks do better afterwards? Points above or below the VN-Index.');
  for(const horizon of ['oneYear','toEnd'])for(const score of ['model','fixed','earnings']){
    const s=signal(rows,score,horizon);
    console.log(horizon.padEnd(8),score.padEnd(9),`correlation ${n(s.average,2)} [${s.correlations.map(c=>n(c,2)).join(', ')}]`,
      `luck does as well ${n(s.luck*100)}%`,`| cheap minus dear ${n(s.gap)} [${s.gaps.map(g=>n(g)).join(', ')}]`,`(${s.pairs} pairs)`);
  }
  for(const horizon of ['oneYear','toEnd']){
    const g=rows.filter(r=>r[horizon]!=null), up=g.filter(r=>r.model>1), down=g.filter(r=>r.model<=1);
    const beat=list=>`${list.filter(r=>r[horizon]>0).length} of ${list.length}`;
    const beatPeers=list=>`${list.filter(r=>r[horizon]>median(g.filter(x=>x.year===r.year).map(x=>x[horizon]))).length} of ${list.length}`;
    console.log(horizon,`value above price: beat the index ${beat(up)}, beat the middle company ${beatPeers(up)}`,
      `| value below price: index ${beat(down)}, middle ${beatPeers(down)}`);
  }
}
