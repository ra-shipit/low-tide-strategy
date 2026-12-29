// Live forecast, used in the deck and the control room. project() and pathTo() are copied in from data/model.js at build time, so every page shares one model.
(() => {
  const {brief, scenarios, value90, project, pathTo} = window.LOWTIDE, el = document.querySelector('.sim'); if (!el) return;
  const $ = s => el.querySelector(s), ins = [...el.querySelectorAll('input')], KEYS = ['spend', 'ncac', 'aov', 'lift'];
  const k = v => (v < 0 ? '−$' : '$') + Math.abs(Math.round(v / 1000)) + 'k', n = v => Math.round(v).toLocaleString('en-AU');
  const show = {spend: v => '$' + v + 'k', ncac: v => '$' + v.toFixed(2), aov: v => '$' + v.toFixed(2), lift: v => (v ? '+' : '') + Math.round(v * 100) + '%'};
  const X = i => 46 + i * 62, Y = v => 236 - (v - 300000) / 500000 * 210; let from = 'base';
  function start(name) { from = name; ins.forEach((e, i) => e.value = scenarios[name][KEYS[i]].at(-1) * (KEYS[i] === 'lift' ? 100 : 1)); draw(); }
  function draw() {
    const end = Object.fromEntries(ins.map((e, i) => [KEYS[i], KEYS[i] === 'lift' ? e.value / 100 : +e.value]));
    const path = pathTo(scenarios[from], end), m = project(brief, path), z = m[5], rev = [brief.store.revenue[2], ...m.map(q => q.revenue)];
    el.dispatchEvent(new CustomEvent('forecast', {detail: m}));
    ins.forEach((e, i) => { const t = show[KEYS[i]](end[KEYS[i]]); e.closest('label').querySelector('output').textContent = t; e.setAttribute('aria-valuetext', t); });
    el.querySelectorAll('[data-from]').forEach(q => { const s = scenarios[q.dataset.from]; q.setAttribute('aria-pressed', q.dataset.from === from && KEYS.every(c => Math.abs(s[c].at(-1) - end[c]) < 1e-9)); });
    $('.rev').textContent = k(z.revenue); $('.left').textContent = k(z.contributionAfterAds); $('.ord').textContent = n(z.orders);
    $('.line').setAttribute('points', rev.map((v, i) => X(i) + ',' + Y(v)).join(' ')); $('.dot').setAttribute('cy', Y(z.revenue)); $('.lab').setAttribute('y', Y(z.revenue) + 5); $('.lab').textContent = k(z.revenue);
    const over = m.some((q, i) => i && q.spend > m[i - 1].spend + 1 && m[i - 1].ncac > value90 + .004), fast = m.some((q, i) => i && q.spend - m[i - 1].spend > 21000), hold = m.every(q => q.spend < 120001) && z.ncac > value90 + .004, gap = 700000 - z.revenue, v = $('.verdict');
    v.classList.toggle('bad', over || fast);
    v.textContent = over ? `Our rules would block this. Spend cannot rise while a new customer costs more than $${value90.toFixed(2)}.` : fast ? 'Our rules would block this. Spend would jump by more than $20k in one month.' : hold ? `This is ${k(gap)} a month short of $700k. Spend holds at $120k until new customers cost less.` : gap <= 0 ? 'This reaches $700k, and stays inside our spending rules.' : `This is ${k(gap)} a month short of $700k, and stays inside our spending rules.`;
  }
  ins.forEach(e => e.addEventListener('input', draw)); el.querySelectorAll('[data-from]').forEach(q => q.addEventListener('click', () => start(q.dataset.from))); start('base');
})();
