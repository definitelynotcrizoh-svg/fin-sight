import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reports,reportPose,heroProgress,storyFrame,beatOpacity,savingsProjection,scenarioY,allocationBreakdown} from '../src/motion.js';
import {towerHeights,blockFill,towerCapacity,blockValue} from '../src/blocks.js';
import {discountedCashFlow} from '../src/finance.js';
import {startingPoint} from '../src/valuation.js';

const load=name=>JSON.parse(readFileSync(new URL('../data/'+name,import.meta.url)));
const assumptions=load('valuation.json');
const vinamilk=startingPoint(load('financials.json').companies.find(c=>c.ticker==='VNM'),assumptions.companies.VNM,assumptions.market).inputs;

test('the simulator compounds the two net returns separately',()=>{
  const one=savingsProjection(100000,1);
  assert.equal(Math.round(one.savings),850);
  const twenty=savingsProjection(100000,20);
  assert.deepEqual([twenty.retained,twenty.baseline,twenty.savings].map(Math.round),[297357,252977,44380]);
  assert.equal(savingsProjection(200000,20).savings,twenty.savings*2);
  assert.ok(savingsProjection(100000,40).savings>twenty.savings);
});

test('projected paths share a starting value and diverge at the indicated shock',()=>{
  const [base,bull,draw]=[0,1,2].map(i=>t=>scenarioY(i,t));
  assert.equal(base(0),bull(0));
  assert.equal(draw(.4),base(.4));
  // SVG y increases downward.
  assert.ok(draw(.5)>base(.5));
  assert.ok(bull(1)<base(1));
  assert.ok(draw(1)>base(1));
});

test('the hero resolves immediately for reduced motion and clamps scroll progress',()=>{
  for(const y of [-10,0,100,1000])assert.equal(heroProgress(y,true,false,0,1000,400),1);
  assert.equal(heroProgress(-20,false,true,0,1000,400),0);
  assert.equal(heroProgress(550,false,true,50,1000,400),.5);
  assert.equal(heroProgress(1100,false,true,0,1000,400),1);
  assert.equal(heroProgress(310,false,false,0,1000,400),1);
});

test('the nearest 3D face is selected through both turns and at rest',()=>{
  const indices=new Set();
  let previous=Infinity;
  for(let n=0;n<=100;n++){
    const {yaw,index,scale}=reportPose(n/100);
    assert.ok(yaw<=previous);
    assert.ok(Math.abs(yaw+120*index)<=60);
    assert.ok(scale>=.87&&scale<=1);
    previous=yaw;
    indices.add(index);
  }
  assert.deepEqual([...indices],[0,1,2]);
  assert.deepEqual([.06,.50,.94].map(p=>reports[reportPose(p).index].slug),['income','balance','cash-flow']);
  assert.deepEqual(reportPose(-1),reportPose(0));
  assert.deepEqual(reportPose(2),reportPose(1));
});

test('all preview rows come from the Vinamilk filing with usable comparisons',()=>{
  const data=JSON.parse(readFileSync(new URL('../data/financials.json',import.meta.url)));
  const {lines}=data.companies.find(c=>c.ticker==='VNM').interim;
  for(const report of reports){
    assert.ok(report.keys.includes(report.metric));
    assert.ok(lines[report.metric].prior>0);
    for(const k of report.keys){
      assert.ok(Number.isFinite(lines[k].value));
      assert.ok(Number.isFinite(lines[k].prior));
      assert.ok(lines[k].page>0);
    }
  }
});

test('the allocation legend and ring cover the same portfolio without fractional noise',()=>{
  const {total,segments}=allocationBreakdown();
  assert.equal(total,250000);
  assert.deepEqual(segments.map(s=>s.share),[52,28,12,8]);
  assert.equal(segments.reduce((sum,s)=>sum+s.share,0),100);
  for(const s of segments)assert.equal(s.share*total/100,s.value);
});

test('the opening story moves one step at a time and rests on each',()=>{
  assert.deepEqual(storyFrame(0),{forecast:0,discount:0,value:0});
  assert.deepEqual(storyFrame(.29),{forecast:1,discount:0,value:0});
  assert.deepEqual(storyFrame(.55),{forecast:1,discount:1,value:0});
  assert.deepEqual(storyFrame(1),{forecast:1,discount:1,value:1});
  let last=storyFrame(0);
  for(let i=1;i<=1000;i++){
    const now=storyFrame(i/1000);
    for(const k of ['forecast','discount','value'])assert.ok(now[k]>=last[k]&&now[k]-last[k]<.02);
    // Two blocks of text are never on screen together.
    const shown=[0,1,2].filter(n=>beatOpacity(n,i/1000)>0);
    assert.ok(shown.length<=1);
    last=now;
  }
  assert.deepEqual([.29,.55,.95].map((p,i)=>beatOpacity(i,p)),[1,1,1]);
});

test('labelled towers stand at the model values on one scale',()=>{
  const model=discountedCashFlow(vinamilk);
  const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9);
  const forecast=towerHeights(model,storyFrame(.29)), discounted=towerHeights(model,storyFrame(.55)), value=towerHeights(model,storyFrame(1));
  model.forecast.forEach((r,i)=>{
    near(forecast.years[i],r.fcff/blockValue);
    near(discounted.years[i],r.pv/blockValue);
    near(discounted.ghosts[i],r.fcff/blockValue);
    near(value.years[i],r.pv/blockValue);
  });
  assert.equal(forecast.terminal,0);
  near(value.terminal,model.terminalPV/blockValue);
  near(value.years.reduce((a,b)=>a+b,0)+value.terminal,model.enterprise/blockValue);
});

test('stacked blocks add up to every tower, across the whole slider',()=>{
  const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9);
  const stack=(height,count)=>Array.from({length:count},(_,k)=>blockFill(height,k)).reduce((a,b)=>a+b,0);
  for(let wacc=8;wacc<=16;wacc+=.25){
    const model=discountedCashFlow({...vinamilk,wacc});
    const h=towerHeights(model,storyFrame(1));
    h.ghosts.forEach(y=>near(stack(y,towerCapacity.year),y));
    h.years.forEach(y=>near(stack(y,towerCapacity.year),y));
    near(stack(h.terminal,towerCapacity.terminal),h.terminal);
  }
});

test('scroll fades are bounded, smooth and reversible',async()=>{
  const {motionRamp}=await import('../src/motion.js');
  assert.deepEqual([-1,2,3,4,9].map(y=>motionRamp(y,2,4)),[0,0,.5,1,1]);
  for(let i=0;i<=100;i++){
    assert.ok(Math.abs(motionRamp(i,0,100)+motionRamp(100-i,0,100)-1)<1e-9);
  }
});
