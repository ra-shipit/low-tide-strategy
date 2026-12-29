const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], F = window.F, press = (all, on) => all.forEach(b => b.setAttribute('aria-pressed', b === on));
// Tabs and messages
const tabs = $$('[role=tab]'), openTab = (t, focus) => { tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; }); if (focus) t.focus(); };
tabs.forEach((t, i) => { t.onclick = () => openTab(t); t.onkeydown = e => { const k = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (k) openTab(tabs[(i + k + tabs.length) % tabs.length], true); }; });
$$('[data-msg]').forEach(b => b.onclick = () => { const f = b.closest('.flow'); press($$('[data-msg]', f), b); $$('.msg', f).forEach(m => m.hidden = m.id !== b.dataset.msg); });
$$('[data-pick]').forEach(b => b.onclick = () => { $$('[data-pick]').forEach(x => x.setAttribute('aria-pressed', x.dataset.pick === b.dataset.pick)); $$('[data-ans]').forEach(e => e.hidden = e.dataset.ans !== b.dataset.pick); });
$$('[data-fix]').forEach(b => b.onclick = () => { press($$('[data-fix]'), b); $('.fix').textContent = b.dataset.fix; });
// Reorder timing
const days = n => n + (n === 1 ? ' day' : ' days');
function calc() { const perDay = +$('#c').value, delivery = +$('#d').value, r = F.reorder({grams: +$('[name=g]:checked').value, perDay, delivery}); $('#cO').value = perDay; $('#dO').value = delivery;
  $('#cBig').textContent = r.ok ? `Send it on day ${r.send}` : 'Too soon for a reminder';
  $('#cTxt').textContent = `This bag makes about ${r.shots} double shots and lasts about ${days(r.lasts)}. ` + (r.ok ? `That leaves ${days(delivery)} for delivery and two to order.` : 'A reminder would land when they have barely opened it. Suggest the bigger bag or a subscription in the first-cup email instead.');
  $('#cPin').hidden = !r.ok; $('#cPin').style.left = r.ok ? r.send / r.lasts * 100 + '%' : 0; }
$$('#timing input').forEach(i => i.oninput = calc); calc();
// Popup
const steps = n => [1, 2, 3, 4].forEach(k => $('.st' + k).hidden = k !== n); let step = 1; const go = n => { step = n; steps(n); };
$('#pf').onsubmit = e => { e.preventDefault(); if (step === 1) { const ok = /^\S+@\S+\.\S+$/.test($('#pe').value); $('#pErr').textContent = ok ? '' : 'Please enter an email, like you@example.com.'; if (ok) go(2); else $('#pe').focus(); } else if (step === 3) { const ok = /^(04|\+?614)\d{8}$/.test($('#pt').value.replace(/\s/g, '')); $('#tErr').textContent = ok ? '' : 'Please enter an Australian mobile, like 0400 000 000.'; if (ok) go(4); else $('#pt').focus(); } };
$$('[data-q]').forEach(b => b.onclick = () => { $(`[data-pick="${b.dataset.q}"]`).click(); go(3); }); $('[data-skip]').onclick = () => go(4);
const reset = () => { $('#pf').reset(); $('#pErr').textContent = $('#tErr').textContent = ''; go(1); }; $('[data-again]').onclick = reset;
$$('[data-close]').forEach(b => b.onclick = () => { reset(); $('#pErr').textContent = 'On a live site, this would now close for seven days.'; });
$$('[data-offer]').forEach(b => b.onclick = () => { press($$('[data-offer]'), b); const o = F.OFFERS[b.dataset.offer]; ['#pH', '#pS', '#pB', '#pD'].forEach((s, i) => $(s).textContent = o[i]); reset(); });
// Who gets what
function who() { const r = F.decide({did: $('[name=did]:checked').value, before: $('#w-before').checked, sub: $('#w-sub').checked, sms: $('#w-sms').checked}), li = t => Object.assign(document.createElement('li'), {textContent: t});
  $('#gets').replaceChildren(...(r.gets.length ? r.gets.map(g => li(g[1])) : [li('Regular campaigns only')])); $('#nots').replaceChildren(...r.not.map(li)); }
// Nobody can have a subscription without having bought before.
$$('#who input').forEach(i => i.onchange = () => { if (i.id === 'w-sub' && i.checked) $('#w-before').checked = true; if (i.id === 'w-before' && !i.checked) $('#w-sub').checked = false; who(); }); who();
