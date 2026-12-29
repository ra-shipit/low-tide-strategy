// Builds index.html, the page people land on. What was asked for comes first and the extras are kept apart.
import {readFileSync, writeFileSync} from 'node:fs';
import {icon} from './icons.mjs';
import {withSide, VIDEO} from './side.mjs';
import {PLAN, diagnose, project} from '../data/model.js';
const b = JSON.parse(readFileSync(new URL('../data/brief.json', import.meta.url)));
const d = diagnose(b), M1 = d.months[0], M3 = d.months[2], k = v => '$' + (v / 1000).toFixed(1).replace('.0', '') + 'k', k0 = v => '$' + Math.round(v / 1000) + 'k', c = v => '$' + v.toFixed(2);
const spend = PLAN.budget.reduce((t, x) => t + x.spend, 0), commit = project(b, PLAN.scenarios.base)[5].revenue;
const extra = (ic, h, p, u) => `<a class="card" href="${u}/index.html">${icon(ic)}<h3>${h}</h3><p>${p}</p></a>`;
writeFileSync(new URL('../index.html', import.meta.url), withSide('home', `<!DOCTYPE html>
<html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Low Tide Coffee: start here</title>
<link rel="stylesheet" href="assets/agency.css"><link rel="stylesheet" href="home.css"></head><body><main>
<h1>Low Tide Coffee: <em><span class="nb">90-day</span> growth strategy</em></h1>
<p class="lede">Low Tide is spending more on ads and selling less. This is the plan to fix that, and what it takes to grow towards $700k a month.</p>
<p class="by">Rahil Shah</p>
<h2>What you <em>asked for</em></h2>
<div class="core">
<a class="big" href="deck/index.html"><span>Part 1</span><h3>Strategy deck</h3><p>What went wrong, the 90-day plan, next month's budget and the targets. Written for the founder.</p><b>Open the deck</b></a>
<div class="big"><span>Parts 2, 3 and 4</span><h3>Written answers</h3><p>One document you can print.</p><ul><li><a href="responses/index.html#team">Message to the team</a></li><li><a href="responses/index.html#founder">Reply to the founder</a></li><li><a href="responses/index.html#situations">Five situational answers</a></li></ul></div>
<a class="big" href="${VIDEO}" target="_blank" rel="noopener"><span>Video</span><h3>Deck walkthrough</h3><p>The deck, presented as if you were the client.</p><b>Watch the video</b></a>
</div>
<h2>The plan <em>in four numbers</em></h2>
<div class="nums">
<div><b>${k(M1.contributionAfterAds)} to ${k(M3.contributionAfterAds)}</b><p>Monthly profit after ads, two months ago and now.</p></div>
<div><b>${c(M3.ncac)}</b><p>What a new customer costs today. We make ${c(d.value90)} from them in 90 days, before ads.</p></div>
<div><b>${k(spend)}</b><p>Next month's ad spend, down from ${k(b.store.adSpend[2])}. It goes up only when the numbers allow it.</p></div>
<div><b>${k0(commit)}</b><p>Monthly revenue we commit to by month six. At that pace, we reach $700k in month ten.</p></div>
</div>
<h2>Extras, <em>if you want more</em></h2><p class="fine">None of this was asked for. It shows how the plan would look once the team builds it.</p>
<a class="card wide" href="claude-code/index.html">${icon('build')}<div><h3>How we'd run it with Claude Code</h3><p>The weekly routine for reporting, optimising, briefing and building, with a sample Monday message.</p></div></a>
<h3 class="row">The work</h3><div class="grid">${extra('ads', 'Ten example ads', 'Images, carousels and video storyboards, with the rules for picking winners.', 'ads')}${extra('doc', 'Creative brief', 'Words, shots, sizes and dates for all ten ads, ready for a designer.', 'briefs')}${extra('page', 'Example product page', 'A House Blend page built to turn more ad clicks into orders.', 'landing-page')}${extra('mail', 'Email, SMS and popup', 'Every message, when it goes out, and a popup you can try.', 'flows')}</div>
<h3 class="row">The numbers</h3><div class="grid">${extra('chart', 'Control room', 'An example dashboard that answers one question: can we spend more?', 'control-room')}${extra('money', 'Unit economics', 'How each order and customer turns into profit. Try your own numbers.', 'unit-economics')}${extra('search', 'Competitor check', 'What eight Australian coffee brands do on their pages and in their ads.', 'competitors')}${extra('key', 'All assumptions', 'Everything the brief did not tell us, and why we chose what we did.', 'assumptions')}</div>
<h2>Good <em>to know</em></h2><ul class="know"><li>Low Tide is made up. The product details, reviews and photos are examples, and are labelled that way.</li><li>Figures from the brief are used exactly as given. Everything else is on the <a href="assumptions/index.html">assumptions page</a>.</li><li>Claude Code helped write and build these pages and did the calculations.</li></ul>
</main></body></html>`));
console.log('front page built');
