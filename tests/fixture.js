// A made-up family on Wednesday 20 January 2027, week 3. Nothing here is real.
import { T, fresh, ui } from '../js/data.js';
const not = { 1: ['reading-3'], 2: ['bible-3', 'stories-1', 'outside-3', 'outside-4', 'reading-4', 'hands-2'], 3: ['reading-0', 'stories-1'] };
const size = { 1: 'enough', 2: 'time', 3: 'time' }, ticks = {};
for (const w of [1, 2, 3]) for (const [s, d, z] of T.slots) {
  if (z !== 'enough' && z !== size[w]) continue; if (w === 3 && d > 1 && !(d === 2 && s === 'bible')) continue; if (not[w].includes(s + '-' + d)) continue;
  ticks[`${w}-${s}-${d}`] = true;
}
for (let n = 0; n < 16; n++) fresh().skills.forEach((k, i) => { if ((n * 2 + i * 3) % 5 !== 0) ticks[`${(n / 7 | 0) + 1}-habit-${n % 7}-${k.id}`] = true; });
export const saved = { ...fresh(), start: '2027-01-04', child: 'Sample', samFrom: T.lib.sam.findIndex(x => x.id === '0A-w19'), size, ticks, known: { gen1: true, ps139: true }, ready: { '0A-w19': true, '0A-w20': true } };
export const TODAY = { ...T, today: { w: 3, d: 2 } };
export const state = () => structuredClone({ ...ui(), ...saved, week: 3, day: '3-2', sel: '3-numbers-2' });
