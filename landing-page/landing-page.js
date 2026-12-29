// Example delivery rates by postcode. A live page would ask the carrier or Shopify for the real rate.
window.deliveryZone = pc => {
  if (!/^[0-7]\d{3}$/.test(pc) || +pc < 200) return null;
  const n = +pc, within = r => r.some(([a, b]) => n >= a && n <= b);
  if (within([[1000, 2234], [2600, 2618], [2900, 2914], [3000, 3207], [4000, 4207], [5000, 5199]])) return {cost: 7, days: '2 to 3'};
  if (within([[6000, 6214], [7000, 7099], [800, 832]])) return {cost: 9, days: '3 to 6'};
  return {cost: 11, days: '3 to 8'};
};
if (typeof document !== 'undefined') (() => {
  const zone = window.deliveryZone, $ = s => document.querySelector(s), notes = $('#notes'), msg = $('#msg'), sticky = $('.sticky'), L = window.LP, money = v => '$' + v.toFixed(2).replace('.00', ''), val = n => $(`[name=${n}]:checked`).value;
  notes.onclick = () => { const on = document.body.classList.toggle('notes'); notes.setAttribute('aria-pressed', on); notes.textContent = on ? 'Hide the notes' : "Show why it's built this way"; };
  $('#toTest').onclick = () => { if (!document.body.classList.contains('notes')) notes.click(); };
  document.querySelectorAll('[data-shot]').forEach(b => b.onclick = () => { const i = $('#main img'), s = $('#main source'); i.src = `../assets/images/${b.dataset.shot}.webp`; i.alt = b.dataset.alt; if (s) s.srcset = b.dataset.shot === 'house-blend' ? '../assets/images/house-blend-wide.webp' : i.src; document.querySelectorAll('[data-shot]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  const cart = [], dlg = $('#cart');
  const post = () => { const v = $('#pc').value.trim(), z = zone(v), o = $('#pcOut'), t = price(); o.textContent = v.length < 4 ? '' : !z ? 'Please check that postcode.' : t >= L.free ? `Free, in ${z.days} business days` : `${money(z.cost)}, in ${z.days} business days`; };
  const price = () => L.price[+val('size')] * (1 - (val('plan') === 'sub' ? L.sub : L.once));
  const show = () => { const t = cart.reduce((a, x) => a + x.price, 0), left = L.free - t; $('#count').textContent = cart.length; $('#items').innerHTML = cart.length ? cart.map((x, i) => `<p class="item"><span><b>${x.name}</b><small>${x.note}</small></span><span>${money(x.price)}<button data-rm="${i}" aria-label="Remove ${x.name}">Remove</button></span></p>`).join('') : '<p>Nothing here yet.</p>'; $('#free').textContent = left > 0 ? `Add ${money(left)} more for free delivery` : 'You have free delivery'; $('#freeBar').style.width = Math.min(100, t / L.free * 100) + '%'; $('#tot').textContent = money(t); msg.textContent = ''; document.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { cart.splice(+b.dataset.rm, 1); show(); }); };
  const add = (name, note, p) => { cart.push({name, note, price: Math.round(p * 100) / 100}); show(); if (!dlg.open) dlg.showModal(); };
  $('#cartBtn').onclick = () => { show(); dlg.showModal(); }; $('#cartX').onclick = () => dlg.close(); dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
  $('#checkout').onclick = () => { msg.textContent = 'This is an example, so checkout stops here.'; };
  document.querySelectorAll('[data-add]').forEach(b => b.onclick = () => add(b.dataset.add, 'One-off order', +b.dataset.price));
  const draw = () => {
    const size = +val('size'), sub = val('plan') === 'sub', once = L.price[size] * (1 - L.once), each = L.price[size] * (1 - L.sub), now = sub ? each : once, shots = Math.floor(size / L.dose);
    $('#pOnce').textContent = money(once); $('#pSub').textContent = money(each); $('#pBtn').textContent = money(now);
    $('#cups').textContent = `About ${shots} double shots, or ${money(now / shots)} each`; $('#subInfo').hidden = !sub; post();
  };
  $('#buy').onchange = draw; draw();
  $('#pc').oninput = post;
  $('#buy').onsubmit = e => { e.preventDefault(); const g = $('[name=grind]:checked').nextElementSibling.textContent; add('House Blend', `${val('size') === '250' ? '250g' : '1kg'}, ${g.toLowerCase()}, ${val('plan') === 'sub' ? 'subscription' : 'one-off'}`, price()); };
  const FIX = {sour: 'The water ran through too fast. Grind a little finer and aim for closer to 30 seconds.', bitter: 'The water took too long. Grind a little coarser, or stop the shot a few seconds sooner.', weak: "Check you're using the full 18g, then grind a little finer.", good: 'Write down your grind setting and keep it for the next bag.'};
  document.querySelectorAll('[data-t]').forEach(b => { b.setAttribute('aria-pressed', false); b.onclick = () => { document.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#fix').textContent = FIX[b.dataset.t]; }; });
  // The phone bar only shows when no other buy button or the test plan is on screen.
  const seen = new Set(), look = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting && (e.target.tagName !== 'BUTTON' || e.intersectionRatio > .95) ? seen.add(e.target) : seen.delete(e.target)); sticky.classList.toggle('on', !seen.size); }, {threshold: [0, .96]});
  ['#buy button', '.end', '#test'].forEach(s => look.observe($(s)));
})();
