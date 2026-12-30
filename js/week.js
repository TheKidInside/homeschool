// The Week tab: the week's nine choices head their subject rows; seven days beside them.
import { C as K, ic, I, tile, tick, skillPanel } from './ui.js';

export const state = { weekQ: '', weekLevel: null, weekEarlier: false, weekView: 'choices', weekDay: null };

const searchIcon = 'M10.5 4a6.5 6.5 0 1 1 0 13a6.5 6.5 0 0 1 0-13zM15.5 15.5L20 20';
const btn = 'border:0;background:none;padding:0;margin:0;font:inherit;color:inherit;text-align:left;cursor:pointer';
const one = 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block';
const who = (p, size = 24) => `<span aria-hidden="true" style="width:${size}px;height:${size}px;border-radius:50%;background:#fff;color:${K.ink};font-size:13px;line-height:${size}px;font-weight:700;text-align:center;flex:none;display:block">{{ ${p}.who }}</span>`;
const mark = (p) => `<sc-if value="{{ ${p}.done }}"><span aria-hidden="true" style="width:24px;height:24px;border-radius:50%;background:${K.ink};color:#fff;display:grid;place-items:center;flex:none">${ic(I.check, 15, 'currentColor', 2.8)}</span></sc-if><sc-if value="{{ ${p}.notDone }}"><span aria-hidden="true" style="width:24px;height:24px;box-sizing:border-box;border-radius:50%;border:2px solid #777986;background:#fff;display:block;flex:none"></span></sc-if>`;
const arrow = (dir) => `<button type="button" aria-label="${dir === 'prev' ? 'Previous week' : 'Next week'}" onClick="{{ week.${dir} }}" disabled="{{ week.${dir}Off }}" style="${btn};width:44px;height:44px;flex:none;border-radius:12px;background:#fff;display:grid;place-items:center;opacity:{{ week.${dir}Op }}">${ic(dir === 'prev' ? I.left : I.right, 22)}</button>`;
const sizes = (stretch) => `<div role="group" aria-label="Week size" style="display:flex;gap:4px;padding:4px;border-radius:16px;background:${K.fill};${stretch ? '' : 'flex:none'}"><sc-for list="{{ week.sizes }}" as="z"><button type="button" onClick="{{ z.pick }}" disabled="{{ z.off }}" aria-pressed="{{ z.on }}" style="${btn};${stretch ? 'flex:1;min-width:0' : 'min-width:128px;padding:0 12px'};height:48px;border-radius:12px;background:{{ z.bg }};text-align:center"><span style="display:block;font-size:${stretch ? 'clamp(13px,3.9vw,15px)' : '15px'};line-height:20px;font-weight:600;white-space:nowrap">{{ z.name }}</span><span style="display:block;font-size:13px;line-height:16px;color:${K.soft};white-space:nowrap">{{ z.adds }}</span></button></sc-for></div>`;
const thisWeek = `<sc-if value="{{ week.away }}"><button type="button" onClick="{{ week.home }}" style="${btn};height:44px;padding:0 16px;border-radius:12px;background:#fff;font-size:15px;font-weight:600;flex:none">{{ week.homeText }}</button></sc-if>`;

// ---- picker (side panel on iPad, bottom sheet on phone) ----
const picker = `<div style="flex:none;padding:12px 12px 12px 20px;display:flex;align-items:center;gap:12px">${tile('week.p.subject', 40)}<span style="flex:1;min-width:0"><span style="display:block;font-size:20px;line-height:24px;font-weight:700">{{ week.p.name }}</span><span style="display:block;font-size:14px;line-height:20px;color:${K.soft}">{{ week.p.when }}</span></span><button type="button" aria-label="Close" onClick="{{ week.close }}" style="${btn};width:44px;height:44px;border-radius:50%;background:${K.fill};display:grid;place-items:center;flex:none">${ic(I.close, 20)}</button></div>
<sc-if value="{{ week.p.search }}"><label style="flex:none;margin:0 16px 8px;height:44px;border-radius:12px;background:${K.fill};display:flex;align-items:center;gap:8px;padding:0 12px;color:${K.soft}">${ic(searchIcon, 20)}<input type="search" aria-label="{{ week.p.searchLabel }}" placeholder="{{ week.p.searchLabel }}" value="{{ week.p.q }}" onChange="{{ week.p.onQ }}" style="flex:1;min-width:0;height:44px;border:0;background:none;outline-offset:0;font:inherit;font-size:16px;color:${K.ink}"></label></sc-if>
<sc-if value="{{ week.p.levelled }}"><div role="group" aria-label="S.A.M level" style="flex:none;margin:0 16px 8px;display:flex;gap:4px;padding:4px;border-radius:16px;background:${K.fill}"><sc-for list="{{ week.p.levels }}" as="l"><button type="button" onClick="{{ l.pick }}" aria-pressed="{{ l.on }}" style="${btn};flex:1;height:44px;border-radius:12px;background:{{ l.bg }};font-size:15px;font-weight:600;text-align:center">{{ l.name }}</button></sc-for></div></sc-if>
<sc-if value="{{ week.p.isVerse }}"><button type="button" onClick="{{ week.p.know }}" aria-pressed="{{ week.p.known }}" style="${btn};flex:none;margin:0 16px 8px;min-height:56px;padding:6px 12px 6px 16px;border-radius:16px;background:{{ week.p.subject.soft }};display:flex;align-items:center;gap:12px"><span style="flex:1;min-width:0"><span style="display:block;font-size:16px;line-height:20px;font-weight:600">Knows it by heart</span><span style="display:block;font-size:14px;line-height:20px;color:${K.soft}">{{ week.p.knowRef }}</span></span><sc-if value="{{ week.p.known }}"><span style="width:28px;height:28px;border-radius:50%;background:${K.ink};color:#fff;display:grid;place-items:center">${ic(I.check, 17, 'currentColor', 2.8)}</span></sc-if><sc-if value="{{ week.p.unknown }}"><span style="width:28px;height:28px;box-sizing:border-box;border-radius:50%;border:2px solid #777986;background:#fff"></span></sc-if></button></sc-if>
<div data-scroll style="flex:1;min-height:0;overflow-y:auto;padding:0 8px 24px;border-top:1px solid ${K.line}">
<sc-if value="{{ week.p.hasEarlier }}"><button type="button" onClick="{{ week.p.showEarlier }}" style="${btn};width:100%;min-height:44px;font-size:15px;font-weight:600;text-align:center">{{ week.p.earlier }}</button></sc-if>
<sc-for list="{{ week.p.items }}" as="o"><button type="button" onClick="{{ o.pick }}" aria-current="{{ o.cur }}" style="${btn};width:100%;min-height:60px;padding:8px 12px;border-radius:12px;background:{{ o.bg }};display:flex;align-items:center;gap:12px"><span style="flex:1;min-width:0"><span style="display:block;font-size:16px;line-height:22px;font-weight:600">{{ o.title }}</span><span style="display:block;font-size:14px;line-height:20px;color:${K.soft}">{{ o.sub }}</span></span><span style="flex:none;max-width:104px;font-size:14px;line-height:20px;color:${K.soft};text-align:right">{{ o.planned }}</span><span style="width:24px;flex:none"><sc-if value="{{ o.on }}">${ic(I.check, 24, K.ink, 2.6)}</sc-if></span></button></sc-for>
<sc-if value="{{ week.p.empty }}"><p style="margin:24px 12px;font-size:16px;color:${K.soft};text-align:center">Nothing matches "{{ week.p.q }}"</p></sc-if>
</div>`;

const skillSheet = `<div style="flex:none;padding:12px 12px 12px 20px;display:flex;align-items:center;gap:12px">${tile('week.skills.subject', 40)}<span style="flex:1;min-width:0"><span style="display:block;font-size:20px;line-height:24px;font-weight:700">Life skills</span><span style="display:block;font-size:14px;line-height:20px;color:${K.soft}">Every day, {{ week.skills.range }}</span></span><button type="button" aria-label="Close" onClick="{{ week.close }}" style="${btn};width:44px;height:44px;border-radius:50%;background:${K.fill};display:grid;place-items:center;flex:none">${ic(I.close, 20)}</button></div><div data-scroll style="flex:1;min-height:0;overflow-y:auto;padding:0 16px 24px">${skillPanel('week.skills')}</div>`;

// ---- one lesson (popover on iPad, bottom sheet on phone) ----
const lesson = `<div style="display:flex;align-items:flex-start;gap:12px">${tile('week.c.subject', 40)}<span style="flex:1;min-width:0"><span style="display:block;font-size:14px;line-height:20px;color:${K.soft}">{{ week.c.name }}</span><span style="display:block;font-size:17px;line-height:22px;font-weight:600">{{ week.c.title }}</span><span style="display:block;font-size:14px;line-height:20px;color:${K.soft}">{{ week.c.sub }}</span></span><button type="button" aria-label="Close" onClick="{{ week.close }}" style="${btn};width:44px;height:44px;border-radius:50%;background:${K.fill};display:grid;place-items:center;flex:none">${ic(I.close, 20)}</button></div>
<div style="font-size:14px;line-height:20px;color:${K.soft};margin:8px 0 12px">{{ week.c.when }}</div>
<button type="button" onClick="{{ week.c.tick }}" aria-pressed="{{ week.c.done }}" style="${btn};width:100%;height:48px;border-radius:12px;background:{{ week.c.tickBg }};color:{{ week.c.tickFg }};display:flex;align-items:center;justify-content:center;gap:8px;font-size:16px;font-weight:600">${ic(I.check, 20, 'currentColor', 2.6)}{{ week.c.tickText }}</button>
<div role="group" aria-label="Who does it" style="display:flex;gap:4px;padding:4px;border-radius:16px;background:${K.fill};margin:8px 0"><sc-for list="{{ week.c.people }}" as="m"><button type="button" onClick="{{ m.pick }}" aria-pressed="{{ m.on }}" style="${btn};flex:1;height:44px;border-radius:12px;background:{{ m.bg }};font-size:15px;font-weight:600;text-align:center">{{ m.name }}</button></sc-for></div>
<sc-if value="{{ week.c.canAll }}"><button type="button" onClick="{{ week.c.setAll }}" style="${btn};width:100%;height:44px;font-size:15px;font-weight:600;text-align:center;color:${K.soft}">{{ week.c.allText }}</button></sc-if>
<button type="button" onClick="{{ week.c.open }}" style="${btn};width:100%;height:44px;display:flex;align-items:center;justify-content:center;gap:4px;font-size:16px;font-weight:600">Open this day${ic(I.right, 18)}</button>`;

const veil = (bg) => `<button type="button" aria-label="Close" tabindex="-1" onClick="{{ week.close }}" style="${btn};position:absolute;inset:0;width:100%;height:100%;background:${bg}"></button>`;

// ---- iPad ----
const choiceText = `<span style="flex:1;min-width:0"><span style="${one};font-size:14px;line-height:18px;color:${K.soft}">{{ q.label }}</span><span style="display:block;font-size:16px;line-height:20px;font-weight:600;text-wrap:pretty">{{ q.value }}</span></span>`;
export const pad = `<div style="flex:1;min-height:0;position:relative;display:flex;flex-direction:column">
<div data-scroll style="flex:1;min-height:0;overflow-y:auto;padding:16px 24px 0">
<div style="display:flex;align-items:center;gap:12px;height:64px;margin-bottom:12px">${arrow('prev')}<div style="width:300px;text-align:center"><h1 style="margin:0;font-size:28px;line-height:34px;font-weight:700;white-space:nowrap">{{ week.title }}</h1><div style="font-size:15px;line-height:20px;color:${K.soft}">{{ week.sub }}</div></div>${arrow('next')}${thisWeek}<span style="flex:1"></span>${sizes(false)}</div>
<div style="background:#fff;border-radius:20px;overflow:hidden">
<div style="display:grid;grid-template-columns:392px repeat(7,minmax(0,1fr));height:52px;border-bottom:1px solid ${K.line}"><div style="display:flex;align-items:center;gap:16px;padding-left:16px;font-size:14px;color:${K.soft}"><span><b style="color:${K.ink}">M</b> Mama</span><span><b style="color:${K.ink}">P</b> Papa</span><span><b style="color:${K.ink}">B</b> both</span></div><sc-for list="{{ week.heads }}" as="h"><button type="button" onClick="{{ h.open }}" aria-label="{{ h.aria }}" aria-current="{{ h.cur }}" style="${btn};height:52px;background:{{ h.col }};display:grid;place-items:center"><span style="height:32px;padding:0 10px;border-radius:10px;background:{{ h.bg }};color:{{ h.fg }};display:flex;align-items:center;gap:2px;font-size:15px;font-weight:600;white-space:nowrap">{{ h.name }}${ic(I.right, 14, 'currentColor', 2.2)}</span></button></sc-for></div>
<sc-for list="{{ week.rows }}" as="r"><div style="display:grid;grid-template-columns:392px repeat(7,minmax(0,1fr));height:{{ r.h }};border-top:{{ r.rule }}">
<div style="display:flex;gap:4px;padding:0 8px 0 16px;min-width:0;align-items:stretch"><div style="padding-top:{{ r.tileTop }};flex:none">${tile('r.subject', 36)}</div><div style="flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center">
<sc-for list="{{ r.choices }}" as="q"><button type="button" onClick="{{ q.open }}" aria-label="{{ q.aria }}" style="${btn};height:{{ q.h }};padding:0 4px 0 8px;border-radius:12px;display:flex;align-items:center;gap:8px;width:100%">${choiceText}<span style="color:${K.soft};flex:none">${ic(I.down, 18)}</span></button></sc-for>
<sc-if value="{{ r.rest }}"><div style="padding:0 8px"><span style="display:block;font-size:14px;line-height:18px;color:${K.soft}">S.A.M maths</span><span style="display:block;font-size:16px;line-height:22px;font-weight:600">Rest week, no maths</span></div></sc-if></div></div>
<sc-for list="{{ r.cells }}" as="x"><div style="background:{{ x.col }};padding:6px 4px;box-sizing:border-box;min-width:0;display:flex"><sc-if value="{{ x.has }}"><button type="button" onClick="{{ x.open }}" aria-label="{{ x.aria }}" style="${btn};flex:1;min-width:0;border-radius:12px;background:{{ x.bg }};box-shadow:{{ x.ring }};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px"><sc-if value="{{ x.hasTag }}"><span style="font-size:14px;line-height:18px;font-weight:600;white-space:nowrap">{{ x.tag }}</span></sc-if><sc-if value="{{ x.isLesson }}"><span style="display:flex;gap:8px">${who('x')}${mark('x')}</span></sc-if><sc-if value="{{ x.isSkill }}"><span style="display:flex;align-items:center;gap:4px;font-size:15px;line-height:24px;font-weight:600">{{ x.tally }}<sc-if value="{{ x.all }}">${ic(I.check, 16, K.ink, 2.8)}</sc-if></span></sc-if></button></sc-if></div></sc-for>
</div></sc-for>
</div></div>
<sc-if value="{{ week.hasCell }}"><div style="position:absolute;inset:0">${veil('rgba(23,24,28,.14)')}<div role="dialog" aria-label="Lesson" style="position:absolute;left:{{ week.c.x }};top:{{ week.c.y }};width:320px;box-sizing:border-box;padding:16px;border-radius:20px;background:#fff;box-shadow:0 12px 40px rgba(23,24,28,.22)">${lesson}</div></div></sc-if>
<sc-if value="{{ week.hasPick }}"><div style="position:absolute;inset:0">${veil('rgba(23,24,28,.28)')}<div role="dialog" aria-label="{{ week.p.name }}" style="position:absolute;top:0;right:0;bottom:0;width:440px;background:#fff;box-shadow:-12px 0 40px rgba(23,24,28,.18);display:flex;flex-direction:column">${picker}</div></div></sc-if>
<sc-if value="{{ week.hasSkills }}"><div style="position:absolute;inset:0">${veil('rgba(23,24,28,.28)')}<div role="dialog" aria-label="Life skills" style="position:absolute;top:0;right:0;bottom:0;width:440px;background:${K.ground};box-shadow:-12px 0 40px rgba(23,24,28,.18);display:flex;flex-direction:column">${skillSheet}</div></div></sc-if>
</div>`;

// ---- phone ----
export const phone = `<div style="flex:1;min-height:0;position:relative;display:flex;flex-direction:column">
<div style="flex:none;padding:12px 16px 8px;display:flex;flex-direction:column;gap:8px">
<div style="display:flex;align-items:center;gap:8px">${arrow('prev')}<div style="flex:1;min-width:0;text-align:center"><h1 style="margin:0;font-size:{{ week.phoneSize }};line-height:28px;font-weight:700;white-space:nowrap">{{ week.title }}</h1><div style="font-size:14px;line-height:18px;color:${K.soft}">{{ week.sub }}</div></div>${arrow('next')}</div>
${sizes(true)}
<div style="display:flex;gap:8px"><div role="group" aria-label="View" style="flex:1;display:flex;border-bottom:1px solid ${K.line}"><sc-for list="{{ week.views }}" as="v"><button type="button" onClick="{{ v.pick }}" aria-pressed="{{ v.on }}" style="${btn};flex:1;height:44px;font-size:16px;font-weight:600;text-align:center;color:{{ v.fg }};box-shadow:{{ v.line }}">{{ v.name }}</button></sc-for></div>${thisWeek}</div>
</div>
<div data-scroll style="flex:1;min-height:0;overflow-y:auto;padding:0 16px 16px">
<sc-if value="{{ week.showChoices }}"><sc-for list="{{ week.groups }}" as="g"><div style="background:#fff;border-radius:16px;margin-bottom:8px;overflow:hidden"><sc-for list="{{ g.list }}" as="q"><div style="border-top:{{ q.rule }}"><sc-if value="{{ q.can }}"><button type="button" onClick="{{ q.open }}" aria-label="{{ q.aria }}" style="${btn};width:100%;min-height:60px;box-sizing:border-box;padding:4px 12px;display:flex;align-items:center;gap:12px">${tile('q.subject', 32)}${choiceText}<span style="color:${K.soft};flex:none">${ic(I.down, 18)}</span></button></sc-if><sc-if value="{{ q.cannot }}"><div style="min-height:60px;box-sizing:border-box;padding:4px 12px;display:flex;align-items:center;gap:12px">${tile('q.subject', 32)}${choiceText}</div></sc-if></div></sc-for></div></sc-for></sc-if>
<sc-if value="{{ week.showDays }}">
<div role="group" aria-label="Day" style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin-bottom:8px"><sc-for list="{{ week.strip }}" as="d"><button type="button" onClick="{{ d.pick }}" aria-label="{{ d.aria }}" aria-pressed="{{ d.on }}" style="${btn};height:56px;border-radius:12px;background:{{ d.bg }};color:{{ d.fg }};text-align:center"><span style="display:block;font-size:13px;line-height:18px">{{ d.dow }}</span><span style="display:block;font-size:17px;line-height:22px;font-weight:{{ d.weight }};text-decoration:{{ d.under }};text-underline-offset:4px">{{ d.num }}</span></button></sc-for></div>
<div style="background:#fff;border-radius:16px;overflow:hidden">
<button type="button" onClick="{{ week.dayOpen }}" style="${btn};width:100%;min-height:52px;padding:4px 12px 4px 16px;display:flex;align-items:center;gap:8px;border-bottom:1px solid ${K.line}"><span style="flex:1"><span style="display:block;font-size:17px;line-height:22px;font-weight:600">{{ week.dayName }}</span><span style="display:block;font-size:14px;line-height:18px;color:${K.soft}">{{ week.dayCount }}</span></span><span style="font-size:15px;font-weight:600">Open day</span>${ic(I.right, 18)}</button>
<sc-for list="{{ week.dayList }}" as="x"><div style="display:flex;align-items:center;padding:0 8px 0 12px;min-height:60px;border-top:{{ x.rule }}"><button type="button" onClick="{{ x.open }}" aria-label="{{ x.aria }}" style="${btn};flex:1;min-width:0;min-height:56px;display:flex;align-items:center;gap:12px">${tile('x.subject', 32)}<span style="flex:1;min-width:0"><span style="${one};font-size:14px;line-height:18px;color:${K.soft}">{{ x.over }}</span><span style="display:block;font-size:16px;line-height:20px;font-weight:600">{{ x.title }}</span></span><span aria-hidden="true" style="width:24px;height:24px;border-radius:50%;background:${K.fill};font-size:13px;line-height:24px;font-weight:700;text-align:center;flex:none">{{ x.who }}</span></button>${tick('x')}</div></sc-for>
</div></sc-if>
</div>
<sc-if value="{{ week.hasCell }}"><div style="position:absolute;inset:0">${veil('rgba(23,24,28,.3)')}<div role="dialog" aria-label="Lesson" style="position:absolute;left:0;right:0;bottom:0;padding:16px 16px 12px;border-radius:20px 20px 0 0;background:#fff">${lesson}</div></div></sc-if>
<sc-if value="{{ week.hasPick }}"><div style="position:absolute;inset:0">${veil('rgba(23,24,28,.3)')}<div role="dialog" aria-label="{{ week.p.name }}" style="position:absolute;left:0;right:0;bottom:0;top:{{ week.p.top }};border-radius:20px 20px 0 0;background:#fff;display:flex;flex-direction:column;overflow:hidden">${picker}</div></div></sc-if>
<sc-if value="{{ week.hasSkills }}"><div style="position:absolute;inset:0">${veil('rgba(23,24,28,.3)')}<div role="dialog" aria-label="Life skills" style="position:absolute;left:0;right:0;bottom:0;top:120px;border-radius:20px 20px 0 0;background:${K.ground};display:flex;flex-direction:column;overflow:hidden">${skillSheet}</div></div></sc-if>
</div>`;

export function vals(C, S, set, T, phone) {
  const w = S.week, sheet = S.sheet || {};
  const KIND = { story: ['bible', 'Bible story'], verse: ['bible', 'Memory verse'], song: ['bible', 'Worship song'], book: ['stories', 'Book we read to him'], nature: ['outside', 'Outside'], word: ['reading', 'Reading words'], sam: ['numbers', 'S.A.M lesson'], hand: ['hands', 'Hands'], habit: ['habit', 'Life skills'] };
  const TAG = { 'Library or bookshop trip': 'Library', 'Longer nature walk': 'Long walk', 'He reads to someone': 'To someone', 'Fold the small towels': 'Towels', 'Sweep the floor': 'Sweep', 'A small craft': 'Craft' };
  const SAMTAG = { do: 'Do it', see: 'See it', use: 'Use it' }, NAMES = { M: 'Mama', P: 'Papa', B: 'both' };
  const goWeek = n => set({ week: n, sheet: null, weekDay: null });
  const openPick = kind => () => set({ sheet: { weekPick: kind }, weekQ: '', weekLevel: null, weekEarlier: false });
  const openCell = id => () => set({ sheet: { weekCell: id } });
  const pieces = C.pieces(w), stats = C.weekStats(w), size = C.size(w);
  const n = z => C.adds(w, z);
  const sizes = [['enough', 'Enough', n('enough') + ' lessons'], ['time', 'We have time', 'adds ' + n('time')], ['best', 'Best case', 'adds ' + n('best') + ' extras']].map(([id, name, adds]) => ({ name, adds, on: size === id, bg: size === id ? '#fff' : 'transparent', off: w < C.weekNow, pick: () => C.setSize(w, id) })).filter(z => w >= C.weekNow || z.on).map(z => w < C.weekNow ? { ...z, adds: 'the size of this week' } : z);
  const choice = (kind) => {
    if (kind === 'habit') { const xs = C.skills().map((x, i) => i ? x.title[0].toLowerCase() + x.title.slice(1) : x.title), value = !xs.length ? 'Add a habit' : xs.length < 4 ? xs.join(', ') : xs.slice(0, 2).join(', ') + ' and ' + (xs.length - 2) + ' more'; return { kind, label: 'Life skills', value, can: true, cannot: false, subject: C.by.habit, open: () => set({ sheet: { weekSkills: true } }), aria: 'Edit life skills, now ' + value }; }
    const k = C.pick(w, kind), label = KIND[kind][1];
    let lab = label, value = k ? k.title : 'Rest week, no maths';
    if (kind === 'verse' && k) { lab = k.ref + (S.known[k.id] ? ', by heart' : ', memory verse'); value = k.text; }
    if (kind === 'sam') lab = k ? 'S.A.M maths, ' + (k.level === '1' ? 'Level 1' : k.level) + ' lesson ' + k.week : 'S.A.M maths';
    if (kind === 'book') lab = 'Read to him';
    if (kind === 'word') lab = 'He reads';
    return { kind, label: lab, value, can: !!k, cannot: !k, subject: C.by[KIND[kind][0]], open: openPick(kind), aria: 'Change ' + label + ', now ' + (k ? k.title : 'rest') };
  };
  const out = { prev: () => goWeek(w - 1), next: () => goWeek(w + 1), prevOff: w <= 1, nextOff: w >= 13, prevOp: w <= 1 ? '0.35' : '1', nextOp: w >= 13 ? '0.35' : '1', away: w !== C.weekNow, home: () => goWeek(C.weekNow), homeText: C.early ? 'First week' : C.over ? 'Last week' : 'This week',
    title: C.range(w), sub: 'Week ' + w + ' of 13, ' + stats.done + ' of ' + stats.planned + ' ticked', sizes, close: () => set({ sheet: null }), hasPick: false, hasCell: false };
  out.phoneSize = out.title.length > 20 ? '17px' : '22px';

  const dates = [0, 1, 2, 3, 4, 5, 6].map(d => C.date(w, d));
  const col = d => dates[d].isToday ? '#F0F1F4' : 'transparent';
  if (!phone) {
    out.heads = dates.map((x, d) => ({ name: x.dow3 + ' ' + x.num, aria: 'Open ' + x.label + (x.isToday ? ', today' : ''), cur: x.isToday ? 'date' : 'false', col: col(d), bg: x.isToday ? '#17181C' : 'transparent', fg: x.isToday ? '#fff' : '#17181C', open: () => C.openDay(w, d) }));
    const rows = [['bible', ['story', 'verse', 'song']], ['stories', ['book']], ['outside', ['nature']], ['reading', ['word']], ['numbers', ['sam']], ['hands', ['hand']], ['habit', ['habit']]];
    out.rows = rows.map(([s, kinds], i) => {
      const bible = s === 'bible', rest = s === 'numbers' && !C.pick(w, 'sam');
      return { subject: C.by[s], h: bible ? '164px' : '70px', rule: i ? '1px solid #E0E1E6' : '0', tileTop: bible ? '12px' : '17px', rest, choices: rest ? [] : kinds.map(k => ({ ...choice(k), h: !bible ? '60px' : k === 'verse' ? '66px' : '48px' })),
        cells: [0, 1, 2, 3, 4, 5, 6].map(d => {
          if (s === 'habit') { const hs = pieces.filter(x => x.s === s && x.d === d), n = hs.filter(x => x.done).length; return hs.length ? { has: true, col: col(d), bg: C.by.habit.soft, ring: 'none', hasTag: false, tag: '', isLesson: false, isSkill: true, tally: n + ' of ' + hs.length, all: n === hs.length, open: () => set({ sheet: { weekSkills: true } }), aria: 'Life skills, ' + dates[d].label + ', ' + n + ' of ' + hs.length + ' ticked' } : { has: false, col: col(d) }; }
          const p = pieces.find(x => x.s === s && x.d === d);
          if (!p) return { has: false, col: col(d) };
          const tag = s === 'numbers' ? SAMTAG[p.kind] : TAG[p.title] || '';
          return { has: true, isLesson: true, isSkill: false, all: false, col: col(d), bg: p.subject.soft, ring: sheet.weekCell === p.id ? 'inset 0 0 0 2px #17181C' : 'none', tag, hasTag: !!tag, who: p.who, done: p.done, notDone: !p.done, open: openCell(p.id), aria: p.subject.name + ', ' + p.date.label + ', ' + p.title + ', ' + NAMES[p.who] + ', ' + (p.done ? 'ticked' : 'not ticked') };
        }) };
    });
  } else {
    const view = S.weekView;
    out.views = [['choices', 'Choices'], ['days', 'Days']].map(([id, name]) => ({ name, on: view === id, fg: view === id ? '#17181C' : '#5C5E68', line: view === id ? 'inset 0 -3px 0 #17181C' : 'none', pick: () => set({ weekView: id }) }));
    out.showChoices = view === 'choices'; out.showDays = view === 'days';
    out.groups = [['story', 'verse', 'song'], ['book', 'nature', 'word', 'sam', 'hand', 'habit']].map(g => ({ list: g.map((k, i) => ({ ...choice(k), rule: i ? '1px solid #E0E1E6' : '0' })) }));
    const day = S.weekDay != null ? S.weekDay : w === C.weekNow ? C.dayNow : 0;
    out.strip = dates.map((x, d) => ({ dow: x.dow3, num: x.num, on: d === day, bg: d === day ? '#17181C' : '#fff', fg: d === day ? '#fff' : '#17181C', weight: x.isToday ? '700' : '600', under: x.isToday ? 'underline' : 'none', aria: x.label + (x.isToday ? ', today' : ''), pick: () => set({ weekDay: d }) }));
    const list = pieces.filter(p => p.d === day), c = C.count(list);
    out.dayName = dates[day].label;
    out.dayCount = (dates[day].isToday ? 'Today, ' : '') + (c.planned ? c.done + ' of ' + c.planned + ' ticked' : 'no lessons planned');
    out.dayOpen = () => C.openDay(w, day);
    out.dayList = list.map((p, i) => ({ subject: p.subject, over: p.subject.name + (p.s === 'numbers' ? ', ' + SAMTAG[p.kind].toLowerCase() : ''), title: p.title, who: p.who, done: p.done, notDone: !p.done, rule: i ? '1px solid #E0E1E6' : '0', open: p.s === 'habit' ? () => set({ sheet: { weekSkills: true } }) : openCell(p.id), aria: p.title + (p.s === 'habit' ? ', edit life skills' : ', who and more'), tick: () => C.toggle(p.id), tickLabel: 'Tick ' + p.title }));
  }

  const p = sheet.weekCell ? C.find(sheet.weekCell) : null;
  if (p) {
    const row = ['bible', 'stories', 'outside', 'reading', 'numbers', 'hands', 'habit'].indexOf(p.s), cw = 740 / 7, left = 24 + 392 + p.d * cw;
    const mid = 16 + 76 + 52 + (row === 0 ? 82 : 164 + (row - 1) * 70 + 35);
    out.hasCell = true;
    const same = pieces.filter(x => x.s === p.s), canAll = same.length > 1 && same.some(x => x.who !== p.who);
    out.c = { subject: p.subject, name: p.subject.name, title: p.title, sub: p.sub, when: p.date.label + (/min/.test(p.min) ? ', ' + p.min : ''), done: p.done, tickText: p.done ? 'Ticked' : 'Tick this lesson', tickBg: p.done ? '#EBECF0' : '#17181C', tickFg: p.done ? '#17181C' : '#fff', tick: () => C.toggle(p.id), open: () => C.openLesson(p.id),
      canAll, allText: NAMES[p.who].replace('both', 'Both') + ' for all ' + same.length + ' this week', setAll: () => set({ who: { ...S.who, ...Object.fromEntries(same.map(x => [x.id, p.who])) } }),
      people: [['M', 'Mama'], ['P', 'Papa'], ['B', 'Both']].map(([id, name]) => ({ name, on: p.who === id, bg: p.who === id ? '#fff' : 'transparent', pick: () => C.setWho(p.id, id) })),
      x: Math.round(p.d >= 3 ? left - 328 : left + cw + 8) + 'px', y: Math.round(Math.max(8, Math.min(756 - 392, mid - 185))) + 'px' };
  }

  out.hasSkills = !!sheet.weekSkills; out.skills = C.skillView(w);
  const kind = sheet.weekPick;
  if (kind) {
    const sam = kind === 'sam', now = C.pick(w, kind), subject = C.by[KIND[kind][0]], q = S.weekQ.trim().toLowerCase();
    const planned = {};
    for (let v = 1; v <= 13; v++) { const k = C.pick(v, kind); if (k) (planned[k.id] = planned[k.id] || []).push(v); }
    const when = vs => !vs ? '' : vs.length === 1 ? 'Week ' + vs[0] : vs.length > 2 && vs[vs.length - 1] - vs[0] === vs.length - 1 ? 'Weeks ' + vs[0] + ' to ' + vs[vs.length - 1] : 'Weeks ' + vs.join(', ');
    const level = sam ? S.weekLevel || (now ? now.level : '0A') : null;
    const lvName = l => l === '1' ? 'Level 1' : l;
    let list = C.lib(kind).map((x, i) => ({ x, i })).filter(({ x }) => !x.hidden);
    if (q) list = list.filter(({ x }) => (x.title + ' ' + x.sub).toLowerCase().includes(q));
    else if (sam) list = list.filter(({ x }) => x.level === level);
    let skip = 0;
    if (sam && !q && !S.weekEarlier && now && now.level === level) { skip = Math.max(0, Math.min(list.findIndex(({ x }) => x.id === now.id) - 1, list.length - 7)); if (skip < 3) skip = 0; }
    out.hasPick = true;
    out.p = { subject, name: KIND[kind][1], when: 'Week ' + w + ', ' + C.range(w), search: C.lib(kind).length > 8, searchLabel: sam ? 'Search all ' + T.lib.sam.length + ' lessons' : 'Search', q: S.weekQ, onQ: e => set({ weekQ: e.target.value }),
      top: C.lib(kind).length > 8 ? '24px' : '380px', levelled: sam && !q, levels: T.levels.map(l => ({ name: lvName(l.id), on: level === l.id, bg: level === l.id ? '#fff' : 'transparent', pick: () => set({ weekLevel: l.id }) })),
      hasEarlier: skip > 0, earlier: 'Show ' + skip + ' earlier lessons', showEarlier: () => set({ weekEarlier: true }), empty: !list.length,
      isVerse: kind === 'verse', known: !!(now && S.known[now.id]), unknown: !(now && S.known[now.id]), knowRef: now && kind === 'verse' ? now.ref : '', know: () => now && C.setKnown(now.id),
      items: list.slice(skip).map(({ x, i }) => {
        const on = !!now && now.id === x.id;
        let title = x.title, sub = x.sub, note = when(planned[x.id]);
        if (kind === 'verse') { if (S.known[x.id]) title = x.ref + ', by heart'; }
        if (kind === 'song') sub = '';
        if (sam) { sub = (q ? lvName(x.level) + ' lesson ' : 'Lesson ') + x.week + '. ' + x.sub; if (!note && C.samDone(i)) note = 'Ready'; }
        return { title, sub, planned: note, on, cur: on ? 'true' : 'false', bg: on ? subject.soft : 'transparent', pick: () => { C.choose(w, kind, x.id); set({ sheet: null }); } };
      }) };
  }
  return out;
}
