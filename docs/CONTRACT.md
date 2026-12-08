# Kurukshetra — fighter contract

A 2D canvas fighting game (Pandavas vs Kauravas). The shared engine is `./engine.js` (read it; do NOT edit it).
Each fighter lives in ONE file: `./fighters/<id>.js`, which calls `Game.register({...})`.
Full working template: `./fighters/_example.js` — copy its shape.

## Definition fields
- `id` (lowercase, = file name), `name`, `title` (short epithet), `side`: 'pandava' | 'kaurava'
- `weapon` (name of the signature weapon), `blurb` (one line of lore, max ~90 chars)
- `stats`: `{speed, jump, health}` multipliers, each 0.8–1.2 (engine clamps). Damage is identical for everyone — differences are feel only.
- `rig`: look of the procedural humanoid (see `_example.js` and `drawHumanoid`/`drawHead` in engine.js):
  `build {height 0.9–1.15, bulk 0.85–1.4}`, `head` ('crown'|'tallcrown'|'turban'|'helmet'|'topknot'|'jata'),
  `colors {skin, hair, cloth, armour, trim, accent, jewel}`, `moustache`, `beard` (true/colour), `beardLong`, `tilak` (colour), `angryBrow`, `hairLong`, `sash`, `armour:false`, `turbanColor`, `helmetColor`, `eyeColor`.
  - `drawWeapon(ctx, f)` — weapon in the FRONT hand. Origin = hand; +x points outward along the forearm. Units ≈ px of an unscaled 195px-tall body (engine scales everything by Game.SC = 1.3).
  - optional `drawWeaponBack(ctx, f)` (back hand, e.g. quiver/shield) and `decorate(ctx, J, f, layer)` with layer 'back'|'front' for capes, auras, quivers. `J` = joint positions (hip, chest, neck, head, shF, elF, handF, shB, elB, handB, kneeF, footF, ...), local space facing right, feet at (0,0).
  - `f.state`, `f.st` (seconds in state), `f.hideWeapon` are available to vary drawing.
- `poses` (optional): override any of `Game.POSES` keys for this fighter (e.g. `special`, `windup`, `super`, `victory`). Pose = `{lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF}` radians; limb angle 0 = pointing down, positive = rotated forward (toward the opponent). π ≈ pointing straight up. Elbow/knee are relative bends.
- `projectile` (optional, archers only): forward+punch fires it. `{speed, dmg (≤70), draw(ctx, p)}` where p has x, y, vx, t (world coords).
- `finisher` — THE SUPER MOVE (the star of your work), see below.

## Finisher API
```
finisher: { name, weapon, duration /*3.5–6 s*/, start(fx), update(fx, dt), drawBack(ctx, fx), drawFront(ctx, fx), end(fx) }
```
Engine already: dims the stage (`fx.dim`, default .55, you may change it), shows the name banner for ~2 s at the top, adds letterbox bars, smooths camera zoom toward `fx.zoom` (1–1.4), and knocks the defender down at the end.
Draw order: stage → dim → `drawBack` → fighters → particles → `drawFront`. Both draws are in WORLD coords (1280×720, ground line y = `fx.GROUND` = 610).
`fx` gives you:
- `fx.t` elapsed s, `fx.dur`, `fx.dir` (attacker facing: 1 = facing right, -1 = left — ALWAYS mirror your effects with it), `fx.A` attacker, `fx.D` defender (`.x`, `.y` (≤0 when airborne), `.facing`), `fx.data` (your scratch object), `fx.blocked` (true if the defender blocked — animation still plays, damage is 0 automatically).
- `fx.at('A'|'D', joint)` → `[x, y]` world position of a joint, e.g. `fx.at('A','handF')` to spawn an arrow from the bow hand.
- `fx.hit(fraction, {x, y, color, shake})` — deals `fraction` of the super's damage with impact sparks. Fractions must sum to 1 (engine applies any remainder at the end). Multi-hit finishers: call several times.
- `fx.pose('A'|'D', nameOrPoseObject)` set a pose (e.g. 'super','strike','windup','cast','hit','victory','grab','throw', or your own object). `null` releases it.
- `fx.defOffset(x, y, rot)` / `fx.atkOffset(x, y, rot)` move a fighter visually (lift into the air, slam down, dash). Reset happens automatically at the end.
- `fx.A.hidden / fx.D.hidden`, `fx.A.hideWeapon`, `fx.D.tint = 'hue-rotate(180deg) brightness(1.4)'` (CSS filter string) are allowed.
- effects: `fx.shake(mag, time)`, `fx.flash(color, time, alpha)`, `fx.emit({x,y,vx,vy,life,size,color,g,drag,glow,shape:'dot'|'streak'|'ring'|'petal', rot, vr, draw(ctx,p,k)})`, `fx.burst(x,y,n,color,speed,extra)`, `fx.sfx('hit'|'boom'|'whoosh'|'super'|'block')`.
- `fx.util` = `Game.util`: clamp, lerp, rand, pick, easeOut/easeIn/easeInOut, `ramp(t,a,b)` (0→1 between a and b), `win(t,a,b)` (0→1→0), `glow(ctx,x,y,r,color,alpha)`, `lightning(ctx,x1,y1,x2,y2,{segs,jag,width,color,glow})`, `arrow(ctx,x,y,angle,len,color,glowColor)`, `ring(ctx,x,y,r,color,width,alpha)`, `text(...)`, `shade(hex, amt)`.
Draw procedurally (paths, gradients, `globalCompositeOperation='lighter'` for light). No images, no external assets, no DOM.

## What "majestic" means here
Every finisher must:
1. **Summon the signature weapon** with ceremony in the first ~1–1.5 s: it materialises from light/fire/runes, drawn LARGE and detailed (much bigger than the in-hand weapon), with aura, rays, rising particles, the sky/stage changing mood (via `drawBack` overlays).
2. **Unleash** it with a clear, readable motion tied to the weapon's lore — multiple beats, camera zoom/shake/flash timed to impacts, 2–5 `fx.hit` calls.
3. **Resolve** with a final big impact and a hero pose (`fx.pose('A','victory')` or custom) in the last ~0.7 s.
Mirror everything with `fx.dir` so it works from both sides. Keep it 60 fps friendly: ≤ ~300 live particles, avoid giant blur filters.

## Content rules
- Tone: epic and heroic, not comedy. No blood or gore (cartoon impacts, light, dust, sparks).
- Deities (Krishna, Shiva, Indra…) are never shown as faces/bodies or as fighters; divine presence only as light, symbols, silhouettes of weapons (trident, chakra glow, vajra).
- Do not copy designs from any TV serial or film; your own look.

## Testing (required — iterate until it looks great)
```
node --check ./fighters/<id>.js
python3 -I tools/shoot.py <id> [--opp <other_id>] [--stage kurukshetra|sabha|vana] [--every 0.25]
```
Then view `shots/<id>/poses.png` (all poses) and `shots/<id>/finisher_sheet.png` (contact sheet over time) with the Read tool; individual frames are in `shots/<id>/frames/`. Also run once with `--flip` (your fighter on the RIGHT, facing left; output goes to `shots/<id>_flip/`) to verify mirroring. Fix any console errors the script prints. Do at least 3 improve-and-reshoot cycles.
Only write your own fighter files. Do not touch engine.js, preview.html, other fighters, or tools.
