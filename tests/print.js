import {readFileSync} from 'node:fs';
import {PLAN, diagnose, project, blendedCvr} from '../data/model.js';
const b = JSON.parse(readFileSync(new URL('../data/brief.json', import.meta.url)));
const round = r => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.abs(v) < 100 ? +v.toFixed(2) : Math.round(v)]));
console.table(diagnose(b).months.map(round));
for (const [n, s] of Object.entries(PLAN.scenarios)) { console.log(n); console.table(project(b, s).map(round)); }
console.log('sessions implied by mobile CVR targets (base)', project(b, PLAN.scenarios.base).slice(0, 3).map((r, i) => Math.round(r.orders / blendedCvr(b, PLAN.mobileCvrTargets[i]))));
