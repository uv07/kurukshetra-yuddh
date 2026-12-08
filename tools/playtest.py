"""Full-game smoke test: title, select, a real match with keyboard input, then CPU-vs-CPU matches for every fighter."""
import os as _os
ROOT = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..'))
OUT = _os.path.join(ROOT, 'shots')

import json, time
from playwright.sync_api import sync_playwright
out = f'{OUT}/_game'; import os; os.makedirs(out, exist_ok=True)
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 720})
    pg.on('console', lambda m: m.type == 'error' and errs.append(m.text)); pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
    pg.goto(f'file://{ROOT}/index.html'); pg.wait_for_timeout(2500)
    pg.screenshot(path=out + '/1_title.png')
    order = pg.evaluate('Game.order'); print('roster', order)
    pg.click('#b-play'); pg.wait_for_timeout(400)
    cards = pg.query_selector_all('#s-select .card')
    cards[0].click(); cards[len(cards) - 1].click(); pg.wait_for_timeout(300)
    pg.screenshot(path=out + '/2_select.png')
    pg.click('#b-fight'); pg.wait_for_timeout(2000)
    seq = ['KeyD'] * 3 + ['KeyJ', 'KeyJ', 'KeyK', 'KeyI', 'KeyS', 'KeyK', 'KeyW', 'KeyJ']
    for i in range(40):
        k = seq[i % len(seq)]; pg.keyboard.down(k); pg.wait_for_timeout(120); pg.keyboard.up(k)
        if i == 20: pg.screenshot(path=out + '/3_fight.png')
    pg.evaluate("Game.match.p1.shakti = 100"); pg.keyboard.press('KeyL'); pg.wait_for_timeout(1200)
    pg.screenshot(path=out + '/4_super.png')
    # CPU vs CPU every fighter, fast-forwarded
    res = pg.evaluate('''() => { const r = []; const ids = Game.order;
      for (let i = 0; i < ids.length; i++) { const a = ids[i], b = ids[(i + 5) % ids.length];
        Game.startMatch({p1: a, p2: b, diff: 'hard', demo: true, stage: Game.STAGES[i % 3].id});
        let n = 0; while (Game.match.phase !== 'end' && n < 60 * 400) { Game.step(1/60); if (n % 30 === 0) Game.render(); n++; }
        r.push([a, b, Game.match.phase, Game.match.result, Math.round(n/60)]); }
      return r; }''')
    for r in res: print(r)
    pg.screenshot(path=out + '/5_after.png')
    b.close()
print('ERRORS' if errs else 'no errors'); [print(' ', e) for e in errs[:30]]
