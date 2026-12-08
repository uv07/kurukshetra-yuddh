"""Mobile checks: double-tap zoom on controls, layout crop, menus at phone landscape sizes.
Usage: python3 -I tools/mobiletest.py [tag]"""
import os, sys
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); OUT = os.path.join(ROOT, 'shots', 'mobile'); os.makedirs(OUT, exist_ok=True)
tag = sys.argv[1] if len(sys.argv) > 1 else 'run'
DEVICES = {'android_915x412': (915, 412, 2.625), 'iphone_844x390': (844, 390, 3), 'small_740x360': (740, 360, 2)}
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, (w, h, dpr) in DEVICES.items():
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr, is_mobile=True, has_touch=True,
                            user_agent='Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36')
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'file://{ROOT}/index.html'); pg.wait_for_timeout(1800)
        pg.screenshot(path=f'{OUT}/{tag}_{name}_1title.png')
        pg.tap('#b-play'); pg.wait_for_timeout(300)
        pg.screenshot(path=f'{OUT}/{tag}_{name}_2select.png')
        fight_visible = pg.evaluate("(() => { const r = document.querySelector('#b-fight').getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0; })()")
        pg.evaluate("document.querySelector('#b-fight').scrollIntoView()"); pg.tap('#b-fight'); pg.wait_for_timeout(2200)
        # double-tap spam on PUNCH and on the arena
        for sel in ['#pads button[data-a=punch]', '#pads button[data-a=kick]', '#cv']:
            box = pg.locator(sel).bounding_box()
            if not box: continue
            x, y = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
            for _ in range(4): pg.touchscreen.tap(x, y); pg.wait_for_timeout(90)
        pg.wait_for_timeout(500)
        scale = pg.evaluate('visualViewport.scale'); sx = pg.evaluate('scrollX + scrollY')
        st = pg.evaluate("(() => { const r = document.querySelector('#stage').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom), innerWidth, innerHeight]; })()")
        pg.screenshot(path=f'{OUT}/{tag}_{name}_3fight.png')
        print(f'{name}: zoom={scale} scrolled={sx} stage={st} fightBtnVisible={fight_visible} errors={errs[:3]}')
        ctx.close()
    b.close()
