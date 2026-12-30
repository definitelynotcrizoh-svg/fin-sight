import test from 'node:test';
import assert from 'node:assert/strict';
import {statsCode,statsPath,statsURL} from '../src/stats.js';
const read=(hit)=>new URL(statsURL('example',hit)).searchParams;

test('the site code is empty or a plain GoatCounter name',()=>{assert.match(statsCode,/^([a-z0-9][a-z0-9-]{1,49})?$/);});
test('a page view carries only the listed fields',()=>{
  const sent=read({path:statsPath('dcf','VNM'),width:390,referrer:'https://l.instagram.com/?u=secret&e=abc',search:'?utm_source=ig&utm_campaign=ep5&fbclid=person123&lang=vi'});
  assert.deepEqual([...sent.keys()].sort(),['p','q','r','rnd','s','t']);
  assert.equal(sent.get('p'),'/dcf/VNM');assert.equal(sent.get('r'),'https://l.instagram.com');
  assert.equal(sent.get('q'),'?utm_source=ig&utm_campaign=ep5');
  assert.doesNotMatch(sent.toString(),/secret|person123/);
});
test('odd labels and referrers are dropped',()=>{
  const sent=read({path:'/home',referrer:'android-app://com.zalo',search:'?utm_source=a%40b.com&utm_campaign='});
  assert.equal(sent.get('q'),null);assert.equal(sent.get('r'),null);
});
test('actions are marked as events and automated browsers as bots',()=>{
  const sent=read({path:'csv',event:true,bot:true});
  assert.equal(sent.get('e'),'true');assert.equal(sent.get('p'),'csv');assert.equal(sent.get('b'),'153');
  assert.equal(statsPath('home',''),'/home');
});
