import test,{afterEach} from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { say, tell, when, words, setLanguage } from '../src/language.js';
const read=name=>readFile(new URL('../'+name,import.meta.url),'utf8');
afterEach(()=>setLanguage('vi'));

test('Vietnamese comes first and unknown languages are ignored',()=>{
  assert.equal(say('Price','Giá'),'Giá');assert.equal(setLanguage('fr'),'vi');
  assert.equal(setLanguage('en'),'en');assert.equal(say('Price','Giá'),'Price');assert.equal(tell('Net profit'),'Net profit');
});
test('period names follow the language',()=>{
  assert.deepEqual(['9M 2026','Q3 2026','FY2025','FY 2025','30 Sep 26','Sep 2027'].map(when),['9T 2026','Quý 3/2026','Năm 2025','Năm 2025','30/9/26','9/2027']);
  setLanguage('en');assert.equal(when('9M 2026'),'9M 2026');
});
test('every label and data string has Vietnamese',async()=>{
  const app=await read('src/app.js'), missing=[], need=text=>{if(text&&!Object.hasOwn(words,text)&&/[a-z]{3}/i.test(text))missing.push(text);};
  for(const name of ['titles','formulas','side','extras','companyViews']){
    const block=app.match(new RegExp(`(?:const|let) ${name} ?= ?\\{([\\s\\S]*?)\\n?\\};`));assert.ok(block,name);
    for(const [,text] of block[1].matchAll(/:\s*'([^']+)'/g))need(text);
  }
  const valuation=JSON.parse(await read('data/valuation.json')), data=JSON.parse(await read('data/financials.json'));
  for(const row of Object.values(valuation.companies)){need(row.industry);need(row.notes?.text);need(row.notes?.shares);}
  for(const row of Object.values(JSON.parse(await read('data/banks.json')).companies)){need(row.industry);need(row.notes?.text);need(row.notes?.shares);for(const s of row.since??[])need(s.text);}
  for(const c of data.companies){need(c.sector);for(const r of c.records??[])for(const s of r.sources??[])need(s.label);}
  need(data.coverageNote);
  // ROE-style initials and brand names read the same in both languages.
  assert.deepEqual([...new Set(missing)],[]);
});
test('no sentence was left without its pair',async()=>{
  for(const name of (await readdir(new URL('../src/',import.meta.url))).filter(n=>n!=='language.js')){
    const code=await read('src/'+name);
    for(const [,en,vi] of code.matchAll(/say\('((?:[^'\\]|\\.)*)','((?:[^'\\]|\\.)*)'\)/g))assert.ok(vi.trim()||!en.trim()||en===' net profit',`${name}: ${en}`);
  }
});
test('styles never depend on words that get translated',async()=>{
  for(const name of ['styles.css','home.css'])assert.doesNotMatch(await read(name),/\[(title|aria-label|placeholder|alt)[*^$~|]?=/,name);
});
