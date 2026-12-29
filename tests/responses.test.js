import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html = readFileSync(new URL('../responses/index.html', import.meta.url), 'utf8');
const part = id => html.split(`id="${id}"`)[1].split('</section>')[0], text = h => h.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');
test('founder reply is 200 words or fewer', () => {
  const words = text(part('founder').split('<article')[1].replace(/^[^>]*>/, '').split('</article>')[0]).trim().split(/\s+/).length;
  assert.ok(words > 100 && words <= 200, words + ' words');
});
test('team budget table adds up to $120k', () => {
  const v = [...part('team').matchAll(/<td class="r">\$(\d+)k<\/td>/g)].map(m => +m[1]);
  assert.equal(v.length, 7); assert.equal(v.reduce((a, c) => a + c, 0), 120);
});
test('all five situations are answered and no dash or broken value slipped in', () => {
  assert.equal((html.match(/class="qa"/g) || []).length, 5); assert.doesNotMatch(text(html), /[–—]|NaN|undefined/);
});
test('shared facts match the deck', () => {
  const deck = text(readFileSync(new URL('../deck/index.html', import.meta.url), 'utf8')), doc = text(html);
  for (const f of ['$43.50', '$56.00', '$120k', '$98.5k', '$48.00', '2,500']) { assert.ok(deck.includes(f), 'deck ' + f); assert.ok(doc.includes(f), 'doc ' + f); }
});
