// Builds landing-page/index.html, the example for website test 2. A mock product page. Photos, prices, reviews and coffee details are examples, and the page says so.
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
// Adds a code to each design and script link that changes with the file, so a browser never mixes a new page with an old copy.
const fresh = f => f + '?v=' + createHash('sha1').update(readFileSync(new URL('../landing-page/' + f, import.meta.url))).digest('hex').slice(0, 8);
const b = JSON.parse(readFileSync(new URL('../data/brief.json', import.meta.url))), E = b.economics;
const PRICE = {250: 22, 1000: 66}, money = v => '$' + v.toFixed(2).replace('.00', '');
const taster = E.tasterPackPrice;
const img = (f, alt, s = 1100, h = s) => `<img src="../assets/images/${f}.webp" width="${s}" height="${h}" alt="${alt}">`, lazy = (...a) => img(...a).replace('<img', '<img loading="lazy"');
const clip = (f, alt, w, h) => `<div class="clip"><video muted loop playsinline preload="none" poster="../assets/images/${f}.webp" width="${w}" height="${h}" aria-label="${alt}"><source src="../assets/video/${f}.mp4" type="video/mp4"></video><button type="button" class="pause" aria-label="Play video">Play</button></div>`;
const ico = d => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const TRUST = [['Roasted weekly', '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 2.8v4M16 2.8v4M8.5 15l2.4 2.3 4.6-4.6"/>'], ['Free delivery over $70', '<path d="M2.5 6h11.5v10.5H2.5zM14 9.5h4l3.5 3.7v3.3H14z"/><circle cx="7" cy="17.8" r="1.9"/><circle cx="17.4" cy="17.8" r="1.9"/>'], ['30-day swap', '<path d="M4 9.5h14l-3.6-3.6M20 14.5H6l3.6 3.6"/>']];
const WHY = [['photo-pour-wide', 'Roasted coffee beans pouring out of a bag at sunset', 1000, 625, 'You can see how fresh it is', "We roast every week and put the roast date on the bag, so you know how old your coffee is before you open it."], ['cup-bright', 'A milky coffee seen from above', 600, 750, 'It comes through the milk', 'We built this blend for flat whites and lattes. The chocolate and caramel still come through after the milk goes in.'], ['photo-nine', 'Cups of espresso lined up on a patterned table', 720, 1280, "We'll help you get it right", "Tell us how your cup tasted and we'll tell you what to change. If it's still not for you, we'll swap it."]];
const ORIGINS = [[50, 'Brazil', 'Chocolate, toasted nuts and a full body.'], [30, 'Colombia', 'Caramel sweetness that balances the darker roast.'], [20, 'Ethiopia', 'A little brightness, so the cup never tastes flat.']];
const BREW = [
  ['espresso', 'Espresso', [['Coffee', '18g'], ['In the cup', '36g'], ['Time', '28 sec'], ['Grind', 'Fine']], "Weigh the coffee going in and the shot coming out. Cheap kitchen scales will do."],
  ['stovetop', 'Stovetop', [['Coffee', 'Fill the basket'], ['Water', 'Up to the valve'], ['Time', '4 to 5 min'], ['Grind', 'Medium-fine']], "Level the coffee but don't press it down. Take it off the heat as soon as it starts to gurgle."],
  ['plunger', 'Plunger', [['Coffee', '30g'], ['Water', '500ml'], ['Time', '4 min'], ['Grind', 'Coarse']], 'Use water just off the boil. Stir once, put the lid on, then press slowly and pour it all out.'],
  ['milk', 'With milk', [['Coffee', '1 double shot'], ['Milk', '150ml'], ['Heat to', '60 to 65°C'], ['Makes', '1 flat white']], 'Full cream tastes sweetest, and barista oat works well too. Stop heating when the jug is almost too hot to hold.']];
const SHOTS = [['house-blend', 'A bag of House Blend beans with a cup of coffee, a filled portafilter and loose beans'], ['photo-splash-square', 'Coffee splashing out of a white mug on bright orange'], ['photo-beans', 'Roasted coffee beans in mid-air on blue']];
const COUNTS = {5: 168, 4: 32, 3: 8, 2: 3, 1: 1}, total = Object.values(COUNTS).reduce((a, v) => a + v), avg = (Object.entries(COUNTS).reduce((a, [s, v]) => a + s * v, 0) / total).toFixed(1);
const stars = s => `<span class="stars" role="img" aria-label="${s} out of 5 stars"><i style="width:${s * 20}%">★★★★★</i>★★★★★</span>`;
const REVIEWS = [[5, 'Dan, NSW', 'It was the beans', 'Bought a new machine, kept using supermarket beans and wondered why it tasted the same. It was the beans.'], [5, 'Mei, VIC', 'The guide sorted my first shot', 'Mine came out sour. The page said to grind finer, and it was right by the second cup.'], [4, 'Alex, SA', 'Great coffee, small bag', "Really good, but 250g lasts us about a week. I've moved to the 1kg."], [5, 'Tom, QLD', 'Holds up to oat milk', 'Most coffee disappears in my flat white. This one does not.'], [5, 'Priya, WA', 'Easy subscription', "I get a bag every four weeks. I've skipped once and it only took a few seconds."], [3, 'Chris, TAS', 'A bit dark for me', 'Nice coffee, but darker than I usually drink. They swapped it for a lighter one without any fuss.']];
const radio = (name, v, label, on) => `<label><input type="radio" name="${name}" value="${v}"${on ? ' checked' : ''}><span>${label}</span></label>`;
const page = `
<p class="promo">Free delivery over $70, Australia-wide</p>
<header class="top"><nav aria-label="Shop"><a href="#buy">Beans</a><a href="#range">Pods</a><a href="#range">Taster Pack</a></nav><b>Low Tide</b><button id="cartBtn" aria-label="Open cart">Cart <span id="count">0</span></button></header>
<section class="hero"><div class="art"><picture id="main"><source media="(max-width:820px)" srcset="../assets/images/house-blend-wide.webp" width="1200" height="520">${img(...SHOTS[0])}</picture><div class="thumbs">${SHOTS.map((s, n) => `<button data-shot="${s[0]}" data-alt="${s[1]}" aria-label="Photo ${n + 1} of 3" aria-pressed="${!n}">${img(s[0], '')}</button>`).join('')}</div></div><div class="buy">
<p class="kick">House Blend coffee beans</p><h1>It's not you. It's the beans.</h1>
<a class="rate" href="#reviews">${stars(avg)} ${avg} from ${total} reviews</a>
<p class="taste">Chocolate, toasted nuts, caramel</p>
<p class="story">A smooth, full blend made for coffee at home. Rich enough for milk, and easy to drink without it.</p>
<p class="facts-line"><span class="dots" role="img" aria-label="Strength 4 out of 5"><i></i><i></i><i></i><i></i><i class="off"></i></span> Strength 4 out of 5</p>
<form id="buy">
<fieldset class="pills"><legend>Size</legend>${radio('size', 250, '250g', 1)}${radio('size', 1000, '1kg')}</fieldset>
<fieldset class="pills"><legend>Grind</legend>${radio('grind', 'whole', 'Whole beans', 1)}${radio('grind', 'espresso', 'Espresso')}${radio('grind', 'stovetop', 'Stovetop')}${radio('grind', 'plunger', 'Plunger')}</fieldset>
<fieldset class="plans"><legend>How would you like it?</legend>
<label class="opt"><input type="radio" name="plan" value="once" checked><span><b>One bag <em id="pOnce">${money(PRICE[250] * (1 - E.firstOrderDiscount))}</em></b><small>15% off your first order</small></span></label>
<label class="opt"><input type="radio" name="plan" value="sub"><span><b>Subscribe <em id="pSub">${money(PRICE[250] * (1 - E.subscriberDiscount))}</em></b><small>Save 10% on every order</small></span></label></fieldset>
<p id="subInfo" hidden>Every 2, 4 or 6 weeks. Skip or cancel any time.</p>
<button type="submit">Add to cart, <span id="pBtn">${money(PRICE[250] * (1 - E.firstOrderDiscount))}</span></button>
<p class="cups" id="cups">About 13 double shots, or $1.44 each</p></form>
<ul class="trust">${TRUST.map(([t, d]) => `<li>${ico(d)}<span>${t}</span></li>`).join('')}</ul>
<ul class="ticks"><li><b>Delivery:</b> from $7, or free over $70<span class="post"><label for="pc">Your postcode</label><input id="pc" inputmode="numeric" maxlength="4" autocomplete="postal-code" placeholder="e.g. 3000"><output id="pcOut" for="pc"></output></span></li><li><b>Pay with:</b> Shop Pay, Apple Pay or Google Pay</li></ul>
<figure class="quote">${stars(5)}<blockquote>Our first bag was gone in nine days. The flat whites at home finally taste like the ones we used to go out for.</blockquote><figcaption>Sam, NSW <span class="tag">Example review</span></figcaption><a class="more" href="#reviews">Read more reviews</a></figure>
</div></section>
<section class="why"><h2>Your machine can only work with what you put in it</h2><p class="lead">You bought a good machine to make better coffee at home. Here's what changes when the beans are good too.</p>
<div class="cards">${WHY.map(([f, alt, w, t, h, x]) => `<article>${lazy(f, alt, w, t)}<h3>${h}</h3><p>${x}</p></article>`).join('')}</div></section>
<section class="taste2"><h2>A coffee you'll want every morning</h2>
<div class="pair"><article>${lazy('photo-mugs', 'Bright blue mugs of coffee with golden foam on top', 720, 1280)}<h3>What it tastes like</h3><p class="big3">Rich and smooth, not smoky</p><p>Milk chocolate first, then toasted nuts, with a caramel finish. It's a medium-dark roast with a full body.</p></article>
<article>${clip('latte-pour', 'Milk being poured into a green cup to make latte art', 720, 720)}<h3>How to drink it</h3><p class="big3">Flat white, latte, or black</p><p>Best as an espresso with milk, which is how we planned it. It makes a rich stovetop coffee and a smooth plunger too.</p></article></div></section>
<section class="soft brew" id="brew"><h2>Get your first cup right</h2><p class="lead">Pick how you make your coffee and start with these numbers.</p>
<div class="tabs" role="tablist" aria-label="Ways to brew">${BREW.map(([k, n], j) => `<button role="tab" id="t-${k}" aria-controls="p-${k}" aria-selected="${!j}"${j ? ' tabindex="-1"' : ''}>${n}</button>`).join('')}</div>
${BREW.map(([k, , f, tip], j) => `<div role="tabpanel" id="p-${k}" aria-labelledby="t-${k}" tabindex="0"${j ? ' hidden' : ''}><dl class="recipe">${f.map(([a, v]) => `<div><dt>${a}</dt><dd>${v}</dd></div>`).join('')}</dl><p class="tip">${tip}</p></div>`).join('')}
<div id="helper"><h3>How did it taste?</h3><div class="tastes"><button data-t="sour">Sour or sharp</button><button data-t="bitter">Bitter or dry</button><button data-t="weak">Weak or watery</button><button data-t="good">Just right</button></div><p id="fix" role="status">Pick one and we'll tell you what to change.</p></div></section>
<section class="blend" id="story"><div class="blendIn"><div>${clip('falling-beans', 'Roasted coffee beans falling into a pile', 640, 720)}</div><div><h2>Three coffees, one good cup</h2><p class="lead">A coffee from one place can be lovely on its own, then get lost in milk. House Blend uses three, and each has a job.</p>
<ul class="origins">${ORIGINS.map(([n, c, x]) => `<li><b>${n}%</b><div><h3>${c}</h3><p>${x}</p><i><u style="width:${n}%"></u></i></div></li>`).join('')}</ul></div></div>
<div class="steps"><figure>${lazy('photo-cherries', 'A hand picking ripe red coffee cherries from a branch', 1080, 720)}<figcaption><h3>Picked when it's ripe</h3><p>Coffee starts as a small red fruit. Ripe fruit makes sweeter coffee, so that's what we buy.</p></figcaption></figure><figure>${lazy('photo-roaster', 'Roasted coffee beans dropping from a roaster into the cooling tray', 930, 620)}<figcaption><h3>Roasted every week</h3><p>We roast in small batches and stop before the beans turn smoky. Then we date the bag and send it out.</p></figcaption></figure></div></section>
<section class="soft" id="reviews"><div class="revHead"><h2>What people say after their first bag</h2><span class="tag">Example reviews</span></div>
<div class="revSum"><div><b class="big">${avg}</b>${stars(avg)}<p>${total} reviews</p></div><ul>${[5, 4, 3, 2, 1].map(s => `<li><span>${s} star</span><i><u style="width:${COUNTS[s] / total * 100}%"></u></i><span>${COUNTS[s]}</span></li>`).join('')}</ul></div>
<div class="reviews">${REVIEWS.map(([s, n, h, x]) => `<article>${stars(s)}<h3>${h}</h3><p>${x}</p><small>${n}</small></article>`).join('')}</div></section>
<section id="range"><h2>Not sure it's your kind of coffee?</h2><div class="range"><article>${lazy('photo-circle', 'Eight different coffees in a circle on a wooden table', 1000)}<h3>Taster Pack</h3><p>Try a few, then pick your favourite.</p><button data-add="Taster Pack" data-price="${taster}">Add to cart, $${taster}</button></article><article>${lazy('photo-pods', 'One gold coffee pod standing out in rows of purple pods', 950)}<h3>Compostable Pods</h3><p>For pod machines. Less waste, same easy cup.</p><button data-add="Compostable Pods" data-price="9.9">Add to cart, $9.90</button></article></div></section>
<section id="faq"><h2>Good questions before you buy</h2>
<details><summary>Will it work in my machine?</summary><p>Choose whole beans if you have a grinder or a machine with one built in. If not, pick a grind and we'll do it for you.</p></details>
<details><summary>Is it very strong?</summary><p>It's 4 out of 5 for strength. That's about how full it tastes, not how much caffeine is in it. If you like a lighter coffee, the Taster Pack is a good place to start.</p></details>
<details><summary>Does it work with oat or other milks?</summary><p>Yes. The blend is made to come through milk, and barista oat froths best of the plant milks.</p></details>
<details><summary>How should I store it?</summary><p>Keep it sealed in its bag, in a cool, dark cupboard. Leave it out of the fridge, where it can pick up damp and smells.</p></details>
<details><summary>How does the 15% off work?</summary><p>It comes off your first order. It can't be combined with the subscriber saving.</p></details>
<details><summary>Can I change or stop a subscription?</summary><p>Yes. Choose every 2, 4 or 6 weeks, and skip or cancel any time.</p></details>
<details><summary>What if I don't like it?</summary><p>Tell us within 30 days and we'll swap it for another coffee.</p></details></section>
<section class="end"><h2>Better beans, from your next cup</h2><p>15% off your first order.</p><a class="cta" href="#buy">Choose your House Blend</a></section>
<footer><b>Low Tide</b><nav aria-label="Footer"><a href="#buy">House Blend</a><a href="#brew">Brew guide</a><a href="#story">Our blend</a><a href="#range">Pods and Taster Pack</a><a href="#reviews">Reviews</a><a href="#faq">Questions</a></nav>
<p class="credit">Coffee cherries photo by <a href="https://commons.wikimedia.org/wiki/File:Hands-that-are-picking-coffee-beans-from-coffee-tree.jpg">Saddymonster</a> (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>) and roaster photo by <a href="https://commons.wikimedia.org/wiki/File:Beans_Dropping_from_a_Coffee_Roaster.JPG">Jkafader</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>), both cropped and brightened. Videos from <a href="https://mixkit.co/">Mixkit</a>.</p></footer>`;
writeFileSync(new URL('../landing-page/index.html', import.meta.url), `<!DOCTYPE html>
<html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>House Blend beans | Low Tide Coffee (example page)</title><meta name="description" content="An example product page for House Blend beans.">
<link rel="stylesheet" href="${fresh('../assets/lowtide.css')}"><link rel="stylesheet" href="${fresh('landing-page.css')}"></head><body>
<div class="review"><p><b>Example page.</b> Low Tide is made up, so the photos, prices, reviews and coffee details are examples.</p><div><a href="../competitors/index.html">Competitors</a><a href="../deck/index.html#10">Deck</a></div></div>
<main>${page}</main>
<div class="sticky"><div><span>House Blend<small id="pick">250g, ${money(PRICE[250] * (1 - E.firstOrderDiscount))}</small></span><a href="#buy">Add to cart</a></div></div>
<dialog id="cart" aria-labelledby="cartH"><div class="cartTop"><h2 id="cartH">Your cart</h2><button id="cartX" aria-label="Close cart">✕</button></div><div id="items"></div><p id="free"></p><i class="bar"><u id="freeBar"></u></i><p class="tot"><span>Total before delivery</span><b id="tot"></b></p><button id="checkout">Checkout</button><p id="msg" role="status"></p></dialog>
<script>window.LP = ${JSON.stringify({price: PRICE, once: E.firstOrderDiscount, sub: E.subscriberDiscount, dose: 18, free: 70})}</script><script src="${fresh('landing-page.js')}"></script></body></html>`);
console.log('landing page built');
