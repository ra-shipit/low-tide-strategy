import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PLAN, bridge, goalMonth, project, ifCostsRise} from '../data/model.js';
const at = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
test('the rising cost risk matches the model wherever it is quoted', () => {
  const m = ifCostsRise(JSON.parse(at('data/brief.json')));
  assert.equal(Math.round(m.ncac), 49); assert.equal(Math.round(m.revenue / 1000), 561); assert.equal(Math.round(m.contributionAfterAds / 1000), 121);
  for (const s of ['about $49 at $160k', 'about $561k, not $597k', 'about $121k, not $139k']) assert.ok(at('docs/assumptions.md').includes(s), s);
  assert.ok(at('deck/index.html').includes('it would be about $49'));
});
test('slide 7 milestones and steps match the model', () => {
  const b = JSON.parse(at('data/brief.json')), x = PLAN.scenarios.base, y = PLAN.baseLater, run = project(b, Object.fromEntries(Object.keys(x).map(q => [q, [...x[q], ...y[q]]]))), deck = at('deck/index.html').replace(/<[^>]+>/g, ' '), k = v => '$' + Math.round(v / 1000) + 'k', B = run[5], w = bridge({newOrders: 2500, returning: 4850, aov: 60}, B);
  assert.equal(goalMonth(b), 10);
  for (const s of [k(run[2].revenue), k(B.revenue), k(run[9].revenue), '+' + k(w.fresh), '+' + k(w.returning), '+' + k(w.size), 'If it keeps going']) assert.ok(deck.includes(s), s);
  assert.equal([w.fresh, w.returning, w.size].reduce((t, v) => t + Math.round(v / 1000), 441), Math.round(B.revenue / 1000));
  for (const f of ['index.html', 'deck/index.html']) assert.ok(at(f).includes('month ten'), f);
});
test('sums shown on the page give the answer beside them, and use the plan', () => {
  const t = at('unit-economics/index.html').replace(/&times;/g, 'x').replace(/<[^>]+>/g, '|'), rows = [...t.matchAll(/\$([\d.]+)k\|+([\d,]+) more (?:repeat )?orders x \$([\d.]+) x 50%/g)];
  assert.equal(rows.length, 3);
  for (const [s, v, q, a] of rows) assert.ok(Math.abs(q.replace(',', '') * a * .5 / 1000 - v) < .06, s);
  assert.ok(at('competitors/index.html').includes('Our plan needs $' + PLAN.scenarios.base.aov[5] + ' by month six'));
  for (const f of ['deck', 'responses', 'unit-economics', 'competitors', 'control-room']) assert.ok(!at(f + '/index.html').includes('62.50'), f);
});
