// Every calculated figure in the submission comes from this file.
// Inputs from the brief live in brief.json. Judgement calls live in PLAN and are logged in docs/assumptions.md.
export const PLAN = {
  budget: [
    {id: 'prospecting', name: 'Meta prospecting', spend: 74000},
    {id: 'retargeting', name: 'Meta retargeting', spend: 14000},
    {id: 'brand', name: 'Google brand search', spend: 10000},
    {id: 'nonbrand', name: 'Google non-brand (Performance Max, Shopping and Search, brand excluded)', spend: 22000},
    {id: 'tiktok', name: 'TikTok', spend: 0}
  ],
  creativeTestingWithinProspecting: 12000,
  earnedReserve: 20000,
  prospectingWeekly: [15500, 17400, 19400, 21700], // steps of about 12% from Month 3's $15.5k a week
  meta: [
    {campaign: 'Prospecting core', adSet: 'House Blend beans', spend: 26000},
    {campaign: 'Prospecting core', adSet: 'Compostable Pods', spend: 26000},
    {campaign: 'Prospecting core', adSet: 'Taster Pack (capped)', spend: 10000},
    {campaign: 'Creative testing', adSet: 'Two new concepts a week', spend: 12000},
    {campaign: 'Retargeting', adSet: 'Cart and checkout, last 14 days', spend: 6000},
    {campaign: 'Retargeting', adSet: 'Product viewers and engagers, last 30 days', spend: 8000}
  ],
  google: [
    {campaign: 'Brand Search', line: 'brand', spend: 10000},
    {campaign: 'Performance Max, brand excluded', line: 'nonbrand', spend: 9000},
    {campaign: 'Shopping, bestsellers', line: 'nonbrand', spend: 8000},
    {campaign: 'Non-brand Search', line: 'nonbrand', spend: 5000}
  ],
  // Month 4 is next month. Month 9 is six months from now.
  scenarios: {
    floor:   {spend: [120, 120, 120, 120, 120, 120], ncac: [50, 49, 48, 47, 47, 47],       aov: [60, 60, 60, 60.5, 60.5, 60.5], lift: [0, .01, .02, .03, .04, .04]},
    base:    {spend: [120, 120, 120, 140, 150, 160], ncac: [48, 45, 43.5, 43, 43, 43],     aov: [60, 61, 62, 63, 63.5, 64],       lift: [0, .02, .05, .08, .10, .12]},
    stretch: {spend: [120, 120, 140, 155, 170, 180], ncac: [46, 43.5, 42, 41, 41, 41],     aov: [60, 62, 63.5, 65, 66, 67],     lift: [0, .03, .07, .10, .13, .15]}
  },
  // After month six the base path keeps going: spend rises $10k a month to $200k and the other gains level off.
  baseLater: {spend: [170, 180, 190, 200], ncac: [43, 43, 43, 43], aov: [64.5, 65, 65, 65], lift: [.13, .14, .15, .15]},
  mobileCvrTargets: [0.018, 0.020, 0.022], // day 90 takes the whole site back to Month 1's 2.5%
  mobileCvrMonthSix: 0.024,
  tiktokRestart: 5000,
  emailShareTargets: [0.18, 0.19, 0.20],
  subscriptionShareTargets: [0.14, 0.15, 0.17]
};

export function diagnose(b) {
  const s = b.store, e = b.economics, rows = b.campaigns.rows;
  const value90 = e.ordersIn90Days * e.newCustomerOrderValue * e.contributionMargin;
  const months = s.revenue.map((rev, i) => {
    const ncac = s.adSpend[i] / s.newOrders[i];
    return {
      aov: rev / s.orders[i], ncac, blendedRoas: rev / s.adSpend[i], returning: s.orders[i] - s.newOrders[i],
      newShare: s.newOrders[i] / s.orders[i], contributionAfterAds: rev * e.contributionMargin - s.adSpend[i],
      netPerNewCustomer: value90 - ncac
    };
  });
  const sum = f => rows.reduce((t, r) => t + f(r), 0);
  const capture = rows.filter(r => ['retargeting', 'brand', 'pmax'].includes(r.id));
  const c = b.context, sessions = s.sessions[2];
  return {
    value90, months,
    claimedRevenue: [sum(r => r.m1Spend * r.m1Roas), sum(r => r.m3Spend * r.m3Roas)],
    captureIncrease: capture.reduce((t, r) => t + r.m3Spend - r.m1Spend, 0),
    totalIncrease: s.adSpend[2] - s.adSpend[0],
    topAdSpend: c.topAdSpendShare * rows[0].m3Spend,
    klaviyoRevenue: c.klaviyoRevenueShare * s.revenue[2],
    mobileOrders: sessions * c.mobileSessionShare * c.mobileCvr,
    desktopOrders: sessions * (1 - c.mobileSessionShare) * c.desktopCvr,
    breakEvenNewAt: spend => spend / value90
  };
}

// Returning orders = older customers (held flat) + repeat orders from the last three months of new customers.
// The brief gives 0.5 repeat orders per new customer in 90 days, spread here evenly over the three following months.
export function project(b, sc) {
  const s = b.store, perMonth = (b.economics.ordersIn90Days - 1) / 3;
  const history = [s.newOrders[0], ...s.newOrders]; // month before Month 1 is not in the brief; assumed equal to Month 1
  const pool = h => perMonth * (h.at(-1) + h.at(-2) + h.at(-3));
  const older = (s.orders[2] - s.newOrders[2]) - pool(history.slice(0, 3));
  return sc.spend.map((k, i) => {
    const spend = k * 1000, newOrders = spend / sc.ncac[i];
    const returning = (older + pool(history)) * (1 + sc.lift[i]);
    history.push(newOrders);
    const orders = newOrders + returning, revenue = orders * sc.aov[i];
    return {month: i + 4, spend, ncac: sc.ncac[i], newOrders, returning, orders, aov: sc.aov[i], revenue,
      blendedRoas: revenue / spend, contributionAfterAds: revenue * b.economics.contributionMargin - spend};
  });
}

// Interactive forecast: the user sets where month six ends up and the path follows the shape of a scenario.
// At a scenario's own month-six values it returns that scenario exactly. Where a shape is flat, the change is spread evenly.
export function pathTo(shape, end) {
  const bend = (a, z) => { const s = a[0], e = a.at(-1); return a.map((v, i) => e === s ? s + (z - s) * i / (a.length - 1) : s + (v - s) * (z - s) / (e - s)); };
  return Object.fromEntries(['spend', 'ncac', 'aov', 'lift'].map(k => [k, bend(shape[k], end[k])]));
}

// What a first order at a given price is worth, and how much better a page selling it must convert
// to match the average $58 first order on contribution per session.
export function firstOrder(b, price) {
  const e = b.economics, avg = e.newCustomerOrderValue;
  return {
    contribution: price * e.contributionMargin,
    value90: (price + (e.ordersIn90Days - 1) * avg) * e.contributionMargin,
    conversionLiftToMatch: avg / price - 1,
    repeatOrdersToBreakEven: (e.ordersIn90Days * avg - price) / avg
  };
}

// Share of a channel's reported revenue that must be truly incremental for its last dollar to pay back on the first order.
export const breakEvenIncrementalShare = (roas, margin) => 1 / (roas * margin);
// Cost of each EXTRA new customer when spend rises. Blended cost can look fine while this gets worse.
export const marginalCost = (before, after) => (after.spend - before.spend) / (after.newOrders - before.newOrders);
// Same spend and cost per new customer for six months, no other gains.
export const steady = (spend, ncac) => ({spend: Array(6).fill(spend), ncac: Array(6).fill(ncac), aov: Array(6).fill(60), lift: Array(6).fill(0)});

// Purchases a week a budget can buy. Meta's learning phase needs about 50 a week per ad set.
export const weeklyPurchases = (monthlySpend, costPerPurchase) => monthlySpend / costPerPurchase / (365 / 12 / 7);

export function blendedCvr(b, mobile) {
  const m = b.context.mobileSessionShare;
  return m * mobile + (1 - m) * b.context.desktopCvr;
}

const erf = x => { // Abramowitz and Stegun 7.1.26
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return Math.sign(x) * y;
};
export function testResult({control: a, variant: v}) {
  const pa = a.orders / a.sessions, pv = v.orders / v.sessions, p = (a.orders + v.orders) / (a.sessions + v.sessions);
  const z = (pv - pa) / Math.sqrt(p * (1 - p) * (1 / a.sessions + 1 / v.sessions));
  const ra = pa * a.aov, rv = pv * v.aov;
  return {pa, pv, cvrLift: pv / pa - 1, z, pValue: 1 - erf(Math.abs(z) / Math.SQRT2), rpsControl: ra, rpsVariant: rv, rpsLift: rv / ra - 1};
}
export function sampleSize(p, lift) { // per arm, 95% confidence, 80% power, two-sided
  const q = p * (1 + lift);
  return (1.959964 + 0.841621) ** 2 * (p * (1 - p) + q * (1 - q)) / (q - p) ** 2;
}

// UNIT ECONOMICS. The brief gives the $58 order, 50% margin and 1.5 orders in 90 days. Everything in UNITS is our estimate.
export const UNITS = {
  orderCosts: [['Coffee, roasting and bag', .30], ['Packing and delivery', .175], ['Payment fees', .025]], // adds up to the brief's 50%
  overheads: 65000,                 // team, rent, software and agency fees a month, about 15% of Month 3 revenue
  orders12: 2.2,                    // orders per new customer in 12 months
  curve: .7,                        // customers grow by spend to this power, so each extra dollar buys a little less
  // Of the orders each platform claims: the share from new customers, and the share that would not have happened without the ad.
  channels: {prospecting: {fresh: .85, extra: .80}, retargeting: {fresh: .45, extra: .30}, brand: {fresh: .35, extra: .15}, pmax: {fresh: .50, extra: .45}, tiktok: {fresh: .90, extra: .50}}
};
// New customers each channel really added in a month. Whatever is left of the store's total came without ads.
export function channelCustomers(b, units, month = 2) {
  const aov = b.store.revenue[month] / b.store.orders[month], key = month ? 'm3' : 'm1';
  const rows = b.campaigns.rows.map(r => { const u = units.channels[r.id], spend = r[key + 'Spend'], customers = spend * r[key + 'Roas'] / aov * u.fresh * u.extra; return {id: r.id, name: r.name, spend, customers, average: spend / customers, next: spend / customers / units.curve}; });
  const fromAds = rows.reduce((t, r) => t + r.customers, 0);
  return {rows, fromAds, unpaid: b.store.newOrders[month] - fromAds};
}
// New customers if the budget moves and nothing else improves.
export function moveMoney(b, units, spend) {
  const now = channelCustomers(b, units), fromAds = now.rows.reduce((t, r) => t + r.customers * ((spend[r.id] || 0) / r.spend) ** units.curve, 0), total = Object.values(spend).reduce((t, v) => t + v, 0);
  return {fromAds, customers: fromAds + now.unpaid, spend: total, cac: total / (fromAds + now.unpaid)};
}
// Months until a customer has paid back what they cost. Repeat orders are spread evenly within days 1-90 and months 4-12.
export function payback(b, units, cac) {
  const e = b.economics, each = e.newCustomerOrderValue * e.contributionMargin, d90 = each * e.ordersIn90Days, y = each * units.orders12;
  if (cac <= each) return 0; if (cac <= d90) return (cac - each) / (d90 - each) * 3; return cac <= y ? 3 + (cac - d90) / (y - d90) * 9 : Infinity;
}
// Extra orders from existing customers that ads brought in. Moving budget changes these too, so they are counted.
export function existingFromAds(b, units, spend) {
  const aov = b.store.revenue[2] / b.store.orders[2];
  return b.campaigns.rows.reduce((t, r) => { const u = units.channels[r.id]; return t + r.m3Spend * r.m3Roas / aov * (1 - u.fresh) * u.extra * ((spend ? spend[r.id] || 0 : r.m3Spend) / r.m3Spend) ** units.curve; }, 0);
}
// The size of each win, in profit after ads a month. Used by the deck and the unit economics page.
export function wins(b) {
  const d = diagnose(b), M3 = d.months[2], S = b.store, cm = b.economics.contributionMargin, base = project(b, PLAN.scenarios.base), U = UNITS;
  const spend = Object.fromEntries(PLAN.budget.map(x => [x.id === 'nonbrand' ? 'pmax' : x.id, x.spend])), total = PLAN.budget.reduce((t, x) => t + x.spend, 0), moved = moveMoney(b, U, spend);
  const phoneOrders = S.sessions[2] * b.context.mobileSessionShare * (PLAN.mobileCvrTargets[2] - b.context.mobileCvr);
  const existingLost = existingFromAds(b, U) - existingFromAds(b, U, spend), saved = S.adSpend[2] - total, newLost = S.newOrders[2] - moved.customers;
  const p = channelCustomers(b, U).rows.find(r => r.id === 'prospecting'), atPlan = p.customers * (spend.prospecting / p.spend) ** U.curve, step = spend.prospecting - p.spend;
  const w = {phoneOrders, phone: phoneOrders * M3.aov * cm, saved, newLost, existingLost, move: saved - newLost * d.value90 - existingLost * M3.aov * cm,
    email3: base[2].returning * .05 / 1.05 * base[2].aov * cm, email6: base[5].returning * .12 / 1.12 * base[5].aov * cm, ads: atPlan * .1 * d.value90, aov: base[2].orders * (base[2].aov - M3.aov) * cm, aovGain: base[2].aov - M3.aov,
    spend, moved, stepCost: step / (atPlan - p.customers), stepLift: (p.customers + step / d.value90) / atPlan - 1};
  return {...w, sum: w.phone + w.move + w.email3 + w.ads + w.aov, committed: base[2].contributionAfterAds - M3.contributionAfterAds};
}

// ORDER SIZE. Prices and take-up are our estimates.
export const BASKET = {bundle: {worth: 84, off: .10, extraDelivery: 2}, addOn: 12, base: {bundles: .12, addOns: .10}, stretch: {bundles: .20, addOns: .15, gifts: .04, offices: .01}, giftPack: 77, officePack: 150};
// What a bundle and an add-on leave after costs, compared with one $58 order. The parcel is already paid for, so delivery barely moves.
export function basket(b, units = UNITS, k = BASKET) {
  const [coffee, pack, fees] = units.orderCosts.map(x => x[1]), one = b.economics.newCustomerOrderValue, price = k.bundle.worth * (1 - k.bundle.off);
  const single = one * b.economics.contributionMargin, bundle = price - k.bundle.worth * coffee - (one * pack + k.bundle.extraDelivery) - price * fees, addOn = k.addOn * (1 - coffee - fees);
  const lift = m => ({bundles: m.bundles * (price - one), addOns: m.addOns * k.addOn, packs: (m.gifts || 0) * (k.giftPack - one) + (m.offices || 0) * (k.officePack - one)});
  return {price, single, bundle, extra: bundle - single, addOn, base: lift(k.base), stretch: lift(k.stretch)};
}
// Which gains take monthly revenue from today to a scenario's month six. The parts add up exactly.
export function bridge(from, to) {
  return {fresh: (to.newOrders - from.newOrders) * from.aov, returning: (to.returning - from.returning) * from.aov, size: (to.newOrders + to.returning) * (to.aov - from.aov)};
}
// The month the base path first reaches the goal.
export function goalMonth(b) {
  const x = PLAN.scenarios.base, y = PLAN.baseLater, run = project(b, Object.fromEntries(Object.keys(x).map(k => [k, [...x[k], ...y[k]]])));
  return run.findIndex(m => m.revenue >= b.economics.goalRevenue) + 1;
}

// How much of the phone-to-desktop conversion gap the day 90 target closes, and what a further 0.1 point is worth in profit a month.
export function phoneGap(b) {
  const x = b.context, aov = b.store.revenue[2] / b.store.orders[2];
  return {closed: (PLAN.mobileCvrTargets[2] - x.mobileCvr) / (x.desktopCvr - x.mobileCvr), tenth: b.store.sessions[2] * x.mobileSessionShare * .001 * aov * b.economics.contributionMargin};
}

// Month six on the base path if ads and pages stop improving after day 90, so the cost of a new customer rises with spend.
export function ifCostsRise(b) {
  const x = PLAN.scenarios.base, run = project(b, x), unpaid = b.store.newOrders[2] - channelCustomers(b, UNITS).rows.reduce((t, r) => t + r.customers, 0);
  const ncac = x.ncac.map((v, i) => i < 3 ? v : x.spend[i] * 1000 / (unpaid + (run[2].newOrders - unpaid) * (x.spend[i] / x.spend[2]) ** UNITS.curve));
  return project(b, {...x, ncac})[5];
}
