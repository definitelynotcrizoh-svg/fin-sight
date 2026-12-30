import test,{afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {plainDCF,plainBank} from '../src/plain.js';
import {setLanguage,tell} from '../src/language.js';
import {startingPoint} from '../src/valuation.js';
import {bankStart,excessReturns} from '../src/banks.js';
import {discountedCashFlow} from '../src/finance.js';
afterEach(()=>setLanguage('vi'));
const json=name=>JSON.parse(readFileSync(new URL('../data/'+name,import.meta.url),'utf8'));
const {companies}=json('financials.json'), valuation=json('valuation.json'), banks=json('banks.json');
const sentence=c=>{
  const bank=banks.companies[c.ticker];
  if(bank){const {inputs}=bankStart(bank,valuation.market);return plainBank(c.ticker,inputs,excessReturns(inputs));}
  const {inputs}=startingPoint(c,valuation.companies[c.ticker],valuation.market);return plainDCF(tell(c.name),inputs,discountedCashFlow(inputs));
};
test('all 30 companies get a complete sentence in both languages',()=>{
  for(const language of ['vi','en']){
    setLanguage(language);
    for(const c of companies){
      const text=sentence(c);if(process.env.SHOW)console.log(c.ticker,text);
      assert.ok(text.includes(banks.companies[c.ticker]?c.ticker:tell(c.name)),c.ticker);assert.match(text,/\.$/);assert.ok(text.length<190,c.ticker);
      assert.doesNotMatch(text,/undefined|NaN|null|Infinity|-\d/,c.ticker);
    }
  }
});
test('the sentence repeats the numbers in the model',()=>{
  setLanguage('en');const at=t=>sentence(companies.find(c=>c.ticker===t));
  assert.match(at('VNM'),/grow 5\.5% a year and every 100 đồng of sales leaves 12\.2 đồng in cash, each Vinamilk share is worth about 82,900 đồng\.$/);
  assert.match(at('ACB'),/every 100 đồng of equity earns 18\.8 đồng a year .*each ACB share is worth about 31,500 đồng/);
  for(const t of ['VIC','VJC'])assert.match(at(t),/no value left for shareholders/);
});
test('unusual inputs still read correctly',()=>{
  setLanguage('en');
  const base={sales:1000,growthRate:-2,margin:10,wacc:10,terminal:3};
  assert.match(plainDCF('Test',base,discountedCashFlow(base)),/fall 2% a year.*whole business is worth/);
  assert.match(plainDCF('Test',{...base,growthRate:0},discountedCashFlow({...base,growthRate:0})),/stay flat/);
  const bank={book:100,roe:12,laterRoe:12,growthRate:5,cost:12,terminal:3,shares:null};
  assert.match(plainBank('Test',bank,excessReturns(bank)),/earns 12 đồng a year .*equity is worth about 100 billion đồng/);
  const weak={...bank,roe:-5};
  assert.match(plainBank('Test',weak,excessReturns(weak)),/loses 5 đồng a year/);
  const poor={...bank,roe:-60,laterRoe:-60,shares:10};
  assert.match(plainBank('Test',poor,excessReturns(poor)),/no value left/);
});
