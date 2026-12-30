// Builds responses/index.html. Calculated figures come from data/model.js, the same source as the deck.
import {TEST} from '../data/concepts.js';
import {withSide} from './side.mjs';
import {readFileSync, writeFileSync} from 'node:fs';
import {PLAN, diagnose, project, testResult, sampleSize} from '../data/model.js';
const b = JSON.parse(readFileSync(new URL('../data/brief.json', import.meta.url)));
const d = diagnose(b), S = b.store, base = project(b, PLAN.scenarios.base), t = testResult(b.landingPageTest), T = b.landingPageTest;
const n = v => Math.round(v).toLocaleString('en-AU'), k = v => '$' + Math.round(v / 1000) + 'k', k1 = v => '$' + (v / 1000).toFixed(1).replace('.0', '') + 'k', c = v => '$' + v.toFixed(2), pc = (v, p = 0) => (v * 100).toFixed(p) + '%';
const line = d.value90, cost = d.months[2].ncac, total = PLAN.budget.reduce((a, r) => a + r.spend, 0), meta = PLAN.meta.map(m => m.spend), goog = PLAN.google.map(m => m.spend), wk = PLAN.prospectingWeekly;
const cap = i => b.campaigns.rows.filter(r => ['retargeting', 'brand'].includes(r.id)).reduce((x, r) => x + r[i], 0);
const daysNeeded = sampleSize(t.pa, .15) / (T.control.sessions / T.days);

const need = [['Creative', [['Two replacement ads, one for beans and one for pods', 'Live Mon, week 2'], ['Two new concepts a week. <a href="../briefs/index.html">Full brief for all ten ads</a>', 'Every Fri from week 2']]],
  ['Landing pages', [['Phone fixes, tested on all phone visits', 'Wed, week 2'], ['Half of ad clicks go to that product\'s page, half to the homepage', 'Wed, week 2'], ['First bundle, and an add-on in the cart', 'Wed, week 3'], ['New House Blend page. It has to beat the current one', 'Fri, week 4']]],
  ['Email and SMS', [['Abandoned checkout flow live. Welcome and cart flows improved', 'Fri, week 2'], ['<a href="../flows/index.html#groups">Offers by customer group</a>. Regulars first, the bundle once it\'s live', 'From Wed, week 2'], ['Post-purchase, reorder and subscribe flows, and a new popup test', 'Fri, week 4'], ['Apply for the SMS sender name. Then text opted-in people only', 'Mon, week 1']]]];
const asks = `<table class="asks"><tr><th>Team</th><th>What we need</th><th>By when</th></tr>${need.map(([who, a]) => a.map(([x, w], i) => `<tr${i ? '' : ' class="top"'}><td>${i ? '' : who}</td><td>${i + 1}. ${x}</td><td><b>${w}</b></td></tr>`).join('')).join('')}</table>`;
const team = `<p>Hey team,</p>
<p><b>Our direction: win new customers profitably, then earn the second order.</b> A new customer gives Low Tide ${c(line)} back in 90 days. Last month each one cost ${c(cost)}. So ${c(line)} is the number we all work to. Week 1 starts the Monday after the founder signs off. Prep starts now.</p>
<h3>Do this first</h3>
<ul class="first"><li><b>Media buyers:</b> move to the ${k(total)} split, exclude brand from Performance Max, set up the retargeting test. <i>Wed, week 1</i></li>
<li><b>Creative:</b> make two ads to replace the Meta prospecting ad that's been live 11 weeks. It takes 58% of spend, and its hook rate fell from 31% to 22%. Media buyers will send the link. <i>Fri, week 1</i></li>
<li><b>CRO:</b> build the phone fixes: add to cart always in view, express checkout, clear delivery cost. <i>Wed, week 2</i></li>
<li><b>Email and SMS:</b> stop emailing the full list. For now, only people who clicked or bought in 90 days. <i>Mon, week 1</i></li></ul>
<h3>Media buyers: ${k(total)} next month, down from ${k(S.adSpend[2])}</h3>
<table><tr><th>Campaign</th><th class="r">Budget</th><th>Audience and structure</th></tr>
<tr><td>Meta prospecting</td><td class="r">${k(meta[0] + meta[1] + meta[2])}</td><td>Broad, existing customers excluded. One campaign budget, three ad sets: beans (about ${k(meta[0])}), pods (about ${k(meta[1])}), Taster Pack (${k(meta[2])} cap)</td></tr>
<tr><td>Meta creative testing</td><td class="r">${k(meta[3])}</td><td>Same audience and exclusions. Winners move to prospecting. Turn an ad off after $${TEST.early} over at least three days with no customers</td></tr>
<tr><td>Meta retargeting</td><td class="r">${k(meta[4] + meta[5])}</td><td>Cart and checkout, 14 days (${k(meta[4])}). Viewers and engagers, 30 days (${k(meta[5])}). No overlap, no recent buyers, no extra discount</td></tr>
<tr><td>Google branded search</td><td class="r">${k(goog[0])}</td><td>Exact and phrase match on brand terms only</td></tr>
<tr><td>Google Performance Max</td><td class="r">${k(goog[1])}</td><td>Brand excluded. Asset groups for beans, pods and Taster Pack</td></tr>
<tr><td>Google Shopping</td><td class="r">${k(goog[2])}</td><td>Bestsellers only: beans and pods. Judged together with Performance Max</td></tr>
<tr><td>Google non-brand search</td><td class="r">${k(goog[3])}</td><td>One campaign. Ad groups for beans, pods and subscriptions</td></tr>
<tr><td>TikTok</td><td class="r">Paused</td><td>Back on day 31 with a ${k(PLAN.tiktokRestart)} test of new, native videos</td></tr></table>
<p>Prospecting and testing: ${k1(wk[0])} in week 1, rising to ${k1(wk[3])} in week 4. Please don't jump ahead of the new ads.</p>
<h3>What we need, in priority order</h3>
${asks}
<h3>How we'll judge it</h3>
<p>Profit first, not platform ROAS. By day 30: ${k1(base[0].contributionAfterAds)} profit after ads, up from ${k1(d.months[2].contributionAfterAds)}, with ${n(base[0].newOrders)} new customer orders at ${c(base[0].ncac)} or less (${c(line)} by day 90). Spend goes up only if new customers average ${c(line)} or less over 14 days. It stays up only if the extra customers do too. If we're above $60 after 14 days, we undo the change.</p>
<p><b>Check-ins:</b> we'll catch up once a week, 30 minutes on numbers, ads and tests. Every two weeks, we'll also do a full review of the budget split. If something breaks or you're stuck, speak up the same day.</p>
<p>Thanks,<br>Rahil</p>`;

const reply = `<p>Hey,</p>
<p>You're right to ask. It isn't fine, and fixing it is our job now. Monthly sales have dropped from ${k(S.revenue[0])} to ${k(S.revenue[2])} while ad spend went up.</p>
<p>We wouldn't go to $200k next month. Retargeting and brand search look great because they mostly reach people who already know you. That ${k(cap('m3Spend'))} was ${k(cap('m1Spend'))} two months ago, and new customer orders still fell.</p>
<p>The real problem: each new customer costs $${Math.round(cost)} and gives back ${c(line)} profit in 90 days. Spending more now means losing more.</p>
<p>So next month we cut to ${k(total)} and put more of it into winning new customers. We'll launch stronger ads, build a higher-converting product page, fix buying on phones, and rebuild your email flows around each customer group.</p>
<p>Once a new customer costs ${c(line)} or less, we add up to $20k a month. Our target is ${k(base[5].spend)} by month six, with sales near ${k(base[5].revenue)} and profit after ads up from ${k1(d.months[2].contributionAfterAds)} to about ${k(base[5].contributionAfterAds)}. That's short of your $700k goal, and we'd rather say so now. At that pace, you'd reach it in month ten, spending your $200k.</p>
<p>We'll walk you through it tomorrow, then update you every Monday, good news or bad.</p>
<p>Rahil</p>`;

const qa = [
['The test result', 'The client wants to roll out the variant today, after 9 days.', `<p class="ans">Don't roll it out today. Keep the test running and check the margin first.</p>
<ul><li><b>It's promising, but not proven.</b> Conversion went from ${pc(t.pa, 1)} to ${pc(t.pv, 1)}, up ${pc(t.cvrLift)}. But it could still be luck. Two equally good pages would show a gap this big about 1 time in 10, and we want that under 1 in 20 first.</li>
<li><b>The money moved much less.</b> Average order value fell from $${T.control.aov} to $${T.variant.aov}. Revenue per visit is up only ${pc(t.rpsLift, 1)}, from ${c(t.rpsControl)} to ${c(t.rpsVariant)}.</li>
<li><b>Find out why orders got smaller.</b> If the variant sells more on discount, it could be making less profit per visit than the page we have.</li>
<li><b>Set the end date now.</b> Two full weeks is the minimum. At this traffic, a firm answer on a ${pc(t.cvrLift)} lift takes about four weeks in total. We roll out if profit per visit is higher. From now on, we agree the end date and the success metric before any test starts.</li></ul>
<p>I'd tell the client: "This looks good and we want it to win too. Let's make sure it makes you more money, not just more orders."</p>`],
['The overspend', "It's 4pm on a Friday. A media buyer's error has overspent a client's budget by $9,000, and they haven't noticed.", `<p class="ans">Stop it, confirm it, and tell the client today.</p>
<ol><li><b>Stop the overspend and get the facts.</b> Cap the campaigns, then confirm the amount, the cause and the days it hit with the media buyer. Switch on spend limits and daily alerts before anything else changes.</li>
<li><b>Get a first read on what it bought.</b> Compare total store sales and new customer orders on those days with similar days, not just what the ad platforms claim. At a 50% margin, $9,000 needs $18,000 in extra revenue to pay for itself.</li>
<li><b>Tell our leadership.</b> Share the mistake and the first read, and agree how we'll make it right if the spend doesn't pay for itself.</li>
<li><b>Call the client before the end of the day.</b> I'd say what happened, that it was our error and that it's stopped. <b>I'd also tell them what we've put in place so it doesn't happen again:</b> spend limits and daily alerts. Then I'd share the early numbers, and say when they'll get the full result and our next steps. If the numbers aren't ready, I'd still call. I'd ask how they want ads to run for the rest of the month, then put it all in writing.</li>
<li><b>Close it out next week.</b> Send the full result, good or bad. If the spend didn't pay for itself, we action what leadership agreed. Go through it with the media buyer to fix the process, not to blame them. Then add the same safeguards to every account.</li></ol>
<p>Good results wouldn't excuse the mistake. The client hears about it today either way.</p>`],
['The disagreement', 'The media buyer blames the creative. The creative strategist blames targeting and structure. The client call is tomorrow.', `<p class="ans">Get them both on a call today, look at the evidence together, and go to the client with one view.</p>
<ul><li><b>Ask each of them:</b> "What would we see in the account if you were right?"</li>
<li><b>Signs it's creative:</b> hook and click rates are falling on the main ads, and newer ads do better with the same audience.</li>
<li><b>Signs it's structure:</b> the ads still hold attention, but spend is stuck on a few ad sets, audiences overlap, or good new ads get no budget.</li>
<li><b>Check what neither has raised:</b> tracking, the landing page, the offer, price and stock.</li>
<li><b>Then I decide.</b> It may be a bit of both, so we pick the most likely cause, change that first, and agree what result would prove us wrong.</li></ul>
<p>On tomorrow's call, the client hears what we know, what we're still checking, what changes this week and when they'll see a result. They don't hear an internal argument. From then on, media and creative review results together every week.</p>`],
['The clash', "It's Monday morning. One client's sales dropped 30% over the weekend, another has a QBR at 2pm with an unfinished deck, and a third is \"reviewing agencies\".", `<p class="ans">Both worried clients hear from me by 9:45. Then I get the QBR finished.</p>
<table class="day"><tr><th>Time</th><th>What I do</th></tr>
<tr><td>9:00</td><td><b>Reviewing agencies.</b> I message the relevant internal teams for a short summary of this client's performance to review. In the meantime, I call the client myself. I listen, ask what's behind it, and book a proper talk for this afternoon. I let our leadership know.</td></tr>
<tr><td>9:15</td><td><b>Sales drop.</b> 15 minutes with the media buyer: site, checkout, tracking, stock, and any ads that stopped. Is it a real drop or a reporting problem?</td></tr>
<tr><td>9:30</td><td><b>Sales drop.</b> I tell the client what we've found, who's on it and when they'll next hear from me. The media buyer leads the fix.</td></tr>
<tr><td>9:45</td><td><b>QBR.</b> Split the missing slides across the team. I write the overall story: results, what we learned, what's next, etc. Finished by 12:30, then a run-through.</td></tr>
<tr><td>2:00</td><td><b>QBR.</b> A shorter, finished deck beats a long one with gaps.</td></tr>
<tr><td>3:30</td><td><b>Reviewing agencies.</b> The proper talk. We go through their concerns and the performance summary, then I send a short plan with dates by the next day.</td></tr>
<tr><td>4:45</td><td><b>Close out.</b> Update the sales drop client on what's been done, and what's still being done, to recover performance. Then I chat with the relevant team about why the QBR deck was unfinished on the day, and how I can help, whether that's workload, processes, etc.</td></tr></table>
`],
['The gap in scope', "A paid-media-only client is losing sales to a poor mobile website, but CRO isn't in their scope.", `<p class="ans">Raise it early, show what it's costing them, and prove the fix with a quick test.</p>
<ul><li><b>Bring proof.</b> Mobile and desktop conversion side by side, where people drop off, and a screen recording of someone trying to buy.</li>
<li><b>Put a dollar figure on it.</b> "If mobile got this much closer to desktop, it'd be worth about this much a month."</li>
<li><b>Offer a one-off test page.</b> With Claude Code, we can build a better mobile page much faster than before. If the client's happy to try it, half the mobile ad clicks go to the new page and half to the current one.</li>
<li><b>Let the result make the case.</b> If the new page makes more profit per visit, we propose adding CRO to the scope, with the numbers to back it up. If it doesn't, we share what we learned.</li>
<li><b>Give them another way.</b> If they'd rather fix it themselves, we give their developer a short list of what to fix first.</li></ul>
<p>I'd say: "Your ads are bringing in the right people, but too many leave on their phone before they can buy. We'd like to build one page and show you the difference." I'd agree the free test with our leadership first, and be clear with the client that it's a one-off.</p>`]];

const words = reply.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).length;
if (words > 200) throw Error('Founder reply is ' + words + ' words');
if (daysNeeded < 25 || daysNeeded > 30) throw Error('"about four weeks" no longer holds: ' + daysNeeded);
writeFileSync(new URL('../responses/index.html', import.meta.url), withSide('responses', `<!DOCTYPE html>
<html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Low Tide Coffee: team message, founder reply and situational answers</title>
<link rel="stylesheet" href="../assets/agency.css"><link rel="stylesheet" href="responses.css"></head><body>
<header><h1>Low Tide Coffee: <em>the written answers</em></h1><p>Parts 2, 3 and 4. Rahil Shah</p>
<nav class="phone-links" aria-label="Sections"><a href="#team">Team message</a><a href="#founder">Founder reply</a><a href="#situations">Situational answers</a></nav></header>
<main>
<section id="team"><h2>Part 2: <em>message to the team</em></h2><article class="sheet">${team}</article></section>
<section id="founder"><h2>Part 3: <em>reply to the founder</em></h2><article class="sheet mail">${reply}</article><p class="note">${words} words, including the greeting and sign-off.</p></section>
<section id="situations"><h2>Part 4: <em>situational answers</em></h2>${qa.map(([h, q, a], i) => `<article class="qa"><h3>${i + 1}. ${h}</h3><p class="q">${q}</p>${a}</article>`).join('')}</section>
</main></body></html>`, [['team', 'Message to the team'], ['founder', 'Reply to the founder'], ['situations', 'Situational answers']]));
console.log('responses built. Founder reply:', words, 'words. Test needs', Math.round(daysNeeded), 'days');
