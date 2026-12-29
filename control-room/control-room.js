(() => {
  const R = window.ROOM, $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
  const k = v => Math.abs(v) < 1000 ? (v < 0 ? '−$' : '$') + Math.abs(Math.round(v / 10) * 10) : (v < 0 ? '−$' : '$') + Math.abs(v / 1000).toFixed(1).replace('.0', '') + 'k', c = v => '$' + v.toFixed(2);
  const views = all('.view'), links = all('nav a, .side .sub a');
  function go(scroll) { const id = views.some(v => '#' + v.id === location.hash) ? location.hash.slice(1) : views[0].id; views.forEach(v => v.classList.toggle('on', v.id === id)); links.forEach(a => { const on = a.getAttribute('href') === '#' + id; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); }); if (scroll) scrollTo(0, 0); }
  addEventListener('hashchange', () => go(true)); go(false);
  const press = (group, on) => group.forEach(q => q.setAttribute('aria-pressed', q === on));
  const months = all('[data-show]'); months.forEach(q => q.onclick = () => { press(months, q); all('.panel').forEach(p => p.hidden = p.dataset.month !== q.dataset.show); });
  const filters = all('[data-filter]'), cards = all('.ad');
  const filter = q => { press(filters, q); const f = q.dataset.filter; let n = 0; cards.forEach(a => { a.hidden = f !== 'All' && a.dataset.state !== f; n += !a.hidden; }); $('#adCount').textContent = n + (n === 1 ? ' ad' : ' ads'); };
  filters.forEach(q => q.onclick = () => filter(q)); filter(filters[0]);

  function price() {
    const p = +$('#ltPrice').value, g = +$('#ltGrams').value, out = $('#ltOut'), old = $('.pb.us'); if (old) old.remove();
    if (!p && !g) return out.textContent = 'Waiting for a price and bag size.';
    if (!(p > 0 && g > 0)) return out.textContent = p > 0 ? 'Now add the bag size.' : 'Now add the price.';
    if (g < 50 || g > 5000 || p > 500) return out.textContent = 'Check the numbers. Use dollars, and a bag size from 50g to 5,000g.';
    const v = p / g * 100, less = R.prices.filter(x => x.per < v - .005).length, same = R.prices.filter(x => Math.abs(x.per - v) <= .005).length, more = R.prices.length - less - same;
const num = x => ['no', 'one', 'two', 'three', 'four'][x] || x, all4 = R.prices.length, list = [less && `${num(less)} cheaper`, same && `${num(same)} the same`, more && `${num(more)} dearer`].filter(Boolean).join(', ');
    const verdict = less === all4 ? `dearer than all ${num(all4)} rivals` : more === all4 ? `cheaper than all ${num(all4)} rivals` : `in the middle of these ${num(all4)} rivals`;
    out.innerHTML = `<b>${c(v)} per 100g, ${verdict}.</b> ${less === all4 || more === all4 ? `They charge ${c(Math.min(...R.prices.map(x => x.per)))} to ${c(Math.max(...R.prices.map(x => x.per)))}.` : `${list[0].toUpperCase() + list.slice(1)}.`}` + (g < 200 || g > 250 ? ` This isn't a like-for-like check. Their bags are 200g to 250g, and ${g < 200 ? 'smaller bags usually cost more' : 'bigger bags usually cost less'} per 100g.` : '');
    const row = document.createElement('div'); row.className = 'pb us'; row.innerHTML = `<span>Low Tide</span><i style="width:${Math.min(v / 14 * 100, 100)}%"></i><b>${c(v)}</b>`;
    const next = all('.pb')[less]; $('#priceBars').insertBefore(row, next || null);
  }
  $('#ltPrice').oninput = price; $('#ltGrams').oninput = price; price();

  function orders() {
    const o = +$('#ord').value, v = o * R.order * R.margin, gap = v - R.cost; $('#ordOut').textContent = o.toFixed(1);
    $('#ordTruth').innerHTML = `<b>A new customer would give back ${c(v)}.</b> At today's ${c(R.cost)} to win one, that's ${gap >= 0 ? c(gap) + ' made' : c(-gap) + ' lost'} on each. Every extra 0.1 orders is worth ${c(.1 * R.order * R.margin)} a customer.`;
  }
  $('#ord').oninput = orders; orders();

  $('.sim').addEventListener('forecast', e => {
    const cell = (l, v) => `<td class="r" data-l="${l}">${v}</td>`, n = v => Math.round(v).toLocaleString('en-AU');
    $('#fTable').innerHTML = `<table><thead><tr><th>Month</th>${['Ad spend', 'Cost per new customer', 'New orders', 'Returning orders', 'Revenue', 'Left after ads'].map(h => `<th class="r">${h}</th>`).join('')}</tr></thead><tbody>${e.detail.map((m, i) => `<tr><td data-l="Month"><b>${i ? `In ${i + 1} months` : 'Next month'}</b></td>${cell('Ad spend', k(m.spend))}${cell('Cost per new customer', c(m.ncac))}${cell('New orders', n(m.newOrders))}${cell('Returning orders', n(m.returning))}${cell('Revenue', k(m.revenue))}${cell('Left after ads', k(m.contributionAfterAds))}</tr>`).join('')}</tbody></table>`;
  });
})();
