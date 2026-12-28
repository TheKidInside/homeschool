// A small template engine. Markup is plain HTML with {{ holes }}, <sc-for list as>, <sc-if value>.
// Values always go in as text or attributes, never as HTML, so nothing a parent types can become markup.
// It updates the page in place, so typing, focus and scrolling survive a change.
const HOLE = /\{\{\s*([\w$.]+)\s*\}\}/g, ONE = /^\s*\{\{\s*([\w$.]+)\s*\}\}\s*$/;
const EVENTS = { onclick: 'click', onchange: 'input', onkeydown: 'keydown' }, SVG = 'http://www.w3.org/2000/svg';
const get = (path, scope) => { let v = scope; for (const k of path.split('.')) { if (v == null) return undefined; v = v[k]; } return v; };
const text = (parts, scope) => parts.map((p, i) => { if (i % 2 === 0) return p; const v = get(p, scope); return v == null ? '' : String(v); }).join('');
const parts = s => s.split(HOLE);

function compile(node) {
  if (node.nodeType === 3) return node.data.trim() || /[^\s\n]/.test(node.data) || (node.data === ' ') ? { text: parts(node.data) } : null;
  if (node.nodeType !== 1) return null;
  const kids = [...node.childNodes].map(compile).filter(Boolean), tag = node.localName;
  if (tag === 'sc-for') return { each: ONE.exec(node.getAttribute('list'))[1], as: node.getAttribute('as'), kids };
  if (tag === 'sc-if') return { when: ONE.exec(node.getAttribute('value'))[1], kids };
  const t = { tag, svg: node.namespaceURI === SVG, attrs: [], events: [], kids };
  for (const a of node.attributes) { const one = ONE.exec(a.value), ev = EVENTS[a.name.toLowerCase()];
    if (ev) t.events.push([ev, one[1]]); else t.attrs.push([a.name, one && one[1], one ? null : parts(a.value)]); }
  return t;
}
export function template(html) { const el = document.createElement('template'); el.innerHTML = html.replace(/ d="\{\{/g, ' data-d="{{'); return [...el.content.childNodes].map(compile).filter(Boolean); }

function flat(tpls, scope, out) {
  for (const t of tpls) {
    if (t.each) (get(t.each, scope) || []).forEach((x, i) => flat(t.kids, { ...scope, [t.as]: x, $index: i }, out));
    else if (t.when) { if (get(t.when, scope)) flat(t.kids, scope, out); }
    else out.push([t, scope]);
  }
  return out;
}
function make(t) {
  if (t.text) { const n = document.createTextNode(''); n._t = t; return n; }
  const n = t.svg ? document.createElementNS(SVG, t.tag) : document.createElement(t.tag); n._t = t; n._a = {}; n._h = {};
  for (const [ev] of t.events) n.addEventListener(ev, e => { const f = n._h[ev]; if (typeof f === 'function') f(e); });
  return n;
}
function fill(n, t, scope) {
  if (t.text) { const s = text(t.text, scope); if (n.data !== s) n.data = s; return; }
  for (const [ev, path] of t.events) n._h[ev] = get(path, scope);
  for (let [name, path, ps] of t.attrs) {
    if (name === 'data-d') name = 'd';
    let v = path ? get(path, scope) : text(ps, scope);
    if (name === 'value') { v = v == null ? '' : String(v); if (n.value !== v) n.value = v; continue; }
    if (name === 'selected') n.selected = !!v; // the attribute alone is ignored once someone has used the list
    if (typeof v === 'boolean' && !name.startsWith('aria-')) v = v ? '' : null;
    v = v == null ? null : String(v);
    if (n._a[name] === v) continue; n._a[name] = v;
    if (v === null) n.removeAttribute(name); else n.setAttribute(name, v);
  }
  patch(n, t.kids, scope);
}
export function patch(parent, tpls, scope) {
  const want = flat(tpls, scope, []); let at = parent.firstChild;
  for (const [t, s] of want) {
    if (!at || at._t !== t) {
      let found = at; while (found && found._t !== t) found = found.nextSibling;
      if (found && !want.some(([x]) => x === at._t)) { while (at !== found) { const next = at.nextSibling; at.remove(); at = next; } }
      else { const n = make(t); parent.insertBefore(n, at); at = n; }
    }
    fill(at, t, s); at = at.nextSibling;
  }
  while (at) { const next = at.nextSibling; at.remove(); at = next; }
}
