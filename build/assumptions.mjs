// Builds assumptions/index.html from docs/assumptions.md, so there is one list to keep right.
import {withSide} from './side.mjs';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
const inline = s => s.replace(/&/g, '&amp;').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(https?:\/\/[^\s,]*[^\s,.])/g, '<a href="$1">$1</a>').replace(/data\/(\w+)\.json/g, 'the project files');
const cells = l => l.split('|').slice(1, -1).map(x => inline(x.trim())), out = []; let head = null;
for (const l of readFileSync(new URL('../docs/assumptions.md', import.meta.url), 'utf8').split('\n')) {
  if (l.startsWith('|')) { if (/^\|[-|]+$/.test(l)) continue; const c = cells(l); if (!head) { head = c; out.push(`<div class="scroll"><table><thead><tr>${c.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>`); } else { if (c.length !== head.length) throw Error('Uneven row: ' + l); out.push(`<tr>${c.map((x, i) => `<td data-l="${head[i]}">${x}</td>`).join('')}</tr>`); } continue; }
  if (head) { out.push('</tbody></table></div>'); head = null; }
  if (l.startsWith('## ')) out.push(`<h2>${l.slice(3)}</h2>`); else if (l && !l.startsWith('# ')) out.push(`<p>${inline(l)}</p>`);
}
if (head) out.push('</tbody></table></div>');
mkdirSync(new URL('../assumptions', import.meta.url), {recursive: true});
writeFileSync(new URL('../assumptions/index.html', import.meta.url), withSide('assumptions', `<!DOCTYPE html>
<html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Low Tide: every assumption</title><link rel="stylesheet" href="../assets/agency.css">
<style>main{max-width:1240px;margin:0 auto;padding:28px 32px 90px;font-size:16.5px} h1{font-size:58px;margin:56px 0 24px} h2{font-size:34px;margin:72px 0 20px} p{color:var(--muted);max-width:820px;margin-bottom:8px} th{font-size:15px;font-weight:600;color:var(--muted);padding:0 16px 12px 0} td{border-top:1px solid var(--line);padding:14px 16px 14px 0;overflow-wrap:break-word} td a{overflow-wrap:anywhere} td:first-child{color:var(--muted);width:44px} td:nth-child(2){min-width:210px;font-weight:600}
@media (max-width:900px){main{padding:20px 18px 60px} h1{font-size:38px;margin-top:36px} thead{display:none} tr{display:block;background:var(--panel);border-radius:18px;padding:18px;margin-bottom:14px} td{display:block;width:auto!important;border:0;padding:7px 0} td:nth-child(n+3)::before{content:attr(data-l);display:block;color:var(--muted);font-size:15px}}</style></head><body><main><h1>Every assumption, <em>and why we made it</em></h1>${out.join('\n')}</main></body></html>`, [['model', 'Used in the model', 'Used in the model'], ['evidence', 'Reading the evidence', 'Reading the evidence']]));
console.log('assumptions page built', out.filter(x => x.startsWith('<tr>')).length);
