// Pieces used on more than one page.
import {PLAN, project, pathTo} from '../data/model.js';
const slider = (name, min, max, step) => `<label><span>${name}<output></output></span><input type="range" min="${min}" max="${max}" step="${step}"></label>`;
export const forecastHtml = `<div class="sim"><div>
<div class="from"><span>Start from</span>${['floor', 'base', 'stretch'].map(s => `<button data-from="${s}">${s[0].toUpperCase() + s.slice(1)}</button>`).join('')}</div>
${slider('Ad spend a month', 120, 200, 1)}${slider('Cost per new customer', 38, 60, .5)}${slider('Average order value', 56, 68, .5)}${slider('Extra returning orders from email and SMS', 0, 20, 1)}</div>
<div><div class="outs"><div><p class="big rev"></p><p class="cap">revenue in month six</p></div><div><p class="mid left"></p><p class="cap">profit after ads</p></div><div><p class="mid ord"></p><p class="cap">orders</p></div></div>
<svg viewBox="0 18 500 244" role="img" aria-label="Forecast monthly revenue from now to month six, against the $700k goal">${[300, 500, 700].map(v => { const y = 236 - (v - 300) / 500 * 210; return `<line x1="46" x2="418" y1="${y}" y2="${y}" stroke="${v === 700 ? '#B0B0B8' : '#2C2C36'}"/><text class="t2" x="40" y="${y + 4}" text-anchor="end" font-size="13">$${v}k</text>`; }).join('')}<text x="46" y="60" font-size="13" font-weight="600">Your goal</text>
<polyline class="line" fill="none" stroke="#FAFF00" stroke-width="3" stroke-linejoin="round"/><circle class="dot" cx="418" r="6" fill="#FAFF00"/><text class="lab" x="430" font-size="17" font-weight="700"></text>${['Now', 1, 2, 3, 4, 5, 6].map((l, i) => `<text class="t2" x="${46 + i * 62}" y="258" text-anchor="middle" font-size="13">${i ? '+' + l + (i === 6 ? ' months' : '') : l}</text>`).join('')}</svg>
<p class="verdict" aria-live="polite"></p></div></div>`;
export const forecastData = (b, value90) => `<script>window.LOWTIDE = {brief: ${JSON.stringify({store: b.store, economics: b.economics})}, scenarios: ${JSON.stringify(PLAN.scenarios)}, value90: ${value90}, project: ${project}, pathTo: ${pathTo}}</script>`;
