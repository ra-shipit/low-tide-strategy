// What the creative team needs for each ad. The words themselves stay in concepts.js, so the brief and the ads page can't drift apart.
// Sizes are from Meta's ads guide, read on 28 December 2026.
export const SIZES = {
  feed: {ratio: '4:5', px: '1440 x 1800', tag: '4x5', type: 'PNG', use: 'Feed images', src: 'https://www.facebook.com/business/ads-guide/update/image/facebook-feed'},
  tall: {ratio: '9:16', px: '1440 x 2560', tag: '9x16', type: 'PNG', use: 'Stories and Reels', src: 'https://www.facebook.com/business/ads-guide/update/video/instagram-reels'},
  square: {ratio: '1:1', px: '1080 x 1080', tag: '1x1', type: 'PNG', use: 'Carousel cards, collection covers and catalogue frames', src: 'https://www.facebook.com/business/ads-guide/update/carousel/facebook-feed'}};
export const SAFE = {top: 14, bottom: 35, side: 6};
const still = [['feed'], ['tall']], video = [['tall', 'VIDEO', 'MP4'], ['tall', 'NOCAPTIONS', 'MP4'], ['tall', 'COVER', 'PNG']];
const early = {draft: 'Thu, week 1', final: 'Fri, week 1'};
const by = w => ({draft: `Mon, week ${w}`, final: `Wed, week ${w}`});
const compost = {ask: 'Do the pods compost at home, and which machines do they fit?', no: 'If they need a commercial facility, take out "one less job". "Compostable" stays only with proof.', due: 'Tue, week 1'};
export const BRIEFS = {
  notyou: {code: 'BEANS_NOTYOU', who: 'Designer', ...early, files: still, one: "Your coffee isn't bad because of you. It's the beans.",
    must: ['A person hiding behind a paper coffee bag, with the headline written on the bag', 'The coffee in their hand', 'A laugh at the situation, never at them'],
    not: ['A list of flavours or features on the picture'], asset: 'Reshoot. The mock-up uses a stock photo of a person',
    ask: 'Does every bag show its roast date?', no: 'Take out the two roast date lines. The headline still works without them.', due: 'Tue, week 1'},
  themselves: {code: 'PODS_THEMSELVES', who: 'Designer', ...early, files: still, one: "You've been meaning to recycle those pods for months.",
    must: ['Lots of used metal pods, enough to feel like a pile', 'The line "Switch to compostable"'],
    not: ['Low Tide pods inside the pile of metal ones', 'Any other brand\'s name or logo on a pod'], asset: 'Reshoot with used, unbranded pods', ...compost},
  fix: {code: 'BEANS_FIX', who: 'Designer', ...by(2), files: 'cards', one: 'Three quick fixes for bad coffee. If none work, change the beans.',
    must: ['Sour, Bitter and Weak look like a set', 'Each cup looks like its problem: golden, black, very pale', 'The bag only on the last card'],
    not: ['Selling before the last card'], asset: 'Stock cups are fine for the first draft. Reshoot for the final',
    ask: 'Has the roaster tested all three fixes on a common home machine?', no: "The ad waits. Wrong advice costs more trust than a late ad.", due: 'Fri, week 1'},
  dates: {code: 'TASTER_DATES', who: 'Designer', ...by(2), files: 'cards', one: 'Meet a few coffees before you commit to one.',
    must: ['One coffee and one personality per card', 'Coffees run from light to dark', '$39 on the last card'],
    not: ['A 15% off line. We suggest the offer leaves out the Taster Pack'], asset: 'Stock cups are fine for the first draft. Reshoot for the final',
    ask: 'Which coffees are in the pack?', no: 'Change the middle cards to match what is really in the box.', due: 'Fri, week 1'},
  blind: {code: 'BEANS_BLIND', who: 'Creator and video editor', film: 'Fri, week 2', ...by(3), files: video, length: '15 to 20 seconds', one: 'Same machine, same milk. Can you taste the difference?',
    must: ['The first reaction, in one take', 'Both cups made the same way, on camera', 'The bags revealed at the end', "The paid partnership label, posted from the creator's account"],
    not: ['A scripted reaction', "The other brand's name or bag"], asset: 'Creator chosen and coffee posted by Fri, week 1',
    spare: ['only one thing is different here', 'one of these cost me $22'], ask: 'Did they really pick Low Tide?', no: "We don't run it. Book two creators, so there is a second chance.", due: 'On the day'},
  drawer: {code: 'PODS_DRAWER', who: 'Video editor', film: 'Fri, week 2', ...by(3), files: video, length: '12 to 15 seconds', one: 'Everyone has a pod drawer. Nobody talks about it.',
    must: ['A drawer so full it will not close', 'Shot on a phone, in a real kitchen', 'One Low Tide pod and an empty drawer at the end'],
    not: ['A voiceover that explains the joke', "Any other brand's name or logo on a pod"], asset: 'About 200 used, unbranded pods and one kitchen',
    spare: ['do not open the third drawer', 'things in my kitchen that judge me'], ...compost},
  birthday: {code: 'BRAND_BIRTHDAY', who: 'Video editor', film: 'Fri, week 3', ...by(4), files: video, length: '15 to 20 seconds', one: 'Every bag has a birthday: the day it was roasted.',
    must: ['The founder holding a bag, with the roast date easy to read', 'Beans tipping out of the roaster', 'Their own words, not a script'],
    not: ['A tour of the business', 'Health or "freshest" claims'], asset: 'One hour with the founder at the roastery',
    spare: ['your coffee has a birthday too', 'most bags hide this date'], ask: 'Is the founder happy to be on camera?', no: 'Film the head roaster instead.', due: 'Fri, week 2'},
  range: {code: 'RANGE_PRICE', who: 'Designer', ...by(4), files: [['square', 'COVER']], one: 'Good coffee at home costs $1.44 a shot.',
    must: ['$1.44 is the first thing you read', 'The words "each" and "double shots at home" next to it', 'All four products underneath, each with a clean photo'],
    not: ['A café price to compare with, unless we have a source for it'], asset: 'Pack photos from the week 1 shoot',
    ask: 'Are $22 for 250g and an 18g dose right?', no: 'Work the price out again, or change the ad.', due: 'Fri, week 2'},
  catalogue: {code: 'CATALOGUE_FRAME', who: 'Designer', ...by(2), final: 'Wed, week 2', live: 'Fri, week 2', files: [['square', 'FRAME']], one: 'You liked it. Trying it is low risk.',
    must: ['A frame that works over every product photo', 'Room for the price, which comes from the shop', 'The 30-day swap'],
    not: ['A price typed into the picture', 'An extra discount', 'Anything covering the product'], asset: 'A clean pack photo of every product, on the same background',
    ask: 'Is the 30-day swap real, and which products does it cover?', no: 'Leave out the strip. Run the photo and price only.', due: 'Tue, week 1'},
  dan: {code: 'REVIEW', who: 'Designer', ...by(2), live: 'Fri, week 2', files: still, one: 'Someone like you had the same doubt.',
    must: ['A real review, word for word', 'First name and state', 'The stars that person really gave'],
    not: ['The example review. "Dan" is made up'], asset: 'Three to five real reviews, with permission in writing',
    ask: 'Which customers have said yes to being quoted?', no: 'This ad does not run. Its budget goes to the catalogue ad.', due: 'Fri, week 1'}};
export const SHOOTS = [
  ['Wed, week 1', 'Studio photos', 'Every pack from the front on one plain background. The person behind the paper bag. A pile of used pods. Eight cups from light to dark, from above. Beans up close.', 'Both week 2 images, both carousels, collection, catalogue'],
  ['By Fri, week 2', 'Kitchen, on a phone', 'The pod drawer. Each creator films their own taste test at home.', 'Pod drawer and blind taste test'],
  ['By Fri, week 3', 'Roastery, one hour', 'The founder with a bag. Beans leaving the roaster. A fresh pour.', 'Founder video']];
export const NEEDS = [
  ['Logo as a vector file, brand colours and fonts', 'Low Tide', 'Mon, week 1'],
  ['Two of every product, in final packaging', 'Low Tide', 'Mon, week 1'],
  ['Real prices, pack sizes and offer terms', 'Low Tide', 'Tue, week 1'],
  ['Real reviews, with written permission', 'Low Tide', 'Fri, week 1'],
  ['Two creators booked and coffee posted', 'Creative strategist', 'Fri, week 1'],
  ['Signed releases for everyone on camera', 'Creative strategist', 'Before each shoot']];
export const filesFor = (a, b) => (b.files === 'cards' ? a.cards.map((c, i) => ['square', 'CARD' + (i + 1)]) : b.files)
  .map(([s, part, type]) => ({size: SIZES[s], name: ['LT', b.code, part, SIZES[s].tag, 'v1'].filter(Boolean).join('_') + '.' + (type || SIZES[s].type).toLowerCase()}));
