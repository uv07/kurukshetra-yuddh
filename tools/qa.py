"""End-to-end QA matrix (test-playable-web-games method).
Desktop keyboard, touch landscape x3, touch portrait, reduced motion.
Every check asserts a screen-visible/state result and saves evidence.
Usage: python3 -I tools/qa.py"""
import os, json, time
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT = os.path.join(ROOT, 'shots', 'qa'); os.makedirs(OUT, exist_ok=True)
URL = f'file://{ROOT}/index.html'
UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'
results = []

def rec(dev, cid, name, ok, actual, shot=None, sev='major'):
    results.append(dict(dev=dev, id=cid, name=name, ok=bool(ok), actual=actual, shot=shot, sev=sev))
    print(('PASS' if ok else 'FAIL'), dev, cid, name, '|', actual)

def page_errors(pg, store):
    pg.on('pageerror', lambda e: store.append('PAGEERROR ' + str(e)))
    pg.on('console', lambda m: m.type == 'error' and 'fonts.g' not in (m.location or {}).get('url', '') and 'ERR_TUNNEL' not in m.text and store.append(m.text))

def ev(pg, js): return pg.evaluate(js)
def wait(pg, ms): pg.wait_for_timeout(ms)
def shot(pg, name):
    p = f'{OUT}/{name}.png'; pg.screenshot(path=p); return p
def qa(pg, params):
    pg.goto(URL + '?' + params); pg.wait_for_function('window.__qa', timeout=8000); wait(pg, 150)
def place(pg, d=110):
    ev(pg, f"(()=>{{const m=Game.match; m.p1.x=560; m.p2.x={560 + d}; m.p1.state='idle'; m.p2.state='idle'; m.p2.vx=0; m.p1.vx=0;}})()")
def key(pg, k, hold=90):
    pg.keyboard.down(k); wait(pg, hold); pg.keyboard.up(k); wait(pg, 60)

with sync_playwright() as p:
    br = p.chromium.launch()
    # ================= DESKTOP KEYBOARD =================
    dev = 'desktop-1280x720'
    ctx = br.new_context(viewport={'width': 1280, 'height': 720}); pg = ctx.new_page(); errs = []; page_errors(pg, errs)
    pg.goto(URL); wait(pg, 2000)
    n = ev(pg, 'Game.order.length'); title = ev(pg, "document.querySelector('#s-title').classList.contains('on')")
    rec(dev, 'D1', 'Launch: title screen + 14 warriors loaded', title and n == 14, f'title={title} warriors={n}', shot(pg, 'D1_title'))
    pg.click('#b-play'); wait(pg, 300)
    cards = pg.query_selector_all('#s-select .card'); cards[0].click(); cards[9].click(); wait(pg, 200)
    sel = ev(pg, "[...document.querySelectorAll('#s-select .card.p1,#s-select .card.p2')].map(c=>c.dataset.id)")
    pg.click('#b-fight'); wait(pg, 400)
    m = ev(pg, "({p1:Game.match.p1.id,p2:Game.match.p2.id,phase:Game.match.phase,hud:!Game.match.hideHud})")
    rec(dev, 'D2', 'Select 2 warriors -> Fight starts with HUD', len(sel) == 2 and m['p1'] in sel and m['p2'] in sel and m['hud'], f'selected={sel} match={m}', shot(pg, 'D2_intro'))
    wait(pg, 1700); ph = ev(pg, 'Game.match.phase')
    rec(dev, 'D3', 'Round intro -> fight phase', ph == 'fight', f'phase={ph}')
    # controls (deterministic: CPU off)
    qa(pg, 'qa=fight&p1=bhima&p2=karna&cpu=off')
    x0 = ev(pg, 'Game.match.p1.x'); pg.keyboard.down('KeyD'); wait(pg, 400); pg.keyboard.up('KeyD'); x1 = ev(pg, 'Game.match.p1.x')
    rec(dev, 'D4', 'Move right (D)', x1 > x0 + 40, f'x {x0:.0f}->{x1:.0f}')
    pg.keyboard.down('KeyW'); wait(pg, 120); y = ev(pg, 'Game.match.p1.y'); pg.keyboard.up('KeyW'); wait(pg, 700)
    rec(dev, 'D5', 'Jump (W)', y < -20, f'y={y:.0f}')
    place(pg); h0 = ev(pg, 'Game.match.p2.hp'); key(pg, 'KeyJ'); wait(pg, 250); h1 = ev(pg, 'Game.match.p2.hp')
    rec(dev, 'D6', 'Punch (J) damages opponent in range', h1 < h0, f'hp {h0}->{h1}', shot(pg, 'D6_punch'))
    wait(pg, 400); place(pg); h0 = h1; key(pg, 'KeyK'); wait(pg, 350); h1 = ev(pg, 'Game.match.p2.hp')
    rec(dev, 'D7', 'Kick (K) damages', h1 < h0, f'hp {h0}->{h1}')
    wait(pg, 500); place(pg, 95); key(pg, 'KeyI'); wait(pg, 250); stt = ev(pg, 'Game.match.p2.state')
    rec(dev, 'D8', 'Grab (I) throws opponent down', stt == 'down', f'p2.state={stt}')
    wait(pg, 1500); place(pg); pg.keyboard.down('KeyS'); key(pg, 'KeyK'); pg.keyboard.up('KeyS'); wait(pg, 300); stt = ev(pg, 'Game.match.p2.state')
    rec(dev, 'D9', 'Sweep (S+K) knocks down', stt == 'down', f'p2.state={stt}')
    wait(pg, 1500); place(pg, 160); h0 = ev(pg, 'Game.match.p2.hp'); pg.keyboard.down('KeyD'); key(pg, 'KeyJ'); pg.keyboard.up('KeyD'); wait(pg, 500); h1 = ev(pg, 'Game.match.p2.hp')
    rec(dev, 'D10', 'Weapon strike (Fwd+J) hits at range', h1 < h0, f'hp {h0}->{h1}')
    # combo counter
    wait(pg, 600); place(pg, 100)
    for k in ['KeyJ', 'KeyJ', 'KeyK']: key(pg, k, 60); wait(pg, 120)
    combo = ev(pg, 'Game.match.p1.combo')
    rec(dev, 'D11', 'Chain J,J,K shows combo counter', combo >= 2, f'combo={combo}', shot(pg, 'D11_combo'), sev='minor')
    # archer projectile
    qa(pg, 'qa=fight&p1=arjuna&p2=bhima&cpu=off'); place(pg, 450); h0 = ev(pg, 'Game.match.p2.hp')
    pg.keyboard.down('KeyD'); key(pg, 'KeyJ'); pg.keyboard.up('KeyD'); wait(pg, 900); h1 = ev(pg, 'Game.match.p2.hp')
    rec(dev, 'D12', 'Archer arrow (Fwd+J) hits at long range', h1 < h0, f'hp {h0}->{h1}')
    # block
    qa(pg, 'qa=fight&p1=bhima&p2=duryodhana&cpu=off'); place(pg, 100)
    ev(pg, "(()=>{const m=Game.match; m.p2.state='move'; m.p2.move='punch'; m.p2.st=0; m.p2.hitDone=false; m.p2.facing=-1;})()")
    pg.keyboard.down('KeyA'); wait(pg, 450); h = ev(pg, 'Game.match.p1.hp'); mx = ev(pg, 'Game.match.p1.maxHp'); stt = ev(pg, 'Game.match.p1.state'); pg.keyboard.up('KeyA')
    rec(dev, 'D13', 'Hold back blocks an incoming punch', h == mx, f'p1 hp={h}/{mx} state={stt}', sev='major')
    # super / finisher on every warrior
    bad = []; perf = []
    for fid in ev(pg, 'Game.order'):
        qa(pg, f'qa=fight&p1={fid}&p2=sainik&shakti=1&cpu=off'); place(pg, 200)
        h0 = ev(pg, 'Game.match.p2.hp'); key(pg, 'KeyL'); wait(pg, 200)
        fx = ev(pg, '!!Game.match.fx'); dur = ev(pg, '(Game.match.fx||{}).dur||0')
        t0 = time.time(); pg.wait_for_function('!Game.match.fx', timeout=90000); wall = time.time() - t0 + .2
        h1 = ev(pg, 'Game.match.p2.hp'); sk = ev(pg, 'Game.match.p1.shakti')
        perf.append((fid, round(dur / wall, 2)))
        if not (fx and h0 - h1 >= 250 and sk == 0): bad.append(f'{fid}(fx={fx},dmg={h0-h1},shakti={sk})')
    rec(dev, 'D14', 'Finisher (L) plays + deals ~300 for all 14', not bad, 'all ok' if not bad else '; '.join(bad))
    perf.sort(key=lambda x: x[1]); print('  finisher speed (game-sec per real-sec, 1.0 = full speed):', perf)
    rec(dev, 'D14b', 'Finisher render speed (relative, headless CPU)', True, 'slowest: ' + ', '.join(f'{a}={b}' for a, b in perf[:5]), sev='info')
    qa(pg, 'qa=fight&p1=karna&p2=arjuna&shakti=1&cpu=off'); place(pg, 200); key(pg, 'KeyL'); wait(pg, 1200)
    shot(pg, 'D14_finisher_banner')
    # blocked super
    qa(pg, 'qa=fight&p1=bhima&p2=karna&shakti=1&cpu=off'); place(pg, 200)
    h0 = ev(pg, 'Game.match.p2.hp'); ev(pg, "(()=>{Game.match.p2.state='block'; Game.triggerSuper();})()"); pg.wait_for_function('!Game.match.fx', timeout=90000); wait(pg, 200); h1 = ev(pg, 'Game.match.p2.hp')
    rec(dev, 'D15', 'Finisher vs blocking opponent deals 0', h1 == h0, f'hp {h0}->{h1}', sev='minor')
    # KO -> round 2
    qa(pg, 'qa=fight&p1=bhima&p2=karna&hp2=0.03&cpu=off'); place(pg); key(pg, 'KeyJ'); wait(pg, 400)
    ph = ev(pg, 'Game.match.phase'); s1 = shot(pg, 'D16_ko'); wait(pg, 3600)
    r = ev(pg, '({round:Game.match.round,phase:Game.match.phase,wins:Game.match.p1.wins,hp:Game.match.p2.hp,max:Game.match.p2.maxHp})')
    rec(dev, 'D16', 'KO -> round 2 with win counted, HP reset', ph == 'ko' and r['round'] == 2 and r['wins'] == 1 and r['hp'] == r['max'], f'ko={ph} next={r}', s1)
    # match end -> victory screen -> rematch
    qa(pg, 'qa=fight&p1=bhima&p2=karna&hp2=0.03&wins=1&cpu=off'); place(pg); key(pg, 'KeyJ'); pg.wait_for_function("document.querySelector('#s-end').classList.contains('on')", timeout=10000)
    endv = ev(pg, "document.querySelector('#s-end').classList.contains('on')"); t = ev(pg, "document.querySelector('#endTitle').textContent")
    rec(dev, 'D17', 'Second round win -> victory screen', endv and t == 'Vijay!', f'endScreen={endv} title={t}', shot(pg, 'D17_victory'))
    pg.click('#b-rematch'); wait(pg, 300); r = ev(pg, '({round:Game.match.round,w1:Game.match.p1.wins,w2:Game.match.p2.wins,phase:Game.match.phase})')
    rec(dev, 'D18', 'Rematch resets match', r['round'] == 1 and r['w1'] == 0 and r['w2'] == 0, f'{r}')
    # loss path
    qa(pg, 'qa=fight&p1=bhima&p2=karna&hp1=0.01&cpu=off'); ev(pg, "(()=>{const m=Game.match; m.p2.wins=1; m.p2.dummy=false; m.p2.isCpu=true;})()"); place(pg)
    ev(pg, "(()=>{const m=Game.match; m.p2.state='move'; m.p2.move='punch'; m.p2.st=0; m.p2.hitDone=false; m.p2.facing=-1;})()"); wait(pg, 5500)
    t = ev(pg, "document.querySelector('#s-end').classList.contains('on') && document.querySelector('#endTitle').textContent")
    rec(dev, 'D19', 'Losing the match shows defeat screen', t == 'Parajay', f'endTitle={t}', shot(pg, 'D19_defeat'))
    # timer
    qa(pg, 'qa=fight&p1=bhima&p2=karna&hp2=0.5&cpu=off'); ev(pg, 'Game.match.timer=0.3'); wait(pg, 700); ph = ev(pg, 'Game.match.phase')
    rec(dev, 'D20', 'Timer expiry ends round (TIME)', ph == 'ko', f'phase={ph}', shot(pg, 'D20_time'), sev='minor')
    # pause / resume / visibility / mute
    qa(pg, 'qa=fight&p1=bhima&p2=karna'); key(pg, 'Escape'); a = ev(pg, "Game.paused && document.querySelector('#s-pause').classList.contains('on')")
    ct = ev(pg, 'Game.match.timer'); wait(pg, 600); ct2 = ev(pg, 'Game.match.timer'); key(pg, 'Escape'); b = ev(pg, '!Game.paused')
    rec(dev, 'D21', 'Esc pauses (timer frozen) and resumes', a and ct == ct2 and b, f'paused={a} timerFrozen={ct==ct2} resumed={b}', None)
    ev(pg, "Object.defineProperty(document,'hidden',{get:()=>true,configurable:true}); document.dispatchEvent(new Event('visibilitychange'))")
    a = ev(pg, 'Game.paused'); ev(pg, "delete document.hidden")
    rec(dev, 'D22', 'Switching tab/app auto-pauses', a, f'paused={a}')
    key(pg, 'Escape'); key(pg, 'KeyM'); mu = ev(pg, 'Game.muted'); key(pg, 'KeyM'); mu2 = ev(pg, 'Game.muted')
    rec(dev, 'D23', 'M toggles mute', mu and not mu2, f'{mu}->{mu2}', sev='minor')
    # menus
    pg.goto(URL); wait(pg, 1500); pg.click('#b-help'); hv = ev(pg, "document.querySelector('#s-help').classList.contains('on')"); pg.click('#b-hback')
    pg.click('#b-gallery'); wait(pg, 900); gv = ev(pg, "({on:document.querySelector('#s-gallery').classList.contains('on'),cards:document.querySelectorAll('#gal-strip .card').length,fx:!!Game.match.fx})")
    s = shot(pg, 'D24_gallery'); pg.click('#b-gback'); back = ev(pg, "document.querySelector('#s-title').classList.contains('on')")
    rec(dev, 'D24', 'How-to-play + Astra Gallery open/close', hv and gv['on'] and gv['cards'] == 14 and gv['fx'] and back, f'help={hv} gallery={gv} backToTitle={back}', s)
    # stage + difficulty persist
    pg.click('#b-play'); pg.click('#diff button[data-v=hard]'); pg.click('#stagesel button[data-v=vana]'); pg.click('#b-fight'); wait(pg, 300)
    r = ev(pg, '({d:Game.match.diff,s:Game.match.stage})'); pg.reload(); wait(pg, 1500)
    saved = ev(pg, "JSON.parse(localStorage.getItem('kuru')||'{}')")
    rec(dev, 'D25', 'Difficulty/stage applied and remembered', r == {'d': 'hard', 's': 'vana'} and saved.get('diff') == 'hard', f'match={r} saved={saved}', sev='minor')
    # perf sample on live scene
    qa(pg, 'qa=fight&p1=ashwatthama&p2=karna&shakti=1'); key(pg, 'KeyL')
    fps = ev(pg, "new Promise(r=>{let n=0;const s=performance.now();const f=()=>{n++; if(performance.now()-s<2000) requestAnimationFrame(f); else r(Math.round(n/2));}; requestAnimationFrame(f);})")
    rec(dev, 'D26', 'Perf smoke: FPS during heaviest finisher (headless, no GPU)', fps >= 30, f'{fps} fps', sev='minor')
    rec(dev, 'D27', 'No console errors across desktop run', not errs, '; '.join(errs[:5]) or 'none')
    ctx.close()

    # ================= TOUCH LANDSCAPE =================
    for name, (w, h, dpr) in {'android-915x412': (915, 412, 2.625), 'iphone-844x390': (844, 390, 3), 'small-740x360': (740, 360, 2)}.items():
        dev = 'touch-' + name
        ctx = br.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr, is_mobile=True, has_touch=True, user_agent=UA)
        pg = ctx.new_page(); errs = []; page_errors(pg, errs)
        pg.goto(URL); wait(pg, 1600)
        vis = ev(pg, "['b-play','b-gallery','b-help'].every(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth})")
        fsb = ev(pg, "getComputedStyle(document.getElementById('fsbtn')).display")
        rec(dev, 'T1', 'Title buttons fully visible; fullscreen button shown', vis and fsb == 'block', f'buttonsVisible={vis} fsbtn={fsb}', shot(pg, f'T1_{name}'))
        pg.tap('#b-play'); wait(pg, 300)
        cards = pg.query_selector_all('#s-select .card'); cards[2].tap(); cards[10].tap(); wait(pg, 150)
        vis = ev(pg, "(()=>{const r=document.querySelector('#b-fight').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight})()")
        rec(dev, 'T2', 'Select screen: tap cards, Fight! visible without scrolling', vis, f'fightVisible={vis}', shot(pg, f'T2_{name}'))
        pg.tap('#b-fight'); wait(pg, 1900); ev(pg, 'Game.match.p2.dummy=true')
        tv = ev(pg, "getComputedStyle(document.getElementById('touch')).display")
        ov = ev(pg, "(()=>{const s=document.getElementById('stick').getBoundingClientRect(),c=document.getElementById('cv').getBoundingClientRect();const hudBottom=c.top+c.height*0.15;return s.top>hudBottom})()")
        rec(dev, 'T3', 'Touch controls shown and clear of the HUD bars', tv == 'block' and ov, f'touch={tv} belowHud={ov}')
        # joystick drag right
        sb = pg.locator('#stick').bounding_box(); cx, cy = sb['x'] + sb['width'] / 2, sb['y'] + sb['height'] / 2
        x0 = ev(pg, 'Game.match.p1.x')
        cdp = ctx.new_cdp_session(pg)
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': cx, 'y': cy, 'id': 1}]})
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': cx + sb['width'] * .45, 'y': cy, 'id': 1}]})
        wait(pg, 450); x1 = ev(pg, 'Game.match.p1.x')
        # second finger taps PUNCH while stick held (multi-touch)
        pb = pg.locator('#pads button[data-a=punch]').bounding_box(); px, py = pb['x'] + pb['width'] / 2, pb['y'] + pb['height'] / 2
        place(pg); h0 = ev(pg, 'Game.match.p2.hp')
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': cx + sb['width'] * .45, 'y': cy, 'id': 1}, {'x': px, 'y': py, 'id': 2}]})
        wait(pg, 60)
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': [{'x': cx + sb['width'] * .45, 'y': cy, 'id': 1}]})
        wait(pg, 300); h1 = ev(pg, 'Game.match.p2.hp')
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); wait(pg, 150)
        stuck = ev(pg, "['left','right','punch'].filter(k=>Game.keys[k])")
        rec(dev, 'T4', 'Joystick moves; 2nd finger PUNCH works; nothing stuck after release', x1 > x0 + 30 and h1 < h0 and not stuck, f'x {x0:.0f}->{x1:.0f}, hp {h0}->{h1}, stuck={stuck}', shot(pg, f'T4_{name}'))
        # rapid double/triple taps on every control + arena: no zoom / scroll / crop
        for sel in ['#pads button[data-a=punch]', '#pads button[data-a=kick]', '#pads button[data-a=grab]', '#cv', '#stick']:
            bb = pg.locator(sel).bounding_box(); tx, ty = bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2
            for _ in range(5): pg.touchscreen.tap(tx, ty); wait(pg, 70)
        # pinch attempt
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': w * .4, 'y': h * .5, 'id': 1}, {'x': w * .6, 'y': h * .5, 'id': 2}]})
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': w * .2, 'y': h * .5, 'id': 1}, {'x': w * .8, 'y': h * .5, 'id': 2}]})
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); wait(pg, 300)
        z = ev(pg, '({scale:visualViewport.scale,scroll:scrollX+scrollY,docScroll:document.scrollingElement.scrollTop})')
        st = ev(pg, "(()=>{const r=document.getElementById('stage').getBoundingClientRect();return r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1})()")
        rec(dev, 'T5', 'Double-tap/pinch spam: no zoom, no scroll, arena not cropped', z['scale'] == 1 and z['scroll'] == 0 and st, f'{z} stageInside={st}', shot(pg, f'T5_{name}'))
        # ASTRA button lights and fires
        ev(pg, 'Game.match.p1.shakti=100'); wait(pg, 250); lit = ev(pg, "document.querySelector('#pads button[data-a=super]').classList.contains('ready')")
        place(pg, 200); pg.tap('#pads button[data-a=super]'); wait(pg, 300); fx = ev(pg, '!!Game.match.fx')
        hb = ev(pg, "getComputedStyle(document.getElementById('hudbtns')).visibility")
        rec(dev, 'T6', 'ASTRA glows when full, tap triggers finisher, pause btn hidden during it', lit and fx and hb == 'hidden', f'lit={lit} fx={fx} hudbtns={hb}', shot(pg, f'T6_{name}'))
        pg.wait_for_function('!Game.match.fx', timeout=90000); wait(pg, 300)
        pg.tap('#b-pause'); pz = ev(pg, 'Game.paused'); pg.tap('#b-resume'); rz = ev(pg, '!Game.paused')
        rec(dev, 'T7', 'Pause / resume buttons by tap', pz and rz, f'paused={pz} resumed={rz}')
        # watermark not under controls
        rec(dev, 'T8', 'Uv mark moved to top on touch (not under buttons)', ev(pg, "Game.brand.pos") == 'top', ev(pg, 'Game.brand.pos'), sev='minor')
        rec(dev, 'T9', 'No console errors on touch run', not errs, '; '.join(errs[:5]) or 'none')
        ctx.close()

    # ================= TOUCH PORTRAIT =================
    dev = 'touch-portrait-390x844'
    ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, is_mobile=True, has_touch=True, user_agent=UA); pg = ctx.new_page()
    pg.goto(URL); wait(pg, 1500); rot = ev(pg, "getComputedStyle(document.getElementById('rot')).display")
    rec(dev, 'P1', 'Portrait phone shows "turn sideways" prompt', rot == 'grid', f'rot={rot}', shot(pg, 'P1_portrait'))
    ctx.close()

    # ================= REDUCED MOTION =================
    dev = 'desktop-reduced-motion'
    ctx = br.new_context(viewport={'width': 1280, 'height': 720}, reduced_motion='reduce'); pg = ctx.new_page(); errs = []; page_errors(pg, errs)
    qa(pg, 'qa=super&p1=arjuna&p2=karna'); wait(pg, 1500)
    rec(dev, 'R1', 'Game + finisher run with reduced motion, no errors', ev(pg, '!!Game.match.fx') and not errs, f'fx running, errors={errs[:3] or "none"}', sev='minor')
    ctx.close(); br.close()

json.dump(results, open(f'{OUT}/results.json', 'w'), indent=1)
f = [r for r in results if not r['ok']]
print(f'\n{len(results) - len(f)}/{len(results)} passed')
