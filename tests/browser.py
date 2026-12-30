"""Real-browser checks with the clock fixed. python tests/browser.py <part> [url]
parts: ipad phone states record copies update sizes safari  (each is independent; tests/run.sh runs them side by side)"""
import sys, re, json, pathlib, datetime, subprocess, threading, http.server, functools
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parents[1]; SHOTS = R/'tests'/'shots'; SHOTS.mkdir(exist_ok=True)
part = sys.argv[1]; bad = 0
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.webmanifest': 'application/manifest+json'}
    def log_message(self, *a): pass
    def handle_error(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(R))); srv.handle_error = lambda *a: None
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = sys.argv[2] if len(sys.argv) > 2 else f'http://localhost:{srv.server_port}/'
FIX = subprocess.run(['node', '--input-type=module', '-e', "import {saved} from './tests/fixture.js'; process.stdout.write(JSON.stringify(saved))"], cwd=R, capture_output=True, text=True, check=True).stdout
JS = r"""([W,H])=>{const out=[],root=document.querySelector('.shell'),seen=e=>{const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'};
const lum=c=>{const v=c.map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]},rgb=s=>(s.match(/[\d.]+/g)||[]).map(Number);
const rr=root.getBoundingClientRect(); if(Math.abs(rr.width-W)>1||Math.abs(rr.height-H)>1) out.push(`root is ${rr.width}x${rr.height}, want ${W}x${H}`);
for(const e of root.querySelectorAll('*')){ if(!seen(e)||e.closest('svg')&&e.tagName!=='svg') continue; const r=e.getBoundingClientRect(),own=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()),t=(e.textContent||'').trim().replace(/\s+/g,' ').slice(0,40);
 const deco=e.closest('[data-bleed]'), scroller=e.parentElement.closest('[data-scroll]');
 if(own&&!deco&&!scroller&&(r.right>W+1||r.bottom>H+1||r.left<-1||r.top<-1)) out.push(`outside the frame: "${t}"`);
 if(own&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'&&!e.hasAttribute('data-scroll')) out.push(`text wider than its box: "${t}"`);
 const s=getComputedStyle(e); if(s.overflow!=='visible'&&!e.hasAttribute('data-scroll')&&!deco&&e!==root&&e.tagName!=='svg'&&(e.scrollHeight>e.clientHeight+2||e.scrollWidth>e.clientWidth+2)) out.push(`content clipped in: "${t}"`);
 if(e===root||!own&&e.tagName!=='BUTTON'&&e.tagName!=='A') continue;
 if(own){const fs=parseFloat(s.fontSize); if(fs<13) out.push(`text ${fs}px: "${t}"`); let b=e,bg=null; while(b&&b!==document.body){const bs=getComputedStyle(b); if(bs.backgroundImage!=='none'){bg='img';break} const c=rgb(bs.backgroundColor); if(c.length===3||c[3]>=.95){bg=c;break} b=b.parentElement}
  bg=bg||[255,255,255]; if(bg!=='img'&&!e.closest('[data-onart]')){const a=lum(rgb(s.color).slice(0,3)),z=lum(bg.slice(0,3)),k=(Math.max(a,z)+.05)/(Math.min(a,z)+.05),big=fs>=24||fs>=18.6&&+s.fontWeight>=700; if(k<(big?3:4.5)) out.push(`contrast ${k.toFixed(1)}: "${t}"`)}}
 if((e.tagName==='BUTTON'||e.tagName==='A')&&(r.height<43||r.width<43)&&s.display!=='inline') out.push(`tap target ${r.width|0}x${r.height|0}: "${t||e.getAttribute('aria-label')}"`)}
const seenR=[...root.querySelectorAll('button,a')].map(e=>[e,e.getBoundingClientRect()]);
return [...new Set(out)]}"""
def ok(n, v, got=''):
    global bad; bad += (not v); print('  ok  ' if v else '  FAIL', n, '' if v else str(got)[:400].replace('\n', ' | ').encode('ascii', 'replace').decode())
def wait(pg): pg.wait_for_selector('.shell'); pg.wait_for_timeout(150)
def until(pg, js):   # wait_for_function needs eval, which the app's security policy forbids
    for _ in range(80):
        try:
            if pg.evaluate(js): return
        except Exception: pass   # the page is reloading
        pg.wait_for_timeout(100)
    raise TimeoutError(js)
def T(pg): return pg.inner_text('.shell')
def tap(pg, s): pg.locator(s).first.click(timeout=4000); pg.wait_for_timeout(120)
def nav(pg, n): tap(pg, f'nav[aria-label=Main] button:has-text("{n}")')
def look(pg, name, scaled=False):
    vp = pg.viewport_size; f = pg.evaluate(JS, [vp['width'], vp['height']]) if not scaled else []
    t = T(pg)
    if '{{' in t or 'undefined' in t or 'NaN' in t or '\u2014' in t: f.append('raw hole, undefined, NaN or em dash')
    pg.screenshot(path=str(SHOTS/f'{name}.png')); ok(f'{name} looks clean', not f, f)
with sync_playwright() as p:
    b = (p.webkit if part == 'safari' else p.chromium).launch()
    def new(w, h, now=(2027, 1, 20, 9), data=FIX, touch=False, ctx=None):
        c = ctx or b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, service_workers='block', accept_downloads=True); pg = c.new_page(); pg.errs = []
        pg.on('pageerror', lambda e: pg.errs.append(str(e)[:200])); pg.on('console', lambda m: pg.errs.append(m.text[:200]) if m.type == 'error' else None)
        pg.outside = []; pg.on('request', lambda r: pg.outside.append(r.url) if not r.url.startswith((URL, 'blob:', 'data:')) else None)
        pg.clock.install(time=datetime.datetime(*now)); pg.goto(URL)
        if data: pg.evaluate("d => localStorage.setItem('homeschool.v1', d)", data); pg.reload()
        wait(pg); return pg
    def end(pg, n): ok(f'{n}: no errors, nothing fetched from outside', not pg.errs and not pg.outside, pg.errs + pg.outside); pg.context.close()
    if part in ('ipad', 'phone', 'safari'):
        for ph in {'ipad': [False], 'phone': [True], 'safari': [False, True]}[part]:
            w, h = (390, 844) if ph else (1180, 820); tag = part + ('-phone' if ph and part == 'safari' else ''); print(tag)
            pg = new(w, h, touch=ph)
            for n in ['Day', 'Week', 'Dashboard', 'Progress']: nav(pg, n); look(pg, f'{tag}-{n.lower()}')
            nav(pg, 'Day'); tap(pg, '[data-page] button[aria-pressed=false][aria-label*="Bahay Kubo"]'); nav(pg, 'Dashboard'); ok('tick on Day moves the Dashboard', '40 of 49' in T(pg), T(pg))
            pg.reload(); wait(pg); nav(pg, 'Dashboard'); ok('still ticked after closing and opening', '40 of 49' in T(pg), T(pg)); nav(pg, 'Week'); ok('Week agrees', '9 of 25' in T(pg), T(pg))
            tap(pg, '[data-page] button:has-text("Rise and Shine")'); tap(pg, '[data-page] button:has-text("Deep and Wide")'); pg.reload(); wait(pg); nav(pg, 'Week'); ok('chosen song is saved', 'Deep and Wide' in T(pg), T(pg))
            nav(pg, 'Progress'); ok('he is on the map', 'Sample is here' in T(pg) or 'This week' in T(pg), T(pg)); tap(pg, '[data-page] button:has-text("Lists")'); tap(pg, "[data-page] button:has-text('Outside')"); look(pg, f'{tag}-lists'); tap(pg, "[aria-label='Add to Outside']")
            pg.locator('#add-title').click(); pg.keyboard.type('Fly a kite', delay=15); ok('typing keeps its place', pg.input_value('#add-title') == 'Fly a kite' and pg.evaluate("document.activeElement.id") == 'add-title', pg.input_value('#add-title')); tap(pg, "[role=dialog] button:has-text('Weather and sky')"); look(pg, f'{tag}-add'); tap(pg, 'text=Add to the list')
            pg.reload(); wait(pg); nav(pg, 'Progress'); tap(pg, '[data-page] button:has-text("Lists")'); tap(pg, "[data-page] button:has-text('Outside')"); ok('own idea is saved', 'Fly a kite' in T(pg), T(pg))
            nav(pg, 'Dashboard'); tap(pg, '[aria-label=Settings]'); look(pg, f'{tag}-settings'); pg.fill('#set-child', "<b>O'Test</b>"); tap(pg, 'text=Save changes'); ok('a name is only ever text', pg.evaluate("document.querySelectorAll('.shell b').length") == 0 and (ph or "<b>O'Test</b>'s homeschool" in T(pg)), T(pg))
            end(pg, tag)
    if part == 'states':
        print('first open, before and after the term')
        for ph in (False, True):
            s = '-phone' if ph else ''; w, h = (390, 844) if ph else (1180, 820); early = (2026, 12, 28, 9)
            pg = new(w, h, early, None, ph); look(pg, 'first-open' + s, not ph); ok('offers Monday 4 January', pg.input_value('#set-start') == '2027-01-04'); pg.fill('#set-start', '2027-01-05'); tap(pg, '.shell button:has-text("Start")'); ok('only a Monday', 'Please choose a Monday' in T(pg), T(pg))
            pg.fill('#set-start', '2027-01-04'); pg.fill('#set-child', 'Sample'); pg.select_option('#set-sam', '18'); pg.wait_for_timeout(100); tap(pg, '.shell button:has-text("Start")'); ok('opens on the week, S.A.M from the chosen lesson', 'Count to 15' in T(pg), T(pg)); look(pg, 'early-week' + s)
            for n in ['Day', 'Dashboard', 'Progress']: nav(pg, n); look(pg, f'early-{n.lower()}{s}')
            nav(pg, 'Dashboard'); ok('says when it starts', 'Starts Monday 4 January' in T(pg), T(pg)); pg.reload(); wait(pg); ok('set-up is asked once', 'Set up' not in T(pg)); end(pg, 'early' + s)
            for wk in (6, 9, 12):
                pg = new(w, h, datetime.datetime(2027, 1, 6 + 0, 9).__add__(datetime.timedelta(weeks=wk - 1)).timetuple()[:4], FIX, ph)
                for n in ['Day', 'Week', 'Progress', 'Dashboard']: nav(pg, n); look(pg, f'week{wk}-{n.lower()}{s}')
                r = pg.evaluate("w => { const e = [...document.querySelectorAll('[data-end] button')].at(-1), b = e.getBoundingClientRect(), p = e.parentElement.getBoundingClientRect(); return e.innerText.includes('Week ' + w) && b.left >= p.left - 1 && b.right <= p.right + 1 }", wk); ok(f'week {wk} shows in the chart', r)
                if ph: nav(pg, 'Progress'); y = pg.locator('[data-here]').bounding_box(); ok(f'the line opens on week {wk}', 150 < y['y'] < 600, y); tap(pg, '[data-page] button:has-text("Bible")'); y = pg.locator('[data-here]').bounding_box(); ok('and so does another line', 150 < y['y'] < 600, y)
                end(pg, f'week {wk}{s}')
            pg = new(w, h, (2027, 4, 20, 9), FIX, ph)
            for n in ['Day', 'Week', 'Dashboard', 'Progress']: nav(pg, n); look(pg, f'after-{n.lower()}{s}')
            end(pg, 'after' + s)
    if part == 'record':
        print('records, percentages, notes, new term')
        for ph in (False, True):
            s = '-phone' if ph else ''; w, h = (390, 844) if ph else (1180, 820); pg = new(w, h, touch=ph); D = '[data-page] '
            nav(pg, 'Week'); tap(pg, D+'button:has-text("Noah and the big boat")'); tap(pg, '[role=dialog] button:has-text("Jonah and the big fish")'); ok('offers undo', 'Week 3 is now Jonah and the big fish' in T(pg), T(pg)); look(pg, 'undo'+s); ok('undo is read out', pg.locator('[role=status][data-undo]').count() == 1); pg.locator('[data-undo] button').focus(); pg.clock.run_for(9000); ok('undo waits while in use', 'is now' in T(pg)); pg.evaluate('document.activeElement.blur()')
            nav(pg, 'Dashboard'); t = T(pg); ok('ticked story keeps its name', 'Noah and the big boat\nBible \u00b7 Today' in t and 'Jonah' not in t.split('Last ticked')[1].split('S.A.M')[0], t); ok('undo goes with the page', 'is now' not in t)
            nav(pg, 'Week'); tap(pg, D+'button:has-text("Bahay Kubo")'); tap(pg, '[role=dialog] button:has-text("Kakanin")'); tap(pg, 'button:has-text("Undo")'); ok('undo works', 'Bahay Kubo' in T(pg) and 'Kakanin' not in T(pg), T(pg)); tap(pg, D+'button:has-text("Bahay Kubo")'); tap(pg, '[role=dialog] button:has-text("Kakanin")'); pg.clock.run_for(9000); pg.wait_for_timeout(100); ok('and leaves by itself', 'is now' not in T(pg), T(pg))
            nav(pg, 'Day'); tap(pg, D+'button[aria-label*="Noah and the big boat"]:not([aria-pressed])'); pg.locator('#day-note').click(); pg.keyboard.type('He asked where the fish slept', delay=5); ok('note keeps its place', pg.input_value('#day-note') == 'He asked where the fish slept'); look(pg, 'note'+s); pg.reload(); wait(pg)
            nav(pg, 'Progress'); tap(pg, D+'button:has-text("Bible")'); tap(pg, D+'button[aria-label^="Week 3:"]' if ph else D+'button[aria-label^="Bible, week 3"]'); ok('note is on Progress, old name beside the new', 'where the fish slept' in T(pg), T(pg)); look(pg, 'note-progress'+s); end(pg, 'record'+s)
            for now, tag in (((2027, 1, 4, 7), 'first-morning'), ((2027, 1, 3, 9), 'day-before')):
                pg = new(w, h, now, touch=ph, data=json.dumps({**json.loads(FIX), 'ticks': {}, 'ready': {}, 'known': {}})); nav(pg, 'Dashboard'); t = T(pg); ok(tag+': no 0%', '0%' not in t and ('3\nlessons today' in t if tag[0] == 'f' else '1\nday until you start' in t), t); look(pg, tag+s); end(pg, tag+s)
            pg = new(w, h, (2027, 4, 6, 9), touch=ph); nav(pg, 'Dashboard'); tap(pg, 'button:has-text("Start a new term")'); ok('new term offers the Monday after and the next maths', pg.input_value('#set-start') == '2027-04-05' and 'Break apart 8 and 9' in pg.evaluate("document.querySelector('#set-sam').selectedOptions[0].text"), T(pg)); look(pg, 'new-term'+s)
            pg.fill('#set-start', '2027-03-29'); tap(pg, 'button:has-text("Start the new term")'); ok('not inside the old term', 'after the last term' in T(pg), T(pg)); pg.fill('#set-start', '2027-04-05'); tap(pg, 'button:has-text("Start the new term")'); ok('week 1 is fresh', '0 of 13 ticked' in T(pg), T(pg)); nav(pg, 'Day'); ok('today is Tuesday of week 1', 'Tuesday 6 April' in T(pg) and '3/3' not in T(pg), T(pg))
            r = pg.evaluate("JSON.parse(localStorage.getItem('homeschool.v1'))"); ok('old term is saved', len(r['past']) == 1 and len(r['past'][0]['ticks']) > 39 and not r['ticks'], r); nav(pg, 'Dashboard'); tap(pg, '[aria-label=Settings]'); tap(pg, 'text=Go back to what was here'); tap(pg, '[aria-label=Close]'); nav(pg, 'Dashboard'); ok('can go back to the old term', 'The term is finished' in T(pg), T(pg)); end(pg, 'new term'+s)
        pg = new(320, 568); nav(pg, 'Week'); ok('week sizes fit a small phone', pg.evaluate("[...document.querySelectorAll('[aria-label=\"Week size\"] button')].every(b => b.scrollHeight <= b.clientHeight + 1 && b.scrollWidth <= b.clientWidth + 1)")); end(pg, 'small')
    if part == 'copies':
        print('copies, two tabs, midnight, full, offline')
        # a copy moves to a second device
        A = new(1180, 820); tap(A, '[aria-label=Settings]')
        with A.expect_download() as d: tap(A, 'button:has-text("Save a copy")')
        f = SHOTS/'copy.json'; d.value.save_as(f); B = new(390, 844, data=None, touch=True); B.set_input_files('input[type=file]', str(f)); B.wait_for_timeout(300); nav(B, 'Dashboard'); ok('copy opens on another device', '39 of 48' in T(B), T(B))
        tap(B, '[aria-label=Settings]'); (SHOTS/'bad.json').write_text('{"a":1}'); B.set_input_files('input[type=file]', str(SHOTS/'bad.json')); B.wait_for_timeout(200); ok('wrong file changes nothing', 'Nothing was changed' in T(B), T(B)); tap(B, 'text=OK')
        B.set_input_files('input[type=file]', str(f)); B.wait_for_timeout(200); ok('asks before replacing', 'Replace what is on this device' in T(B), T(B)); tap(B, '[role=alert] button:has-text("Replace")'); ok('can go back', 'Go back to what was here' in T(B), T(B)); tap(B, 'text=Go back to what was here'); B.set_input_files('input[type=file]', str(f)); B.wait_for_timeout(200); tap(B, '[role=alert] button:has-text("Replace")'); ok('focus is in the panel, not behind it', B.evaluate("document.querySelector('nav').inert && document.querySelector('[role=dialog]').contains(document.activeElement)")); tap(B, '[aria-label=Close]'); nav(B, 'Day'); tap(B, '[data-page] button[aria-pressed=false][aria-label*="Bahay Kubo"]'); nav(B, 'Dashboard'); tap(B, '[aria-label=Settings]'); ok('no going back over later ticks', 'Go back to what was here' not in T(B), T(B)); B.select_option('#set-sam', '5'); B.set_input_files('input[type=file]', str(f)); B.wait_for_timeout(200); tap(B, '[role=alert] button:has-text("Replace")'); ok('maths list shows what is saved', B.input_value('#set-sam') == '18', B.input_value('#set-sam')); end(B, 'copy')
        P = A.context.new_page(); P.clock.install(time=datetime.datetime(2027, 1, 20, 9)); P.goto(URL); wait(P); tap(P, '[data-page] button[aria-pressed=false][aria-label*="Bahay Kubo"]'); A.wait_for_timeout(200); A.keyboard.press('Escape'); nav(A, 'Dashboard'); ok('a second tab stays in step', '40 of 49' in T(A), T(A)); end(A, 'two tabs')
        # midnight
        M = new(1180, 820, (2027, 1, 20, 23, 58)); M.clock.run_for(4 * 60 * 1000); M.wait_for_timeout(200); ok('moves to the new day at midnight', 'Thursday 21 January' in T(M), T(M)); end(M, 'midnight')
        # full disk
        F = new(1180, 820); F.evaluate("() => { Storage.prototype.setItem = () => { throw new Error('full') } }"); tap(F, '[data-page] button[aria-pressed=false][aria-label*="Bahay Kubo"]'); ok('says when it cannot save', 'could not save' in T(F), T(F)); end(F, 'full')
        # offline
        c = b.new_context(viewport={'width': 1180, 'height': 820}); O = c.new_page(); O.goto(URL); O.evaluate("navigator.serviceWorker.ready"); O.evaluate("d => localStorage.setItem('homeschool.v1', d)", FIX); until(O, "!!navigator.serviceWorker.controller"); I = c.new_page(); I.goto(URL + 'icons/icon-192.png'); I.close(); c.set_offline(True); srv_ok = O.reload(); wait(O); nav(O, 'Week'); ok('opens and works with no internet', 'S.A.M maths' in T(O), T(O)); c.close()
    if part == 'update':
        print('a new version reaches a device that has the old one')
        import shutil, tempfile
        d = pathlib.Path(tempfile.mkdtemp())/'homeschool'; shutil.copytree(R, d, ignore=shutil.ignore_patterns('.git', 'shots', '__pycache__'))
        s2 = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(d))); s2.handle_error = lambda *a: None; threading.Thread(target=s2.serve_forever, daemon=True).start()
        U = f'http://localhost:{s2.server_port}/'; c = b.new_context(viewport={'width': 1180, 'height': 820}); O = c.new_page(); errs = []; O.on('pageerror', lambda e: errs.append(str(e)))
        O.goto(U); O.evaluate("d => localStorage.setItem('homeschool.v1', d)", FIX); until(O, "!!navigator.serviceWorker.controller"); O.reload(); wait(O)
        (d/'js/store.js').write_text((d/'js/store.js').read_text(encoding='utf8') + '\nexport const NEW = 1;\n', encoding='utf8'); a = (d/'js/app.js').read_text(encoding='utf8'); (d/'js/app.js').write_text("import { NEW } from './store.js'; window.isNew = NEW;\n" + a, encoding='utf8'); subprocess.run(['node', 'tests/stamp.mjs'], cwd=d, check=True, capture_output=True)
        O.reload(); wait(O); ok('old version still whole while the new one downloads', O.evaluate("window.isNew") is None and 'Bible' in T(O) and not errs, errs); until(O, "navigator.serviceWorker.getRegistration().then(r => !!r.waiting)")
        O.reload(); until(O, "window.isNew === 1"); wait(O); ok('next opening has the new version, ticks kept', "Sample's homeschool" in T(O) and not errs, errs)
        ok('old files are cleared', O.evaluate("caches.keys().then(k => k.length)") == 1); c.close(); shutil.rmtree(d.parent, ignore_errors=True)
    if part == 'sizes':
        print('window sizes')
        for w, h in [(320, 568), (360, 740), (430, 932), (820, 1180), (844, 390), (1024, 768), (1180, 760), (1366, 1024), (1440, 900), (1920, 1080)]:
            pg = new(w, h); f = []
            for n in ['Day', 'Week', 'Dashboard', 'Progress']:
                nav(pg, n); r = pg.evaluate("(()=>{const e=document.querySelector('.shell').getBoundingClientRect(),n=document.querySelector('nav').getBoundingClientRect();return [document.documentElement.scrollWidth>innerWidth, Math.abs(e.height-innerHeight)>2, n.right>innerWidth+1||n.bottom>innerHeight+1]})()")
                if any(r): f.append([n, r])
                pg.screenshot(path=str(SHOTS/f'size-{w}x{h}-{n.lower()}.png'))
            ok(f'{w}x{h} fits', not f, f); end(pg, f'{w}x{h}')
    b.close()
print(part, 'FAILED ' + str(bad) if bad else 'all ok'); sys.exit(bool(bad))
