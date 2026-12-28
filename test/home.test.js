import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reports,reportPose,heroProgress,horizonFrame,savingsProjection,scenarioY,allocationBreakdown} from '../src/motion.js';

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

test('the horizon advances continuously and holds each milestone',()=>{
  assert.deepEqual([.38,.535,.70].map(p=>horizonFrame(p).year),[1,5,10]);
  let last=1;
  for(let i=0;i<=1000;i++){
    const {year,pins,readout,clarity}=horizonFrame(i/1000);
    assert.ok(year>=last&&year-last<.06);
    assert.ok(!pins||!readout);
    if(clarity)assert.equal(year,10);
    last=year;
  }
});

test('scroll fades are bounded, smooth and reversible',async()=>{
  const {motionRamp}=await import('../src/motion.js');
  assert.deepEqual([-1,2,3,4,9].map(y=>motionRamp(y,2,4)),[0,0,.5,1,1]);
  for(let i=0;i<=100;i++){
    assert.ok(Math.abs(motionRamp(i,0,100)+motionRamp(100-i,0,100)-1)<1e-9);
  }
});
