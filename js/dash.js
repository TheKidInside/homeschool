// Dashboard: how lessons are going, what was last, what was not ticked, what is next.
import { C as K, ic, I, tick, tile } from './ui.js';

export const state = { dashScope: 'term', dashJust: [], dashAll: false };

const card = (body, style = '') => `<section style="background:#fff;border-radius:20px;box-sizing:border-box;min-width:0;${style}">${body}</section>`;
const h2 = (t, side = '') => `<div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px"><h2 style="margin:0;font-size:17px;line-height:24px;font-weight:600">${t}</h2>${side ? `<span style="font-size:14px;line-height:20px;color:${K.soft};text-align:right">${side}</span>` : ''}</div>`;
const press = 'border:0;background:none;padding:0;text-align:left;color:inherit;cursor:pointer';
const cut = 'display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';

const seg = `<div role="group" aria-label="Show figures for" style="display:flex;gap:4px;padding:4px;border-radius:14px;background:${K.fill}"><sc-for list="{{ dash.scopes }}" as="o"><button type="button" onClick="{{ o.pick }}" aria-pressed="{{ o.on }}" style="flex:1;height:44px;border:0;border-radius:10px;background:{{ o.bg }};color:{{ o.fg }};font-size:15px;font-weight:600;cursor:pointer">{{ o.name }}</button></sc-for></div>`;

const hero = big => `<div style="display:flex;align-items:flex-end;gap:14px;margin-top:${big ? 16 : 12}px"><span style="font-size:${big ? 72 : 64}px;line-height:${big ? 72 : 64}px;font-weight:700;letter-spacing:-.04em">{{ dash.pct }}</span><span style="font-size:16px;line-height:22px;font-weight:600;padding-bottom:6px">{{ dash.count }}<span style="display:block;font-size:14px;line-height:20px;font-weight:400;color:${K.soft}">{{ dash.when }}</span></span></div>
<div aria-hidden="true" style="height:12px;border-radius:6px;background:${K.fill};margin-top:12px;overflow:hidden"><div style="height:12px;border-radius:6px;background:${K.ink};width:{{ dash.width }}"></div></div>
<p style="margin:8px 0 0;font-size:14px;line-height:20px;color:${K.soft}">{{ dash.rest }}</p>`;

const subjects = h => `<div style="margin-top:8px"><sc-for list="{{ dash.subjects }}" as="s"><button type="button" onClick="{{ s.open }}" aria-label="{{ s.label }}" style="${press};width:100%;height:${h}px;display:flex;align-items:center;gap:12px">${tile('s', 32)}<span style="flex:1;min-width:0;display:block"><span style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><span style="font-size:15px;line-height:20px;font-weight:600">{{ s.name }}</span><span style="font-size:14px;line-height:20px;color:${K.soft};white-space:nowrap">{{ s.count }}</span></span><span style="display:flex;align-items:center;gap:10px;margin-top:4px"><span style="flex:1;height:8px;border-radius:4px;background:{{ s.soft }};display:block;overflow:hidden"><span style="display:block;height:8px;border-radius:4px;background:{{ s.color }};width:{{ s.width }}"></span></span><span style="width:40px;text-align:right;font-size:14px;line-height:16px;font-weight:600">{{ s.pct }}</span></span></span></button></sc-for></div>`;

const habit = `<button type="button" onClick="{{ dash.openHabit }}" aria-label="{{ dash.habitLabel }}" style="${press};width:100%;display:flex;align-items:center;gap:12px;min-height:52px">${tile('dash.habit', 32)}<span style="flex:1;min-width:0;display:block"><span style="display:block;font-size:15px;line-height:20px;font-weight:600">{{ dash.habitTitle }}</span><span style="${cut};font-size:14px;line-height:20px;color:${K.soft}">{{ dash.habitDays }}</span></span><span aria-hidden="true" style="display:flex;gap:4px"><sc-for list="{{ dash.habitDots }}" as="d"><span style="width:10px;height:10px;border-radius:50%;box-sizing:border-box;background:{{ d.bg }};border:{{ d.border }}"></span></sc-for></span></button>`;

const lesson = (p, end) => `<button type="button" onClick="{{ ${p}.open }}" style="${press};flex:1;min-width:0;min-height:52px;display:flex;align-items:center;gap:12px">${tile(p + '.subject', 32)}<span style="flex:1;min-width:0;display:block"><span style="${cut};font-size:15px;line-height:20px;font-weight:600">{{ ${p}.title }}</span><span style="${cut};font-size:14px;line-height:20px;color:${K.soft}">{{ ${p}.meta }}</span></span>${end || ''}</button>`;
const chevron = `<span style="color:#8A8C96;width:44px;display:grid;place-items:center">${ic(I.right, 18)}</span>`;
const row = inner => `<div style="display:flex;align-items:center;gap:4px;border-top:1px solid ${K.line};min-height:53px">${inner}</div>`;

const notRows = `<sc-if value="{{ dash.hasNot }}"><sc-for list="{{ dash.not }}" as="p">${row(lesson('p') + tick('p'))}</sc-for></sc-if><sc-if value="{{ dash.noNot }}"><p style="margin:0;padding:14px 0;border-top:1px solid ${K.line};font-size:15px;line-height:20px">{{ dash.noNotText }}</p></sc-if>`;
const lastRows = `<sc-for list="{{ dash.last }}" as="p">${row(lesson('p') + `<sc-if value="{{ p.just }}">${tick('p')}</sc-if><sc-if value="{{ p.notJust }}">${chevron}</sc-if>`)}</sc-for><sc-if value="{{ dash.noLast }}"><p style="margin:0;padding:14px 0;border-top:1px solid ${K.line};font-size:15px">Nothing ticked yet.</p></sc-if>`;
const nextRows = `<sc-for list="{{ dash.next }}" as="p">${row(lesson('p', chevron))}</sc-for><sc-if value="{{ dash.noNext }}"><p style="margin:0;padding:14px 0;border-top:1px solid ${K.line};font-size:15px">{{ dash.noNextText }}</p></sc-if><sc-if value="{{ dash.over }}"><button type="button" onClick="{{ dash.newTerm }}" style="width:calc(100% - 4px);height:48px;margin:0 4px 12px 0;border:0;border-radius:12px;background:${K.ink};color:#fff;font-size:16px;font-weight:600;cursor:pointer">Start a new term</button></sc-if>`;

const sam = `<button type="button" onClick="{{ dash.openSam }}" aria-label="{{ dash.samLabel }}" style="${press};display:block;width:100%">
<span style="display:flex;align-items:center;gap:10px">${tile('dash.maths', 32)}<span style="font-size:17px;font-weight:600;flex:1">S.A.M maths</span><span style="color:#8A8C96">${ic(I.right, 18)}</span></span>
<span style="display:block;margin-top:10px;font-size:15px;line-height:20px;font-weight:600">{{ dash.samCount }}</span>
<span style="display:block;height:8px;border-radius:4px;background:{{ dash.maths.soft }};margin-top:6px;overflow:hidden"><span style="display:block;height:8px;border-radius:4px;background:{{ dash.maths.color }};width:{{ dash.samWidth }}"></span></span>
<span style="display:flex;gap:8px;margin-top:10px;font-size:14px;line-height:20px"><span style="width:34px;flex:none;color:${K.soft}">Now</span><span style="${cut};flex:1;min-width:0">{{ dash.samNow }}</span></span>
<span style="display:flex;gap:8px;font-size:14px;line-height:20px"><span style="width:34px;flex:none;color:${K.soft}">Next</span><span style="${cut};flex:1;min-width:0">{{ dash.samNext }}</span></span>
<span style="display:flex;justify-content:space-between;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid ${K.line}"><sc-for list="{{ dash.levels }}" as="l"><span style="display:block;font-size:13px;line-height:18px;color:${K.soft}"><span style="display:block;font-weight:600;color:${K.ink}">{{ l.name }}</span>{{ l.count }}</span></sc-for></span></button>`;

const swatch = (style, name) => `<span style="display:flex;align-items:center;gap:6px"><span aria-hidden="true" style="width:10px;height:10px;border-radius:3px;box-sizing:border-box;${style}"></span>${name}</span>`;
const toComeStyle = 'border:1px dashed #8A8C96';
const chart = h => `${h2('Week by week')}
<div data-scroll data-end style="display:flex;align-items:flex-end;gap:8px;margin-top:8px;overflow-x:auto"><sc-for list="{{ dash.weeks }}" as="w"><button type="button" onClick="{{ w.open }}" aria-label="{{ w.label }}" style="${press};width:58px;flex:none;display:flex;flex-direction:column;align-items:center"><span style="font-size:13px;line-height:18px;font-weight:600;white-space:nowrap">{{ w.count }}</span><span style="height:${h}px;width:28px;margin-top:4px;display:flex;flex-direction:column;justify-content:flex-end;gap:2px"><span style="display:block;border-radius:4px 4px 0 0;box-sizing:border-box;${toComeStyle};height:{{ w.hCome }};display:{{ w.dCome }}"></span><span style="display:{{ w.dNot }};background:#C6C8CF;height:{{ w.hNot }};border-radius:{{ w.rNot }}"></span><span style="display:{{ w.dDone }};background:${K.ink};height:{{ w.hDone }};border-radius:{{ w.rDone }}"></span></span><span style="font-size:13px;line-height:18px;margin-top:6px;color:{{ w.ink }};font-weight:{{ w.weight }}">{{ w.name }}</span></button></sc-for>
<sc-if value="{{ dash.hasLater }}"><div style="flex:1 0 96px"><div aria-hidden="true" style="display:flex;gap:3px;align-items:flex-end"><sc-for list="{{ dash.later }}" as="x"><span style="flex:1;height:8px;border-radius:2px;background:${K.fill}"></span></sc-for></div><span style="display:block;margin-top:6px;font-size:13px;line-height:18px;color:${K.soft};text-align:center">{{ dash.laterText }}</span></div></sc-if></div>
<div style="display:flex;gap:16px;margin-top:8px;font-size:13px;line-height:18px;color:${K.soft}">${swatch(`background:${K.ink}`, 'Ticked')}${swatch('background:#C6C8CF', 'Not ticked')}${swatch(toComeStyle, 'To come')}</div>`;

const verses = `${h2('Memory verses', '{{ dash.knownText }}')}<div style="margin-top:4px"><sc-for list="{{ dash.verses }}" as="p">${row(`<span style="flex:1;min-width:0;display:block"><span style="${cut};font-size:14px;line-height:20px;font-weight:600">{{ p.ref }}</span><span style="display:block;font-size:14px;line-height:20px;color:${K.soft}">{{ p.text }}</span></span>` + tick('p'))}</sc-for></div>`;

const head = (t, side) => `<div style="padding-bottom:8px">${h2(t, side)}</div>`;
const scroller = body => `<div data-scroll style="flex:1;min-height:0;overflow-y:auto">${body}</div>`;

export const pad = `<div style="flex:1;min-height:0;box-sizing:border-box;padding:20px 24px;display:grid;grid-template-columns:360px minmax(0,1fr) 356px;grid-template-rows:minmax(0,1fr);gap:16px">
${card(`${seg}${hero(true)}<div style="flex:1;min-height:0;display:flex;flex-direction:column;justify-content:space-between;padding-top:8px">${subjects(58)}<div style="border-top:1px solid ${K.line};padding-top:8px;margin-top:8px">${habit}</div></div>`, 'padding:16px 20px 12px;display:flex;flex-direction:column;min-height:0')}
<div style="display:flex;flex-direction:column;gap:16px;min-height:0;min-width:0">
${card(head('Next', '{{ dash.nextSide }}') + nextRows, 'padding:14px 12px 4px 16px;flex:none')}
${card(head('Not ticked', '{{ dash.notSide }}') + scroller(notRows), 'padding:14px 12px 4px 16px;display:flex;flex-direction:column;flex:{{ dash.notFlex }};min-height:0')}
${card(head('Last ticked') + scroller(lastRows), 'padding:14px 12px 4px 16px;display:flex;flex-direction:column;flex:1;min-height:0')}
</div>
<div data-scroll style="display:flex;flex-direction:column;gap:12px;min-height:0;overflow-y:auto">
${card(sam, 'padding:14px 16px;flex:none')}
${card(chart(72), 'padding:14px 16px;flex:none')}
${card(verses, 'padding:14px 8px 4px 16px;flex:1 0 auto')}
</div></div>`;

export const phone = `<div data-scroll style="flex:1;min-height:0;overflow-y:auto">
<div style="padding:16px;display:flex;flex-direction:column;gap:12px">
<div style="display:flex;align-items:center;justify-content:space-between"><h1 style="margin:0;font-size:28px;line-height:34px;font-weight:700">Dashboard</h1><button type="button" onClick="{{ openSettings }}" aria-label="Settings" style="width:44px;height:44px;margin:-5px 0;border:0;border-radius:50%;background:#fff;display:grid;place-items:center;cursor:pointer;color:${K.ink}">${ic(I.gear, 22)}</button></div>
${card(seg + hero(false) + subjects(56), 'padding:12px 16px 8px')}
${card(head('Next', '{{ dash.nextSide }}') + nextRows, 'padding:14px 8px 4px 16px')}
${card(head('Not ticked', '{{ dash.notSide }}') + notRows + `<sc-if value="{{ dash.more }}"><button type="button" onClick="{{ dash.toggleAll }}" aria-expanded="{{ dash.all }}" style="width:100%;height:48px;border:0;border-top:1px solid ${K.line};background:none;font-size:15px;font-weight:600;color:${K.ink};cursor:pointer">{{ dash.moreText }}</button></sc-if>`, 'padding:14px 8px 4px 16px')}
${card(head('Last ticked') + lastRows, 'padding:14px 8px 4px 16px')}
${card(sam, 'padding:14px 16px')}
${card(chart(80), 'padding:14px 16px')}
${card(verses, 'padding:14px 8px 4px 16px')}
${card(habit, 'padding:8px 16px')}
</div></div>`;

export function vals(C, S, set, T, phone) {
  const wk = C.weekNow, isWeek = S.dashScope === 'week';
  const n = (k, one) => k + ' ' + one + (k === 1 ? '' : 's');
  const upTo = (w, s) => C.count(C.pieces(w).filter(p => (p.date.past || p.done) && (!s || p.s === s)));
  const now = s => isWeek ? upTo(wk, s) : C.soFar(s);
  const fig = now();
  const missed = C.notTicked().filter(p => !isWeek || p.w === wk);
  const onToday = C.pieces(wk).filter(p => p.counted && p.date.isToday && !p.done), today = onToday.length;
  const toCome = C.weekStats(wk).planned - upTo(wk).planned - today;
  const restBits = [];
  if (missed.length) restBits.push(missed.length + ' not ticked');
  if (today) restBits.push(today + ' on today\u2019s list');
  if (isWeek && toCome) restBits.push(toCome + ' still to come');
  const scopes = [['week', 'This week'], ['term', 'Term so far']].map(([id, name]) => ({ name, on: S.dashScope === id, bg: S.dashScope === id ? '#fff' : 'transparent', fg: S.dashScope === id ? '#17181C' : '#4A4C55', pick: () => set({ dashScope: id }) }));
  const subjects = T.subjects.filter(s => s.id !== 'habit').map(s => {
    const c = now(s.id), count = c.planned ? c.done + ' of ' + c.planned + ' ticked' : C.early ? 'Not started' : onToday.some(p => p.s === s.id) ? 'Today' : 'Later this week';
    return { ...s, count, pct: c.planned ? c.pct + '%' : '', width: c.pct + '%', label: s.name + ', ' + count + '. Open its line', open: () => C.openLine(s.id) };
  });
  const when = p => p.date.isToday ? 'Today' : p.date.short;
  const item = p => ({ ...p, meta: p.subject.name + ' \u00b7 ' + when(p), open: () => C.openLesson(p.id), done: p.done, notDone: !p.done, tickLabel: (p.done ? 'Untick ' : 'Tick ') + p.title + ', ' + when(p) });
  const just = (S.dashJust || []).map(C.find).filter(p => p && p.done && (!isWeek || p.w === wk));
  const flip = id => () => { C.toggle(id); set({ dashJust: [id, ...(S.dashJust || []).filter(x => x !== id)] }); };
  const last = [...just, ...C.lastDone(99).filter(p => (!isWeek || p.w === wk) && !just.some(j => j.id === p.id))].slice(0, phone ? Math.max(3, Math.min(just.length + 2, 5)) : 12)
    .map(p => { const j = just.some(x => x.id === p.id); return { ...item(p), just: j, notJust: !j, tick: flip(p.id) }; });
  const cap = phone && !S.dashAll ? 4 : missed.length;
  const next = C.comingUp(Math.min(4, Math.max(2, today))).map(item);

  const hab = [];
  for (let w = 1; w <= wk; w++) hab.push(...C.pieces(w).filter(p => p.s === 'habit' && (p.date.past || p.done) && (!isWeek || w === wk)));
  const habitDays = hab.length ? hab.filter(p => p.done).length + ' of ' + hab.length + ' ticked' : C.early ? 'Not started' : 'Every day, from today';
  const habitWeek = C.pieces(wk).filter(p => p.s === 'habit');
  const habitDots = [0, 1, 2, 3, 4, 5, 6].map(d => { const hs = habitWeek.filter(x => x.d === d), k = hs.filter(x => x.done).length, date = C.date(wk, d); return k && k < hs.length ? { bg: 'linear-gradient(90deg,#EDB40E 50%,#fff 50%)', border: '1px solid #EDB40E' } : k ? { bg: '#EDB40E', border: '0' } : date.future || date.isToday ? { bg: 'transparent', border: '1px dashed #8A8C96' } : { bg: '#DADCE2', border: '0' }; });

  const lvName = id => id === '1' ? 'Level 1' : id;
  const sm = C.sam(), lv = sm.level;
  const samCount = lv.done + ' of ' + lv.total + ' lessons ready in ' + lvName(lv.id);
  const levels = T.levels.map(l => { const x = C.samLevel(l.id); return { name: lvName(l.id), count: x.done + ' of ' + x.total }; });

  const H = phone ? 80 : 72;
  const rows = [];
  for (let w = 1; w <= wk; w++) rows.push({ w, all: C.weekStats(w), sofar: upTo(w) });
  const max = Math.max(1, ...rows.map(r => r.all.planned));
  const weeks = rows.map(r => {
    const done = r.all.done, not = Math.max(0, r.sofar.planned - r.sofar.done), come = Math.max(0, r.all.planned - done - not), px = k => Math.round(k / max * H) + 'px', show = k => k ? 'block' : 'none';
    return { name: 'Week ' + r.w, count: done + ' of ' + r.all.planned, hDone: px(done), hNot: px(not), hCome: px(come), dDone: show(done), dNot: show(not), dCome: show(come),
      rNot: come ? '0' : '4px 4px 0 0', rDone: come || not ? '0' : '4px 4px 0 0', ink: r.w === wk ? '#17181C' : '#5C5E68', weight: r.w === wk ? 700 : 400,
      label: 'Week ' + r.w + ': ' + done + ' of ' + r.all.planned + ' lessons ticked, ' + not + ' not ticked, ' + come + ' to come. Open the week', open: () => C.go('week', { week: r.w }) };
  });

  const verses = rows.map(r => C.pick(r.w, 'verse')).filter((v, i, a) => a.findIndex(x => x.id === v.id) === i)
    .map(v => { const k = !!S.known[v.id]; return { ref: v.ref, text: v.text, done: k, notDone: !k, tick: () => C.setKnown(v.id), tickLabel: v.ref + ' known by heart' }; });

  return {
    scopes, subjects, pct: fig.planned ? fig.pct + '%' : C.early && T.daysLeft > 0 ? String(T.daysLeft) : String(today), width: fig.pct + '%',
    count: fig.planned ? fig.done + ' of ' + fig.planned + ' lessons ticked' : C.early ? (T.daysLeft > 0 ? (T.daysLeft === 1 ? 'day' : 'days') + ' until you start' : 'Nothing to tick yet') : today === 1 ? 'lesson today' : 'lessons today',
    when: C.early ? 'Starts ' + C.date(1, 0).label : !fig.planned ? 'Week ' + wk + ' starts here' : isWeek ? 'Week ' + wk + ', Monday to today' : wk === 1 ? 'Week 1, up to today' : 'Weeks 1 to ' + wk + ', up to today',
    rest: fig.planned ? restBits.join(' \u00b7 ') || 'All ticked up to today' : '',
    habit: C.by.habit, habitTitle: 'Life skills', habitDays, habitDots, habitLabel: 'Life skills, ' + habitDays + '. Open its line', openHabit: () => C.openLine('habit'),
    not: missed.slice(0, cap).map(p => ({ ...item(p), tick: flip(p.id) })), hasNot: missed.length > 0, noNot: !missed.length, noNotText: fig.planned ? 'Every lesson before today is ticked.' : 'Nothing here yet.',
    notFlex: missed.length ? '1.25 1 0' : '0 0 auto',
    notSide: missed.length ? n(missed.length, 'lesson') + ' before today' : '',
    more: phone && missed.length > 4, all: !!S.dashAll, moreText: S.dashAll ? 'Show fewer' : 'Show all ' + missed.length, toggleAll: () => set({ dashAll: !S.dashAll }),
    over: C.over, newTerm: T.newTerm, last, noLast: !last.length, next, noNext: !next.length,
    noNextText: C.over ? 'The term is finished.' : 'Nothing left this week or next.',
    nextSide: today ? today + ' on today\u2019s list' : '',
    maths: C.by.numbers, samCount, samWidth: lv.pct + '%', samNow: sm.now ? sm.now.title : 'All lessons finished', samNext: sm.next[0] ? sm.next[0].title : 'Nothing after this',
    samLabel: 'S.A.M maths, ' + samCount + '. Open its line', openSam: () => C.openLine('numbers'), levels,
    weeks, verses, hasLater: wk < 13, later: Array.from({ length: 13 - wk }, (_, i) => i), laterText: wk > 12 ? '' : wk === 12 ? 'Week 13 to come' : 'Weeks ' + (wk + 1) + ' to 13 to come',
    knownText: verses.filter(v => v.done).length + ' of ' + verses.length + ' known by heart',
  };
}
