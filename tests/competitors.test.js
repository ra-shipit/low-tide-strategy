import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html = readFileSync(new URL('../competitors/index.html', import.meta.url), 'utf8'), t = html.replace(/<style[\s\S]*?<\/style>|<[^>]+>/g, ' ').replace(/\s+/g, ' ');
test('written counts match the audit data', () => { for (const s of ['None of the 8 showed a delivery cost', '3 of the 6 bean pages gave a recipe', 'On 3 of the 8, a sign-up offer or cookie notice', '5 of the 8 showed customer reviews', '6 brands show a level, from $60 to $119. The middle is $70', 'average order is $60']) assert.ok(t.includes(s), s); });
test('no dashes or broken values', () => assert.doesNotMatch(t.replace(/ – /g, ' '), /[—]|NaN|undefined|null/));
test('every ad has a library ID and a start date', () => { const {ads} = JSON.parse(readFileSync(new URL('../data/competitors.json', import.meta.url))); assert.equal(ads.length, 8); for (const a of ads) { assert.match(a.id, /^\d{14,17}$/); assert.ok(!Number.isNaN(Date.parse(a.since)) && html.includes(a.id)); } });
