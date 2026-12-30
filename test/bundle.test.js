import test from 'node:test';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';

// The modules share one scope in the browser, so two files using the same name would stop the page.
test('the browser bundle is one valid script',()=>{new Script(readFileSync(new URL('../bundle.js',import.meta.url),'utf8'));});
