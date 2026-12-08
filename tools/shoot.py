"""Screenshot a fighter: poses sheet + finisher contact sheet.
Usage: python3 -I tools/shoot.py <fighter_id> [--opp other_id] [--stage kurukshetra|sabha|vana] [--every 0.25]
Writes {OUT}/<id>/poses.png, finisher_sheet.png and frames/fNN.png; prints console errors."""
import os as _os
ROOT = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..'))
OUT = _os.path.join(ROOT, 'shots')

import sys, os, argparse
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument('fid'); ap.add_argument('--opp', default=''); ap.add_argument('--stage', default='kurukshetra')
ap.add_argument('--every', type=float, default=0.25); ap.add_argument('--flip', action='store_true')
a = ap.parse_args()
root = ROOT
out = f'{OUT}/{a.fid}' + ('_flip' if a.flip else ''); os.makedirs(out + '/frames', exist_ok=True)
errors = []
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    pg.on('console', lambda m: m.type in ('error', 'warning') and errors.append(m.text))
    pg.on('pageerror', lambda e: errors.append('PAGEERROR ' + str(e)))
    base = f'file://{root}/preview.html?f={a.fid}' + (f'&o={a.opp}' if a.opp else '')
    pg.goto(base + '&mode=poses'); pg.wait_for_function('window.__ready', timeout=8000)
    pg.screenshot(path=out + '/poses.png')
    pg.goto(base + f'&mode=finisher&stage={a.stage}' + ('&flip=1' if a.flip else '')); pg.wait_for_function('window.__ready', timeout=8000)
    dur = pg.evaluate('window.__dur'); t = 0; frames = []
    n = 0
    while t < dur + 0.6:
        pg.evaluate(f'window.__step({a.every})'); t += a.every
        fp = f'{out}/frames/f{n:02d}.png'; pg.locator('canvas').screenshot(path=fp); frames.append((fp, t)); n += 1
    b.close()
cols = 4; tw, th = 480, 270
rows = (len(frames) + cols - 1) // cols
sheet = Image.new('RGB', (cols * tw, rows * th), (0, 0, 0)); d = ImageDraw.Draw(sheet)
for i, (fp, t) in enumerate(frames):
    im = Image.open(fp).convert('RGB').resize((tw, th)); x, y = (i % cols) * tw, (i // cols) * th
    sheet.paste(im, (x, y)); d.rectangle([x, y, x + 60, y + 18], fill=(0, 0, 0)); d.text((x + 4, y + 3), f't={t:.2f}s', fill=(255, 220, 120))
sheet.save(out + '/finisher_sheet.png')
print('duration', dur, 'frames', len(frames))
print('poses:', out + '/poses.png'); print('sheet:', out + '/finisher_sheet.png')
print('ERRORS:' if errors else 'no console errors'); [print(' ', e) for e in errors[:30]]
