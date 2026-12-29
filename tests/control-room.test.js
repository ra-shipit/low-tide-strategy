import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {diagnose, breakEvenIncrementalShare} from '../data/model.js';
const at = f => new URL('../' + f, import.meta.url), json = f => JSON.parse(readFileSync(at(f)));
const b = json('data/brief.json'), P = json('data/prices.json'), A = json('data/ads.json'), html = readFileSync(at('control-room/index.html'), 'utf8');
const text = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
test('the only ad shown as real matches the brief', () => {
  const real = A.rows.filter(a => a.real); assert.equal(real.length, 1);
  assert.equal(real[0].share, b.context.topAdSpendShare); assert.ok(Math.abs(A.rows.reduce((t, a) => t + a.share, 0) - 1) < 1e-9);
  assert.equal((html.match(/tag sample/g) || []).length, 5);
});
test('every price has a source, a pack size and a stated basis', () => {
  for (const r of P.rows) { assert.match(r.url, /^https:\/\//); assert.ok(r.grams > 0 && r.price > 0 && ['confirmed', 'matched'].includes(r.basis)); assert.ok(html.includes(r.url)); }
  for (const r of P.notComparable) assert.ok(!('grams' in r));
});
test('break-even shares match the deck', () => {
  const row = id => b.campaigns.rows.find(r => r.id === id).m3Roas;
  assert.equal(Math.round(breakEvenIncrementalShare(row('retargeting'), .5) * 100), 38); assert.equal(Math.round(breakEvenIncrementalShare(row('brand'), .5) * 100), 22);
  assert.ok(text.includes('38%') && text.includes('22%'));
});
test('labels are present and no broken values or dashes slipped in', () => {
  assert.match(text, /This is an example/); assert.doesNotMatch(text, /NaN|undefined|Infinity|—/); assert.ok(text.includes('$' + diagnose(b).value90.toFixed(2)));
});
