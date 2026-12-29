// Carousels swipe, Reel storyboards play when asked, and the catalogue ad changes with the product viewed.
document.querySelectorAll('.is-carousel').forEach(ad => { const s = ad.querySelector('.slides'), b = ad.querySelectorAll('[data-go]');
  const mark = () => { b[0].disabled = s.scrollLeft < 8; b[1].disabled = s.scrollLeft + s.clientWidth > s.scrollWidth - 8; };
  b.forEach(x => x.onclick = () => s.scrollBy({left: x.dataset.go * s.querySelector('.slide').offsetWidth, behavior: 'smooth'})); s.addEventListener('scroll', mark); mark(); });
document.querySelectorAll('.reel').forEach(r => { const shots = [...r.querySelectorAll('.shot')], bars = r.querySelectorAll('.bars i'), play = r.querySelector('.play'); let n = 0, timer;
  const show = i => { n = i; shots.forEach((s, k) => s.classList.toggle('on', k === i)); bars.forEach((b, k) => b.className = k < i ? 'done' : k === i ? 'now' : ''); };
  const stop = () => { clearTimeout(timer); timer = 0; r.classList.remove('playing'); };
  const step = () => { timer = setTimeout(() => { if (n + 1 < shots.length) { show(n + 1); step(); } else { stop(); bars.forEach(b => b.className = 'done'); } }, 2800); };
  play.onclick = () => { if (timer) return stop(); r.classList.add('playing'); show(0); step(); }; });
document.querySelectorAll('.is-catalogue').forEach(c => { const p = c.querySelectorAll('.prod'), b = c.querySelectorAll('.pick button'); b.forEach((x, i) => x.onclick = () => { p.forEach((e, k) => e.hidden = k !== i); b.forEach((e, k) => e.setAttribute('aria-pressed', k === i)); }); });
