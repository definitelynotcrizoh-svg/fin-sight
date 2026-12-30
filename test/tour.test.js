import test,{afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {tourSteps} from '../src/tour.js';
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
  for(const [selector] of tourSteps().slice(1).map(s=>s.at)){
    const key=selector.match(/#(\w+)/)[1];
    assert.ok(selector.startsWith('.rail')?new RegExp(`\\b${key}:'`).test(menu):app.includes(`id="${key}"`),selector);
  }
});
