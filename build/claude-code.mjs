// Builds claude-code/index.html: how the plan would be run week by week, with a sample report made from the brief's figures.
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {withSide} from './side.mjs';
import {TEST} from '../data/concepts.js';
import {PLAN, diagnose} from '../data/model.js';
const b = JSON.parse(readFileSync(new URL('../data/brief.json', import.meta.url))), d = diagnose(b), S = b.store, X = b.context, [, A, Z] = d.months;
const k = v => '$' + (v / 1000).toFixed(1).replace('.0', '') + 'k', c = v => '$' + v.toFixed(2), n = v => v.toLocaleString('en-AU'), pc = (v, q = 0) => (v * 100).toFixed(q) + '%', line = c(d.value90);
const retarget = b.campaigns.rows.find(x => x.id === 'retargeting').m3Spend, next = PLAN.budget.find(x => x.id === 'retargeting').spend;
const table = (heads, rows, cls) => `<div class="scroll"><table class="${cls}"><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(q => `<tr>${q.map((x, i) => `<td data-l="${heads[i]}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const routine = [
  ['Every morning', `Checks yesterday's orders and ad spend against our rules: ${line} to grow, $60 to undo. Flags tracking that looks broken, and any rival price change`, 'Media buyer: act or wait', '<a href="../control-room/index.html">Control room</a>'],
  ['Monday', 'Drafts the short Monday message to go with the dashboard', 'Rahil: check it, then send it', '<a href="#monday">Sample message</a>'],
  ['Every week', `Flags tired ads, and any ad that has spent $${TEST.early} over at least three days with no customers. Reads the test results`, 'Media buyer: pause it, keep it or give it more', '<a href="../ads/index.html#rules">How we pick winners</a>'],
  ['Every week', 'Lists searches that cost money and brought no sales', 'Media buyer: which ones to block', 'Needs live data'],
  ['Every week', 'Turns what won into new ad ideas, with a full brief for each', 'Creative strategist: which two to make', '<a href="../briefs/index.html">Creative brief</a>'],
  ['Before a launch', 'Builds the page, popup or test version. Checks links, prices and phone layout', 'CRO lead: what goes live', '<a href="../landing-page/index.html">Product page</a> and <a href="../flows/index.html#popup">popup</a>'],
  ['Every month', "Drafts the monthly report and next month's budget. Updates the forecast, and checks rivals' ads and pages again", 'Rahil and the founder: agree the changes on a 60-minute call', '<a href="../competitors/index.html">Competitor check</a> and <a href="../control-room/index.html#forecast">forecast</a>']];
const reports = [['Live dashboard', 'For the founder, any time', `Profit, cost per new customer, and whether we can spend more. <a href="../control-room/index.html#profit">Open the example</a>`], ['Monday message', 'For the founder, every week', 'A short note: what happened, why, and what we\'re doing about it. It links to the dashboard. <a href="#monday">See a sample</a>'], ['Monthly report and call', 'For the founder and team', 'A written review of the whole month and what we\'ll change next. We send it first, then talk it through for 60 minutes.'], ['Morning alert', 'For the team', 'Only sent when a rule is broken or a number looks wrong. No news means no message.']];
const brain = [[`Our main ad started to tire within 11 weeks. ${pc(X.topAdHookRate[0])} of people stopped to watch it, now ${pc(X.topAdHookRate[1])} do`, 'Ad results', 'Make new versions of a winner before it tires'],
  [`Retargeting went from ${k(b.campaigns.rows.find(x => x.id === 'retargeting').m1Spend)} to ${k(retarget)}, but new customer orders fell from ${n(S.newOrders[0])} to ${n(S.newOrders[2])}`, 'Ad spend and store orders', 'Judge it on total store orders, not on what the ad platform claims'],
  [`Phones bring ${pc(X.mobileSessionShare)} of visits, but only ${pc(X.mobileCvr, 1)} buy. On desktop, ${pc(X.desktopCvr, 1)} do`, 'Store and website data', 'Design and test every page on a phone first']];
const total = PLAN.budget.reduce((t, x) => t + x.spend, 0);
mkdirSync(new URL('../claude-code/', import.meta.url), {recursive: true});
writeFileSync(new URL('../claude-code/index.html', import.meta.url), withSide('claude-code', `<!DOCTYPE html>
<html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Low Tide: how we'd run it with Claude Code</title>
<link rel="stylesheet" href="../assets/agency.css"><link rel="stylesheet" href="claude-code.css"></head><body><main>
<h1>How we'd run it, <em>with Claude Code</em></h1>
<p class="lede">A plan only works if someone keeps checking it. Claude Code does the checking, drafting and building. People make the decisions. Where there's a link, we've already made an example.</p>
<h2>The routine, <em>week in, week out</em></h2>${table(['When', 'What Claude Code does', 'What a person decides', 'See an example'], routine, 'routine')}
<h2>Low Tide's brain, <em>where we keep what we learn</em></h2><p class="lede">Every result is saved in one place: what won, what didn't and why. The next brief, test and budget start from there. These three come from the numbers you've already given us.</p>${table(['What we learned', 'Where it came from', 'What we do differently'], brain, 'routine learned')}
<h2>Reporting <em>that gives an answer</em></h2><div class="three four">${reports.map(([h, w, t]) => `<section><p class="who">${w}</p><h3>${h}</h3><p>${t}</p></section>`).join('')}</div>
<h3 class="row" id="monday">Sample Monday message</h3><div class="pair"><article class="mail"><p class="tag">The brief has no weekly figures, so this uses Month 3.</p>
<h3>We're cutting ad spend to $${total / 1000}k next month</h3>
<h4>What happened</h4><p>Profit after ads fell ${pc(1 - Z.contributionAfterAds / A.contributionAfterAds)} to ${k(Z.contributionAfterAds)}. A new customer now costs ${c(Z.ncac)}, but gives back ${line} in 90 days.</p>
<h4>Why</h4><ul><li>Since Month 1, ${k(d.captureIncrease)} of the extra ${k(S.adSpend[2] - S.adSpend[0])} in ads went to campaigns that often reach people already close to buying.</li><li>Our main ad for new customers is wearing out. ${pc(X.topAdHookRate[1])} of people stop to watch it, down from ${pc(X.topAdHookRate[0])}.</li><li>Fewer visitors buy: ${pc(S.conversionRate[2], 1)}, down from ${pc(S.conversionRate[1], 1)}. We're still checking why.</li></ul>
<h4>What we're doing about it</h4><ul><li>Cutting retargeting from ${k(retarget)} to ${k(next)} a month.</li><li>Making two new ads to replace the tired one.</li><li>Testing fixes to the phone version of the website.</li></ul>
<p><b>What we need from you:</b> your margin by product.</p>
<p><a href="../control-room/index.html#profit">See the dashboard</a></p></article>
<a class="shot" href="../control-room/index.html#profit"><img src="../assets/images/dashboard-profit.webp" alt="The example dashboard, showing profit after ads for the last three months" width="1140" height="900"><span>The dashboard it links to</span></a></div>
<p class="fine">Claude Code would draft the message and the report from live data. Rahil would check them, change them and send them.</p>
<h2>What stays <em>with people</em></h2><div class="three"><section><h3>Money</h3><p>It can suggest a budget change. It can't make one. A person approves every move.</p></section><section><h3>Promises</h3><p>No claim, price or review goes out without a source and a person's sign-off.</p></section><section><h3>Customer data</h3><p>It starts with view-only access and works from totals. It doesn't need names or email addresses.</p></section></div>
<p class="fine">This isn't connected to live accounts, because Low Tide is made up. It shows how we'd work, using the brief's figures.</p>
</main></body></html>`, [['routine', 'The weekly routine', 'The routine'], ['brain', "Low Tide's brain", "Low Tide's brain"], ['reporting', 'Reporting', 'Reporting'], ['monday', 'Sample Monday message'], ['people', 'What stays with people', 'What stays']]));
console.log('claude code page built');
