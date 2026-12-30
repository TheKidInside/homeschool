// Shared logic: every number and every action. Pure: core(T, S, set) reads state S and changes it only through set().
// T.today = { w, d }: week 1 to 13, day 0 = Monday. Before the term d is -1; after it, week 13 day 7.
export function core(T, S, set) {
  const by = Object.fromEntries(T.subjects.map(s => [s.id, s])), rank = { enough: 0, time: 1, best: 2 };
  const DN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const START = Date.parse(S.start + 'T00:00:00Z'), early = T.today.d < 0, over = T.today.d > 6, dayNow = Math.max(0, Math.min(6, T.today.d));
  /** date of day d (0 = Monday) in week w */
  const date = (w, d) => { const x = new Date(START + ((w - 1) * 7 + d) * 864e5), m = x.getUTCMonth(), n = x.getUTCDate(); return { w, d, key: w + '-' + d, num: n, dow: DN[d], dow3: DN[d].slice(0, 3), month: MN[m], label: `${DN[d]} ${n} ${MN[m]}`, short: `${DN[d].slice(0, 3)} ${n} ${MN[m].slice(0, 3)}`, isToday: w === T.today.w && d === T.today.d, past: (w - T.today.w || d - T.today.d) < 0, future: (w - T.today.w || d - T.today.d) > 0 }; };
  const range = w => { const a = date(w, 0), b = date(w, 6); return a.month === b.month ? `${a.num} to ${b.num} ${b.month}` : `${a.num} ${a.month} to ${b.num} ${b.month}`; };
  const size = w => S.size[w] || 'enough', tiers = ['time', 'best'];
  /** a bigger week chosen part way through adds lessons from today on, so it can't create missed ones. S.since['3.time'] = first day those lessons belong to week 3 */
  const partWay = w => w === T.today.w && T.today.d > 0;
  /** the first day a size's lessons belong to week w, if that size were chosen now. Turned down and back up on the same day is a slip, so it goes back to how it was */
  const wouldStart = (w, t) => { const k = w + '.' + t; return partWay(w) && rank[t] > rank[size(w)] && !(S.since[k] !== undefined && S.since[k + 'Off'] === dayNow) ? dayNow : S.since[k] || 0; };
  const setSize = (w, z) => { const since = { ...S.since }, now = rank[size(w)]; if (partWay(w)) for (const t of tiers) { const k = w + '.' + t; if (rank[t] > now && rank[t] <= rank[z]) { since[k] = wouldStart(w, t); delete since[k + 'Off']; } else if (rank[t] <= now && rank[t] > rank[z]) { since[k] = since[k] || 0; since[k + 'Off'] = dayNow; } } set({ since, size: { ...S.size, [w]: z } }); };
  const fromDay = (w, z) => S.since[w + '.' + z] || 0;
  /** how many lessons a size has, or would add if chosen now */
  const adds = (w, z) => { const from = wouldStart(w, z); return all(w).filter(p => p.counted && p.size === z && p.d >= from).length; };
  /** the ready-made items of a kind plus the family's own */
  const own = kind => S.added[kind] || [], lib = kind => T.lib[kind].concat(own(kind));
  /** what is chosen for a week. kind: story verse song book nature word sam hand. sam can be null (week 13) */
  const pick = (w, kind) => { const own = kind === 'sam' ? (w < 13 ? T.lib.sam[Math.min(S.samFrom + w - 1, T.lib.sam.length - 1)].id : null) : T.weeks[w - 1][kind], id = S.picks[w + '.' + kind] || own; return id ? lib(kind).find(x => x.id === id) || T.lib[kind].find(x => x.id === own) || null : null; };
  /** a ticked lesson keeps what it was. S.kept['3-bible-0.story'] = the story read that day, written down when the week's choice changes */
  const kindsOf = { bible: ['story', 'verse', 'song'], stories: ['book'], outside: ['nature'], reading: ['word'], numbers: ['sam'], hands: ['hand'] };
  const itemOf = (w, id, kind) => { const k = S.ticks[id] && S.kept[id + '.' + kind]; return k && lib(kind).find(x => x.id === k) || pick(w, kind); };
  const keep = (w, kind) => { const k = pick(w, kind), o = {}; if (k) for (const [s, d, , sk, , , fixed] of T.slots) { const id = `${w}-${s}-${d}`, key = id + '.' + kind; if (S.ticks[id] && !S.kept[key] && kindsOf[s].includes(kind) && (s === 'bible' || s === 'numbers' || sk === kind && !fixed)) o[key] = k.id; } return o; };
  /** for a change that moves every week at once, such as another first maths lesson */
  const keepAll = kind => { const o = { ...S.kept }; for (let w = 1; w <= 13; w++) Object.assign(o, keep(w, kind)); return o; };
  const choose = (w, kind, id) => { const old = pick(w, kind), now = lib(kind).find(x => x.id === id); if (!old || !now || old.id === id) return; set({ picks: { ...S.picks, [w + '.' + kind]: id }, kept: { ...S.kept, ...keep(w, kind) }, undo: { text: `Week ${w} is now ${now.title}`, back: { picks: S.picks, kept: S.kept } } }); };
  const dayNo = (w, d) => (w - 1) * 7 + d, nowNo = dayNo(T.today.w, T.today.d), skillNo = Math.min(nowNo, 90);
  /** life skills, one piece per habit per day. A removed habit stays only where it was ticked or belonged before it was removed */
  const skillPieces = w => [0, 1, 2, 3, 4, 5, 6].flatMap(d => S.skills.map(k => { const id = `${w}-habit-${d}-${k.id}`, n = dayNo(w, d), done = !!S.ticks[id]; return done || (n >= k.from && (k.to === null || n < k.to)) ? { id, w, d, date: date(w, d), s: 'habit', subject: by.habit, kind: 'skill', skill: k.id, size: 'enough', who: S.who[id] || 'B', min: 'Every day', title: k.title, sub: 'Life skills', done, counted: false, inSize: true } : null; })).filter(Boolean);
  const skills = () => S.skills.filter(k => k.to === null);
  const addSkill = text => { const t = text.trim().replace(/\s+/g, ' ').slice(0, 40), old = S.skills.find(k => k.title.toLowerCase() === t.toLowerCase()); if (!t) return;
    set({ skillDraft: '', skillGone: null, skills: old ? S.skills.map(k => k === old ? { ...k, to: null } : k) : [...S.skills, { id: 'k' + (Math.max(2, ...S.skills.map(k => +(/^k(\d+)$/.exec(k.id) || [])[1] || 0)) + 1), title: t, from: skillNo, to: null }] }); };
  const removeSkill = id => set({ skillGone: id, skills: S.skills.map(k => k.id === id ? { ...k, to: skillNo } : k) });
  /** everything ui.js skillPanel() needs */
  const skillView = w => { const gone = S.skills.find(k => k.id === S.skillGone && k.to !== null), list = skills(); return { subject: by.habit, range: range(w), none: !list.length, draft: S.skillDraft, onDraft: e => set({ skillDraft: e.target.value }), onKey: e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(S.skillDraft); } }, add: () => addSkill(S.skillDraft),
    hasGone: !!gone, goneText: gone ? gone.title + ' removed' : '', undo: () => set({ skillGone: null, skills: S.skills.map(k => k === gone ? { ...k, to: null } : k) }),
    rows: list.map(k => ({ title: k.title, removeLabel: 'Remove ' + k.title, remove: () => removeSkill(k.id), days: [0, 1, 2, 3, 4, 5, 6].map(d => { const x = date(w, d), id = `${w}-habit-${d}-${k.id}`, done = !!S.ticks[id]; return { name: x.isToday ? 'Today' : x.dow3, weight: x.isToday ? 700 : 400, ink: x.isToday ? '#17181C' : '#5C5E68', done, notDone: !done, tick: () => toggle(id), tickLabel: `${done ? 'Untick' : 'Tick'} ${k.title}, ${x.label}` }; }) })) }; };
  /** every lesson of a week, whatever its size: {id,w,d,date,s,subject,kind,size,who,min,title,sub,done,counted,inSize} */
  const all = w => T.slots.map(([s, d, z, kind, who, min, ft, fs]) => { const id = `${w}-${s}-${d}`; let title = ft, sub = fs, item = null;
    if (s === 'numbers') { const m = itemOf(w, id, 'sam'); if (!m) return null; title = m.title; item = m.id; sub = { do: 'Do it, with objects', see: 'See it, with pictures', use: 'Use it, in real life' }[kind]; }
    else if (!ft) { const k = itemOf(w, id, kind); title = k.title; sub = k.sub; item = k.id; }
    return { id, w, d, date: date(w, d), s, subject: by[s], kind, item, note: S.notes[id] || '', size: z, who: S.who[id] || who, min, title, sub, done: !!S.ticks[id], counted: s !== 'habit', inSize: rank[z] <= rank[size(w)] && d >= fromDay(w, z) }; }).filter(Boolean).concat(skillPieces(w));
  /** the lessons that belong to the week at its chosen size, plus any extra that was ticked */
  const pieces = w => all(w).filter(p => p.inSize || p.done);
  const dayPieces = (w, d) => pieces(w).filter(p => p.d === d);
  const find = id => id ? all(+id.split('-')[0]).find(p => p.id === id) || null : null;
  const toggle = id => set({ ticks: { ...S.ticks, [id]: !S.ticks[id] }, ...(S.ticks[id] ? { kept: Object.fromEntries(Object.entries(S.kept).filter(([k]) => !k.startsWith(id + '.'))) } : {}) });
  const setNote = (id, text) => { const notes = { ...S.notes }; if (text) notes[id] = text.slice(0, 500); else delete notes[id]; set({ notes }); };
  const setWho = (id, who) => set({ who: { ...S.who, [id]: who } });
  /** {done, planned, left, pct}. Habit never counts as a lesson */
  const count = ps => { const c = ps.filter(p => p.counted), done = c.filter(p => p.done).length; return { done, planned: c.length, left: c.length - done, pct: c.length ? Math.round(done / c.length * 100) : 0 }; };
  const ofS = (ps, s) => s ? ps.filter(p => p.s === s) : ps;
  const weekStats = (w, s) => count(ofS(pieces(w), s));
  const soFarPieces = s => { const o = []; for (let w = 1; w <= T.today.w; w++) o.push(...pieces(w).filter(p => p.date.past || p.done)); return ofS(o, s).filter(p => p.counted); };
  /** all lessons dated before today, plus any that are ticked. Today's count once they are ticked, so a morning never starts behind */
  const soFar = s => count(soFarPieces(s));
  const newest = (a, b) => b.w - a.w || b.d - a.d;
  const lastDone = (n, s) => soFarPieces(s).filter(p => p.done).sort(newest).slice(0, n);
  /** before today and not ticked, newest first */
  const notTicked = s => soFarPieces(s).filter(p => !p.done && p.date.past).sort(newest);
  const comingUp = (n, s) => [T.today.w, T.today.w + 1].filter(w => w <= 13).flatMap(w => ofS(pieces(w), s)).filter(p => p.counted && !p.done && !p.date.past).sort((a, b) => newest(b, a)).slice(0, n);
  /** the lists on Progress. groups: [{name, items: [{key, kind, id, title, sub, weeks, times, done}]}]. done = ticked in a week, or ticked by hand in the list; verses = known by heart */
  const listKinds = { bible: ['story', 'verse', 'song'], stories: ['book'], outside: ['nature'], reading: ['word'], hands: ['hand'] };
  const lists = s => { const used = {}; for (let w = 1; w <= 13; w++) for (const kind of listKinds[s]) { const add = (id, n) => { const u = used[kind + ':' + id] = used[kind + ':' + id] || { weeks: [], times: 0 }; if (!u.weeks.includes(w)) u.weeks.push(w); u.times += n; }; add(pick(w, kind).id, 0); all(w).filter(p => p.done && p.s === s && (s === 'bible' || p.item)).forEach(p => add(itemOf(w, p.id, kind).id, 1)); }
    const words = ['Little words', 'Two letters, one sound', 'Two sounds together', 'Sentences and books'], wordGroup = i => words[i < 3 ? 0 : i < 7 ? 1 : i < 10 ? 2 : 3], names = { story: 'Bible stories', verse: 'Memory verses', song: 'Worship songs', hand: 'Hands' }, out = [];
    for (const kind of listKinds[s]) lib(kind).filter(x => !x.hidden || used[kind + ':' + x.id]).forEach((x, i) => { const key = kind + ':' + x.id, u = used[key] || { weeks: [], times: 0 }, name = x.group || names[kind] || (kind === 'word' ? wordGroup(i) : kind === 'book' ? (x.sub === 'Adarna House' ? 'Filipino books' : x.id === 'fav' ? 'He chooses' : 'English books') : x.sub);
      let g = out.find(y => y.name === name); if (!g) out.push(g = { name, items: [] }); g.items[x.own ? 'unshift' : 'push']({ own: !!x.own, key, kind, id: x.id, title: x.title, sub: kind === 'nature' || kind === 'hand' ? '' : x.sub, group: name, weeks: u.weeks, times: u.times, done: kind === 'verse' ? !!S.known[x.id] : S.tried[key] === undefined ? u.times > 0 : S.tried[key] }); });
    return out.sort((a, b) => (a.name === 'He chooses') - (b.name === 'He chooses')); };
  /** add an own item; the same name again returns the one that is there (and brings a removed one back) */
  const addItem = (s, { kind, group, title, sub }) => { const tidy = x => (x || '').trim().replace(/\s+/g, ' '), t = tidy(title).slice(0, 60), u = tidy(sub).slice(0, 200); if (!t || (kind === 'verse' && !u)) return null;
    const same = x => x.title.toLowerCase() === t.toLowerCase(), made = T.lib[kind].find(same), old = own(kind).find(same) || (made && kind === 'verse' && made.sub !== u && made.text !== u ? null : made), clear = { addTitle: '', addSub: '', sheet: null, stop: null };
    if (old) { set({ ...clear, progressSam: kind + ':' + old.id, added: { ...S.added, [kind]: own(kind).map(x => x === old ? { ...x, hidden: false, ...(u && kind !== 'nature' ? { sub: u, ...(kind === 'verse' ? { text: u } : {}) } : {}) } : x) } }); return old.id; }
    const id = 'own' + own(kind).length, item = { id, own: true, title: t, sub: kind === 'nature' ? group : u, ...(group ? { group } : {}), ...(kind === 'verse' ? { ref: t, text: u } : {}) };
    set({ ...clear, progressSam: kind + ':' + id, added: { ...S.added, [kind]: [...own(kind), item] } }); return id; };
  /** takes an own item off the list and out of this and later weeks; weeks gone by keep it */
  const dropItem = (kind, id) => set({ progressSam: '', kept: Object.assign({ ...S.kept }, ...T.weeks.map((_, i) => i + 1).filter(w => w >= T.today.w && pick(w, kind).id === id).map(w => keep(w, kind))), added: { ...S.added, [kind]: own(kind).map(x => x.id === id ? { ...x, hidden: true } : x) }, picks: Object.fromEntries(Object.entries(S.picks).filter(([k, v]) => !(v === id && k.endsWith('.' + kind) && parseInt(k) >= T.today.w))) });
  const setTried = it => it.kind === 'verse' ? setKnown(it.id) : set({ tried: { ...S.tried, [it.key]: !it.done } });
  /** S.A.M: index into T.lib.sam. A lesson is finished when "ready" is ticked; all before the one he started on count as finished */
  const samDone = i => i < S.samFrom || !!S.ready[T.lib.sam[i].id];
  const setReady = id => set({ ready: { ...S.ready, [id]: !S.ready[id] } });
  const setKnown = id => set({ known: { ...S.known, [id]: !S.known[id] } });
  const samLevel = lv => { const xs = T.lib.sam.map((x, i) => ({ ...x, i, done: samDone(i) })).filter(x => x.level === lv), done = xs.filter(x => x.done).length; return { ...T.levels.find(l => l.id === lv), done, total: xs.length, pct: Math.round(done / xs.length * 100), lessons: xs }; };
  /** now = the lesson chosen for this week (first one not ready if it is a rest week); next = the lessons after it that are not ready yet */
  const sam = () => { const m = pick(T.today.w, 'sam'), i = m ? T.lib.sam.findIndex(x => x.id === m.id) : T.lib.sam.findIndex((x, k) => !samDone(k)), now = T.lib.sam[i] || null; return { index: i, now, next: T.lib.sam.filter((x, k) => k > i && !samDone(k)).slice(0, 3), level: samLevel(now ? now.level : '1') }; };
  /** 13 stops of one line: {w, title, sub, state: 'past'|'now'|'next', done, planned, pct, range, pieces} */
  const kindOf = { bible: 'story', stories: 'book', outside: 'nature', reading: 'word', numbers: 'sam', hands: 'hand' };
  const stops = s => T.weeks.map((_, i) => { const w = i + 1, k = s === 'habit' ? null : pick(w, kindOf[s]), ps = ofS(pieces(w), s), c = count(ps.map(p => ({ ...p, counted: true }))); return { w, item: k, title: s === 'habit' ? (w > T.today.w ? 'Every day' : `${c.done} of ${c.planned} ticked`) : k ? k.title : 'Rest', sub: s === 'habit' ? skills().map(x => x.title).join(', ') : k ? k.sub : 'No maths this week', state: w < T.today.w ? 'past' : w === T.today.w ? 'now' : 'next', range: range(w), pieces: ps, ...c }; });
  /** what goes with him into a new term: his own lists, verses, habits and everything done so far. This term is put away whole in past */
  const nextTerm = ({ child, start, samFrom }, blank) => { const tried = { ...S.tried }; for (const s in listKinds) for (const g of lists(s)) for (const x of g.items) if (x.done && x.kind !== 'verse') tried[x.key] = true;
    const { past, ...term } = Object.fromEntries(Object.keys(blank).map(k => [k, S[k]])); return { ...blank, child, start, samFrom, tried, added: S.added, known: S.known, ready: S.ready, skills: skills().map(k => ({ ...k, from: 0 })), past: [...past, term] }; };
  /** go(tab, patch): move to another tab. openDay opens the Day tab on a date, openLesson on one lesson */
  const firstOf = (w, d) => { const ls = dayPieces(w, d).filter(p => p.counted); return (ls.find(p => !p.done) || ls[0] || { id: 'skills' }).id; };
  /** tapping the Day tab always lands on today */
  const home = () => { const k = T.today.w + '-' + dayNow; return S.day === k && S.week === T.today.w ? {} : { week: T.today.w, day: k, sel: firstOf(T.today.w, dayNow) }; };
  const go = (tab, patch) => set({ tab, sheet: null, stop: null, progressSam: '', ...(patch || (tab === 'day' ? home() : tab === 'week' ? { week: T.today.w } : {})) });
  const openDay = (w, d) => go('day', { week: w, day: w + '-' + d, sel: firstOf(w, d) });
  const openLesson = id => { const p = find(id); go('day', { week: p.w, day: p.w + '-' + p.d, sel: id, sheet: 'day' }); };
  const openLine = (line, w) => go('progress', { line, stop: w || T.today.w });
  return { by, date, range, size, setSize, adds, pick, itemOf, keepAll, setNote, nextTerm, choose, all, pieces, skills, addSkill, removeSkill, skillView, dayPieces, find, toggle, setWho, count, weekStats, soFar, lastDone, notTicked, comingUp, lib, lists, addItem, dropItem, setTried, samDone, setReady, setKnown, samLevel, sam, kindOf, stops, go, openDay, openLesson, openLine, firstOf, early, over, dayNow, child: S.child || 'He', today: date(T.today.w, dayNow), weekNow: T.today.w };
}
