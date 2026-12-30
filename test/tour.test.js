import test,{afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {modelStops,tourSteps} from '../src/tour.js';
import {startingPoint} from '../src/valuation.js';
import {bankStart,excessReturns} from '../src/banks.js';
import {discountedCashFlow} from '../src/finance.js';
import {setLanguage} from '../src/language.js';
afterEach(()=>setLanguage('vi'));
const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');

test('the tour has a welcome and four stops, written in both languages',()=>{
  setLanguage('vi');const vi=tourSteps();setLanguage('en');const en=tourSteps();
  assert.equal(vi.length,5);assert.equal(vi[0].at,undefined);
  vi.forEach((step,i)=>{for(const key of ['title','text']){assert.ok(step[key]);assert.notEqual(step[key],en[i][key]);}});
});
test('every stop points at something the terminal draws',()=>{
  const menu=app.match(/const side = \{(.*)\};/)[1];
  for(const selector of tourSteps().slice(1).map(s=>s.at)){
    const key=selector.match(/#(\w+)/)[1];
    assert.ok(selector.startsWith('.rail')?new RegExp(`\\b${key}:'`).test(menu):app.includes(`id="${key}"`),selector);
  }
});
test('the slider tour has four stops in both languages, each on a real part of the page',()=>{
  setLanguage('vi');const vi=modelStops();setLanguage('en');const en=modelStops();
  assert.equal(vi.length,4);
  vi.forEach((step,i)=>{assert.ok(step.at);for(const key of ['title','text'])assert.notEqual(step[key],en[i][key]);});
  for(const part of ['class="dcf-field"','data-dcf-range="${key}"','class="dcf-heads"','class="heat"','data-dcf-reset'])assert.ok(app.split(part).length>2,part);
});
test('a higher rate lowers the value for every company, as the first stop says',()=>{
  const json=name=>JSON.parse(readFileSync(new URL('../data/'+name,import.meta.url),'utf8'));
  const {companies}=json('financials.json'), valuation=json('valuation.json'), banks=json('banks.json');
  for(const c of companies){
    const bank=banks.companies[c.ticker], start=(bank?bankStart(bank,valuation.market):startingPoint(c,valuation.companies[c.ticker],valuation.market)).inputs;
    const value=change=>bank?excessReturns({...start,cost:start.cost+change}).perShare:discountedCashFlow({...start,wacc:start.wacc+change}).enterprise;
    assert.ok(value(1)<value(0)&&value(0)<value(-1),c.ticker);
  }
});
