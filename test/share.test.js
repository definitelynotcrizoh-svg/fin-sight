import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const file=name=>readFileSync(new URL('../'+name,import.meta.url));
// Link previews need a full address, a real JPEG and a size that matches the tags.
test('the shared link has a picture that matches its tags',()=>{
  const html=file('index.html').toString(), tag=name=>html.match(new RegExp(`property="og:${name}" content="([^"]+)"`))?.[1];
  assert.ok(tag('title')&&tag('description'));
  const url=new URL(tag('image'));assert.equal(url.protocol,'https:');assert.ok(url.href.startsWith(tag('url')));
  const jpg=file(url.pathname.split('/').at(-1));assert.ok(jpg.length<300000);
  let at=2;while(![0xc0,0xc2].includes(jpg[at+1]))at+=2+jpg.readUInt16BE(at+2);
  assert.deepEqual([jpg.readUInt16BE(at+7),jpg.readUInt16BE(at+5)],[Number(tag('image:width')),Number(tag('image:height'))]);
});
