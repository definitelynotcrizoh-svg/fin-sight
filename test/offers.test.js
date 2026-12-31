import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {kitPeek,kitPictures,kitPrice,kitReady,offersPage,supportName,supportPage,supportQR} from '../src/offers.js';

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
test('the kit preview has every picture and moves in a circle',()=>{
  const all=kitPictures();
  for(const p of all)assert.ok(existsSync(new URL('../kit-preview/'+p.file,import.meta.url)),p.file+' is missing');
  assert.match(kitPeek(-1),new RegExp(`data-at="${all.length-1}"`));assert.match(kitPeek(all.length),/data-at="0"/);
  assert.equal((offersPage().match(/loading="lazy"/g)||[]).length,all.length);
});
