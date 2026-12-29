// Builds briefs/index.html: the working brief for designers, editors and creators.
import {withSide} from './side.mjs';
import {mkdirSync, writeFileSync} from 'node:fs';
import {ADS, IDEAS} from '../data/concepts.js';
import {BRIEFS as B, SIZES, SAFE, SHOOTS, NEEDS, filesFor} from '../data/briefs.js';
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const li = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const pic = (n, alt) => `<img src="../assets/images/${n}.webp" alt="${esc(alt || '')}" loading="lazy">`;
const table = (heads, rows, cls = '') => `<div class="scroll"><table class="${cls}"><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${heads[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const live = a => B[a.id].live || a.live;
const day = s => { const [, d, w] = s.match(/(\w{3}), week (\d)/); return w * 7 + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].indexOf(d); };
const list = Object.keys(B).map(id => ADS.find(a => a.id === id)).sort((x, y) => day(live(x)) - day(live(y)));
const title = a => ({fix: 'Bad coffee?', dates: "Don't commit on the first date.", catalogue: 'The product frame', dan: 'A real customer review', range: '$1.44 a double shot'})[a.id] || a.line.join(' ');
const total = list.reduce((n, a) => n + filesFor(a, B[a.id]).length, 0);
const refs = a => a.type === 'static' || a.type === 'collection' ? [pic(a.art, a.alt)] : a.cards ? a.cards.map(c => pic(c.art || c.img, c.alt)) : a.shots ? a.shots.map(s => pic(s.img)) : a.type === 'catalogue' ? a.items.map(i => pic(i[0], i[1])) : [];
const words = a => a.cards ? `<ol>${a.cards.map(c => `<li><b>${c.big}</b>${c.small ? ` ${c.small}` : ''}</li>`).join('')}</ol>`
  : a.shots ? `<ol>${a.shots.map(s => `<li><b>${s.t}.</b> ${s.do}.<br>Caption: "${s.cap}"</li>`).join('')}</ol>`
  : a.frame ? `<p><b>${a.frame[0]}</b> ${a.frame[1]}</p><p>Price: from the shop, never typed in.</p>`
  : a.quote ? '<p><b>Waiting on a real review.</b> Use the customer\'s exact words.</p>'
  : `<p><b>${a.line.join(' ')}</b></p>${a.id === 'themselves' ? '<p>Switch to compostable</p>' : ''}`;
const copyBlock = (label, text) => `<div class="copy"><div><small>${label}</small><p>${text.replace(/\n/g, '<br>')}</p></div><button data-copy="${esc(text)}" aria-label="Copy ${label.toLowerCase()}">Copy</button></div>`;
const meta = a => [copyBlock('Main text', a.text.join('\n')), ...(a.cards ? a.cards.map((c, i) => copyBlock(`Headline, card ${i + 1}`, c.head)) : a.head ? [copyBlock('Headline', a.head)] : []), a.desc ? copyBlock('Description', a.desc) : '', copyBlock('Button', a.cta)].join('');
// Each brief is handed over on its own, so it carries its own sizes. Only the ones that ad needs.
const sizesFor = a => [...new Set(filesFor(a, B[a.id]).map(f => f.size))];
const useFor = (a, s) => a.cards ? `All ${a.cards.length} cards` : a.type === 'collection' ? 'The cover image' : a.type === 'catalogue' ? 'The frame' : a.shots ? 'Reels and Stories, for both videos and the cover image' : s.use;
const sizes = a => `<ul>${sizesFor(a).map(s => `<li><b>${s.ratio}</b>, ${s.px}. ${useFor(a, s)}</li>`).join('')}</ul>${sizesFor(a).includes(SIZES.tall) ? `<p>On the 9:16, keep words, logos and faces out of the top ${SAFE.top}%, the bottom ${SAFE.bottom}% and ${SAFE.side}% at each side.</p>` : ''}`;
const card = a => { const b = B[a.id], idea = IDEAS.find(i => i.ads.includes(a)), r = refs(a);
  return `<article class="brief" id="${a.id}"><header><div><p class="meta">${idea.product} · ${a.format}</p><h2>${title(a)}</h2><p class="one">${b.one}</p></div>
<dl><div><dt>Who makes it</dt><dd>${b.who}</dd></div>${b.film ? `<div><dt>Filmed by</dt><dd>${b.film}</dd></div>` : ''}<div><dt>${sizesFor(a).length > 1 ? 'Sizes' : 'Size'}</dt><dd>${sizesFor(a).map(s => s.ratio).join(' and ')}</dd></div><div><dt>First draft</dt><dd>${b.draft}</dd></div><div><dt>Final files</dt><dd>${b.final}</dd></div><div><dt>Goes live</dt><dd>${live(a)}</dd></div></dl></header>
${r.length ? `<div class="refs">${r.join('')}</div><p class="fine">These show the idea, not the layout. <a href="../ads/index.html#${a.id}">See it as an ad</a></p>` : ''}
<div class="cols"><section><h3>Who it's for</h3><p><b>${idea.who}.</b> ${idea.truth}</p></section>
<section><h3>${a.shots ? `Shots and captions` : 'Words on the picture'}</h3>${b.length ? `<p>${b.length}, tall. It has to make sense with the sound off.</p>` : ''}${words(a)}${b.spare ? `<p>Film two spare openings, so we can change the start without a reshoot: ${b.spare.map(s => `"${s}"`).join(' and ')}</p>` : ''}</section>
<section><h3>Must have</h3>${li(b.must)}<h3>Leave out</h3>${li(b.not)}</section>
<section><h3>Photos and footage</h3><p>${b.asset}.</p><h3>${sizesFor(a).length > 1 ? 'Sizes' : 'Size'}</h3>${sizes(a)}<h3>Files to deliver</h3><ul class="files">${filesFor(a, b).map(f => `<li><code>${f.name}</code><small>${f.size.px}</small></li>`).join('')}</ul></section></div>
<div class="ask"><b>Answer needed from ${a.id === 'blind' ? 'the creator' : 'Low Tide'}: ${b.due.toLowerCase().startsWith('on') ? 'on the day' : 'by ' + b.due}</b><p>${b.ask}</p><p>If the answer is no or unclear: ${b.no}</p></div>
${a.quote ? '' : `<details><summary>Text for Ads Manager (for the media buyer)</summary><div class="copies">${meta(a)}</div></details>`}</article>`; };
mkdirSync(new URL('../briefs/', import.meta.url), {recursive: true});
writeFileSync(new URL('../briefs/index.html', import.meta.url), withSide('briefs', `<!DOCTYPE html>
<html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Low Tide: creative brief for the team</title>
<link rel="stylesheet" href="../assets/agency.css"><link rel="stylesheet" href="briefs.css"></head><body><main>
<h1>Creative brief: <em>ten ads in four weeks</em></h1>
<p class="lede">For designers, video editors and creators. One tired ad takes 58% of the prospecting budget, so we need new ideas, not new versions of it. Everything to make each ad is here: the words, photos, sizes, file names and dates.</p>
<div class="three"><section><h3>Already decided</h3>${li(['The idea and the exact words', 'The facts and prices', 'The sizes and dates'])}</section>
<section><h3>Up to you</h3>${li(['Layout, crop and type', 'Light, props and colour', 'Pace, cuts and sound'])}</section>
<section><h3>If something clashes</h3>${li(['For the words, this brief wins', "For facts, Low Tide's written answer wins", 'Still stuck? Ask Rahil the same day'])}</section></div>
<h2>What's due, <em>and when</em></h2>${table(['Ad', 'Format', 'Who', 'First draft', 'Final files', 'Goes live', 'Files'], list.map(a => [`<a href="#${a.id}">${title(a)}</a>`, a.format, B[a.id].who, B[a.id].draft, B[a.id].final, live(a), filesFor(a, B[a.id]).length]), 'due')}
<p class="fine">${total} files in all. The eight test ads share $12,000 of ad spend. The product frame and the review use the retargeting budget. Until they are ready, the current retargeting ads keep running.</p>
<h2>What we need <em>before we start</em></h2><p class="fine top">Low Tide is made up, so there is no real asset folder. The photos here are stand-ins from <a href="https://unsplash.com/license">Unsplash</a>, and the House Blend bag is our own 3D image.</p>${table(['What', 'From', 'Due'], NEEDS)}
<h2>Three shoots <em>cover all of it</em></h2>${table(['When', 'Shoot', 'What to get', 'Used in'], SHOOTS)}
<h2>Rules for <em>every ad</em></h2><div class="three"><section><h3>Sizes</h3><ul>${Object.values(SIZES).map(s => `<li><a href="${s.src}">${s.ratio}</a>, ${s.px}. ${s.use}</li>`).join('')}</ul></section>
<section><h3>Tall videos and images</h3><p>Keep words, logos and faces out of the top ${SAFE.top}%, the bottom ${SAFE.bottom}% and ${SAFE.side}% at each side. Buttons and account names cover those areas.</p><p>Use original sound, or music cleared for ads.</p></section>
<section><h3>Look and honesty</h3>${li(['Headlines in Bricolage Grotesque, on photos of real coffee', 'One idea per ad, readable on a phone at arm\'s length', 'No made-up reviews, ratings or awards', "No AI people or products shown as real"])}</section></div>
<div class="briefs" id="all">${list.map(card).join('\n')}</div>
<h2>Before you <em>send it</em></h2><div class="three"><section><h3>Check your own work</h3>${li(['Can you get the idea in two seconds, on a phone?', 'Do the words match this brief exactly?', 'Are the sizes and file names right?'])}</section>
<section><h3>How feedback works</h3>${li(['You get one set of notes, from one person', 'Notes come back the same day', 'Two rounds. If it needs a third, we talk'])}</section>
<section><h3>After it runs</h3>${li(['You see the results every week', 'Few people stop: new opening', "They stop but don't click: new message", "They click but don't buy: we fix the page first"])}</section></div>
</main><script src="briefs.js"></script></body></html>`, [['due', "What's due", "What's due"], ['needs', 'What we need first', 'What we need'], ['shoots', 'Three shoots', 'Three shoots'], ['rules', 'Rules for every ad', 'Rules for'], ['all', 'The ten briefs'], ['send', 'Before you send it', 'Before you']]));
console.log('briefs built:', list.length, 'ads,', total, 'files');
