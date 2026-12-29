// The menu down the left of every page. One list, so no page can be missed or named two ways.
// The deck walkthrough on Loom. The front page and the menu both use it.
export const VIDEO = 'https://www.loom.com/share/af2d8697723c42a486a2d16ba6e0fabb';
export const PAGES = [
  ['What you asked for', [['deck', 'Strategy deck'], ['responses', 'Written answers']]],
  ['Extra: the work', [['claude-code', 'How we\'d run it'], ['ads', 'Ten example ads'], ['briefs', 'Creative brief'], ['landing-page', 'Example product page'], ['flows', 'Email, SMS and popup']]],
  ['Extra: the numbers', [['control-room', 'Control room'], ['unit-economics', 'Unit economics'], ['competitors', 'Competitor check'], ['assumptions', 'All assumptions']]]];
// sections: [anchor, label, start of the heading that needs the anchor (leave out if it is already there)]
export function withSide(id, html, sections = []) {
  const base = id === 'home' ? '' : '../';
  for (const [anchor, , starts] of sections) if (starts) { const at = '<h2>' + starts; if (html.split(at).length !== 2) throw Error(`${id}: heading "${starts}" found ${html.split(at).length - 1} times`); html = html.replace(at, `<h2 id="${anchor}">${starts}`); }
  const sub = `<div class="sub">${sections.map(([a, l]) => `<a href="#${a}"${id === 'deck' ? ` data-go="${a}" data-dot="${a}"` : id === 'control-room' ? ' data-view' : ''}>${l}</a>`).join('')}</div>`;
  const link = (p, l) => `<a class="pg" href="${p === 'home' ? base + 'index.html' : `${base}${p}/index.html`}"${p === id ? ' aria-current="page"' : ''}>${l}</a>${p === id && sections.length ? sub : ''}`;
  const side = `<div class="side" role="navigation" aria-label="All pages"><div class="top"><a class="brand" href="${base}index.html">Low Tide Coffee</a><button class="burger" aria-expanded="false">Menu</button></div><div class="links">${link('home', 'Start here')}${PAGES.map(([g, list]) => `<span class="grp">${g}</span>${list.map(x => link(...x)).join('')}${g === 'What you asked for' ? `<a class="pg" href="${VIDEO}" target="_blank" rel="noopener">Deck walkthrough (video)</a>` : ''}`).join('')}</div></div>`;
  return html.replace('</head>', `<link rel="stylesheet" href="${base}assets/side.css"></head>`).replace('<body>', `<body class="with-side">${side}`).replace('</body>', `<script src="${base}assets/side.js"></script></body>`);
}
