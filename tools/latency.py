"""Input latency probe: ms from button press to (a) the move starting and (b) its hit frame, in common situations.
Usage: python3 -I tools/latency.py"""
import os
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
URL = f'file://{ROOT}/index.html?qa=fight&p1=bhima&p2=karna&cpu=off'
UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'
SITUATIONS = [
    ('idle', ''),
    ('walking forward', 'WALK'),
    ('during own weapon strike', "m.p1.state='move'; m.p1.move='special'; m.p1.st=.12; m.p1.hitDone=false;"),
    ('during own lunge kick', "m.p1.state='move'; m.p1.move='fkick'; m.p1.st=.1; m.p1.hitDone=false;"),
    ('just got hit', "m.p1.state='hit'; m.p1.st=0; m.p1.hitstun=.28;"),
    ('in the air', "m.p1.state='jump'; m.p1.y=-80; m.p1.vy=-500;"),
]
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 915, 'height': 412}, device_scale_factor=2.6, is_mobile=True, has_touch=True, user_agent=UA)
    pg = ctx.new_page(); cdp = ctx.new_cdp_session(pg)
    rows = []
    for btn, label in [('kick', 'KICK'), ('super', 'ASTRA')]:
        for sname, setup in SITUATIONS:
            pg.goto(URL); pg.wait_for_function('window.__qa'); pg.wait_for_timeout(250)
            pg.evaluate(f"(()=>{{const m=Game.match; m.p1.x=500; m.p2.x=630; m.p1.shakti={100 if btn == 'super' else 0}; {setup if setup != 'WALK' else ''} }})()")
            if setup == 'WALK': pg.evaluate("Game.press('right')"); pg.wait_for_timeout(150)
            bb = pg.locator(f'#pads button[data-a={btn}]').bounding_box(); x, y = bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2
            pg.evaluate("""(btn)=>{ window.__lat={}; window.__t0=null; window.__btn=btn; window.__mid=null; const m=Game.match, f=m.p1;
                if(!window.__ph){ window.__ph=1; window.__fc=0; const op=Game.press; Game.press=a=>{ if(a===window.__btn && window.__t0==null) window.__t0=window.__fc; return op(a); };
                  const st=Game.step; Game.step=function(dt){ window.__fc++; const r=st.call(this,dt); const L=window.__lat, f=Game.match.p1, mm=Game.match;
                    if(window.__t0!=null){ const t=window.__fc-window.__t0;
                      if(window.__btn==='super'){ if(mm.fx && L.start==null) L.start=t; }
                      else { if(L.start==null && f.state==='move' && /kick|sweep/.test(f.move) && f.moveId!==window.__pre){ L.start=t; window.__mv=f.move; }
                             if(L.start!=null && L.hit==null && f.state==='move' && f.st>=Game.MOVES[f.move].a) L.hit=t; } }
                    return r; }; }
                window.__pre = f.state==='move' ? f.moveId : null; }""", btn)
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y, 'id': 3}]}); pg.wait_for_timeout(60)
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); pg.wait_for_timeout(1200)
            if setup == 'WALK': pg.evaluate("Game.release('right')")
            lat = pg.evaluate('window.__lat'); mv = pg.evaluate('window.__mv||""')
            s = lat.get('start'); h = lat.get('hit')
            rows.append((label, sname, s, h, mv))
            print(f"{label:6s} {sname:26s} start={'%3d frames (%3d ms @60fps)' % (s, s*1000/60) if s is not None else '  LOST                    '}  {('hits after %3d frames (%3d ms)' % (h, h*1000/60)) if h is not None else ''} {mv}")
    b.close()
