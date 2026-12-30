// The Day: what a parent opens each morning and ticks through. iPad = strip + list + detail; phone = strip + list + sheet.
import { plan } from './plan.js';
import { C as K, ic, I, tile, tick, skillPanel } from './ui.js';

// Only lessons where the drawing matches the words get one. No picture beats a wrong one.
const DRAWN = ['0A-w19', '0A-w20', '0A-w21', '0B-w04', '0B-w05', '0B-w07', '0B-w08'];
const dayPics = Object.fromEntries(plan.levels.flatMap(l => l.weeks).filter(w => DRAWN.includes(w.id)).map(w => [w.id, w.pic]));
export const state = {};

const card = `background:#fff;border-radius:16px;box-sizing:border-box`;
const plain = `border:0;background:none;padding:0;cursor:pointer;color:inherit;text-align:left`;
const head = `margin:0;font-size:17px;line-height:22px;font-weight:600`;
const small = `font-size:14px;line-height:18px;color:${K.soft}`;
const who = v => `<span aria-hidden="true" style="width:24px;height:24px;border-radius:50%;background:${K.fill};font-size:13px;font-weight:700;display:grid;place-items:center;flex:none">{{ ${v} }}</span>`;
const arrow = (v, label, d) => `<button type="button" onClick="{{ ${v}.go }}" aria-label="${label}" aria-disabled="{{ ${v}.off }}" style="width:44px;height:44px;flex:none;border:0;border-radius:12px;background:#fff;color:{{ ${v}.ink }};display:grid;place-items:center;cursor:pointer">${ic(d, 22)}</button>`;

const strip = phone => phone
  ? `<div style="flex:none;padding:8px 16px 0">
<div style="display:flex;align-items:center;gap:8px">${arrow('day.prev', 'Week before', I.left)}<p style="margin:0;flex:1;text-align:center;font-size:15px;line-height:20px;font-weight:600">{{ day.weekName }}<span style="display:block;font-weight:400;${small}">{{ day.range }}</span></p>${arrow('day.next', 'Week after', I.right)}</div>
<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-top:8px"><sc-for list="{{ day.days }}" as="d"><button type="button" onClick="{{ d.pick }}" aria-current="{{ d.cur }}" aria-label="{{ d.aria }}" style="height:68px;min-width:0;padding:0;border:2px solid {{ d.ring }};border-radius:14px;background:{{ d.bg }};color:{{ d.fg }};display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer"><span style="font-size:13px;line-height:16px;font-weight:{{ d.weight }}">{{ d.dow }}</span><span style="font-size:18px;line-height:22px;font-weight:700">{{ d.num }}</span><span style="font-size:13px;line-height:16px;color:{{ d.sub }}">{{ d.short }}</span></button></sc-for></div></div>`
  : `<div style="flex:none;display:flex;gap:8px;align-items:center;padding:16px 24px 0">
<div style="width:148px;flex:none"><p style="margin:0;font-size:17px;line-height:22px;font-weight:600">{{ day.weekName }}</p><p style="margin:0;${small}">{{ day.range }}</p></div>
${arrow('day.prev', 'Week before', I.left)}
<div style="flex:1;display:grid;grid-template-columns:repeat(7,1fr);gap:8px"><sc-for list="{{ day.days }}" as="d"><button type="button" onClick="{{ d.pick }}" aria-current="{{ d.cur }}" aria-label="{{ d.aria }}" style="height:60px;min-width:0;padding:0;border:2px solid {{ d.ring }};border-radius:14px;background:{{ d.bg }};color:{{ d.fg }};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer"><span style="font-size:15px;line-height:20px;font-weight:700">{{ d.name }}</span><span style="font-size:13px;line-height:16px;color:{{ d.sub }}">{{ d.long }}</span></button></sc-for></div>
${arrow('day.next', 'Week after', I.right)}</div>`;

const row = `<div style="display:flex;align-items:center;gap:4px;padding:0 8px;background:{{ p.bg }};min-height:64px">${tick('p')}
<button type="button" onClick="{{ p.open }}" aria-current="{{ p.cur }}" aria-label="{{ p.aria }}" style="${plain};flex:1;min-width:0;min-height:64px;display:flex;align-items:center;gap:12px">${tile('p.subject', 36)}
<span style="flex:1;min-width:0;padding:8px 0"><span style="display:block;font-size:16px;line-height:20px;font-weight:600">{{ p.title }}</span><span style="display:block;margin-top:2px;${small}">{{ p.line }}</span></span>
<span style="flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:4px">${who('p.who')}<span style="font-size:13px;line-height:16px;color:${K.soft}">{{ p.min }}</span></span></button></div>`;

const list = phone => `<div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px"><h1 style="margin:0;font-size:28px;line-height:34px;font-weight:700">{{ day.title }}</h1><sc-if value="{{ day.away }}"><button type="button" onClick="{{ day.home }}" style="height:44px;margin:-5px 0;padding:0 16px;border:0;border-radius:12px;background:#fff;color:${K.ink};font-size:15px;font-weight:600;cursor:pointer;flex:none">{{ day.homeText }}</button></sc-if></div>
<p style="margin:2px 0 12px;font-size:15px;line-height:20px;color:${K.soft}">{{ day.countLine }}</p>
<sc-if value="{{ day.empty }}"><div style="${card};padding:28px 20px;margin-bottom:12px;text-align:center"><p style="${head}">No lessons on {{ day.dow }}</p><p style="margin:4px 0 0;${small}">A free day. Enjoy it together.</p></div></sc-if>
<sc-for list="{{ day.groups }}" as="g"><h2 style="margin:0 4px 4px;font-size:14px;line-height:20px;font-weight:600;color:${K.soft}">{{ g.name }}</h2><div style="${card};overflow:hidden;margin-bottom:12px"><sc-for list="{{ g.rows }}" as="p"><div style="border-top:{{ p.rule }}">${row}</div></sc-for></div></sc-for>
<div style="${card};overflow:hidden;background:{{ day.skillsBg }}"><button type="button" onClick="{{ day.openSkills }}" aria-current="{{ day.skillsCur }}" style="${plain};width:100%;min-height:52px;padding:0 12px 0 16px;display:flex;align-items:center;gap:12px">${tile('day.skillSubject', 32)}<span style="flex:1;font-size:16px;line-height:20px;font-weight:600">Life skills</span><span style="font-size:15px;font-weight:600;color:${K.soft}">Edit</span>${ic(I.right, 18)}</button>
<sc-for list="{{ day.habit }}" as="p"><div style="border-top:1px solid ${K.line};padding-left:8px;display:flex;align-items:center;gap:4px">${tick('p')}<button type="button" onClick="{{ p.tick }}" tabindex="-1" aria-hidden="true" style="${plain};flex:1;min-width:0;min-height:44px;font-size:16px;line-height:20px;overflow-wrap:anywhere">{{ p.title }}</button></div></sc-for></div>`;
const skillsPage = `<div style="display:flex;gap:12px;align-items:center;margin-bottom:16px">${tile('day.skillSubject', 44)}<div><h2 style="margin:0;font-size:28px;line-height:34px;font-weight:700">Life skills</h2><p style="margin:0;${small}">Every day, {{ day.range }}</p></div></div>${skillPanel('day.skills')}`;

const rows = `<sc-for list="{{ day.sel.turns }}" as="t"><div style="display:flex;align-items:center;gap:4px;border-top:{{ t.rule }}">${tick('t')}<button type="button" onClick="{{ t.open }}" aria-current="{{ t.cur }}" style="${plain};flex:1;min-width:0;min-height:44px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:15px;line-height:20px"><span style="font-weight:{{ t.weight }}">{{ t.when }}</span><span style="display:flex;align-items:center;gap:8px;color:${K.soft};font-size:14px">{{ t.note }}<sc-if value="{{ t.hasWho }}">${who('t.who')}</sc-if></span></button></div></sc-for>`;

const detail = phone => {
  const pad = phone ? 16 : 20, big = phone ? 26 : 30;
  const box = `${card};padding:${pad}px`;
  const cell = phone ? 29 : 34;
  return `<div style="display:flex;gap:12px;align-items:center">${tile('day.sel.subject', 44)}<div style="flex:1;min-width:0"><p style="margin:0;font-size:15px;line-height:20px;font-weight:600">{{ day.sel.subject.name }}</p><p style="margin:0;${small}">{{ day.sel.meta }}</p></div></div>
<h2 style="margin:12px 0 0;font-size:${phone ? 28 : 30}px;line-height:${phone ? 34 : 36}px;font-weight:700">{{ day.sel.title }}</h2>
<p style="margin:4px 0 16px;font-size:17px;line-height:24px;color:${K.soft}">{{ day.sel.sub }}</p>

<sc-if value="{{ day.sel.isBible }}">
<div style="${box}"><p style="margin:0;font-size:${phone ? 26 : 32}px;line-height:${phone ? 34 : 42}px;font-weight:600">{{ day.sel.verse.text }}</p><p style="margin:8px 0 0;font-size:16px;line-height:22px;color:${K.soft}">{{ day.sel.verse.ref }}</p>
<button type="button" role="switch" aria-checked="{{ day.sel.known }}" onClick="{{ day.sel.flipKnown }}" style="${plain};width:100%;min-height:44px;margin-top:12px;border-top:1px solid ${K.line};padding-top:12px;display:flex;align-items:center;justify-content:space-between;font-size:16px;font-weight:600"><span>Knows it by heart</span><span aria-hidden="true" style="width:52px;height:32px;border-radius:16px;background:{{ day.sel.swBg }};display:flex;justify-content:{{ day.sel.swAt }};padding:2px;box-sizing:border-box"><span style="width:28px;height:28px;border-radius:50%;background:#fff"></span></span></button></div>
<div style="${box};margin-top:12px"><p style="margin:0;${small}">Worship song</p><p style="margin:2px 0 0;${head}">{{ day.sel.song }}</p></div>
</sc-if>

<sc-if value="{{ day.sel.isMaths }}">
<sc-if value="{{ day.sel.hasPic }}"><div role="img" aria-label="{{ day.sel.caption }}" style="${box};display:flex;flex-direction:column;align-items:center;gap:12px;margin-bottom:12px">
<sc-if value="{{ day.sel.isFrame }}"><div style="display:flex;gap:8px"><sc-for list="{{ day.sel.frames }}" as="f"><div style="display:grid;grid-template-columns:repeat(5,${cell}px);grid-auto-rows:${cell}px;gap:1px;background:#8A8C96;border:1px solid #8A8C96"><sc-for list="{{ f.cells }}" as="c"><span style="background:#fff;display:grid;place-items:center"><span style="width:${cell - 10}px;height:${cell - 10}px;border-radius:50%;background:{{ c.fill }}"></span></span></sc-for></div></sc-for></div></sc-if>
<sc-if value="{{ day.sel.isTrack }}"><div style="display:flex;flex-wrap:wrap;justify-content:center;gap:4px;max-width:${phone ? 320 : 600}px"><sc-for list="{{ day.sel.track }}" as="n"><span style="width:48px;height:48px;border-radius:10px;background:{{ n.bg }};color:{{ n.fg }};display:grid;place-items:center;font-size:20px;font-weight:700">{{ n.n }}</span></sc-for></div></sc-if>
<sc-if value="{{ day.sel.isBond }}"><div style="display:flex;gap:20px"><sc-for list="{{ day.sel.parts }}" as="g"><div style="display:flex;gap:6px"><sc-for list="{{ g.dots }}" as="c"><span style="width:28px;height:28px;box-sizing:border-box;border-radius:50%;border:3px solid #1D4AA8;background:{{ c.fill }}"></span></sc-for></div></sc-for></div></sc-if>
<p style="margin:0;font-size:18px;line-height:24px;font-weight:600;text-align:center">{{ day.sel.caption }}</p></div></sc-if>
<div style="${card};overflow:hidden"><sc-for list="{{ day.sel.steps }}" as="s"><div style="padding:12px ${pad}px;background:{{ s.bg }};border-top:{{ s.rule }}"><p style="margin:0;display:flex;justify-content:space-between;font-size:15px;line-height:20px;font-weight:700;color:{{ s.ink }}"><span>{{ s.name }}</span><span style="font-weight:600">{{ s.flag }}</span></p><p style="margin:2px 0 0;font-size:{{ s.size }};line-height:{{ s.lh }}">{{ s.text }}</p></div></sc-for></div>
<div style="${box};margin-top:12px;display:flex;flex-wrap:wrap;gap:12px;align-items:center"><div style="flex:1;min-width:200px"><p style="margin:0;${small}">Ready to move on when</p><p style="margin:2px 0 0;font-size:16px;line-height:22px;font-weight:600">{{ day.sel.ready }}</p></div>
<button type="button" onClick="{{ day.sel.flipReady }}" aria-pressed="{{ day.sel.isReady }}" style="height:44px;padding:0 16px;border:2px solid ${K.ink};border-radius:12px;background:{{ day.sel.readyBg }};color:{{ day.sel.readyFg }};font-size:15px;font-weight:600;display:flex;align-items:center;gap:6px;cursor:pointer"><sc-if value="{{ day.sel.readyOn }}">${ic(I.check, 18, 'currentColor', 2.6)}</sc-if>{{ day.sel.readyText }}</button></div>
</sc-if>

<sc-if value="{{ day.sel.hasWords }}"><div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px"><sc-for list="{{ day.sel.words }}" as="w"><p style="${card};margin:0;flex:1;min-width:${phone ? 96 : 110}px;padding:20px 8px;text-align:center;font-size:${phone ? 34 : 44}px;line-height:${phone ? 40 : 52}px;font-weight:600">{{ w.w }}</p></sc-for></div></sc-if>
<sc-if value="{{ day.sel.hasSentence }}"><p style="${card};margin:0 0 12px;padding:28px 16px;text-align:center;font-size:${big + 4}px;line-height:${big + 14}px;font-weight:600">{{ day.sel.sentence }}</p></sc-if>

<sc-if value="{{ day.sel.hasTurns }}"><div style="${card};padding:12px ${pad - 8}px 4px"><h3 style="margin:0 8px 4px;font-size:15px;line-height:20px;font-weight:600">{{ day.sel.turnsName }}</h3>${rows}</div></sc-if>

<sc-if value="{{ day.sel.isLesson }}"><div style="margin-top:12px;${card};padding:12px ${pad}px ${pad}px"><label for="day-note" style="display:block;font-size:15px;line-height:20px;font-weight:600">Note</label><textarea id="day-note" rows="2" maxlength="500" placeholder="What did he say or notice?" value="{{ day.sel.note }}" onChange="{{ day.sel.onNote }}" style="display:block;width:100%;box-sizing:border-box;margin-top:8px;padding:10px 12px;border:1px solid #8A8C96;border-radius:12px;background:#fff;color:${K.ink};font-family:inherit;font-size:16px;line-height:22px;resize:vertical"></textarea></div>
<div style="margin-top:12px;${card};padding:12px ${pad}px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px"><span style="font-size:15px;font-weight:600">Who does it</span><div role="group" aria-label="Who does it" style="display:flex;background:${K.fill};border-radius:12px;padding:2px"><sc-for list="{{ day.sel.people }}" as="o"><button type="button" onClick="{{ o.pick }}" aria-pressed="{{ o.on }}" style="min-width:${phone ? 64 : 76}px;height:44px;padding:0 8px;border:0;border-radius:10px;background:{{ o.bg }};color:${K.ink};font-size:15px;font-weight:600;cursor:pointer">{{ o.name }}</button></sc-for></div></div></sc-if>

<sc-for list="{{ day.sel.links }}" as="l"><button type="button" onClick="{{ l.go }}" style="margin-top:12px;width:100%;min-height:52px;${card};border:0;padding:0 ${pad}px;display:flex;align-items:center;justify-content:space-between;font-size:16px;font-weight:600;color:${K.ink};cursor:pointer"><span>{{ l.name }}</span>${ic(I.right, 20)}</button></sc-for>`;
};

const actions = `<div style="display:flex;gap:8px">
<button type="button" onClick="{{ day.sel.tick }}" aria-pressed="{{ day.sel.done }}" style="flex:1;height:56px;box-sizing:border-box;border:2px solid ${K.ink};border-radius:16px;background:{{ day.sel.btnBg }};color:{{ day.sel.btnFg }};font-size:17px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer"><sc-if value="{{ day.sel.done }}">${ic(I.check, 22, 'currentColor', 2.6)}</sc-if>{{ day.sel.btn }}</button>
<sc-if value="{{ day.sel.hasNext }}"><button type="button" onClick="{{ day.sel.next }}" style="flex:1;height:56px;border:0;border-radius:16px;background:${K.ink};color:#fff;font-size:17px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:4px;cursor:pointer">Next lesson ${ic(I.right, 20)}</button></sc-if></div>`;

export const pad = `<div style="flex:1;min-height:0;display:flex;flex-direction:column">${strip(false)}
<div style="flex:1;min-height:0;display:flex;gap:16px;padding:16px 24px 0">
<section aria-label="Lessons" data-scroll style="width:440px;flex:none;overflow-y:auto;padding-bottom:16px">${list(false)}</section>
<section aria-label="Lesson" style="flex:1;min-width:0;display:flex;flex-direction:column;padding-bottom:16px;min-height:0">
<sc-if value="{{ day.hasSel }}"><div data-scroll style="flex:1;min-height:0;overflow-y:auto;padding-bottom:12px">${detail(false)}</div>
<div style="flex:none;padding-top:4px">${actions}</div></sc-if><sc-if value="{{ day.isSkills }}"><div data-scroll style="flex:1;min-height:0;overflow-y:auto">${skillsPage}</div></sc-if></section></div></div>`;

export const phone = `<div style="flex:1;min-height:0;display:flex;flex-direction:column">${strip(true)}
<div data-scroll style="flex:1;min-height:0;overflow-y:auto;padding:16px">${list(true)}</div>
<sc-if value="{{ day.open }}"><div role="dialog" aria-label="Lesson" style="position:absolute;inset:0;background:${K.ground};display:flex;flex-direction:column">
<div style="flex:none;display:flex;align-items:center;justify-content:space-between;padding:8px 8px 0 16px"><p style="margin:0;font-size:15px;color:${K.soft}">{{ day.title }}</p><button type="button" onClick="{{ day.close }}" aria-label="Close" style="width:44px;height:44px;border:0;border-radius:50%;background:${K.fill};color:${K.ink};display:grid;place-items:center;cursor:pointer">${ic(I.close, 22)}</button></div>
<sc-if value="{{ day.hasSel }}"><div data-scroll style="flex:1;min-height:0;overflow-y:auto;padding:8px 16px 16px">${detail(true)}</div>
<div style="flex:none;padding:12px 16px 16px;background:#fff;border-top:1px solid ${K.line}">${actions}</div></sc-if><sc-if value="{{ day.isSkills }}"><div data-scroll style="flex:1;min-height:0;overflow-y:auto;padding:8px 16px 16px">${skillsPage}</div></sc-if></div></sc-if></div>`;

export function vals(C, S, set, T, phone) {
  const w = S.week, [dw, dd] = S.day.split('-').map(Number), d = dw === w ? dd : w === C.weekNow ? C.dayNow : 0, date = C.date(w, d);
  const ORDER = ['bible', 'numbers', 'reading', 'stories', 'hands', 'outside'];
  const day = C.dayPieces(w, d), lessons = day.filter(p => p.counted).sort((a, b) => ORDER.indexOf(a.s) - ORDER.indexOf(b.s)), habit = day.filter(p => !p.counted);
  const wantSkills = S.sel === 'skills' || /-habit-/.test(S.sel || ''), sel = wantSkills ? null : lessons.find(p => p.id === S.sel) || lessons.find(p => !p.done) || lessons[0] || null, isSkills = !sel;
  const WHO = { M: 'Mama', P: 'Papa', B: 'Both' };
  const open = id => () => set(phone ? { week: w, day: w + '-' + d, sel: id, sheet: 'day' } : { week: w, day: w + '-' + d, sel: id });
  const tickOf = p => ({ done: p.done, notDone: !p.done, tick: () => C.toggle(p.id), tickLabel: (p.done ? 'Untick ' : 'Tick ') + p.title });
  const rowOf = (p, i) => { const on = !phone && sel && p.id === sel.id; return { ...p, ...tickOf(p), who: p.who, open: open(p.id), cur: on ? 'true' : 'false', bg: on ? '#E4E5EA' : '#fff', rule: i ? '1px solid #E0E1E6' : '0', line: p.subject.name + (!p.sub ? '' : p.s === 'bible' || p.s === 'stories' || p.s === 'numbers' ? ', ' + p.sub.replace(/, .*/, '') : ''), aria: `${p.subject.name}: ${p.title}, ${p.min}, ${WHO[p.who]}, ${p.done ? 'ticked' : 'not ticked'}` }; };
  const groups = [['Sit together', ['bible', 'numbers', 'reading', 'stories']], ['Up and about', ['hands', 'outside']]].map(([name, ss]) => ({ name, rows: lessons.filter(p => ss.includes(p.s)).map(rowOf) })).filter(g => g.rows.length);
  const move = (to) => ({ off: to < 1 || to > 13 ? 'true' : 'false', ink: to < 1 || to > 13 ? '#B5B7BF' : '#17181C', go: () => { if (to >= 1 && to <= 13) C.openDay(to, d); } });
  const days = [0, 1, 2, 3, 4, 5, 6].map(i => { const x = C.date(w, i), c = C.count(C.dayPieces(w, i)), on = i === d; return { dow: x.isToday ? 'Today' : x.dow3, num: x.num, name: (x.isToday ? 'Today ' : x.dow3 + ' ') + x.num, weight: x.isToday ? 700 : 500, long: c.planned ? `${c.done} of ${c.planned} ticked` : 'Free day', short: c.planned ? `${c.done}/${c.planned}` : 'free', aria: `${x.label}${x.isToday ? ', today' : ''}, ${c.planned ? c.done + ' of ' + c.planned + ' ticked' : 'no lessons'}`, cur: on ? 'date' : 'false', bg: on ? '#17181C' : '#fff', fg: on ? '#fff' : '#17181C', sub: on ? '#fff' : '#5C5E68', ring: on || x.isToday ? '#17181C' : 'transparent', pick: () => C.openDay(w, i) }; });
  const c = C.count(lessons);

  let s = null;
  if (sel) {
    const p = sel, k = C.kindOf[p.s], wk = C.pieces(w).filter(x => x.s === p.s);
    const rest = lessons.filter(x => !x.done && x.id !== p.id);
    const after = rest.find(x => lessons.indexOf(x) > lessons.indexOf(p)) || rest[0];
    const isMaths = p.s === 'numbers', isBible = p.s === 'bible';
    s = { ...p, ...tickOf(p), title: p.title, sub: p.sub, meta: `${p.min}, ${p.who === 'B' ? 'Mama and Papa' : WHO[p.who]}`,
      btn: p.done ? 'Ticked' : 'Tick this lesson', btnBg: p.done ? '#fff' : '#17181C', btnFg: p.done ? '#17181C' : '#fff',
      hasNext: p.done && !!after, next: () => after && set({ sel: after.id }),
      isBible, isMaths, isLesson: true, onNote: e => C.setNote(p.id, e.target.value), hasWords: false, hasSentence: false, words: [], hasPic: false, isFrame: false, isTrack: false, isBond: false,
      people: ['M', 'P', 'B'].map(v => ({ name: WHO[v], on: p.who === v ? 'true' : 'false', bg: p.who === v ? '#fff' : 'transparent', pick: () => C.setWho(p.id, v) })),
      links: [isMaths ? { name: 'See this lesson on the map', go: () => C.openLine('numbers', w) } : { name: isBible ? 'Change story, verse or song' : 'Change for this week', go: () => C.go('week', { week: w }) }] };
    if (isBible) { const v = C.itemOf(w, p.id, 'verse'), known = !!S.known[v.id]; Object.assign(s, { verse: v, song: C.itemOf(w, p.id, 'song').title, known: known ? 'true' : 'false', flipKnown: () => C.setKnown(v.id), swBg: known ? '#17181C' : '#C6C8CF', swAt: known ? 'flex-end' : 'flex-start' }); }
    if (isMaths) {
      const m = C.itemOf(w, p.id, 'sam'), ready = !!S.ready[m.id];
      s.steps = [['do', 'Do it'], ['see', 'See it'], ['use', 'Use it']].map(([key, name], i) => { const on = key === p.kind; return { name, text: m[key], flag: on ? (date.isToday ? "Today's turn" : 'This turn') : '', bg: on ? '#E6ECF8' : '#fff', ink: on ? '#1D4AA8' : '#5C5E68', size: on ? '18px' : '15px', lh: on ? '26px' : '22px', rule: i ? '1px solid #E0E1E6' : '0' }; });
      Object.assign(s, { sub: m.sub, ready: m.ready, isReady: ready ? 'true' : 'false', flipReady: () => C.setReady(m.id), readyText: ready ? 'Ready' : 'He can do this', readyOn: ready, readyBg: ready ? '#17181C' : '#fff', readyFg: ready ? '#fff' : '#17181C' });
      const [type, args] = (dayPics[m.id] || ':').split(':'), a = args.split(',').map(Number);
      if (type === 'f') { s.isFrame = true; s.frames = [0, 10].map(from => ({ cells: Array.from({ length: 10 }, (_, i) => ({ fill: from + i < a[0] ? '#1D4AA8' : 'transparent' })) })); s.caption = `${a[0]} is 10 and ${a[0] - 10} more`; }
      if (type === 'b' && a[0] > 10) { s.isFrame = true; s.frames = [0, 10].map(from => ({ cells: Array.from({ length: 10 }, (_, i) => ({ fill: from + i < a[0] ? '#1D4AA8' : 'transparent' })) })); s.caption = `${a[0]} is ${a[1]} and ${a[2]} more`; }
      else if (type === 'b') { s.isBond = true; s.parts = [a[1], a[2]].map((n, g) => ({ dots: Array.from({ length: n }, () => ({ fill: g ? '#fff' : '#1D4AA8' })) })); s.caption = `${a[0]} is ${a[1]} and ${a[2]}`; }
      if (type === 'n') { s.isTrack = true; s.track = Array.from({ length: a[2] }, (_, i) => ({ n: a[0] + i * a[1], bg: i ? '#E6ECF8' : '#1D4AA8', fg: i ? '#17181C' : '#fff' })); const end = a[0] + (a[2] - 1) * a[1]; s.caption = a[1] < 0 ? `Start at ${a[0]}, count back to ${end}` : `${a[0]} to ${end}, in order`; }
      s.hasPic = s.isFrame || s.isTrack || s.isBond;
    }
    if (p.s === 'reading' && p.sub !== 'Any book he likes') {
      const text = p.sub;
      if (/\.$/.test(text)) Object.assign(s, { hasSentence: true, sentence: text, sub: 'Read it together, a finger under each word' });
      else if (text.includes(',')) Object.assign(s, { hasWords: true, words: text.split(', ').map(x => ({ w: x })), sub: 'Words to read' });
    }
    const turns = isMaths || isBible ? [] : wk;
    s.hasTurns = turns.length > 1;
    s.turnsName = p.subject.name + ' this week';
    const fixed = turns.some(x => x.title !== turns[0].title);
    s.turns = turns.map((x, i) => ({ ...tickOf(x), tickLabel: (x.done ? 'Untick ' : 'Tick ') + x.date.dow, when: x.date.isToday ? 'Today' : x.date.dow, note: fixed && x.title !== C.pick(w, k).title ? x.title : '', who: x.who, hasWho: x.counted, weight: x.id === p.id ? 700 : 400, cur: x.id === p.id ? 'true' : 'false', rule: i ? '1px solid #E0E1E6' : '0', open: () => set({ week: w, day: w + '-' + x.d, sel: x.id }) }));
  }

  return { weekName: `Week ${w} of 13`, range: C.range(w), days, prev: move(w - 1), next: move(w + 1),
    away: !(w === C.weekNow && d === C.dayNow), homeText: C.early ? 'First day' : C.over ? 'Last day' : 'Today', home: () => C.go('day'), title: date.label, dow: date.dow, countLine: (date.isToday ? 'Today. ' : '') + (c.planned ? `${c.done} of ${c.planned} ticked` : 'No lessons, just life skills'),
    empty: !lessons.length, groups, habit: habit.map(p => ({ title: p.title, ...tickOf(p) })), sel: s, hasSel: !!s, isSkills, skills: C.skillView(w), skillSubject: C.by.habit, openSkills: open('skills'), skillsBg: isSkills && !phone ? '#E4E5EA' : '#fff', skillsCur: isSkills && !phone ? 'true' : 'false', open: phone && S.sheet === 'day', close: () => set({ sheet: null }) };
}
