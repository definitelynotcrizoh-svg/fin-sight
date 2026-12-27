import test from 'node:test';
import assert from 'node:assert/strict';
import {heroProgress,savingsProjection,scenarioY} from '../src/motion.js';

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
