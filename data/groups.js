// The 85,000 profiles, grouped by buying history. Sizes and extra order rates are our estimates until we have the real list.
// low and good: extra orders in one month, as a share of the group, on top of what they would have bought anyway.
import {basket} from './model.js';
export const GROUPS = [
  {id: 'regulars', name: 'Regulars', who: 'Two or more orders, and bought in the last three months', size: 7000, offer: 'No discount. First access to new coffee and gift packs, then an invite to subscribe', why: 'They already buy. A discount just costs you money', when: 'Week 2', low: .01, good: .02, order: 'average'},
  {id: 'once', name: 'Bought once', who: 'One order, in the last three months', size: 6000, offer: 'The bundle: their coffee plus one to try, 10% off', why: 'The second order is the one that builds the habit', when: 'Week 3, once the bundle is live', low: .015, good: .03, order: 'bundle'},
  {id: 'quiet', name: 'Going quiet', who: 'Last bought three to six months ago', size: 9000, offer: 'A free 100g bag with their next order', why: 'Feels generous, and costs about $2.64', when: 'Week 3', low: .0075, good: .015, order: 'freebag'},
  {id: 'gone', name: 'Gone', who: 'Last bought six to twelve months ago', size: 12000, offer: '15% off to come back, once', why: 'Our strongest offer, for the people least likely to return without it', when: 'Week 4, small test first', low: .004, good: .008, order: 'fifteen'},
  {id: 'never', name: 'Never bought', who: 'Signed up but never ordered', size: 35000, offer: 'The 15% first-order offer, or the $39 Taster Pack', why: 'They were interested once. We only email the ones who still click', when: 'Week 3', low: .0015, good: .003, order: 'first'},
  {id: 'old', name: 'Long gone', who: 'Last bought over a year ago', size: 16000, offer: 'One email: do you still want to hear from us?', why: 'No answer, no more emails. It protects delivery for everyone else', when: 'Week 4, small test first', low: 0, good: 0, order: 'average'}
];
export function push(b) {
  const aov = b.store.revenue[2] / b.store.orders[2], one = b.economics.newCustomerOrderValue, m = b.economics.contributionMargin, B = basket(b);
  const worth = {average: [aov, aov * m], bundle: [B.price, B.bundle], freebag: [aov, aov * m - 2.64], fifteen: [one * .85, one * m - one * .15], first: [one, one * m]};
  const sum = key => GROUPS.reduce((t, g) => { const q = g.size * g[key], [price, keep] = worth[g.order]; return {orders: t.orders + q, past: t.past + (g.id === 'never' ? 0 : q), revenue: t.revenue + q * price, profit: t.profit + q * keep}; }, {orders: 0, past: 0, revenue: 0, profit: 0});
  return {low: sum('low'), good: sum('good'), size: GROUPS.reduce((t, g) => t + g.size, 0)};
}
