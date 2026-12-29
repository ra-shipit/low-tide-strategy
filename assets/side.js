// Opens the menu on a phone, and marks the section you are reading.
(() => {
  const side = document.querySelector('.side'), b = side.querySelector('.burger');
  b.onclick = () => { const o = side.classList.toggle('open'); b.setAttribute('aria-expanded', o); b.textContent = o ? 'Close' : 'Menu'; };
  const links = [...side.querySelectorAll('.sub a:not([data-go]):not([data-view])')], spots = links.map(a => document.getElementById(a.hash.slice(1)));
  if (!links.length) return;
  const mark = () => { let n = -1; spots.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .35) n = i; }); if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) n = links.length - 1; links.forEach((a, i) => a.classList.toggle('on', i === n)); };
  addEventListener('scroll', mark, {passive: true}); addEventListener('resize', mark); mark();
})();
