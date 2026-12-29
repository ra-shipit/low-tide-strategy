import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
const html = readFileSync(new URL('../landing-page/index.html', import.meta.url), 'utf8'), main = html.split('<main>')[1].split('</main>')[0];
const text = main.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ');
test('the page says it is an example, and so do the reviews', () => {
  assert.match(html, /<b>Example page\.<\/b> Low Tide is made up, so the photos, prices, reviews and coffee details are examples/); assert.match(main, /id="reviews"[\s\S]{0,140}Example reviews/);
  assert.doesNotMatch(text, /verified|award|certified|organic|fair ?trade/i);
});
test('the star rating matches its own breakdown', () => {
  const c = [...main.matchAll(/<span>(\d) star<\/span>.*?<span>(\d+)<\/span>/g)].map(m => [+m[1], +m[2]]), n = c.reduce((a, x) => a + x[1], 0);
  assert.equal(c.length, 5); assert.ok(main.includes(`${(c.reduce((a, x) => a + x[0] * x[1], 0) / n).toFixed(1)} from ${n} reviews`));
});
test('postcode rates', () => { const w = {}; new Function('window', readFileSync(new URL('../landing-page/landing-page.js', import.meta.url), 'utf8'))(w);
  for (const [p, c] of [['2000', 7], ['3000', 7], ['2600', 7], ['6000', 9], ['0800', 9], ['7000', 9], ['4870', 11], ['2830', 11]]) assert.equal(w.deliveryZone(p).cost, c, p); for (const p of ['', '99', '9999', '0100', 'abcd']) assert.equal(w.deliveryZone(p), null, p); });
test('example prices apply the discounts in the brief', () => { assert.match(html, /id="pOnce">\$18\.70</); assert.match(html, /id="pSub">\$19\.80</); });
test('counts about competitors match the audit', () => {
  const B = JSON.parse(readFileSync(new URL('../data/competitors.json', import.meta.url))).brands, has = f => B.filter(b => b.has.includes(f)), beans = B.filter(b => b.sells === 'beans');
  assert.equal(B.length, 8); assert.equal(has('delivery').length, 0); assert.equal(has('reviews').length, 5); assert.equal(beans.length, 6); assert.equal(beans.filter(b => b.has.includes('recipe')).length, 3); assert.ok(beans.every(b => b.has.includes('grind')));
});
test('headline matches the ad in the deck', () => {
  const deck = readFileSync(new URL('../deck/index.html', import.meta.url), 'utf8'), h = main.match(/<h1>(.*?)<\/h1>/)[1]; assert.ok(deck.replaceAll('<br>', ' ').includes(h));
});
test('no dashes or broken values', () => assert.doesNotMatch(html.replace(/<[^>]+>/g, ' '), /[–—]|NaN|undefined/));
test('the blend adds up to 100%, and the first review is labelled too', () => {
  const o = [...main.split('class="origins"')[1].split('</ul>')[0].matchAll(/<b>(\d+)%<\/b>/g)].map(m => +m[1]); assert.equal(o.length, 3); assert.equal(o.reduce((a, v) => a + v), 100);
  assert.match(main, /class="quote"[\s\S]{0,420}Example review</);
});
test('every photo and video on the page is in the project, and none is left out of the live site', () => {
  const skip = existsSync(new URL('../.git/info/exclude', import.meta.url)) ? readFileSync(new URL('../.git/info/exclude', import.meta.url), 'utf8') : '';
  for (const f of new Set([...html.matchAll(/\.\.\/(assets\/(?:images|video)\/[\w-]+\.\w+)/g)].map(m => m[1]))) { assert.ok(existsSync(new URL('../' + f, import.meta.url)), f); assert.ok(!skip.includes(f), f + ' is excluded'); }
});
test('no leftover notes or test plan', () => assert.doesNotMatch(html, /built this way|Test plan|class="ex"|id="test"/));
test('design and script files carry a version, so an old saved copy cannot break the layout', () => assert.equal([...html.matchAll(/(lowtide\.css|landing-page\.css|landing-page\.js)\?v=[0-9a-f]{8}"/g)].length, 3));
