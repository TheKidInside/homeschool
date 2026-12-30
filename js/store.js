// Saving. Everything lives on this device, in one record. Nothing is sent anywhere.
import { fresh, T } from './data.js';
export const KEY = 'homeschool.v1', SAVED = Object.keys(fresh());
const obj = v => !!v && typeof v === 'object' && !Array.isArray(v), str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
const map = (v, ok) => Object.fromEntries(Object.entries(obj(v) ? v : {}).filter(([k, x]) => k.length < 80 && k !== '__proto__' && ok(x, k)));
const bool = x => typeof x === 'boolean', week = k => +k >= 1 && +k <= 13;
export const isMonday = s => /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s)) && new Date(s + 'T00:00:00Z').getUTCDay() === 1;
/** turns anything read from disk or a backup into a record the app can trust, or null */
export function clean(raw, inner = false) {
  if (!obj(raw) || !isMonday(raw.start)) return null;
  const f = fresh(), num = (v, d) => Number.isInteger(v) ? v : d;
  const added = {}; for (const k of ['story', 'verse', 'song', 'book', 'nature', 'word', 'hand']) { const xs = obj(raw.added) && Array.isArray(raw.added[k]) ? raw.added[k] : [];
    const good = xs.filter(x => obj(x) && /^own\d+$/.test(x.id) && str(x.title, 60)).map(x => ({ id: x.id, own: true, title: str(x.title, 60), sub: str(x.sub, 200), ...(x.group ? { group: str(x.group, 60) } : {}), ...(k === 'verse' ? { ref: str(x.title, 60), text: str(x.sub, 200) } : {}), ...(x.hidden === true ? { hidden: true } : {}) })); if (good.length) added[k] = good; }
  const past = inner || !Array.isArray(raw.past) ? [] : raw.past.map(x => clean(x, true)).filter(Boolean).slice(-20).map(({ past, ...term }) => term);
  return { start: raw.start, child: str(raw.child, 30).trim(), samFrom: Math.max(0, Math.min(T.lib.sam.length - 1, num(raw.samFrom, 0))),
    size: map(raw.size, (x, k) => week(k) && ['enough', 'time', 'best'].includes(x)), ticks: map(raw.ticks, bool), tried: map(raw.tried, bool), known: map(raw.known, bool), ready: map(raw.ready, bool), who: map(raw.who, x => ['M', 'P', 'B'].includes(x)),
    picks: map(raw.picks, (x, k) => typeof x === 'string' && /^\d+\.\w+$/.test(k) && week(k.split('.')[0]) && Object.hasOwn(T.lib, k.split('.')[1])), added, past,
    kept: map(raw.kept, (x, k) => typeof x === 'string' && x.length < 40 && /^\d+-\w+-\d\.\w+$/.test(k) && Object.hasOwn(T.lib, k.split('.')[1])), since: map(raw.since, (x, k) => /^\d+\.(time|best)(Off)?$/.test(k) && Number.isInteger(x) && x >= 0 && x < 7), notes: map(raw.notes, (x, k) => typeof x === 'string' && x.trim() && x.length <= 500 && /^\d+-\w+-\d$/.test(k)),
    skills: Array.isArray(raw.skills) ? raw.skills.filter(k => obj(k) && /^\w+$/.test(k.id) && str(k.title, 40)).map(k => ({ id: k.id, title: str(k.title, 40), from: num(k.from, 0), to: k.to === null ? null : num(k.to, null) })) : f.skills };
}
/** { data, note, locked }. locked = don't save, it would overwrite the only copy. A record that can't be read is set aside, never thrown away */
export function load(box = localStorage) {
  let s = null; try { s = box.getItem(KEY); } catch { return { data: null, note: 'This browser is blocking saving. Ticks will be lost when you close the page.' }; }
  if (s === null) return { data: null, note: '' };
  try { const d = clean(JSON.parse(s)); if (d) return { data: d, note: '' }; } catch { /* set aside below */ }
  try { let k = KEY + '.unreadable', n = 1; while (box.getItem(k) !== null && box.getItem(k) !== s) k = KEY + '.unreadable.' + ++n; box.setItem(k, s); return { data: null, note: 'The saved record could not be read. A copy was kept on this device.' }; }
  catch { return { data: null, locked: true, note: 'The saved record could not be read, and this device is too full to keep a copy. Saving is off so nothing is lost. Free some space, then open the app again.' }; }
}
export function save(S, box = localStorage) { try { box.setItem(KEY, JSON.stringify(Object.fromEntries(SAVED.map(k => [k, S[k]])))); return true; } catch { return false; } }
export const backup = S => JSON.stringify({ app: 'homeschool', version: 1, saved: new Date().toISOString(), data: Object.fromEntries(SAVED.map(k => [k, S[k]])) }, null, 1);
export function readBackup(txt) { try { const x = JSON.parse(txt); return x && x.app === 'homeschool' ? clean(x.data) : null; } catch { return null; } }
/** today inside the term, from the device's own calendar */
export function todayIn(start, now = new Date()) {
  const n = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.parse(start + 'T00:00:00Z')) / 864e5);
  return n < 0 ? { w: 1, d: -1 } : n > 90 ? { w: 13, d: 7 } : { w: Math.floor(n / 7) + 1, d: n % 7 };
}
/** whole days from today to a date */
export const daysTo = (date, now = new Date()) => Math.round((Date.parse(date + 'T00:00:00Z') - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
/** the Monday to offer a new family: the first term's until it starts, then this week's */
export function nextMonday(now = new Date()) { const x = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())); x.setUTCDate(x.getUTCDate() - (x.getUTCDay() + 6) % 7); const m = x.toISOString().slice(0, 10); return m < '2027-01-04' ? '2027-01-04' : m; }
