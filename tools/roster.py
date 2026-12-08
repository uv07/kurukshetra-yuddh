import os as _os
ROOT = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..'))
OUT = _os.path.join(ROOT, 'shots')

from playwright.sync_api import sync_playwright
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1820,'height':840})
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    pg.goto(f'file://{ROOT}/roster.html'); pg.wait_for_function('window.__ready',timeout=10000)
    pg.locator('canvas').screenshot(path=f'{OUT}/roster.png'); b.close()
print(errs[:10])
