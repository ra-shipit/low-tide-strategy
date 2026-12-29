// The small calculator. Same maths as data/model.js, and a test checks they agree.
(function () {
  const $ = id => document.getElementById(id), money = v => (v < 0 ? '\u2212' : '') + '$' + Math.abs(v).toFixed(2);
  function update() {
    if (+$('o12').value < +$('o90').value) $('o12').value = $('o90').value;
    const [aov, margin, o90, o12, cac] = ['aov', 'margin', 'o90', 'o12', 'cac'].map(i => +$(i).value), each = aov * margin / 100, v90 = each * o90, v12 = each * o12;
    const pay = cac <= each ? 0 : cac <= v90 ? (cac - each) / (v90 - each) * 3 : cac <= v12 && v12 > v90 ? 3 + (cac - v90) / (v12 - v90) * 9 : Infinity;
    $('aovOut').textContent = '$' + aov; $('marginOut').textContent = margin + '%'; $('o90Out').textContent = o90.toFixed(1); $('o12Out').textContent = o12.toFixed(1); $('cacOut').textContent = money(cac);
    $('v90').textContent = money(v90); $('v12').textContent = money(v12); $('p90').textContent = money(v90 - cac); $('ratio').textContent = money(v90 / cac) + ' and ' + money(v12 / cac);
    $('pay').textContent = pay === 0 ? 'First order' : pay === Infinity ? 'Over 12' : pay < 1 ? 'Under 1' : 'About ' + Math.round(pay);
    $('say').textContent = pay === 0 ? 'Profitable on the first order. There is room to spend more.' : v90 >= cac ? 'Pays back within 90 days. Spend can go up if extra customers cost the same.' : pay === Infinity ? 'Does not pay back in 12 months. Cut spend or fix the cost first.' : 'Pays back, but slowly. Bring the cost down by ' + money(cac - v90) + ' before spending more.';
  }
  document.querySelectorAll('input[type=range]').forEach(i => i.addEventListener('input', update)); update();
})();
