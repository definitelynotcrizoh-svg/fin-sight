import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {kitPrice,kitReady,offersPage,supportName,supportPage,supportQR} from '../src/offers.js';

test('a payment code is only shown with its picture and the name to check',()=>{
  if(!supportQR){assert.match(supportPage(),/qr-space/);assert.doesNotMatch(supportPage(),/<img/);return;}
  assert.match(supportQR,/^support-qr\.(png|jpg|svg)$/);
  assert.ok(existsSync(new URL('../'+supportQR,import.meta.url)),supportQR+' is missing');
  assert.ok(supportName.trim(),'supportName is empty');
});
test('the kit is not sold before it is ready and payable',()=>{
  assert.ok(Number.isInteger(kitPrice)&&kitPrice>0);
  if(kitReady)assert.ok(supportQR,'the kit needs a payment code');
  assert.equal(offersPage().includes('offer-soon'),!kitReady);
});
