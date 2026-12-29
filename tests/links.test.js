import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const pages = readdirSync(root, {recursive: true}).filter(f => f.endsWith('.html') && !f.startsWith('build') && !f.includes('node_modules'));
for (const f of pages) test(`every file and link in ${f} exists`, () => {
  const html = readFileSync(join(root, f), 'utf8');
  for (const [, u] of html.matchAll(/(?:src|srcset|href)="([^"]+)"/g)) { if (/^(https?:|mailto:|data:|#)/.test(u)) continue; const p = resolve(root, dirname(f), u.split(/[?#]/)[0]); assert.ok(existsSync(p) && statSync(p).size > 0, `${f} points to missing ${u}`); }
});
for (const f of pages) test(`${f} works when opened straight from a folder`, () => assert.doesNotMatch(readFileSync(join(root, f), 'utf8'), /<script[^>]*type="module"|\bfetch\(/));
