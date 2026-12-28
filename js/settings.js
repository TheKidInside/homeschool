// First open and Settings: the same short form. Backup lives here too.
import { C as K, ic, I } from './ui.js';
import { isMonday } from './store.js';
const field = `width:100%;height:52px;box-sizing:border-box;padding:0 16px;border:1px solid #8A8C96;border-radius:12px;background:#fff;color:${K.ink};font-family:inherit;font-size:17px`;
const lab = 'display:block;margin:20px 0 6px;font-size:16px;line-height:20px;font-weight:600', hint = `margin:6px 0 0;font-size:14px;line-height:20px;color:${K.soft}`;
const big = `width:100%;min-height:52px;border-radius:14px;font-size:17px;font-weight:700;cursor:pointer`;
export const html = `<div style="position:absolute;inset:0;z-index:5;background:${K.ground};display:flex;flex-direction:column"><div data-scroll style="flex:1;min-height:0;overflow-y:auto"><div role="dialog" aria-label="{{ setup.title }}" style="max-width:480px;margin:0 auto;padding:24px 20px 40px">
<div style="display:flex;align-items:center;justify-content:space-between;gap:12px"><h1 style="margin:0;font-size:28px;line-height:34px;font-weight:700">{{ setup.title }}</h1><sc-if value="{{ setup.old }}"><button type="button" onClick="{{ setup.close }}" aria-label="Close" style="width:44px;height:44px;border:0;border-radius:50%;background:${K.fill};color:${K.ink};display:grid;place-items:center;cursor:pointer">${ic(I.close, 20)}</button></sc-if></div>
<sc-if value="{{ setup.isNew }}"><p style="margin:8px 0 0;font-size:17px;line-height:24px;color:${K.soft}">Three questions, then your 13 weeks are ready. You can change these later.</p></sc-if>
<label for="set-child" style="${lab}">Your child's first name (optional)</label><input id="set-child" type="text" autocomplete="off" maxlength="30" value="{{ setup.child }}" onChange="{{ setup.onChild }}" style="${field}"><p style="${hint}">Kept on this device only.</p>
<label for="set-start" style="${lab}">First Monday of the term</label><input id="set-start" type="date" value="{{ setup.start }}" onChange="{{ setup.onStart }}" style="${field};-webkit-appearance:none;appearance:none"><sc-if value="{{ setup.badStart }}"><p role="alert" style="${hint};color:${K.ink};font-weight:600">Please choose a Monday.</p></sc-if>
<label for="set-sam" style="${lab}">Maths lesson for week 1</label><select id="set-sam" onChange="{{ setup.onSam }}" style="${field}"><sc-for list="{{ setup.lessons }}" as="o"><option value="{{ o.v }}" selected="{{ o.on }}">{{ o.name }}</option></sc-for></select><p style="${hint}">Lessons before this one count as done.</p>
<button type="button" onClick="{{ setup.save }}" style="${big};margin-top:24px;border:0;background:${K.ink};color:#fff">{{ setup.saveText }}</button>
<div style="margin-top:32px;padding-top:20px;border-top:1px solid ${K.line}"><h2 style="margin:0;font-size:20px;line-height:26px;font-weight:700">{{ setup.moveTitle }}</h2><p style="${hint};font-size:15px">{{ setup.moveText }}</p>
<sc-if value="{{ setup.old }}"><button type="button" onClick="{{ setup.send }}" style="${big};margin-top:12px;border:2px solid ${K.ink};background:#fff;color:${K.ink}">Save a copy</button></sc-if>
<label style="${big};margin-top:12px;box-sizing:border-box;border:2px solid ${K.ink};background:#fff;color:${K.ink};display:flex;align-items:center;justify-content:center;position:relative">Open a copy<input type="file" accept=".json,application/json" aria-label="Open a copy" onChange="{{ setup.open }}" style="position:absolute;inset:0;opacity:0;font-size:16px;width:100%;height:100%;cursor:pointer"></label>
<sc-if value="{{ setup.hasFile }}"><div role="alert" style="margin-top:12px;padding:16px;border-radius:16px;background:#fff"><p style="margin:0;font-size:16px;line-height:22px;font-weight:600">{{ setup.fileText }}</p><div style="display:flex;gap:8px;margin-top:12px"><button type="button" onClick="{{ setup.useFile }}" style="flex:1;height:48px;border:0;border-radius:12px;background:${K.ink};color:#fff;font-size:16px;font-weight:600;cursor:pointer">Replace</button><button type="button" onClick="{{ setup.dropFile }}" style="flex:1;height:48px;border:0;border-radius:12px;background:${K.fill};color:${K.ink};font-size:16px;font-weight:600;cursor:pointer">Keep mine</button></div></div></sc-if>
<sc-if value="{{ setup.hasUndo }}"><button type="button" onClick="{{ setup.undo }}" style="${big};margin-top:12px;border:0;background:${K.fill};color:${K.ink}">Go back to what was here before</button></sc-if></div>
<p style="${hint};margin-top:32px">Maths lessons are written for this app and aren't S.A.M's own material. Verses are from the NIV.</p>
</div></div></div>`;

export function vals(S, T, act) {
  const f = S.form || {}, isNew = !S.start, lv = id => id === '1' ? 'Level 1' : id, start = f.start ?? S.start;
  const put = patch => act.set({ form: { ...f, ...patch } });
  return { isNew, old: !isNew, title: isNew ? 'Set up your homeschool' : 'Settings', child: f.child ?? S.child, start, badStart: !isMonday(start), saveText: isNew ? 'Start' : 'Save changes',
    onChild: e => put({ child: e.target.value }), onStart: e => put({ start: e.target.value }), onSam: e => put({ samFrom: +e.target.value }),
    lessons: T.lib.sam.map((x, i) => ({ v: i, on: i === (f.samFrom ?? S.samFrom), name: `${lv(x.level)}, lesson ${x.week}: ${x.title}` })),
    save: () => { if (isMonday(start)) act.apply({ child: (f.child ?? S.child).trim(), start, samFrom: f.samFrom ?? S.samFrom }); }, close: () => act.set({ settings: false, form: null, file: null }),
    moveTitle: isNew ? 'Already using it on another device?' : 'Copy to another device', moveText: isNew ? 'Open the copy you saved there.' : 'Each device keeps its own ticks. Save a copy here, send the file, then choose "Open a copy" on the other device. It is also your backup.',
    send: act.send, open: e => { const file = e.target.files[0]; e.target.value = ''; if (file) act.open(file); },
    hasFile: !!S.file, fileText: S.file ? S.file.text : '', useFile: act.useFile, dropFile: () => act.set({ file: null }), hasUndo: act.hasUndo(), undo: act.undo };
}
