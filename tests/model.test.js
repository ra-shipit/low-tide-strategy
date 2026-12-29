import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PLAN, diagnose, project, testResult, sampleSize, firstOrder, weeklyPurchases, breakEvenIncrementalShare, marginalCost, steady, pathTo} from '../data/model.js';
const b = JSON.parse(readFileSync(new URL('../data/brief.json', import.meta.url)));
const d = diagnose(b), near = (a, e, t = .01) => assert.ok(Math.abs(a - e) <= t, `${a} vs ${e}`);
test('brief is internally consistent', () => {
  for (const [k, i] of [['m1Spend', 0], ['m3Spend', 2]]) assert.equal(b.campaigns.rows.reduce((t, r) => t + r[k], 0), b.store.adSpend[i]);
  b.store.orders.forEach((o, i) => near(o / b.store.sessions[i], b.store.conversionRate[i], .0005));
  near(d.mobileOrders + d.desktopOrders, b.store.orders[2], 20);
});
test('diagnosis', () => {
  assert.equal(d.value90, 43.5);
  [37.93, 45.45, 56].forEach((v, i) => near(d.months[i].ncac, v));
  [64, 62, 60].forEach((v, i) => near(d.months[i].aov, v));
  [130000, 107500, 80500].forEach((v, i) => near(d.months[i].contributionAfterAds, v));
  near(d.claimedRevenue[1], 483800); assert.equal(d.captureIncrease, 26000); assert.equal(d.totalIncrease, 30000);
});
test('budget sums to next month spend in every scenario', () => {
  assert.equal(PLAN.budget.reduce((t, r) => t + r.spend, 0), 120000);
  for (const s of Object.values(PLAN.scenarios)) assert.equal(s.spend[0], 120);
});
test('scenarios obey the gate: spend only rises after a month at or below break-even', () => {
  for (const s of Object.values(PLAN.scenarios)) s.spend.forEach((v, i) => {
    if (i && v > s.spend[i - 1]) { assert.ok(s.ncac[i - 1] <= d.value90); assert.ok(v - s.spend[i - 1] <= 20); }
  });
});
test('model reproduces Month 3 returning orders', () => {
  const flat = project({...b, store: {...b.store, newOrders: [2900, 2900, 2900], orders: [7750, 7750, 7750]}}, {spend: [145], ncac: [50], aov: [60], lift: [0]});
  near(flat[0].returning, 4850);
});
test('landing page test', () => {
  const t = testResult(b.landingPageTest);
  near(t.pValue, .104, .001); near(t.cvrLift, .1498, .001); near(t.rpsLift, .0385, .001);
  near(sampleSize(.017, .15), 43308, 30);
});
test('prospecting ramp adds up to the budget line and never steps more than 20%', () => {
  const w = PLAN.prospectingWeekly;
  assert.equal(w.reduce((a, c) => a + c, 0), PLAN.budget[0].spend);
  w.forEach((v, i) => i && assert.ok(v / w[i - 1] <= 1.2));
});
test('Taster Pack economics', () => {
  const f = firstOrder(b, b.economics.tasterPackPrice);
  near(f.contribution, 19.5); near(f.value90, 34); near(f.conversionLiftToMatch, .487, .001); near(f.repeatOrdersToBreakEven, .83);
});
test('Meta structure matches the budget and has enough volume per ad set', () => {
  const total = c => PLAN.meta.filter(m => c.includes(m.campaign)).reduce((t, m) => t + m.spend, 0);
  assert.equal(total(['Prospecting core', 'Creative testing']), PLAN.budget[0].spend);
  assert.equal(total(['Creative testing']), PLAN.creativeTestingWithinProspecting);
  assert.equal(total(['Retargeting']), PLAN.budget[1].spend);
  // Beans and pods clear 50 a week even at the worst cost we have seen ($56).
  PLAN.meta.slice(0, 2).forEach(m => assert.ok(weeklyPurchases(m.spend, 56) > 50));
});
test('every planned increase buys extra customers at or below break-even', () => {
  for (const s of Object.values(PLAN.scenarios)) { const m = project(b, s);
    m.forEach((x, i) => i && x.spend > m[i - 1].spend && assert.ok(marginalCost(m[i - 1], x) <= d.value90)); }
});
test('cutting to $120k beats holding $140k at $56 unless cost per new customer passes $60', () => {
  const six = (k, c) => project(b, steady(k, c)).reduce((t, m) => t + m.contributionAfterAds, 0);
  const hold = six(140, 56);
  assert.ok(six(120, 56) > hold); near(six(120, 60), hold, 1); assert.ok(six(120, 61) < hold);
});
test('incremental share needed on first order', () => {
  near(breakEvenIncrementalShare(5.2, .5), .385, .001); near(breakEvenIncrementalShare(9, .5), .222, .001);
});
test('Google structure matches the budget lines', () => {
  for (const id of ['brand', 'nonbrand'])
    assert.equal(PLAN.google.filter(g => g.line === id).reduce((t, g) => t + g.spend, 0), PLAN.budget.find(x => x.id === id).spend);
});

test('interactive forecast returns each scenario exactly from its own starting point', () => {
  for (const s of Object.values(PLAN.scenarios)) {
    const end = Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v.at(-1)]));
    project(b, pathTo(s, end)).forEach((m, i) => near(m.revenue, project(b, s)[i].revenue));
  }
});
