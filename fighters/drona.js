/* Dronacharya — Guru of the Kuru Princes (Kaurava) */
(function () {
'use strict';
const U = Game.util;
const P = (lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF) => ({ lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF });
const TAU = Math.PI * 2;

const FP = {
  chant: P(.02, -.18, -.3, .3, .35, .35, .95, 1.75, 1.05, 1.6),
  raise: P(-.08, -.35, -.35, .25, .4, .3, .5, 1.6, 2.6, .25),
  aim: P(-.05, .05, -.45, .2, .55, .35, -1.45, 3.05, 1.57, 0),
  release: P(-.12, 0, -.5, .2, .6, .4, -2.1, .5, 1.6, 0),
  hero: P(-.02, -.12, -.25, .2, .32, .28, 1.0, 1.95, .35, 1.25)
};

// ---------- abstract rune glyphs (Devanagari-like strokes under a head-bar; not real letters) ----------
const GLYPHS = (() => {
  let seed = 91;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const out = [];
  for (let i = 0; i < 18; i++) {
    const strokes = [];
    const nv = 1 + (r() * 2 | 0);
    for (let v = 0; v < nv; v++) { const x = -.6 + r() * 1.2; strokes.push({ t: 'l', p: [x, -1, x + (r() - .5) * .3, .2 + r() * .8] }); }
    if (r() < .7) strokes.push({ t: 'a', p: [-.2 + r() * .4, .1 + r() * .3, .25 + r() * .3, r() * 3, 2.5 + r() * 2.5] });
    if (r() < .5) strokes.push({ t: 'l', p: [-.7 + r() * .4, -.3 + r() * .5, .1 + r() * .5, -.3 + r() * .6] });
    if (r() < .35) strokes.push({ t: 'd', p: [(r() - .5) * .8, -1.45] });
    out.push(strokes);
  }
  return out;
})();
function drawGlyph(ctx, gi, size) {
  const g = GLYPHS[gi % GLYPHS.length];
  ctx.beginPath(); ctx.moveTo(-size * .8, -size); ctx.lineTo(size * .8, -size); // head-bar
  g.forEach(s => {
    const p = s.p;
    if (s.t === 'l') { ctx.moveTo(p[0] * size, p[1] * size); ctx.lineTo(p[2] * size, p[3] * size); }
    else if (s.t === 'a') { ctx.moveTo(p[0] * size + Math.cos(p[3]) * p[2] * size, p[1] * size + Math.sin(p[3]) * p[2] * size); ctx.arc(p[0] * size, p[1] * size, p[2] * size, p[3], p[3] + p[4]); }
  });
  ctx.stroke();
  g.forEach(s => { if (s.t === 'd') { ctx.beginPath(); ctx.arc(s.p[0] * size, s.p[1] * size, size * .13, 0, TAU); ctx.fill(); } });
}
// a rotating circle of glyphs (vertical plane, slightly squashed for depth)
function runeCircle(ctx, x, y, R, rot, n, alpha, size, squash, seedOff) {
  if (alpha <= .01) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.scale(1, squash);
  ctx.strokeStyle = 'rgba(255,214,120,.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, R + size * 1.7, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, R - size * 1.7, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,190,.95)'; ctx.fillStyle = 'rgba(255,240,190,.95)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = rot + i / n * TAU;
    ctx.save(); ctx.translate(Math.cos(a) * R, Math.sin(a) * R); ctx.rotate(a + Math.PI / 2);
    drawGlyph(ctx, i + seedOff, size); ctx.restore();
  }
  // tick marks
  ctx.strokeStyle = 'rgba(255,200,100,.5)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < n * 2; i++) { const a = -rot * .5 + i / (n * 2) * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (R + size * 1.7), Math.sin(a) * (R + size * 1.7)); ctx.lineTo(Math.cos(a) * (R + size * 2.4), Math.sin(a) * (R + size * 2.4)); ctx.stroke(); }
  ctx.restore();
}

// in-hand bow: grip at origin, limbs along local ±y, tips curving back toward the archer (-x)
function drawBow(ctx, L, col, wrap, glow) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const limb = sgn => { ctx.moveTo(0, 0); ctx.bezierCurveTo(10, sgn * L * .35, 2, sgn * L * .8, -16, sgn * L); ctx.quadraticCurveTo(-20, sgn * L * 1.05, -14, sgn * L * 1.1); };
  // string
  ctx.strokeStyle = 'rgba(245,235,210,.9)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-16, -L); ctx.lineTo(-16, L); ctx.stroke();
  ctx.strokeStyle = '#140a04'; ctx.lineWidth = 8; ctx.beginPath(); limb(-1); limb(1); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.beginPath(); limb(-1); limb(1); ctx.stroke();
  // bindings
  ctx.strokeStyle = wrap; ctx.lineWidth = 7;
  [-.55, -.3, .3, .55].forEach(k => { const y = k * L; const x = 10 * (1 - Math.abs(k)) * .6 + 2; ctx.beginPath(); ctx.moveTo(x - 1, y - 2); ctx.lineTo(x + 1, y + 2); ctx.stroke(); });
  ctx.fillStyle = wrap; ctx.fillRect(-4, -10, 9, 20);
  ctx.fillStyle = '#d9381e'; ctx.beginPath(); ctx.arc(.5, 0, 2.5, 0, TAU); ctx.fill();
  if (glow) U.glow(ctx, 0, 0, L * .9, 'rgba(255,230,160,.5)', glow);
}

// the four-headed brilliance: radiant core with four flame petals
function brilliance(ctx, x, y, s, rot, alpha) {
  if (alpha <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y);
  U.glow(ctx, 0, 0, s * 3.2, 'rgba(255,220,140,.7)');
  U.glow(ctx, 0, 0, s * 1.6, 'rgba(255,255,240,1)');
  ctx.globalCompositeOperation = 'lighter'; ctx.rotate(rot);
  for (let i = 0; i < 4; i++) {
    ctx.save(); ctx.rotate(i * Math.PI / 2);
    const fl = 1 + .12 * Math.sin(rot * 9 + i * 2);
    ctx.fillStyle = 'rgba(255,170,60,.85)';
    ctx.beginPath(); ctx.moveTo(0, -s * .35); ctx.quadraticCurveTo(s * 1.4 * fl, -s * .7, s * 2.3 * fl, 0); ctx.quadraticCurveTo(s * 1.4 * fl, s * .7, 0, s * .35); ctx.fill();
    ctx.fillStyle = 'rgba(255,245,200,.95)';
    ctx.beginPath(); ctx.moveTo(0, -s * .18); ctx.quadraticCurveTo(s * .9 * fl, -s * .35, s * 1.6 * fl, 0); ctx.quadraticCurveTo(s * .9 * fl, s * .35, 0, s * .18); ctx.fill();
    ctx.restore();
  }
  // thin diagonal glints
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * s * 1.5, Math.sin(a) * s * 1.5); ctx.stroke(); }
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, s * .4, 0, TAU); ctx.fill();
  ctx.restore();
}

function puff(ctx, p, k) {
  const r = p.size * (1.4 - k * .4);
  const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
  g.addColorStop(0, `rgba(205,180,145,${.38 * k})`); g.addColorStop(1, 'rgba(205,180,145,0)');
  ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
}

// ---------- timeline ----------
const T_AIM = 1.35, T_IGNITE = 1.85, T_REL = 2.75, T_HIT = 3.15, T_DOME_END = 4.35, T_HERO = 5.15;

Game.register({
  id: 'drona', name: 'Dronacharya', title: 'Guru of the Kuru Princes', side: 'kaurava',
  weapon: 'Bow & Brahmastra',
  blurb: 'The brahmin master of arms who taught the Kuru princes and arrayed the Chakravyuha.',
  stats: { speed: 0.95, jump: 0.9, health: 1.05 },
  rig: {
    build: { height: 1.02, bulk: 1.0 },
    head: 'jata',
    colors: { skin: '#b9845a', hair: '#ece6da', cloth: '#e8862a', armour: '#e0d6c2', trim: '#d9a43a', accent: '#e8862a', jewel: '#c0392b' },
    moustache: '#e8e2d6', beard: '#e8e2d6', beardLong: true, tilak: '#d9381e', angryBrow: true, hairLong: true,
    armour: false, sash: true, sashColor: '#f7f1e2',
    drawWeapon(ctx, f) {
      const glow = f.state === 'super' ? .5 : 0;
      // keep the great bow upright whatever the forearm does (an archer's grip)
      if (f.J) ctx.rotate(-f.J.handFAng + (f.J.lean || 0) * .5);
      drawBow(ctx, 82, '#3b2412', '#e0c27a', glow);
    },
    decorate(ctx, J, f, layer) {
      const s = J.scale;
      if (layer === 'back') {
        // quiver slung across the back
        const sh = J.shB, h = J.hip;
        ctx.save(); ctx.translate(U.lerp(sh[0], h[0], .35) - 12 * s, U.lerp(sh[1], h[1], .35)); ctx.rotate(-.45 + J.lean);
        ctx.strokeStyle = '#d9a43a'; ctx.lineWidth = 1.5;
        for (let i = 0; i < 5; i++) { // fletchings
          const x = -6 + i * 3; ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, -26 * s); ctx.lineTo(x, -42 * s); ctx.stroke();
          ctx.fillStyle = i % 2 ? '#f2ecdf' : '#c0392b'; ctx.beginPath(); ctx.moveTo(x, -42 * s); ctx.lineTo(x - 3, -50 * s); ctx.lineTo(x + 3, -50 * s); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = '#5a3418'; ctx.strokeStyle = '#2a1408'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-11 * s, -30 * s); ctx.lineTo(11 * s, -30 * s); ctx.lineTo(8 * s, 30 * s); ctx.lineTo(-8 * s, 30 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d9a43a'; ctx.fillRect(-11 * s, -31 * s, 22 * s, 5 * s); ctx.fillRect(-9 * s, 18 * s, 18 * s, 4 * s);
        ctx.restore();
        if (f.state === 'super') U.glow(ctx, J.chest[0], J.chest[1], 120, 'rgba(255,230,160,.4)');
      } else {
        // saffron uttariya draped over the front shoulder
        const sh = J.shF, h = J.hip, n = J.neck;
        ctx.fillStyle = '#f4eedf'; ctx.strokeStyle = '#b8ab90'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(n[0] - 8 * s, n[1] + 2 * s); ctx.quadraticCurveTo(sh[0] + 6 * s, sh[1] - 4 * s, sh[0] + 9 * s, sh[1] + 8 * s);
        ctx.lineTo(h[0] + 14 * s, h[1] - 10 * s); ctx.lineTo(h[0] + 2 * s, h[1] - 6 * s); ctx.quadraticCurveTo(sh[0] - 6 * s, sh[1] + 20 * s, n[0] - 8 * s, n[1] + 2 * s);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#e8862a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sh[0] + 9 * s, sh[1] + 8 * s); ctx.lineTo(h[0] + 14 * s, h[1] - 10 * s); ctx.stroke();
        // rudraksha mala
        ctx.fillStyle = '#6b3a1e';
        for (let i = 0; i < 7; i++) { const a = .5 + i * .33; ctx.beginPath(); ctx.arc(n[0] + 2 * s + Math.cos(a) * 11 * s, n[1] + 3 * s + Math.sin(a) * 14 * s, 1.9 * s, 0, TAU); ctx.fill(); }
      }
    }
  },
  poses: {
    special: FP.aim,
    windup: P(-.1, 0, -.4, .25, .45, .35, -1.2, 2.6, 1.45, .1),
    super: FP.raise,
    victory: FP.hero
  },
  projectile: {
    speed: 1050, dmg: 62,
    draw(ctx, p) {
      const d = p.vx > 0 ? 1 : -1;
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(d, 1);
      // light trail
      const g = ctx.createLinearGradient(-170, 0, 0, 0); g.addColorStop(0, 'rgba(255,220,140,0)'); g.addColorStop(1, 'rgba(255,240,200,.75)');
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(-170, 0); ctx.lineTo(0, -4); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(0, 0); ctx.stroke();
      ctx.fillStyle = '#f2ecdf'; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(-82, -7); ctx.lineTo(-62, 0); ctx.lineTo(-82, 7); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e8e2d6'; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-4, -6); ctx.lineTo(-1, 0); ctx.lineTo(-4, 6); ctx.closePath(); ctx.fill();
      U.glow(ctx, 6, 0, 26, 'rgba(255,230,150,.9)');
      ctx.restore();
    }
  },
  finisher: {
    name: 'Brahmastra', weapon: 'The Weapon of Brahma', duration: 6.0,
    start(fx) {
      const d = fx.data;
      d.ax = fx.A.x; d.dx = fx.D.x;
      fx.dim = .72; fx.zoom = 1.12; fx.pose('A', FP.chant);
    },
    update(fx, dt) {
      const d = fx.data, t = fx.t, dir = fx.dir, G = fx.GROUND;
      // --- chant: motes rise, runes spin ---
      if (t < T_REL && Math.random() < .7) {
        const a = Math.random() * TAU, r = U.rand(60, 220);
        fx.emit({ x: fx.A.x + Math.cos(a) * r, y: G - 4, vx: 0, vy: -U.rand(80, 200), life: U.rand(.8, 1.4), size: U.rand(2, 4), color: U.pick(['#fff3c4', '#ffd36b', '#ffffff']) });
      }
      if (t > .9 && !d.mantra) { d.mantra = 1; fx.sfx('super'); fx.shake(4, .4); }
      if (t < T_AIM) fx.pose('A', t < .9 ? FP.chant : FP.raise);
      // --- draw the bow ---
      if (t >= T_AIM && !d.aim) { d.aim = 1; fx.pose('A', FP.aim); fx.sfx('whoosh'); fx.zoom = 1.2; fx.flash('#fff3c4', .15, .35); }
      if (t >= T_IGNITE && !d.ign) { d.ign = 1; fx.sfx('super'); fx.flash('#ffffff', .2, .5); fx.zoom = 1.26; }
      if (d.tip && t > T_AIM + .2 && t < T_REL) {
        // light converging into the arrowhead
        const [tx, ty] = d.tip;
        for (let i = 0; i < 2; i++) {
          const a = Math.random() * TAU, r = U.rand(160, 320);
          fx.emit({ x: tx + Math.cos(a) * r, y: ty + Math.sin(a) * r, vx: -Math.cos(a) * r * 2.4, vy: -Math.sin(a) * r * 2.4, life: .4, size: U.rand(2, 4), color: U.pick(['#ffffff', '#ffe9a8', '#ffb347']), shape: 'streak' });
        }
      }
      if (t > T_IGNITE && t < T_REL) fx.shake(2 + 8 * U.ramp(t, T_IGNITE, T_REL), .05);
      // --- release ---
      if (t >= T_REL && !d.rel) {
        d.rel = 1; fx.pose('A', FP.release); fx.sfx('boom'); fx.flash('#ffffff', .3, .85); fx.shake(22, .3); fx.zoom = 1.08;
        d.p0 = d.tip ? d.tip.slice() : [fx.A.x + dir * 120, G - 190];
      }
      if (d.rel && t < T_HIT) {
        const k = U.easeIn(U.ramp(t, T_REL, T_HIT));
        const tx = fx.D.x, ty = G + fx.D.y - 150;
        d.comet = [U.lerp(d.p0[0], tx, k), U.lerp(d.p0[1], ty, k)];
        for (let i = 0; i < 3; i++) fx.emit({ x: d.comet[0], y: d.comet[1] + U.rand(-14, 14), vx: -dir * U.rand(100, 400), vy: U.rand(-80, 80), drag: 2, life: .5, size: U.rand(3, 7), color: U.pick(['#ffffff', '#ffe9a8', '#ffb347']) });
      }
      // --- impact & dome ---
      if (t >= T_HIT && !d.h1) {
        d.h1 = 1; d.comet = null;
        fx.hit(.3, { x: fx.D.x, y: G - 150, color: '#ffffff', shake: 30 });
        fx.flash('#ffffff', .5, 1); fx.sfx('boom'); fx.zoom = 1.0;
        fx.burst(fx.D.x, G - 150, 40, '#fff3c4', 1000, { shape: 'streak', size: 4 });
      }
      if (t >= T_HIT + .45 && !d.h2) { d.h2 = 1; fx.hit(.3, { x: fx.D.x, y: G - 200, color: '#ffe9a8', shake: 26 }); fx.sfx('boom'); }
      if (t >= T_HIT + .9 && !d.h3) {
        d.h3 = 1; fx.hit(.4, { x: fx.D.x, y: G - 120, color: '#ffd36b', shake: 36 }); fx.sfx('boom'); fx.flash('#fff6dc', .35, .7);
        for (let i = 0; i < 26; i++) fx.emit({ x: fx.D.x + U.rand(-260, 260), y: G - U.rand(0, 40), vx: U.rand(-500, 500), vy: -U.rand(20, 200), drag: 2.2, g: 40, life: U.rand(1.6, 2.4), size: U.rand(40, 80), glow: false, draw: puff });
      }
      if (t > T_HIT && t < T_DOME_END) fx.shake(10 * (1 - U.ramp(t, T_HIT, T_DOME_END)) + 3, .05);
      if (d.h1) {
        const k = U.ramp(t, T_HIT, T_HIT + 1.1);
        fx.defOffset(dir * 160 * U.easeOut(k), -Math.sin(Math.min(1, k) * Math.PI) * 150, -Math.PI / 2.3 * U.easeOut(k));
        fx.D.tint = t < T_DOME_END ? 'brightness(1.9) sepia(.6)' : null;
      }
      // falling ash after the blast
      if (t > T_DOME_END - .2 && t < 5.7 && Math.random() < .6) fx.emit({ x: fx.D.x + U.rand(-500, 500), y: U.rand(80, 200), vx: U.rand(-20, 20), vy: U.rand(40, 90), life: 1.6, size: U.rand(2, 3.5), color: 'rgba(240,225,200,.7)', glow: false });
      if (t >= T_HERO && !d.hero) { d.hero = 1; fx.pose('A', FP.hero); fx.zoom = 1.1; fx.sfx('whoosh'); }
    },
    drawBack(ctx, fx) {
      const d = fx.data, t = fx.t, G = fx.GROUND, dir = fx.dir;
      const W = fx.W;
      // indigo night of the mantra
      const night = U.ramp(t, 0, .8) * (1 - U.ramp(t, T_IGNITE, T_REL));
      if (night > 0) {
        const g = ctx.createLinearGradient(0, -100, 0, G);
        g.addColorStop(0, `rgba(10,8,40,${.7 * night})`); g.addColorStop(1, `rgba(40,20,60,${.3 * night})`);
        ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, G + 300);
      }
      // white-gold sky as the astra awakens, peaking through the blast
      const sky = U.ramp(t, T_IGNITE - .3, T_REL) * (1 - U.ramp(t, T_DOME_END, 5.6));
      if (sky > 0) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createLinearGradient(0, -100, 0, G);
        g.addColorStop(0, `rgba(255,248,225,${.55 * sky})`); g.addColorStop(.6, `rgba(255,215,130,${.4 * sky})`); g.addColorStop(1, `rgba(255,170,70,${.2 * sky})`);
        ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, G + 300);
        ctx.restore();
      }
      // rays from the arrowhead
      if (d.tip && t > T_IGNITE - .1 && t < T_REL + .1) {
        const k = U.ramp(t, T_IGNITE - .1, T_REL - .3);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(d.tip[0], d.tip[1]); ctx.rotate(t * .5);
        for (let i = 0; i < 20; i++) {
          ctx.rotate(TAU / 20); ctx.fillStyle = `rgba(255,${230 + (i % 2) * 25},${170 + (i % 2) * 60},${.13 * k})`;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(900, -30 - (i % 3) * 14); ctx.lineTo(900, 30 + (i % 3) * 14); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }
      // ground mandala under Drona
      const ax = fx.A.x, runeIn = U.easeOut(U.ramp(t, .1, .9)), runeOut = 1 - U.ramp(t, T_REL, T_REL + .5);
      const ra = runeIn * runeOut;
      if (ra > 0) {
        runeCircle(ctx, ax, G - 2, 190 * (.6 + .4 * runeIn), t * .6, 16, ra * .9, 9, .2, 3);
        runeCircle(ctx, ax, G - 2, 110 * (.6 + .4 * runeIn), -t * .9, 10, ra * .8, 8, .2, 7);
        // three vertical rune wheels around him
        const [cx, cy] = fx.at('A', 'chest');
        runeCircle(ctx, cx, cy - 20, 230 * (.5 + .5 * runeIn), t * .35 * dir, 20, ra * .85, 10, 1, 0);
        runeCircle(ctx, cx, cy - 20, 160 * (.5 + .5 * runeIn), -t * .6 * dir, 14, ra * .75, 9, 1, 5);
        U.glow(ctx, cx, cy - 20, 260, 'rgba(255,220,140,.35)', ra);
      }
    },
    drawFront(ctx, fx) {
      const d = fx.data, t = fx.t, G = fx.GROUND, dir = fx.dir;
      // small rune wheel crowning his raised hand during the chant
      if (t > .9 && t < T_AIM + .2) {
        const [hx, hy] = fx.at('A', 'handF');
        runeCircle(ctx, hx, hy - 10, 46, t * 2, 7, U.win(t, .9, T_AIM + .2), 6, 1, 11);
      }
      // the great spectral bow, summoned around his own
      const bowK = U.easeOut(U.ramp(t, T_AIM - .1, T_AIM + .45)) * (1 - U.ramp(t, T_REL + .1, T_REL + .6));
      if (bowK > 0) {
        const [bx, by] = fx.at('A', 'handF'), [sx, sy] = fx.at('A', 'handB');
        const L = 220 * (.4 + .6 * bowK);
        const pulled = t < T_REL ? 1 : 1 - U.ramp(t, T_REL, T_REL + .08);
        const strX = U.lerp(bx - dir * 60, sx, pulled);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = bowK;
        U.glow(ctx, bx, by, L * 1.1, 'rgba(255,220,140,.35)');
        ctx.lineCap = 'round';
        const limb = (sgn) => { ctx.moveTo(bx, by); ctx.bezierCurveTo(bx + dir * 40, by + sgn * L * .35, bx + dir * 10, by + sgn * L * .8, bx - dir * 60, by + sgn * L); ctx.quadraticCurveTo(bx - dir * 74, by + sgn * L * 1.05, bx - dir * 50, by + sgn * L * 1.12); };
        [[22, 'rgba(255,170,60,.35)'], [11, 'rgba(255,225,150,.85)'], [4, '#ffffff']].forEach(([w, c]) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); limb(-1); limb(1); ctx.stroke(); });
        // ornamental bindings
        ctx.fillStyle = '#fff3c4';
        [-.7, -.45, .45, .7].forEach(k => { ctx.beginPath(); ctx.arc(bx + dir * (30 * (1 - Math.abs(k)) - 4), by + k * L * .97, 6, 0, TAU); ctx.fill(); });
        // string
        ctx.strokeStyle = 'rgba(255,250,230,.9)'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(bx - dir * 60, by - L); ctx.lineTo(strX, sy); ctx.lineTo(bx - dir * 60, by + L); ctx.stroke();
        ctx.restore();
        // nocked arrow
        if (t < T_REL) {
          const tipX = bx + dir * 150, tipY = by;
          d.tip = [tipX, tipY];
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = bowK;
          ctx.strokeStyle = 'rgba(255,240,200,.9)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(strX, sy); ctx.lineTo(tipX, tipY); ctx.stroke();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
          ctx.restore();
          const ign = U.easeOut(U.ramp(t, T_IGNITE, T_IGNITE + .6));
          if (ign > 0) brilliance(ctx, tipX, tipY, 10 + 26 * ign + 3 * Math.sin(t * 30), t * 3 * dir, 1);
          else U.glow(ctx, tipX, tipY, 30, 'rgba(255,240,200,.8)', bowK);
        }
      }
      // the comet
      if (d.comet) {
        const [x, y] = d.comet;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const len = 560;
        const g = ctx.createLinearGradient(x - dir * len, y, x, y);
        g.addColorStop(0, 'rgba(255,170,60,0)'); g.addColorStop(.6, 'rgba(255,220,140,.55)'); g.addColorStop(1, 'rgba(255,255,255,1)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(x - dir * len, y); ctx.quadraticCurveTo(x - dir * len * .4, y - 44, x, y - 30); ctx.lineTo(x, y + 30); ctx.quadraticCurveTo(x - dir * len * .4, y + 44, x - dir * len, y); ctx.fill();
        ctx.restore();
        brilliance(ctx, x, y, 40, t * 12 * dir, 1);
        U.glow(ctx, x, y, 200, 'rgba(255,240,200,.6)');
      }
      // the colossal dome
      if (d.h1) {
        const tt = t - T_HIT, x = fx.D.x;
        const grow = U.easeOut(U.ramp(tt, 0, 1.0)), fade = 1 - U.ramp(t, T_DOME_END - .3, T_DOME_END + .6);
        const R = 40 + 560 * grow;
        if (fade > 0) {
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fade;
          const g = ctx.createRadialGradient(x, G, R * .1, x, G, R);
          g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.35, 'rgba(255,245,210,.6)'); g.addColorStop(.8, 'rgba(255,210,120,.4)'); g.addColorStop(1, 'rgba(255,170,60,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, G, R, Math.PI, TAU); ctx.closePath(); ctx.fill();
          // rim + inner shells
          ctx.strokeStyle = 'rgba(255,255,240,.9)'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.arc(x, G, R * .97, Math.PI, TAU); ctx.stroke();
          ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,220,150,.7)';
          ctx.beginPath(); ctx.ellipse(x, G, R * .97, R * .25, 0, Math.PI, TAU); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(x, G - R * .5, R * .84, R * .18, 0, 0, TAU); ctx.stroke();
          // pillar of light
          const pw = 90 * (1 - U.ramp(tt, 0, 1.2)) + 10;
          const pg = ctx.createLinearGradient(x - pw, 0, x + pw, 0);
          pg.addColorStop(0, 'rgba(255,240,200,0)'); pg.addColorStop(.5, 'rgba(255,255,255,1)'); pg.addColorStop(1, 'rgba(255,240,200,0)');
          ctx.fillStyle = pg; ctx.fillRect(x - pw, -300, pw * 2, G + 300);
          // ground shock ellipse
          ctx.strokeStyle = 'rgba(255,240,200,.9)'; ctx.lineWidth = 5;
          const er = 80 + 820 * U.easeOut(U.ramp(tt, 0, 1.3));
          ctx.globalAlpha = fade * (1 - U.ramp(tt, 0, 1.3));
          ctx.beginPath(); ctx.ellipse(x, G + 2, er, er * .14, 0, 0, TAU); ctx.stroke();
          ctx.restore();
        }
        // screen wash
        const wash = U.win(tt, 0, 1.0) * .7;
        if (wash > 0) { ctx.save(); ctx.fillStyle = `rgba(255,250,235,${wash})`; ctx.fillRect(-300, -300, fx.W + 600, fx.H + 600); ctx.restore(); }
        // settling dust haze
        const dust = U.win(t, T_DOME_END - .4, 6.2);
        if (dust > 0) {
          ctx.save(); ctx.globalAlpha = dust * .55;
          for (let i = 0; i < 6; i++) {
            const ex = x + (i - 2.5) * 170 + Math.sin(t + i) * 20, ey = G - 30 - (i % 2) * 25;
            const g = ctx.createRadialGradient(ex, ey, 10, ex, ey, 200);
            g.addColorStop(0, 'rgba(200,175,140,.7)'); g.addColorStop(1, 'rgba(200,175,140,0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(ex, ey, 220, 90, 0, 0, TAU); ctx.fill();
          }
          ctx.restore();
        }
      }
      // final gleam: the guru's bow and blessing hand
      if (t > T_HERO) {
        const [hx, hy] = fx.at('A', 'handB');
        U.glow(ctx, hx, hy, 70, 'rgba(255,240,190,.7)', U.win(t, T_HERO, 6.0));
      }
    }
  }
});
})();
