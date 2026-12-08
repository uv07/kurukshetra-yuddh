<p align="center"><img src="assets/uv-icon.svg" width="110" alt="Uv signature mark"></p>

# Kurukshetra Yuddh

**A Uv™ game — created by Utsav Patel**

A free browser fighting game set in the Mahabharata war. Pick a Pandava or Kaurava warrior, fight the CPU, and fill your **Shakti** meter to unleash a cinematic finisher with your warrior's divine weapon.

![All 14 warriors](docs/img/roster.png)

## Play
- **Online:** https://uv07.github.io/kurukshetra-yuddh/
- **Locally:** open `index.html` in any modern browser — no build step, no install.

## Features
- 14 warriors — 7 Pandavas, 7 Kauravas — each with a unique look, weapon and finisher (Pashupatastra, Vasavi Shakti, Brahmastra, Narayanastra, Chakravyuha Bhed…)
- Best-of-3 rounds vs CPU (easy / normal / hard), 3 stages: Kurukshetra, Hastinapur Sabha, Forest of Exile
- Punch, kick, grab, weapon strike, lunge, sweep, jump attacks, combos, blocking, archers' arrows
- **Astra Gallery** — watch any warrior's finisher
- Keyboard and touch controls (landscape on phones)

## Controls
| Action | Keyboard |
|---|---|
| Move / jump / crouch | A D W S or arrow keys |
| Block | Hold back (crouch-block stops sweeps) |
| Punch / Kick / Grab | J / K / I (or J+K) |
| Weapon strike / lunge / sweep | Forward+J / Forward+K / Down+K |
| Finisher (Shakti full) | L or Space |
| Pause / Mute | Esc / M |

## Project layout
```
index.html          game shell: menus, fighter select, gallery, touch controls
engine.js           fight engine: rig, poses, combat, CPU AI, stages, HUD, finisher API
fighters/<id>.js    one file per warrior — Game.register({...})
preview.html        dev harness for a single fighter (poses + finisher)
roster.html         renders the roster sheet
tools/              Playwright scripts: shoot.py (finisher contact sheets), playtest.py, roster.py
docs/CONTRACT.md    how to add a new fighter
docs/PLAN.md        game plan and roadmap
```

## Adding a warrior
Read `docs/CONTRACT.md`, copy `fighters/_example.js`, then preview it:
```
python3 tools/shoot.py <id> --opp <other_id>     # needs: pip install playwright pillow && playwright install chromium
```
Add the id to the `IDS` list in `index.html` (and `roster.html`).

## Content notes
Characters are original designs based on the public-domain epic — not taken from any TV serial or film. Deities appear only as light and symbols, never as fighters. No gore.

## Deploying
GitHub Pages serves the `gh-pages` branch. After committing to `main`, publish with:
```
git push origin main && git push origin main:gh-pages
```

## Credits
Created, designed and developed by **Utsav Patel** (**Uv**).

© 2026 Utsav Patel. All rights reserved. "Uv" and the Uv signature are marks of Utsav Patel.
