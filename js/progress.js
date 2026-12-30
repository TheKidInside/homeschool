// Progress: the term as a train map (iPad), one line at a time (phone), and the S.A.M levels.
import { ic, I, tile, tick, skillPanel, C as K } from './ui.js';

export const state = { progressView: 'map', progressLevel: '', progressSam: '' };

const btn = 'border:0;padding:0;background:none;font-family:inherit;color:inherit;cursor:pointer;text-align:left';
const seg = `<div role="group" aria-label="View" style="display:flex;background:${K.fill};border-radius:12px;padding:0;flex:none">
<button type="button" onClick="{{ progress.showMap }}" aria-pressed="{{ progress.isMap }}" style="${btn};height:44px;box-sizing:border-box;padding:0 16px;border-radius:12px;border:3px solid ${K.fill};background:{{ progress.mapBg }};font-size:15px;font-weight:600">Lines</button>
<button type="button" onClick="{{ progress.showLevels }}" aria-pressed="{{ progress.isLevels }}" style="${btn};height:44px;box-sizing:border-box;padding:0 16px;border-radius:12px;border:3px solid ${K.fill};background:{{ progress.lvBg }};font-size:15px;font-weight:600">Lists</button></div>`;

// one station: s = hole prefix with dot{size,bg,border,text,half}
const dot = s => `<span aria-hidden="true" style="width:{{ ${s}.size }}px;height:{{ ${s}.size }}px;box-sizing:border-box;border-radius:50%;background:{{ ${s}.bg }};border:3px solid {{ ${s}.ring }};box-shadow:0 0 0 2px #fff;color:#fff;font-size:14px;line-height:16px;font-weight:700;display:grid;place-items:center;flex:none">{{ ${s}.mark }}</span>`;
const key = (bg, ring, label, mark = '', size = 16) => `<span style="display:flex;align-items:center;gap:8px"><span aria-hidden="true" style="width:${size}px;height:${size}px;box-sizing:border-box;border-radius:50%;background:${bg};border:3px solid ${ring};color:#fff;font-size:13px;line-height:14px;font-weight:700;display:grid;place-items:center">${mark}</span>${label}</span>`;

/* ---------- detail (side panel on iPad, sheet on phone) ---------- */
const detail = `
<div style="flex:none;display:flex;align-items:center;gap:12px;padding:12px 12px 8px 20px">
  ${tile('progress.d.subject', 36)}<span style="font-size:17px;font-weight:600;flex:1">{{ progress.d.subject.name }}</span>
  <button type="button" onClick="{{ progress.d.close }}" aria-label="Close" style="${btn};width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:${K.ground}">${ic(I.close, 20)}</button>
</div>
<div data-scroll style="flex:1;min-height:0;overflow-y:auto;padding:0 20px 16px">
  <div style="font-size:15px;line-height:20px;color:${K.soft}">{{ progress.d.when }}</div>
  <h2 style="margin:4px 0 0;font-size:28px;line-height:34px;font-weight:700">{{ progress.d.title }}</h2>
  <div style="margin-top:4px;font-size:16px;line-height:22px">{{ progress.d.sub }}</div>
  <sc-if value="{{ progress.d.isSam }}">
    <sc-if value="{{ progress.d.hasSteps }}"><dl style="margin:16px 0 0;display:grid;grid-template-columns:64px 1fr;gap:8px 12px;font-size:15px;line-height:20px">
      <sc-for list="{{ progress.d.steps }}" as="x"><dt style="font-weight:700">{{ x.name }}</dt><dd style="margin:0">{{ x.text }}</dd></sc-for></dl></sc-if>
    <div style="margin-top:16px;background:{{ progress.d.subject.soft }};border-radius:16px;padding:12px 12px 12px 16px;display:flex;align-items:center;gap:8px">
      <div style="flex:1"><div style="font-size:15px;line-height:20px;font-weight:700">Ready when</div><div style="font-size:16px;line-height:22px">{{ progress.d.ready }}</div></div>
      <button type="button" onClick="{{ progress.d.setReady }}" aria-pressed="{{ progress.d.isReady }}" aria-label="{{ progress.d.readyLabel }}" style="${btn};width:48px;height:48px;flex:none;display:grid;place-items:center">
        <sc-if value="{{ progress.d.isReady }}"><span style="width:32px;height:32px;border-radius:50%;background:${K.ink};color:#fff;display:grid;place-items:center">${ic(I.check, 20, 'currentColor', 2.6)}</span></sc-if>
        <sc-if value="{{ progress.d.notReady }}"><span style="width:32px;height:32px;box-sizing:border-box;border-radius:50%;border:2px solid ${K.soft};background:#fff"></span></sc-if></button>
    </div>
  </sc-if>
  <sc-if value="{{ progress.d.hasCount }}"><div style="margin-top:20px;font-size:17px;line-height:24px;font-weight:700">{{ progress.d.count }}</div></sc-if>
  <sc-for list="{{ progress.d.groups }}" as="g">
    <h3 style="margin:16px 0 0;font-size:15px;line-height:20px;font-weight:600;color:${K.soft}">{{ g.name }}</h3>
    <sc-for list="{{ g.rows }}" as="r">
      <div style="display:flex;align-items:center;gap:4px;border-bottom:1px solid ${K.line};margin-left:-9px">${tick('r')}<button type="button" onClick="{{ r.open }}" style="${btn};flex:1;min-width:0;min-height:56px;display:flex;align-items:center;gap:12px;padding:6px 0">
        <span style="flex:1;min-width:0"><span style="display:block;font-size:16px;line-height:20px;font-weight:600">{{ r.day }}</span><span style="display:block;font-size:14px;line-height:18px;color:${K.soft}">{{ r.what }}</span><sc-if value="{{ r.note }}"><span style="display:block;margin-top:4px;font-size:15px;line-height:20px;overflow-wrap:anywhere">"{{ r.note }}"</span></sc-if></span>
        <span style="color:${K.soft}">${ic(I.right, 18)}</span></button></div>
    </sc-for>
  </sc-for>
  <sc-if value="{{ progress.d.isPlan }}"><h3 style="margin:20px 0 4px;font-size:17px;line-height:24px;font-weight:700">Put it in a week</h3>
    <sc-for list="{{ progress.d.plan }}" as="r"><button type="button" onClick="{{ r.pick }}" aria-pressed="{{ r.on }}" style="${btn};width:100%;min-height:56px;padding:6px 0;border-bottom:1px solid ${K.line};display:flex;align-items:center;gap:12px"><span style="flex:1;min-width:0"><span style="display:block;font-size:16px;line-height:20px;font-weight:600">{{ r.name }}</span><span style="display:block;font-size:14px;line-height:18px;color:${K.soft}">{{ r.now }}</span></span><sc-if value="{{ r.on }}">${ic(I.check, 24, K.ink, 2.6)}</sc-if><sc-if value="{{ r.off }}"><span style="font-size:15px;font-weight:600">Choose</span></sc-if></button></sc-for></sc-if>
  <sc-if value="{{ progress.d.isOwn }}"><button type="button" onClick="{{ progress.d.drop }}" style="${btn};margin-top:16px;width:100%;height:48px;border-radius:12px;background:${K.ground};font-size:16px;font-weight:600;text-align:center">Remove from the list</button></sc-if>
  <sc-if value="{{ progress.d.hasJump }}"><button type="button" onClick="{{ progress.d.jump }}" style="${btn};margin-top:16px;width:100%;height:48px;border-radius:12px;background:${K.ink};color:#fff;font-size:16px;font-weight:600;text-align:center">{{ progress.d.jumpLabel }}</button></sc-if>
</div>
<div style="flex:none;display:flex;gap:8px;padding:12px 20px 16px;border-top:1px solid ${K.line}">
  <button type="button" onClick="{{ progress.d.before }}" aria-disabled="{{ progress.d.noBefore }}" style="${btn};flex:1;height:48px;border-radius:12px;background:${K.ground};color:{{ progress.d.beforeInk }};display:flex;align-items:center;justify-content:center;gap:4px;font-size:16px;font-weight:600">${ic(I.left, 18)}Before</button>
  <button type="button" onClick="{{ progress.d.after }}" aria-disabled="{{ progress.d.noAfter }}" style="${btn};flex:1;height:48px;border-radius:12px;background:${K.ground};color:{{ progress.d.afterInk }};display:flex;align-items:center;justify-content:center;gap:4px;font-size:16px;font-weight:600">Next${ic(I.right, 18)}</button>
</div>`;

/* ---------- S.A.M levels ---------- */
const levels = phone => `
<div role="group" aria-label="Level" style="flex:none;display:grid;grid-template-columns:repeat(4,1fr);gap:${phone ? 8 : 12}px;padding:0 ${phone ? 16 : 24}px">
  <sc-for list="{{ progress.levels }}" as="l"><button type="button" onClick="{{ l.pick }}" aria-pressed="{{ l.on }}" style="${btn};box-sizing:border-box;border:2px solid {{ l.edge }};border-radius:16px;background:#fff;padding:${phone ? '8px' : '10px 16px'};min-width:0">
    <span style="display:flex;align-items:baseline;justify-content:space-between;gap:8px"><span style="font-size:${phone ? 17 : 20}px;line-height:24px;font-weight:700;white-space:nowrap">{{ l.name }}</span>${phone ? '' : `<span style="font-size:14px;color:${K.soft}">{{ l.count }}</span>`}</span>
    ${phone ? `<span style="display:block;font-size:13px;line-height:18px;color:${K.soft}">{{ l.short }}</span>` : ''}
    <span aria-hidden="true" style="display:block;margin-top:6px;height:6px;border-radius:3px;background:#E6ECF8;overflow:hidden"><span style="display:block;height:6px;width:{{ l.pct }}%;background:#1D4AA8"></span></span>
  </button></sc-for>
</div>
<div style="flex:none;padding:12px ${phone ? 16 : 24}px 8px;font-size:15px;line-height:20px"><strong>{{ progress.levelName }}.</strong> {{ progress.levelAbout }}. <span style="color:${K.soft}">{{ progress.levelCount }}</span></div>
<div data-scroll style="flex:1;min-height:0;overflow-y:auto;margin:0 ${phone ? 16 : 24}px ${phone ? 0 : 16}px;background:#fff;border-radius:${phone ? '16px 16px 0 0' : '16px'};padding:8px 0">
  <ol style="list-style:none;margin:0;padding:0;display:grid;grid-auto-flow:column;grid-template-rows:repeat({{ progress.rows }},44px);grid-template-columns:repeat(${phone ? 1 : '{{ progress.cols }}'},minmax(0,1fr))">
    <sc-for list="{{ progress.lessons }}" as="x"><li style="min-width:0;height:44px"><button type="button" onClick="{{ x.pick }}" aria-current="{{ x.cur }}" style="${btn};position:relative;width:100%;height:44px;display:flex;align-items:center;gap:8px;padding:0 12px 0 52px;background:{{ x.back }}">
      <span aria-hidden="true" style="position:absolute;left:23px;width:8px;top:{{ x.top }};bottom:{{ x.bottom }};background:#1D4AA8"></span>
      <span style="position:absolute;left:11px;width:32px;display:grid;place-items:center">${dot('x.dot')}</span>
      <span style="width:24px;flex:none;font-size:13px;color:${K.soft}">{{ x.week }}</span>
      <span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:${phone ? 16 : 15}px;font-weight:{{ x.weight }}">{{ x.title }}</span>
      <sc-if value="{{ x.hasTag }}"><span style="flex:none;font-size:13px;font-weight:700">{{ x.tag }}</span></sc-if>
    </button></li></sc-for>
  </ol>
</div>`;

/* ---------- add an item ---------- */
const plus = style => `<button type="button" onClick="{{ progress.openAdd }}" aria-label="{{ progress.addLabel }}" style="${btn};height:48px;padding:0 20px 0 14px;background:${K.ink};color:#fff;display:flex;align-items:center;gap:6px;font-size:16px;font-weight:700;${style}">${ic(I.plus, 22, 'currentColor', 2.6)}{{ progress.addText }}</button>`;
const choice = list => `<div style="display:flex;flex-wrap:wrap;gap:8px"><sc-for list="{{ progress.a.${list} }}" as="o"><button type="button" onClick="{{ o.pick }}" aria-pressed="{{ o.on }}" style="${btn};min-height:44px;padding:0 14px;border-radius:12px;background:{{ o.bg }};color:{{ o.fg }};font-size:15px;font-weight:600">{{ o.name }}</button></sc-for></div>`;
const lab = 'display:block;margin:16px 0 6px;font-size:15px;line-height:20px;font-weight:600';
const addForm = `<div style="flex:none;display:flex;align-items:center;gap:12px;padding:12px 12px 4px 20px">${tile('progress.a.subject', 36)}<h2 style="margin:0;flex:1;font-size:20px;line-height:24px;font-weight:700">{{ progress.a.heading }}</h2><button type="button" onClick="{{ progress.a.close }}" aria-label="Close" style="${btn};width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:${K.ground}">${ic(I.close, 20)}</button></div>
<div data-scroll style="flex:1;min-height:0;overflow-y:auto;padding:0 20px 16px">
<sc-if value="{{ progress.a.hasKinds }}"><span style="${lab}">What is it?</span>${choice('kinds')}</sc-if>
<label for="add-title" style="${lab}">{{ progress.a.titleLabel }}</label><input id="add-title" type="text" autocomplete="off" maxlength="60" placeholder="{{ progress.a.titleHint }}" value="{{ progress.a.title }}" onChange="{{ progress.a.onTitle }}" onKeyDown="{{ progress.a.onKey }}" style="width:100%;box-sizing:border-box;border:1px solid #8A8C96;border-radius:12px;background:#fff;color:${K.ink};font-family:inherit;font-size:17px;height:52px;padding:0 16px">
<sc-if value="{{ progress.a.hasSub }}"><label for="add-sub" style="${lab}">{{ progress.a.subLabel }}</label><textarea id="add-sub" maxlength="200" rows="2" placeholder="{{ progress.a.subHint }}" value="{{ progress.a.sub }}" onChange="{{ progress.a.onSub }}" style="width:100%;box-sizing:border-box;border:1px solid #8A8C96;border-radius:12px;background:#fff;color:${K.ink};font-family:inherit;font-size:17px;line-height:24px;padding:12px 16px;resize:none;display:block"></textarea></sc-if>
<sc-if value="{{ progress.a.hasGroups }}"><span style="${lab}">Where does it go?</span>${choice('groups')}</sc-if>
</div>
<div style="flex:none;padding:12px 20px 16px;border-top:1px solid ${K.line}"><button type="button" onClick="{{ progress.a.save }}" aria-disabled="{{ progress.a.cannot }}" style="${btn};width:100%;height:52px;border-radius:14px;background:{{ progress.a.saveBg }};color:{{ progress.a.saveFg }};font-size:17px;font-weight:700;text-align:center">{{ progress.a.saveText }}</button></div>`;

/* ---------- subject lists ---------- */
const items = `<sc-for list="{{ progress.groups }}" as="g"><section style="break-inside:avoid;padding-bottom:12px"><div style="background:#fff;border-radius:16px;overflow:hidden"><h2 style="margin:0;padding:12px 16px 8px;display:flex;justify-content:space-between;align-items:baseline;font-size:17px;line-height:22px;font-weight:700">{{ g.name }}<span style="font-size:14px;font-weight:400;color:${K.soft}">{{ g.count }}</span></h2>
<sc-for list="{{ g.items }}" as="x"><div style="display:flex;align-items:center;padding-left:4px;border-top:1px solid ${K.line};background:{{ x.back }}">${tick('x')}<button type="button" onClick="{{ x.pick }}" style="${btn};flex:1;min-width:0;min-height:52px;padding:6px 12px 6px 4px;display:flex;align-items:center;gap:8px"><span style="flex:1;min-width:0"><span style="display:block;font-size:16px;line-height:20px;font-weight:600">{{ x.title }}</span><sc-if value="{{ x.hasSub }}"><span style="display:block;font-size:14px;line-height:18px;color:${K.soft}">{{ x.sub }}</span></sc-if></span><span style="flex:none;font-size:14px;line-height:18px;color:${K.soft}">{{ x.when }}</span><span style="color:#8A8C96">${ic(I.right, 18)}</span></button></div></sc-for></div></section></sc-for>`;
const tabs = `<div role="group" aria-label="Subject" style="flex:none;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;padding:16px 24px"><sc-for list="{{ progress.chips }}" as="c"><button type="button" onClick="{{ c.select }}" aria-pressed="{{ c.on }}" style="${btn};height:52px;box-sizing:border-box;padding:0 8px;border:2px solid {{ c.edge }};border-radius:14px;background:#fff;display:flex;align-items:center;gap:8px;font-size:15px;font-weight:600;white-space:nowrap">${tile('c.subject', 30)}{{ c.subject.name }}</button></sc-for></div>`;

/* ---------- iPad ---------- */
export const pad = `<div style="flex:1;min-height:0;position:relative;display:flex;flex-direction:column;background:#fff">
<div style="flex:none;height:64px;box-sizing:border-box;padding:12px 24px 8px;display:flex;align-items:center;gap:20px">
  <h1 style="margin:0;font-size:28px;line-height:34px;font-weight:700">Progress</h1>${seg}
  <div style="margin-left:auto;display:flex;gap:20px;font-size:14px;color:${K.soft}">
    <sc-if value="{{ progress.isMap }}">${key(K.ink, K.ink, 'All ticked')}${key(`linear-gradient(90deg,${K.ink} 50%,#fff 50%)`, K.ink, 'Some ticked')}${key('#fff', K.ink, 'None ticked')}${key(K.ink, K.ink, '{{ progress.here }}', '{{ progress.initial }}', 22)}</sc-if>
    <sc-if value="{{ progress.isLevels }}">${key(K.ink, K.ink, 'Ready')}${key('#fff', K.ink, 'Not yet')}${key(K.ink, K.ink, '{{ progress.here }}', '{{ progress.initial }}', 22)}</sc-if>
    <sc-if value="{{ progress.canAdd }}">${plus('border-radius:14px')}</sc-if>
  </div>
</div>
<sc-if value="{{ progress.isMap }}">
<div style="flex:1;min-height:0;position:relative;width:1180px">
  <div aria-hidden="true" style="position:absolute;left:{{ progress.bandX }}px;width:66px;top:0;bottom:8px;border-radius:16px;background:${K.fill}"></div>
  <span style="position:absolute;left:24px;top:8px;font-size:14px;line-height:20px;color:${K.soft}">Week</span>
  <sc-for list="{{ progress.head }}" as="h"><span style="position:absolute;left:{{ h.x }}px;width:66px;top:8px;text-align:center;font-size:{{ h.size }}px;line-height:20px;font-weight:{{ h.weight }};color:{{ h.ink }}">{{ h.text }}</span></sc-for>
  <sc-for list="{{ progress.lines }}" as="l">
    <div style="position:absolute;left:0;right:0;top:{{ l.top }}px;height:{{ l.h }}px">
      <sc-if value="{{ l.on }}"><div aria-hidden="true" style="position:absolute;left:12px;right:8px;top:2px;bottom:2px;border-radius:20px;background:{{ l.subject.soft }};opacity:.7"></div></sc-if>
      <svg aria-hidden="true" width="1180" height="170" fill="none" style="position:absolute;left:0;top:0;display:block;overflow:visible;pointer-events:none"><path d="{{ l.d }}" stroke="{{ l.subject.color }}" stroke-width="{{ l.w }}" stroke-linecap="round" stroke-linejoin="round"></path><path d="{{ l.end }}" stroke="{{ l.subject.color }}" stroke-width="8" stroke-linecap="round"></path></svg>
      <button type="button" onClick="{{ l.select }}" aria-pressed="{{ l.on }}" style="${btn};position:absolute;left:24px;top:{{ l.plateTop }}px;width:152px;height:44px;box-sizing:border-box;border-radius:12px;display:flex;align-items:center;gap:8px;padding:0 8px;background:{{ l.plateBg }};color:{{ l.plateInk }};font-size:15px;font-weight:700">${ic('{{ l.subject.icon }}', 20)}{{ l.subject.name }}</button>
      <sc-for list="{{ l.labels }}" as="t"><span aria-hidden="true" onClick="{{ t.pick }}" style="cursor:pointer;position:absolute;left:{{ t.x }}px;top:{{ t.y }}px;width:{{ t.w }}px;height:{{ t.hh }}px;display:flex;flex-direction:column;justify-content:{{ t.just }};text-align:{{ t.align }};font-size:{{ t.size }}px;line-height:16px;font-weight:{{ t.weight }};color:{{ t.ink }}"><span>{{ t.text }}</span></span></sc-for>
      <sc-for list="{{ l.notes }}" as="n"><span style="position:absolute;left:{{ n.x }}px;top:{{ n.y }}px;font-size:13px;line-height:16px;white-space:nowrap;color:${K.soft}">{{ n.text }}</span></sc-for>
      <sc-for list="{{ l.stops }}" as="s"><button type="button" onClick="{{ s.pick }}" aria-label="{{ s.label }}" aria-current="{{ s.cur }}" style="${btn};position:absolute;left:{{ s.x }}px;top:{{ s.y }}px;width:44px;height:44px;border-radius:50%;display:grid;place-items:center">${dot('s.dot')}</button></sc-for>
    </div>
  </sc-for>
</div>
</sc-if>
<sc-if value="{{ progress.isLists }}"><div style="flex:1;min-height:0;display:flex;flex-direction:column;background:${K.ground}">${tabs}<sc-if value="{{ progress.isLevels }}">${levels(false)}</sc-if>
<sc-if value="{{ progress.isItems }}"><div data-scroll style="flex:1;min-height:0;overflow-y:auto;padding:0 24px 12px"><div style="column-count:{{ progress.itemCols }};column-gap:12px">${items}</div></div></sc-if>
<sc-if value="{{ progress.isSkills }}"><div data-scroll style="flex:1;min-height:0;overflow-y:auto;padding:0 24px 16px"><div style="max-width:640px">${skillPanel('progress.skills', false)}</div></div></sc-if></div></sc-if>
<sc-if value="{{ progress.adding }}"><div style="position:absolute;inset:0"><button type="button" onClick="{{ progress.a.close }}" aria-label="Close" tabindex="-1" style="${btn};position:absolute;inset:0;width:100%;height:100%;background:rgba(23,24,28,.28)"></button><div role="dialog" aria-label="{{ progress.a.heading }}" style="position:absolute;top:0;right:0;bottom:0;width:440px;background:#fff;box-shadow:-12px 0 40px rgba(23,24,28,.18);display:flex;flex-direction:column">${addForm}</div></div></sc-if>
<sc-if value="{{ progress.open }}"><aside aria-label="Details" style="position:absolute;top:0;right:0;bottom:0;width:400px;background:#fff;box-shadow:-8px 0 32px rgba(23,24,28,.16);display:flex;flex-direction:column">${detail}</aside></sc-if>
</div>`;

/* ---------- phone ---------- */
export const phone = `<div style="flex:1;min-height:0;position:relative;display:flex;flex-direction:column">
<div style="flex:none;padding:12px 16px 8px;display:flex;align-items:center;justify-content:space-between;background:#fff">
  <h1 style="margin:0;font-size:28px;line-height:34px;font-weight:700">Progress</h1>${seg}
</div>
<div role="group" aria-label="Subject" style="flex:none;display:flex;padding:0 6px 6px;background:#fff;border-bottom:1px solid ${K.line}">
  <sc-for list="{{ progress.chips }}" as="c"><button type="button" onClick="{{ c.select }}" aria-pressed="{{ c.on }}" style="${btn};flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:4px;padding:4px 0;text-align:center">
    <span style="width:44px;height:44px;box-sizing:border-box;border-radius:14px;border:2px solid {{ c.edge }};display:grid;place-items:center">${tile('c.subject', 34)}</span>
    <span style="font-size:13px;line-height:15px;height:30px;font-weight:{{ c.weight }};color:{{ c.ink }}">{{ c.subject.name }}</span></button></sc-for>
</div>
<sc-if value="{{ progress.isMap }}">
<div data-scroll style="flex:1;min-height:0;overflow-y:auto">
  <sc-for list="{{ progress.path }}" as="p">
    <button type="button" onClick="{{ p.pick }}" aria-label="{{ p.label }}" style="${btn};position:relative;display:flex;width:100%;height:{{ p.h }}px;align-items:center">
      <span style="position:relative;width:80px;height:{{ p.h }}px;flex:none">
        <svg aria-hidden="true" width="80" height="1" fill="none" style="position:absolute;left:0;top:0;display:block;overflow:visible"><path d="{{ p.d }}" stroke="{{ progress.color }}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"></path></svg>
        <sc-if value="{{ p.isStop }}"><span style="position:absolute;left:{{ p.cx }}px;top:{{ p.cy }}px;width:40px;height:40px;display:grid;place-items:center">${dot('p.dot')}</span></sc-if>
      </span>
      <sc-if value="{{ p.isStop }}"><sc-if value="{{ p.plain }}"><span style="flex:1;min-width:0;padding-right:16px">
        <span style="display:block;font-size:13px;line-height:16px;color:${K.soft}">{{ p.when }}</span>
        <span style="display:block;font-size:17px;line-height:22px;font-weight:600;color:{{ p.ink }}">{{ p.title }}</span>
        <sc-if value="{{ p.hasNote }}"><span style="display:block;font-size:13px;line-height:16px;color:${K.soft}">{{ p.note }}</span></sc-if></span></sc-if></sc-if>
      <sc-if value="{{ p.isNow }}"><span data-here="{{ progress.line }}" style="flex:1;min-width:0;margin-right:16px;background:#fff;border-radius:20px;padding:16px;display:block">
        <span style="display:block;font-size:15px;line-height:20px;font-weight:700">{{ progress.here }}</span>
        <span style="display:block;font-size:13px;line-height:18px;color:${K.soft}">{{ p.when }}</span>
        <span style="display:block;margin-top:6px;font-size:24px;line-height:28px;font-weight:700">{{ p.title }}</span>
        <span style="display:block;margin-top:2px;font-size:15px;line-height:20px">{{ p.sub }}</span>
        <span style="display:block;margin-top:8px;font-size:15px;line-height:20px;font-weight:600">{{ p.note }}</span></span></sc-if>
      <sc-if value="{{ p.isHead }}"><span style="flex:1;font-size:15px;line-height:20px;font-weight:700;padding-right:16px">{{ p.title }}</span></sc-if>
    </button>
  </sc-for>
  <div style="height:16px"></div>
</div>
</sc-if>
<sc-if value="{{ progress.isLevels }}"><div style="flex:1;min-height:0;display:flex;flex-direction:column;padding-top:12px">${levels(true)}</div></sc-if>
<sc-if value="{{ progress.isItems }}"><div data-scroll style="flex:1;min-height:0;overflow-y:auto;padding:12px 16px 72px">${items}</div></sc-if>
<sc-if value="{{ progress.isSkills }}"><div data-scroll style="flex:1;min-height:0;overflow-y:auto;padding:12px 16px 72px">${skillPanel('progress.skills', false)}</div></sc-if>
<sc-if value="{{ progress.canAdd }}">${plus('position:absolute;right:16px;bottom:16px;height:52px;border-radius:26px;box-shadow:0 6px 20px rgba(23,24,28,.28)')}</sc-if>
<sc-if value="{{ progress.adding }}"><div style="position:absolute;inset:0;background:rgba(23,24,28,.4);display:flex;flex-direction:column;justify-content:flex-end"><button type="button" onClick="{{ progress.a.close }}" aria-label="Close" tabindex="-1" style="${btn};flex:1;min-height:40px"></button><div role="dialog" aria-label="{{ progress.a.heading }}" style="flex:none;max-height:700px;background:#fff;border-radius:24px 24px 0 0;display:flex;flex-direction:column">${addForm}</div></div></sc-if>
<sc-if value="{{ progress.open }}"><div style="position:absolute;inset:0;background:rgba(23,24,28,.4);display:flex;flex-direction:column;justify-content:flex-end">
  <button type="button" onClick="{{ progress.d.close }}" aria-label="Close details" tabindex="-1" style="${btn};flex:1;min-height:40px"></button>
  <aside aria-label="Details" style="flex:none;height:680px;background:#fff;border-radius:24px 24px 0 0;display:flex;flex-direction:column">${detail}</aside>
</div></sc-if>
</div>`;

export function vals(C, S, set, T, phone) {
  const INK = '#17181C', SOFT = '#5C5E68';
  const HERE = C.child + (C.early ? ' starts here' : ' is here'), LETTER = S.child ? [...S.child][0].toUpperCase() : '';
  const ids = T.subjects.map(s => s.id), line = ids.includes(S.line) ? S.line : 'numbers';
  const stopW = S.stop ? Number(S.stop) : 0;
  const view = stopW ? 'map' : (S.progressView === 'levels' ? 'levels' : 'map');
  const themed = { outside: [1, 5, 9, 13], numbers: [1] };
  // maths: the weeks where a new level begins, whatever lesson he started on
  const lvAt = w => (C.pick(w, 'sam') || {}).level || '', lvLong = id => 'Level ' + id;
  for (let w = 2; w <= 12; w++) if (lvAt(w) !== lvAt(w - 1) && lvAt(w) && lvAt(w - 1)) themed.numbers.push(w);
  // after the term: the levels still to come, from the lesson that follows week 12
  const nextUp = T.lib.sam[S.samFrom + 12], later = nextUp ? T.levels.map(l => l.id).slice(T.levels.findIndex(l => l.id === nextUp.level)) : [], spots = later.length > 3 ? [1062, 1092, 1122, 1152] : [1072, 1112, 1150].slice(3 - later.length);
  const lvStops = later.map((id, i) => [id, id === lvAt(12) ? lvLong(id) + ' goes on' : lvLong(id), spots[i], i % 2 === 0]);
  const themeName = (s, w) => s === 'numbers' ? lvLong(lvAt(w)) + (w > 1 ? ' starts' : '') : C.pick(w, 'nature').sub;
  const segOf = (s, w) => (themed[s] || [1]).filter(x => x <= w).length - 1;
  const openStop = (s, w) => () => set({ line: s, stop: w, progressSam: '', progressView: 'map' });
  const fmt = n => +n.toFixed(1);
  /** polyline with one corner radius */
  const track = (pts, r = 10) => {
    let d = 'M' + pts[0].join(' ');
    for (let i = 1; i < pts.length - 1; i++) {
      const p = pts[i - 1], c = pts[i], n = pts[i + 1];
      const cut = to => { const dx = to[0] - c[0], dy = to[1] - c[1], l = Math.hypot(dx, dy) || 1, t = Math.min(r, l / 2); return fmt(c[0] + dx / l * t) + ' ' + fmt(c[1] + dy / l * t); };
      d += 'L' + cut(p) + 'Q' + c.join(' ') + ' ' + cut(n);
    }
    return d + 'L' + pts[pts.length - 1].join(' ');
  };
  const mark = (st, color) => st.state === 'now' ? { size: 32, bg: INK, ring: INK, mark: LETTER }
    : st.state === 'next' ? { size: 16, bg: '#fff', ring: color, mark: '' }
    : st.planned && st.done === st.planned ? { size: 20, bg: INK, ring: INK, mark: '' }
    : st.done ? { size: 20, bg: `linear-gradient(90deg,${INK} 50%,#fff 50%)`, ring: INK, mark: '' }
    : { size: 20, bg: '#fff', ring: INK, mark: '' };
  const word = st => st.state === 'now' ? 'this week, ' + HERE : st.state === 'next' ? 'coming up' : st.planned && st.done === st.planned ? 'all ticked' : st.done ? 'some ticked' : 'none ticked';
  const stopsOf = {}; ids.forEach(s => { stopsOf[s] = C.stops(s); });

  /* ---- iPad map ---- */
  const X = w => 232 + (w - 1) * 66;
  const lines = [], head = [];
  if (!phone && view === 'map') {
    for (let w = 1; w <= 13; w++) head.push(w === C.weekNow ? { x: X(w) - 33, text: C.early ? 'Week 1' : C.over ? 'Week 13' : 'This week', size: 13, weight: 700, ink: INK } : { x: X(w) - 33, text: String(w), size: 14, weight: 500, ink: SOFT });
    let top = 28;
    T.subjects.forEach(sub => {
      const s = sub.id, on = s === line, h = on ? 156 : 83, base = on ? 70 : 43, stops = stopsOf[s];
      const Y = w => base + (themed[s] ? (segOf(s, w) % 2 ? 7 : -7) : 0);
      const pts = [[176, Y(1)]];
      for (let w = 2; w <= 13; w++) if (Y(w) !== Y(w - 1)) { const m = X(w) - 33; pts.push([m - 7, Y(w - 1)], [m + 7, Y(w)]); }
      const endX = s === 'numbers' && lvStops.length ? 1158 : X(13) + 24;
      pts.push([endX, Y(13)]);
      const labels = [], notes = [], marks = [], clear = w => C.weekNow < w - 1 || C.weekNow > w + 2; // no note where this week's title sits
      const label = (w, text, above, strong) => {
        const width = on ? (strong ? 134 : 128) : !above && w === 13 ? 156 : 220, left = !on && !above;
        labels.push({ text, pick: openStop(s, w), x: left ? X(w) - 12 : X(w) - width / 2, y: above ? Y(w) - (on ? 56 : 38) : (on ? Y(w) + 21 : base + (themed[s] ? 26 : 19)), w: width, hh: on ? 34 : 18, just: above ? 'flex-end' : 'flex-start', align: left ? 'left' : 'center', size: strong ? 14 : 13, weight: strong ? 700 : 500, ink: strong || (on && w < C.weekNow) ? INK : SOFT });
      };
      if (on) stops.forEach(st => { if (s === 'habit' && st.w > C.weekNow) return; label(st.w, st.title, st.w % 2 === 1, st.w === C.weekNow); });
      else {
        label(C.weekNow, stops[C.weekNow - 1].title, true, true);
        if (s !== 'habit') { if (C.weekNow < 13) label(C.weekNow + 1, stops[C.weekNow].title, false, false); }
        if (s === 'outside') [5, 9].filter(clear).forEach(w => notes.push({ x: X(w) - 10, y: Y(w) - 36, text: themeName(s, w) }));
      }
      if (on && s === 'outside') [1, 5, 9].forEach(w => notes.push({ x: X(w) - 16, y: base + 62, text: themeName(s, w) }));
      if (s === 'numbers') themed.numbers.slice(1).filter(w => on || clear(w)).forEach(w => notes.push({ x: X(w) - 10, y: on ? base + 62 : Y(w) - 36, text: lvLong(lvAt(w)) + ' starts' }));
      stops.forEach(st => marks.push({ x: X(st.w) - 22, y: Y(st.w) - 22, dot: mark(st, sub.color), pick: openStop(s, st.w), cur: st.w === stopW && on ? 'true' : 'false', label: `${sub.name}, week ${st.w}: ${st.title}, ${word(st)}` }));
      if (stopW && on) { const m = marks[stopW - 1]; if (m && stopW !== C.weekNow) m.dot = { ...m.dot, size: 28 }; }
      if (s === 'numbers') lvStops.forEach(([id, , x, above]) => {
        const go = () => set({ line: 'numbers', progressView: 'levels', progressLevel: id, stop: null, progressSam: '' });
        marks.push({ x: x - 22, y: Y(13) - 22, dot: { size: 16, bg: '#fff', ring: sub.color, mark: '' }, pick: go, cur: 'false', label: `S.A.M level ${id}, after the term` });
        labels.push({ text: id === '1' ? 'Level 1' : id, pick: go, x: id === '1' ? x - 40 : x - 28, y: above ? Y(13) - 40 : Y(13) + 17, w: 56, hh: 20, just: 'center', align: 'center', size: 13, weight: 700, ink: sub.color });
      });
      lines.push({ subject: sub, on, top, h, box: '0 0 1180 ' + h, w: on ? 12 : 9, d: track(pts), end: s === 'numbers' && lvStops.length ? '' : `M${endX} ${Y(13) - 10}v20`, plateTop: base - 22, plateBg: on ? sub.color : 'transparent', plateInk: on ? sub.on : INK, select: () => set({ line: s, stop: null }), labels, notes, stops: marks });
      top += h;
    });
  }

  /* ---- phone: line picker and vertical line ---- */
  const chips = T.subjects.map(s => ({ subject: s, on: s.id === line, edge: s.id === line ? INK : 'transparent', weight: s.id === line ? 700 : 500, ink: s.id === line ? INK : SOFT, select: () => set({ line: s.id, stop: null, progressSam: '' }) }));
  const path = [];
  if (phone && view === 'map') {
    const sub = C.by[line], x = w => themed[line] ? (segOf(line, w) % 2 ? 48 : 32) : 40;
    const row = (o, h, from, to, first, last) => {
      const d = from === to ? `M${from} ${first ? h / 2 : -6}L${to} ${last ? h / 2 : h + 6}` : track([[from, -6], [from, h / 2 - 8], [to, h / 2 + 8], [to, h + 6]]);
      path.push({ isStop: false, isNow: false, isHead: false, plain: false, hasNote: false, cx: from - 20, cy: h / 2 - 20, h, box: '0 0 80 ' + h, d, ...o });
    };
    if (line === 'numbers') row({ isHead: true, title: lvLong(lvAt(1)), label: 'Maths level ' + lvAt(1), pick: () => set({ progressView: 'levels', progressLevel: lvAt(1) }) }, 44, x(1), x(1), true, false);
    else row({ isHead: true, title: themed[line] ? themeName(line, 1) : 'Term starts ' + C.date(1, 0).num + ' ' + C.date(1, 0).month, label: 'Week 1', pick: openStop(line, 1) }, 44, x(1), x(1), true, false);
    stopsOf[line].forEach(st => {
      if (st.w > 1 && (themed[line] || []).includes(st.w)) row({ isHead: true, title: themeName(line, st.w), label: 'Week ' + st.w, pick: openStop(line, st.w) }, 48, x(st.w - 1), x(st.w));
      const now = st.state === 'now', habit = line === 'habit';
      const count = !st.planned ? '' : `${st.done} of ${st.planned} ticked`;
      const note = st.state === 'next' || habit ? '' : count;
      row({ isStop: true, isNow: now, plain: !now, when: `Week ${st.w}, ${st.range}`, title: st.title, sub: line === 'numbers' || line === 'bible' || line === 'stories' ? st.sub : '', note, hasNote: !!note, ink: st.state === 'next' ? SOFT : INK, dot: mark(st, sub.color), pick: openStop(line, st.w), label: `Week ${st.w}: ${st.title}, ${word(st)}` }, now ? 188 : 72, x(st.w), x(st.w), false, st.w === 13 && (line !== 'numbers' || !lvStops.length));
    });
    if (line === 'numbers') lvStops.forEach(([id, name], i) => row({ isStop: true, plain: true, when: 'After the term', title: name, ink: SOFT, dot: { size: 16, bg: '#fff', ring: sub.color, mark: '' }, label: name + ', after the term', pick: () => set({ progressView: 'levels', progressLevel: id }) }, 72, x(13), x(13), false, i === lvStops.length - 1));
  }

  /* ---- S.A.M levels ---- */
  const samNow = C.sam(), lvId = S.progressLevel || samNow.level.id, lv = C.samLevel(lvId);
  const shortName = id => id === '1' ? 'Level 1' : id;
  const levelCards = T.levels.map(l => { const d = C.samLevel(l.id), on = l.id === lvId; return { name: shortName(l.id), short: `${d.done} of ${d.total}`, count: `${d.done} of ${d.total}`, pct: d.pct, on, edge: on ? INK : '#E0E1E6', pick: () => set({ progressLevel: l.id, progressSam: '' }) }; });
  const cols = phone ? 1 : (lv.total > 30 ? 3 : 2), rows = Math.ceil(lv.total / cols);
  const lessons = view !== 'levels' || line !== 'numbers' ? [] : lv.lessons.map((x, k) => {
    const now = x.i === samNow.index, next = !!samNow.next[0] && x.id === samNow.next[0].id, open = S.progressSam === x.id;
    return { week: x.week, title: x.title, weight: now ? 700 : 500, hasTag: now || next, tag: now ? 'Now' : 'Next', cur: now ? 'step' : 'false', back: open || now ? '#E6ECF8' : 'transparent', top: k % rows === 0 ? '22px' : '0', bottom: k % rows === rows - 1 || k === lv.total - 1 ? '22px' : '0',
      dot: now ? { size: 26, bg: INK, ring: INK, mark: LETTER } : x.done ? { size: 18, bg: INK, ring: INK, mark: '' } : { size: 18, bg: '#fff', ring: INK, mark: '' }, pick: () => set({ progressSam: x.id, stop: null }) };
  });

  /* ---- subject lists ---- */
  const isItems = view === 'levels' && line !== 'numbers' && line !== 'habit', raw = isItems ? C.lists(line) : [], flat = raw.flatMap(g => g.items);
  const groups = raw.map(g => ({ name: g.name, count: g.items.filter(x => x.done).length + ' of ' + g.items.length + (g.name === 'Memory verses' ? ' by heart' : ' done'), items: g.items.map(x => ({ title: x.title, sub: x.sub, hasSub: !!x.sub, when: !x.weeks.length ? '' : x.weeks.includes(C.weekNow) ? 'This week' : 'Week ' + x.weeks[0], back: x.key === S.progressSam ? '#EBECF0' : '#fff', done: x.done, notDone: !x.done, tick: () => C.setTried(x), tickLabel: (x.done ? 'Untick ' : 'Tick ') + x.title, pick: () => set({ progressSam: x.key, stop: null }) })) }));

  /* ---- add an item ---- */
  const canAdd = view === 'levels' && line !== 'numbers', adding = canAdd && !!(S.sheet && S.sheet.progressAdd);
  const FORM = { story: ['Bible story', 'Story', 'Joseph and his coat', 'Where in the Bible? (optional)', 'Genesis 37'], verse: ['Memory verse', 'Which verse?', 'John 3:16 NIV', 'The words of the verse', 'Type the verse here'], song: ['Worship song', 'Song', 'Name of the song'], book: ['book', 'Book', 'Name of the book', 'Who wrote it? (optional)', 'Author'], nature: ['outside idea', 'What will you do?', 'Fly a kite'], word: ['reading words', 'What is he practising?', 'Words with oo', 'The words, with commas between', 'moon, food, zoo'], hand: ['hands idea', 'What will he do?', 'Roll clay into balls'], skill: ['habit', 'Which habit?', 'Brush teeth'] };
  const kindList = line === 'bible' ? ['story', 'verse', 'song'] : [{ stories: 'book', outside: 'nature', reading: 'word', hands: 'hand', habit: 'skill', numbers: 'skill' }[line]];
  const aKind = kindList.includes(S.addKind) ? S.addKind : kindList[0], F = FORM[aKind] || FORM.skill, gNames = ['nature', 'book', 'word'].includes(aKind) ? raw.map(g => g.name).filter(g => g !== 'He chooses') : [], aGroup = gNames.includes(S.addGroup) ? S.addGroup : gNames[0] || '';
  const okAdd = !!S.addTitle.trim() && (aKind !== 'verse' || !!S.addSub.trim()), opt = (name, on, pick) => ({ name, on, bg: on ? INK : '#EBECF0', fg: on ? '#fff' : INK, pick });
  const save = () => { if (!okAdd) return; if (aKind === 'skill') { C.addSkill(S.addTitle); set({ addTitle: '', sheet: null }); } else C.addItem(line, { kind: aKind, group: aGroup, title: S.addTitle, sub: S.addSub }); };
  const a = { subject: C.by[line], heading: 'Add ' + (line === 'bible' ? 'to Bible' : line === 'outside' || line === 'reading' ? (line === 'outside' ? 'an ' : '') + F[0] : 'a ' + F[0]), hasKinds: kindList.length > 1, kinds: kindList.map(k => opt(FORM[k][0], k === aKind, () => set({ addKind: k }))), titleLabel: F[1], titleHint: F[2], title: S.addTitle, onTitle: e => set({ addTitle: e.target.value }), onKey: e => { if (e.key === 'Enter') { e.preventDefault(); save(); } },
    hasSub: !!F[3], subLabel: F[3] || '', subHint: F[4] || '', sub: S.addSub, onSub: e => set({ addSub: e.target.value }), hasGroups: gNames.length > 1, groups: gNames.map(g => opt(g, g === aGroup, () => set({ addGroup: g }))), save, cannot: okAdd ? 'false' : 'true', saveBg: okAdd ? INK : '#EBECF0', saveFg: okAdd ? '#fff' : SOFT, saveText: 'Add to the list', close: () => set({ sheet: null }) };

  /* ---- detail ---- */
  const blank = { subject: C.by[line], isPlan: false, isOwn: false, plan: [], isSam: false, hasSteps: false, steps: [], hasCount: false, groups: [], hasJump: false, isReady: false, notReady: true, close: () => set({ stop: null, progressSam: '' }) };
  let d = blank, open = false;
  const nav = (i, lo, hi, to) => ({ noBefore: i <= lo, noAfter: i >= hi, beforeInk: i <= lo ? '#A3A5AE' : INK, afterInk: i >= hi ? '#A3A5AE' : INK, before: () => { if (i > lo) to(i - 1); }, after: () => { if (i < hi) to(i + 1); } });
  const readyBits = id => { const r = !!S.ready[id]; return { isReady: r, notReady: !r, setReady: () => C.setReady(id), readyLabel: r ? 'Ready, ticked. Tap to untick' : 'Tick when he is ready' }; };
  if (stopW >= 1 && stopW <= 13) {
    open = true;
    const st = stopsOf[line][stopW - 1], habit = line === 'habit', sam = line === 'numbers' && st.item;
    const rowOf = p => ({ day: p.date.label, note: (p.note || '').trim(), what: habit ? p.title : line === 'numbers' ? (st.item && p.item !== st.item.id ? p.title + '. ' : '') + p.sub : p.title !== st.title ? p.title : `${p.min}, ${p.who === 'M' ? 'Mama' : p.who === 'P' ? 'Papa' : 'both'}`, done: p.done, notDone: !p.done, tick: () => C.toggle(p.id), tickLabel: (p.done ? 'Untick ' : 'Tick ') + p.date.dow, open: () => C.openLesson(p.id) });
    const groups = [['Ticked', p => p.done], ['Not ticked', p => !p.done && p.date.past], ['Coming up', p => !p.done && !p.date.past]].map(([name, f]) => ({ name, rows: st.pieces.filter(f).map(rowOf) })).filter(g => g.rows.length);
    const unit = habit ? 'habits' : 'lessons', toCome = st.pieces.filter(p => p.date.future && !p.done).length;
    d = { ...blank, when: `Week ${stopW}, ${st.range}${st.state === 'now' ? ', this week' : ''}`, title: habit ? 'Life skills' : st.title, sub: line === 'bible' && st.item ? `${st.item.sub}` : st.sub,
      groups, hasCount: st.planned > 0 && st.state !== 'next', count: st.planned ? `${st.done} of ${st.planned} ${unit} ticked${habit ? '' : st.state === 'now' ? (toCome ? `, ${toCome} still to come` : '') : `, ${st.pct}%`}` : '',
      ...(sam ? { isSam: true, ready: st.item.ready, ...readyBits(st.item.id), sub: 'Goal: ' + st.item.sub } : {}),
      ...nav(stopW, 1, 13, w => set({ stop: w })) };
  } else if (view === 'levels' && flat.length) {
    const i = flat.findIndex(x => x.key === S.progressSam), x = flat[i];
    if (x) { open = true;
      const plan = []; for (let w = C.weekNow; w <= 13; w++) { const k = C.pick(w, x.kind), on = k.id === x.id; plan.push({ on, off: !on, name: 'Week ' + w + (w === C.weekNow && !C.early ? ', this week' : ''), now: C.range(w) + (on ? '' : '. Now: ' + k.title), pick: () => { if (!on) C.choose(w, x.kind, x.id); } }); }
      d = { ...blank, when: x.group + (x.times ? ', ticked ' + (x.times === 1 ? 'once' : x.times + ' times') : ''), title: x.title, sub: x.sub, isPlan: true, plan, isOwn: x.own, drop: () => C.dropItem(x.kind, x.id), ...nav(i, 0, flat.length - 1, j => set({ progressSam: flat[j].key })) }; }
  } else if (view === 'levels' && line === 'numbers' && S.progressSam) {
    const i = T.lib.sam.findIndex(x => x.id === S.progressSam), x = T.lib.sam[i];
    if (x) {
      open = true;
      const k = T.weeks.findIndex((_, j) => (C.pick(j + 1, 'sam') || {}).id === x.id), inTerm = k >= 0;
      const where = i === samNow.index ? HERE : C.samDone(i) ? 'Ready' : samNow.next[0] && x.id === samNow.next[0].id ? 'Next' : 'Coming up';
      d = { ...blank, subject: C.by.numbers, when: `Level ${x.level}, lesson ${x.week}. ${where}`, title: x.title, sub: 'Goal: ' + x.sub, isSam: true, hasSteps: true, steps: [{ name: 'Do it', text: x.do }, { name: 'See it', text: x.see }, { name: 'Use it', text: x.use }], ready: x.ready, ...readyBits(x.id),
        hasJump: inTerm, jumpLabel: 'See week ' + (k + 1) + ' on the line', jump: openStop('numbers', k + 1),
        ...nav(i, 0, T.lib.sam.length - 1, j => set({ progressSam: T.lib.sam[j].id, progressLevel: T.lib.sam[j].level })) };
    }
  }

  return { here: HERE, initial: LETTER, isMap: view === 'map', isLists: view === 'levels', isLevels: view === 'levels' && line === 'numbers', isItems, isSkills: view === 'levels' && line === 'habit', groups, itemCols: line === 'bible' ? 3 : 2, skills: C.skillView(C.weekNow), mapBg: view === 'map' ? '#fff' : 'transparent', lvBg: view === 'levels' ? '#fff' : 'transparent',
    showMap: () => set({ progressView: 'map', stop: null, progressSam: '' }), showLevels: () => set({ progressView: 'levels', stop: null, progressSam: '', progressLevel: '' }),
    line, bandX: X(C.weekNow) - 33, head, lines, chips, path, color: C.by[line].color,
    levels: levelCards, levelName: lv.name, levelAbout: lv.about, levelCount: `${lv.done} of ${lv.total} ready, ${lv.pct}%`, lessons, rows, cols,
    open: open && !adding, d, canAdd, adding, a, addText: { bible: 'Add to Bible', stories: 'Add a book', outside: 'Add an idea', reading: 'Add words', hands: 'Add an idea', habit: 'Add a habit' }[line] || '', addLabel: 'Add to ' + C.by[line].name, openAdd: () => set({ sheet: { progressAdd: true }, progressSam: '', stop: null, addTitle: '', addSub: '' }) };
}
