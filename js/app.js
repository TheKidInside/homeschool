// The shell: state, saving, the calendar, the four tabs and the two layouts (phone, iPad and wider).
import { T, fresh, ui } from './data.js';
import { core } from './core.js';
import { C as K, ic, I } from './ui.js';
import { template, patch } from './render.js';
import { KEY, SAVED, load, save, clean, backup, readBackup, todayIn, nextMonday, daysTo } from './store.js';
import * as day from './day.js'; import * as week from './week.js'; import * as dash from './dash.js'; import * as progress from './progress.js'; import * as settings from './settings.js';

const TABS = [['day', 'Day', 'M4 6.500h16v13.500H4zM4 10.500h16M8.500 4v4M15.500 4v4M9 15l2 2 4-4'], ['week', 'Week', 'M4 5h16v14.500H4zM4 9.500h16M9.300 9.500v10M14.700 9.500v10'], ['dash', 'Dashboard', 'M5 19.500v-6M12 19.500V5M19 19.500v-9.500'], ['progress', 'Progress', 'M6 6.500h7.500a3.500 3.500 0 0 1 0 7H9a3 3 0 0 0 0 6h9M6 6.500m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0M18 19.500m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0']];
const mods = { day, week, dash, progress };
const nav = phone => TABS.map(([id, name, d]) => `<button type="button" onClick="{{ nav.${id}.go }}" aria-current="{{ nav.${id}.cur }}" style="${phone
  ? `flex:1;height:52px;border:0;background:none;font-size:13px;line-height:16px;font-weight:600;color:{{ nav.${id}.ink }};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;cursor:pointer`
  : `height:44px;padding:0 18px;border:0;border-radius:12px;background:{{ nav.${id}.bg }};color:{{ nav.${id}.fg }};font-size:16px;line-height:20px;font-weight:600;display:flex;align-items:center;gap:8px;cursor:pointer`}">${ic(d, phone ? 24 : 20)}${name}</button>`).join('');
const pages = part => TABS.map(([id]) => `<sc-if value="{{ on.${id} }}">${mods[id][part]}</sc-if>`).join('');
const notice = `<sc-if value="{{ hasNote }}"><div role="alert" style="flex:none;padding:8px 8px 8px 16px;background:${K.ink};color:#fff;display:flex;align-items:center;gap:8px;font-size:15px;line-height:20px"><span style="flex:1">{{ note }}</span><button type="button" onClick="{{ closeNote }}" style="height:44px;padding:0 12px;border:0;background:none;color:#fff;font-size:15px;font-weight:700;cursor:pointer">OK</button></div></sc-if>`;
const setup = `<sc-if value="{{ inSetup }}">${settings.html}</sc-if>`;
const toast = `<div role="status" data-undo><sc-if value="{{ hasUndo }}"><div style="position:absolute;left:12px;right:12px;bottom:12px;max-width:440px;margin:0 auto;z-index:4;display:flex;align-items:center;gap:8px;padding:4px 4px 4px 16px;border-radius:14px;background:${K.ink};color:#fff;font-size:15px;line-height:20px"><span style="flex:1;min-width:0;overflow-wrap:anywhere">{{ undoText }}</span><button type="button" onClick="{{ undoGo }}" style="height:44px;padding:0 14px;border:0;background:none;color:#fff;font-size:15px;font-weight:700;cursor:pointer">Undo</button></div></sc-if></div>`;
const PHONE = template(`<div class="shell phone">${notice}<div class="body"><sc-if value="{{ ready }}"><div data-page inert="{{ inSetup }}">${pages('phone')}${toast}</div><nav aria-label="Main" inert="{{ inSetup }}" style="flex:none;min-height:80px;box-sizing:border-box;padding:4px 8px max(24px,env(safe-area-inset-bottom));background:#fff;border-top:1px solid ${K.line};display:flex">${nav(true)}</nav></sc-if>${setup}</div></div>`);
const PAD = template(`<div class="shell pad">${notice}<div class="body"><sc-if value="{{ ready }}"><header inert="{{ inSetup }}" style="flex:none;height:64px;box-sizing:border-box;padding:0 24px;background:#fff;border-bottom:1px solid ${K.line};display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:center"><span style="font-size:17px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{ appName }}</span><nav aria-label="Main" style="display:flex;gap:4px">${nav(false)}</nav><span style="display:flex;align-items:center;justify-content:flex-end;gap:8px;font-size:15px;color:${K.soft};white-space:nowrap">{{ todayLabel }}<button type="button" onClick="{{ openSettings }}" aria-label="Settings" style="width:44px;height:44px;border:0;border-radius:50%;background:${K.ground};color:${K.ink};display:grid;place-items:center;cursor:pointer;flex:none">${ic(I.gear, 22)}</button></span></header><div data-page inert="{{ inSetup }}">${pages('pad')}${toast}</div></sc-if>${setup}</div></div>`);

const root = document.getElementById('app'), first = load();
let S = { ...fresh(), ...ui(), ...day.state, ...week.state, ...dash.state, ...progress.state, ...(first.data || {}), note: first.note, settings: false, form: null, file: null };
if (first.data) land();
let undoTimer = 0;
let phone = null, queued = false, before = null, hereWas = '', panel = null, opener = null, lastTap = null;
addEventListener('click', e => { lastTap = e.target.closest('button'); }, true);

function today() { return todayIn(S.start || nextMonday()); }
function land() { const t = today(), w = t.w, d = Math.max(0, Math.min(6, t.d)); S = { ...S, week: w, day: w + '-' + d, sel: null }; }
function set(p) {
  // undo is offered for the last choice only, and goes when something else changes
  if (p.undo) { const u = p.undo; const hide = () => { if (S.undo !== u) return; if (document.querySelector('[data-undo] :focus')) undoTimer = setTimeout(hide, 8e3); else set({ undo: null }); }; clearTimeout(undoTimer); undoTimer = setTimeout(hide, 8e3); } else if (S.undo && !('undo' in p) && (SAVED.some(k => k in p) || 'tab' in p || 'week' in p)) p = { ...p, undo: null };
  S = { ...S, ...p };
  if (SAVED.some(k => k in p)) before = null; // "go back" is only offered until the next change, so it can't undo later ticks
  if (S.start && SAVED.some(k => k in p) && !first.locked && !save(S)) S.note = 'This device could not save that. Free some space, then try again.';
  if (!queued) { queued = true; queueMicrotask(() => { queued = false; draw(); }); }
}
const act = { set,
  apply: p => { const was = !!S.start, kept = was && p.samFrom !== S.samFrom ? { kept: rules().keepAll('sam') } : {}; set({ ...p, ...kept, settings: false, form: null, file: null, tab: was ? S.tab : 'week' }); land(); if (!was && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); },
  send: async () => { const name = `homeschool-copy-${new Date().toLocaleDateString('en-CA')}.json`, file = new File([backup(S)], name, { type: 'application/json' });
    try { if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) return void await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4e3); },
  open: async file => { const data = file.size < 5e6 ? readBackup(await file.text()) : null; if (!data) return set({ file: null, note: 'That file is not a copy from this app. Nothing was changed.' });
    if (!S.start) return act.take(data); const n = Object.values(data.ticks).filter(Boolean).length; set({ file: { data, text: `Replace what is on this device with this copy (${n} ticks)?` } }); },
  take: data => { const old = S.start ? Object.fromEntries(SAVED.map(k => [k, S[k]])) : null; set({ ...fresh(), ...data, file: null, form: null, settings: !!old }); before = old; land(); },
  over: () => !!S.start && today().d > 6, termFrom: () => { const x = new Date(S.start + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + 91); return x.toISOString().slice(0, 10); },
  newTerm: () => { const a = act.termFrom(), b = nextMonday(), r = rules(), last = r.pick(12, 'sam'), i = T.lib.sam.findIndex(x => x.id === last.id); set({ settings: true, file: null, form: { term: true, start: a > b ? a : b, samFrom: Math.min(S.ready[last.id] ? i + 1 : i, T.lib.sam.length - 1) } }); },
  startTerm: p => { const old = Object.fromEntries(SAVED.map(k => [k, S[k]])); set({ ...rules().nextTerm(p, fresh()), settings: false, form: null, file: null, tab: 'week' }); before = old; land(); },
  useFile: () => act.take(S.file.data), hasUndo: () => !!before, undo: () => { const b = before; before = null; set({ ...b, form: null }); land(); } };

function rules() { return core({ ...T, today: today() }, S, set); }
function draw() {
  const ww = innerWidth, wh = innerHeight, isPhone = ww < 900 || wh < 560, T2 = { ...T, today: today(), daysLeft: S.start ? daysTo(S.start) : 0, newTerm: act.newTerm }, inSetup = !S.start || S.settings, scope = { inSetup, ready: !!S.start, hasNote: !!S.note, note: S.note, hasUndo: !!S.undo, undoText: S.undo ? S.undo.text : '', undoGo: () => { const u = S.undo; if (u) set({ ...u.back, undo: null }); }, closeNote: () => set({ note: '' }) };
  if (inSetup) scope.setup = settings.vals(S.start ? S : { ...S, form: { start: nextMonday(), samFrom: 0, ...S.form } }, T, act);
  if (S.start) {
    const C = core(T2, S, set); scope.on = {}; scope.nav = {};
    for (const [t] of TABS) { const a = S.tab === t; scope.on[t] = a; scope.nav[t] = { go: () => C.go(t), cur: a ? 'page' : 'false', bg: a ? K.ink : 'transparent', fg: a ? '#fff' : K.soft, ink: a ? K.ink : K.soft }; }
    scope.appName = S.child ? S.child + "'s homeschool" : 'Our homeschool'; scope.openSettings = () => set({ settings: true, form: null });
    scope.todayLabel = C.early ? 'Starts ' + C.date(1, 0).label : C.over ? 'Term finished' : `${C.today.label}, week ${C.weekNow} of 13`;
    scope[S.tab] = mods[S.tab].vals(C, S, set, T2, isPhone);
  }
  document.title = scope.appName || 'Our homeschool';
  const typing = phone !== isPhone && document.activeElement ? document.activeElement.id : '';
  if (phone !== isPhone) { root.textContent = ''; phone = isPhone; }
  patch(root, isPhone ? PHONE : PAD, scope);
  if (typing) { const x = document.getElementById(typing); if (x) x.focus(); }
  // a panel that opens takes the focus; closing it gives the focus back
  const all = root.querySelectorAll('[role=dialog],[aria-label=Details]'), box = all[all.length - 1] || null;
  if (box !== panel) { if (box) { if (!panel) opener = lastTap; if (!box.contains(document.activeElement)) { box.tabIndex = -1; box.focus({ preventScroll: true }); } } else if (opener && opener.isConnected) opener.focus({ preventScroll: true }); panel = box; }
  else if (box && box.getAttribute('role') === 'dialog' && document.activeElement === document.body) { box.tabIndex = -1; box.focus({ preventScroll: true }); }
  // a line on the phone opens on this week
  const here = root.querySelector('[data-here]'), at = here ? here.dataset.here : '';
  if (at && at !== hereWas) { const box = here.closest('[data-scroll]'); box.scrollTop += here.getBoundingClientRect().top - box.getBoundingClientRect().top - 96; } hereWas = at;
  // the week chart opens on the latest week
  for (const x of root.querySelectorAll('[data-end]')) if (!x._seen) { x._seen = true; x.scrollLeft = x.scrollWidth; }
  // iPad and wider: one 1180-wide design, scaled to the window
  const el = root.firstElementChild, k = isPhone ? 1 : Math.max(.75, Math.min(1.5, ww / 1180, wh / 760));
  el.style.zoom = k === 1 ? '' : k; el.style.height = isPhone ? '' : wh / k + 'px';
}
draw();
addEventListener('resize', draw);
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { try { const d = clean(JSON.parse(e.newValue)); if (d) { before = null; S = { ...S, ...d, undo: null }; draw(); } } catch { /* another tab is mid-save */ } } });
addEventListener('keydown', e => { if (e.key === 'Escape') { if (S.settings) set({ settings: false, form: null, file: null }); else if (S.sheet || S.stop || S.progressSam) set({ sheet: null, stop: null, progressSam: '' }); } });
// a new day: redraw, and move to today if the app was left open on yesterday
let seen = JSON.stringify(today());
const wake = () => { const now = JSON.stringify(today()); if (now !== seen) { seen = now; if (S.start) land(); draw(); } };
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); }); setInterval(wake, 6e4);
// back from the browser's page cache: start again from what is saved
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
// a new version swaps in whole, when the app is opened or come back to and nothing is half typed. Never while a page is
// leaving: the next page could then load half old, half new
if ('serviceWorker' in navigator && isSecureContext) {
  const sw = navigator.serviceWorker, had = !!sw.controller; let reg = null, gone = false;
  const swap = () => { if (reg && reg.waiting) reg.waiting.postMessage('go'); }, busy = () => S.sheet || S.settings || S.addTitle || S.addSub || S.skillDraft || !S.start;
  sw.register('sw.js', { updateViaCache: 'none' }).then(r => { reg = r; swap(); }).catch(() => {});
  sw.addEventListener('controllerchange', () => { if (had && !gone) { gone = true; location.reload(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && reg) { if (!busy()) swap(); reg.update().catch(() => {}); } });
}
