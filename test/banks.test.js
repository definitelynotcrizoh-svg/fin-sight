import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bankStart,excessReturns,bankSensitivity,bankCSV} from '../src/banks.js';
import {words} from '../src/language.js';
const load=name=>JSON.parse(readFileSync(new URL('../data/'+name,import.meta.url)));
const data=load('financials.json'), {companies}=load('banks.json'), {market,priceDate}=load('valuation.json');
const issuers=data.companies.filter(c=>c.interim.kind!=='corporate');
const near=(a,b,gap=1e-6)=>assert.ok(Math.abs(a-b)<=gap,`${a} is not close to ${b}`);
const base={book:1000,roe:20,laterRoe:15,growthRate:10,cost:12,terminal:3,shares:50};

test('every bank and broker has a record that agrees with its filing',()=>{
  assert.equal(load('banks.json').priceDate,priceDate);
  assert.deepEqual(Object.keys(companies).sort(),issuers.map(c=>c.ticker).sort());
  for(const c of issuers){
    const row=companies[c.ticker], {equity,netProfit}=c.interim.lines;
    assert.deepEqual(row.equity,{value:equity.value,page:equity.page});
    assert.ok(row.minority.value>=0&&row.minority.value<equity.value*.1,c.ticker);
    assert.equal(row.books.at(-1).value,row.equity.value-row.minority.value);
    const now=row.profits.at(-1);
    assert.equal(now.page,netProfit.page);
    assert.ok(now.value<=netProfit.value&&now.value>netProfit.value*.9,c.ticker+' profit');
    if(!row.minority.value)assert.equal(now.value,netProfit.value);
    // The December 2025 balance includes minority interests, which are under 8% everywhere.
    assert.ok(row.books[2].value<=equity.prior+30&&row.books[2].value>equity.prior*.92,c.ticker+' December equity');
    // More shares than in the filing need an explanation.
    if(row.shares>row.filedShares*1.001)assert.ok(row.since||row.notes?.shares,c.ticker+' shares');
    for(const s of row.since??[])assert.match(s.url,/^https:\/\//);
  }
});

test('the value equals the dividends it implies, discounted',()=>{
  const m=excessReturns(base), pay=1.12;
  let book=base.book, paid=0;
  for(let year=1;year<=5;year++){const next=book*1.1;paid+=(book*.2-(next-book))/pay**year;book=next;}
  paid+=book*(.15-.03)/(.12-.03)/pay**5;
  near(m.value,paid);near(m.closing,book);near(m.perShare,paid*1000/50);
});

test('a return equal to the cost of equity is worth exactly book, and a lower one is worth less',()=>{
  near(excessReturns({...base,roe:12,laterRoe:12}).value,1000);
  assert.ok(excessReturns({...base,roe:10,laterRoe:10}).value<1000);
  assert.equal(excessReturns({...base,shares:null}).perShare,null);
});

test('invalid inputs are refused in both languages',()=>{
  for(const wrong of [{book:0},{book:NaN},{roe:null},{roe:101},{growthRate:-100},{cost:3},{cost:0},{shares:0}])
    assert.throws(()=>excessReturns({...base,...wrong}),e=>Object.hasOwn(words,e.message),JSON.stringify(wrong));
});

// Worked by hand from the Vietcombank figures in data/banks.json.
test('Vietcombank follows the published rules step by step',()=>{
  const {inputs,basis}=bankStart(companies.VCB,market);
  near(basis.pastRoe,(33831+35178+33032)/33*12/((164919+196113+224487+253669)/4)*100);
  near(basis.cost,4.33+(1/3+.76*2/3)*8.13);
  assert.deepEqual([inputs.book,inputs.roe,inputs.cost,inputs.laterRoe,inputs.growthRate,inputs.terminal],[253669,17.7,11,14.4,9,3]);
});

test('money raised and dividends paid since the filing change the book only',()=>{
  const row=companies.SHB, {inputs}=bankStart(row,market), before=bankStart({...row,since:[]},market).inputs;
  assert.equal(inputs.book-before.book,5742+3300+692-3193);
  assert.deepEqual({...inputs,book:0},{...before,book:0});
});

test('starting values are valid for every company and ignore the share price',()=>{
  for(const c of issuers){
    const row=companies[c.ticker], {inputs}=bankStart(row,market), m=excessReturns(inputs), grid=bankSensitivity(inputs);
    assert.ok(m.value>0&&inputs.growthRate<=inputs.roe&&inputs.growthRate>=3&&inputs.growthRate<=9,c.ticker);
    near(grid.rows[2].values[2],m.value);
    assert.deepEqual({...bankStart({...row,price:row.price*2},market).inputs,price:0},{...inputs,price:0});
    assert.doesNotMatch(bankCSV(c,inputs,row),/undefined|NaN|Infinity/);
  }
});
