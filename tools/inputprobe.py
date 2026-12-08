"""Human-speed input probe: does each move actually come out when pressed like a real player?
Usage: python3 -I tools/inputprobe.py"""
import os
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
URL = f'file://{ROOT}/index.html'

CASES = [
    # (name, setup distance, sequence of (keys_down, hold_ms, gap_ms), expected moves list)
    ('punch x3 fast (P-P-P)', 110, [(['KeyJ'], 50, 70)] * 3, ['punch', 'punch', 'punch']),
    ('punch,punch,kick (P-P-K)', 110, [(['KeyJ'], 50, 80), (['KeyJ'], 50, 80), (['KeyK'], 50, 80)], ['punch', 'punch', 'kick']),
    ('kick,kick (K-K) whiff', 400, [(['KeyK'], 50, 90), (['KeyK'], 50, 90)], ['kick', 'kick']),
    ('punch,punch whiff', 400, [(['KeyJ'], 50, 80), (['KeyJ'], 50, 80)], ['punch', 'punch']),
    ('J+K together = grab (40ms apart)', 95, [(['KeyJ', 'KeyK'], 80, 100)], ['grab']),
    ('I = grab', 95, [(['KeyI'], 60, 100)], ['grab']),
    ('fwd+punch, D a bit after J', 160, [(['KeyJ', 'KeyD'], 120, 100)], ['special']),
    ('down+kick sweep', 130, [(['KeyS', 'KeyK'], 120, 100)], ['sweep']),
    ('down+punch (crouch jab)', 110, [(['KeyS', 'KeyJ'], 120, 100)], ['cpunch']),
    ('jump then kick in air', 300, [(['KeyW'], 60, 120), (['KeyK'], 50, 100)], ['akick']),
    ('punch during own recovery then jump', 400, [(['KeyJ'], 50, 60), (['KeyW'], 60, 200)], ['punch', 'JUMP']),
    ('attack pressed while getting hit', 110, 'HIT', ['punch']),
]

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 720})
    ok = 0
    for name, dist, seq, expect in CASES:
        pg.goto(URL + '?qa=fight&p1=bhima&p2=karna&cpu=off'); pg.wait_for_function('window.__qa'); pg.wait_for_timeout(200)
        pg.evaluate(f"""(()=>{{const m=Game.match; m.p1.x=500; m.p2.x={500 + dist}; window.__moves=[]; const f=m.p1;
            let last=null; setInterval(()=>{{ const k = f.state==='move' ? f.move+'@'+f.moveId : (f.y<-30?'JUMP':null); if (k && k!==last) {{ const now=performance.now(); const L=window.__moves; if (L.length && L[L.length-1].t && now-L[L.length-1].t<95 && f.state==='move' && (f.move==='grab'||f.move==='special'||f.move==='sweep'||f.move==='fkick'||f.move==='cpunch')) L.pop(); L.push({{m:f.state==='move'?f.move:'JUMP', t: f.state==='move'?now:0}}); }} last=k; }}, 4); }})()""")
        if seq == 'HIT':
            pg.evaluate("(()=>{const m=Game.match; m.p1.state='hit'; m.p1.st=0; m.p1.hitstun=.28;})()")
            pg.keyboard.down('KeyJ'); pg.wait_for_timeout(50); pg.keyboard.up('KeyJ'); pg.wait_for_timeout(600)
        else:
            for keys, hold, gap in seq:
                for i, k in enumerate(keys):
                    pg.keyboard.down(k);
                    if i < len(keys) - 1: pg.wait_for_timeout(40)
                pg.wait_for_timeout(hold)
                for k in keys: pg.keyboard.up(k)
                pg.wait_for_timeout(gap)
            pg.wait_for_timeout(700)
        got = pg.evaluate('window.__moves.map(x=>x.m)')
        # de-duplicate JUMP entries
        clean = []
        for g in got:
            if g == 'JUMP' and clean and clean[-1] == 'JUMP': continue
            clean.append(g)
        passed = all(e in clean for e in expect) and [g for g in clean if g != 'JUMP'][:len([e for e in expect if e != 'JUMP'])] == [e for e in expect if e != 'JUMP']
        ok += passed
        print(('PASS' if passed else 'FAIL'), f'{name:40s} expected {expect}  got {clean}')
    print(f'{ok}/{len(CASES)} moves came out as pressed')
    b.close()
