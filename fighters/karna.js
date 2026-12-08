/* Karna — Son of the Sun. Vijaya bow, golden Kavach & Kundal. Finisher: Vasavi Shakti. */
(function () {
  const U = Game.util, SC = Game.SC;
  const P = (lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF) => ({ lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF });

  // ---- poses ----
  const AIM = P(.07, .05, -.62, .2, .64, .46, -1.65, 3.0, 1.57, 0);
  const LOOSE = P(.02, 0, -.62, .2, .64, .46, -2.05, .55, 1.6, 0);
  const SUN = P(-.16, -.4, -.4, .22, .45, .3, -.85, .35, 3.0, .08);          // hand raised to the sun
  const GUARD = P(-.08, -.12, -.58, .18, .62, .42, .95, 2.15, 1.95, .25);     // chest out, Kavach blazing, spear upright
  const WIND = P(-.24, -.1, -.6, .22, .62, .42, 1.35, .35, -2.3, .55);        // spear drawn back for the throw
  const THROW = P(.38, .12, -.72, .12, .72, .5, -.7, .8, 1.55, .08);          // the release
  const HERO = P(-.08, -.2, -.42, .16, .5, .3, -.55, .25, 2.55, .25);         // Vijaya raised to the sky

  function backHandLocal(f) {
    const J = f.J; if (!J) return null;
    const dx = J.handB[0] - J.handF[0], dy = J.handB[1] - J.handF[1], a = -J.handFAng;
    return [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)];
  }

  // ---- sun disc emblem (used on chest, grip, halo) ----
  function sunMark(ctx, r, rays, col, core) {
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let i = 0; i < rays * 2; i++) { const a = i * Math.PI / rays, rr = i % 2 ? r * .62 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(0, 0, r * .45, 0, Math.PI * 2); ctx.fill();
  }

  // ---- the Vijaya bow, bow units (grip 0,0; limbs along y; belly toward -x). ~180 units tall ----
  function limb(ctx, s) {
    ctx.moveTo(0, 10 * s);
    ctx.bezierCurveTo(-16, 30 * s, 10, 52 * s, -6, 74 * s);
    ctx.quadraticCurveTo(-14, 84 * s, -2, 90 * s);
  }
  function drawVijaya(ctx, o) {
    o = o || {};
    const glow = o.glow || 0, pull = o.pull;
    const tipU = [-6, -86], tipL = [-6, 86];
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(255,190,80,${.3 + glow * .4})`; ctx.lineWidth = 3 + glow * 2;
    ctx.beginPath(); ctx.moveTo(tipU[0], tipU[1]); if (pull) ctx.lineTo(pull[0], pull[1]); ctx.lineTo(tipL[0], tipL[1]); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(tipU[0], tipU[1]); if (pull) ctx.lineTo(pull[0], pull[1]); ctx.lineTo(tipL[0], tipL[1]); ctx.stroke();
    if (pull) {
      const ax = pull[0], ay = pull[1];
      ctx.strokeStyle = '#3a1a08'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(30, 0); ctx.stroke();
      ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.moveTo(42, 0); ctx.lineTo(29, -5); ctx.lineTo(29, 5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d8202a'; ctx.beginPath(); ctx.moveTo(ax + 2, ay); ctx.lineTo(ax + 12, ay - 5); ctx.lineTo(ax + 15, ay); ctx.lineTo(ax + 12, ay + 5); ctx.closePath(); ctx.fill();
      U.glow(ctx, 40, 0, 18, 'rgba(255,170,60,.8)', .8);
    }
    if (glow > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,150,40,${.3 * glow})`; ctx.lineWidth = 20;
      ctx.beginPath(); limb(ctx, -1); limb(ctx, 1); ctx.stroke(); ctx.restore();
    }
    [[11, '#2a0606'], [8, '#8e1220'], [3.5, '#d33a2c']].forEach(([w, c]) => {
      ctx.strokeStyle = c; ctx.lineWidth = w;
      ctx.beginPath(); limb(ctx, -1); ctx.stroke(); ctx.beginPath(); limb(ctx, 1); ctx.stroke();
    });
    ctx.strokeStyle = '#ffd25a'; ctx.lineWidth = 1.2; ctx.setLineDash([5, 4]);
    ctx.beginPath(); limb(ctx, -1); ctx.stroke(); ctx.beginPath(); limb(ctx, 1); ctx.stroke(); ctx.setLineDash([]);
    // gold bands
    ctx.fillStyle = '#f7c545';
    [[-4, 24], [1.5, 46], [-1, 64]].forEach(([x, y]) => [-1, 1].forEach(s => { ctx.beginPath(); ctx.ellipse(x, y * s, 6.5, 2.4, 0, 0, Math.PI * 2); ctx.fill(); }));
    // flame finials at the tips
    [-1, 1].forEach(s => {
      ctx.save(); ctx.translate(-2, 90 * s);
      ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.quadraticCurveTo(-2, 10 * s, 4, 13 * s); ctx.quadraticCurveTo(2, 6 * s, 5, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff0b0'; ctx.beginPath(); ctx.arc(0, 2 * s, 2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
    // grip with sun emblem
    ctx.fillStyle = '#5a1208'; ctx.fillRect(-4, -13, 9, 26);
    ctx.save(); ctx.translate(3, 0); ctx.rotate((o.t || 0) * .6);
    sunMark(ctx, 9.5, 8, '#ffc23a', '#ff5a1a'); ctx.restore();
    ctx.fillStyle = '#fff4c4'; ctx.beginPath(); ctx.arc(3, 0, 1.8, 0, Math.PI * 2); ctx.fill();
  }

  // ---- Vasavi Shakti: drawn in world px, local +x = point direction. Grip at 0. ----
  function drawShakti(ctx, x, y, ang, dir, L, reveal, t, glow) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.rotate(ang); ctx.scale(1, 1.55);
    // aura
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const ag = ctx.createLinearGradient(0, -40, 0, 40); ag.addColorStop(0, 'rgba(255,190,60,0)'); ag.addColorStop(.5, `rgba(255,200,90,${.45 * glow})`); ag.addColorStop(1, 'rgba(255,190,60,0)');
    ctx.fillStyle = ag; ctx.fillRect(-.45 * L * reveal, -40, (.45 + .7) * L * reveal, 80);
    U.glow(ctx, .52 * L * reveal, 0, 90 * glow + 30, 'rgba(255,235,170,.9)', glow);
    ctx.restore();
    ctx.beginPath(); ctx.rect(-.45 * L * reveal, -60, (.45 + .66) * L * reveal, 120); ctx.clip();
    // shaft
    const sg = ctx.createLinearGradient(0, -5, 0, 5); sg.addColorStop(0, '#8a5410'); sg.addColorStop(.45, '#fff0a8'); sg.addColorStop(1, '#a8701a');
    ctx.fillStyle = sg; ctx.strokeStyle = '#4a2a04'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.rect(-.42 * L, -4.5, .82 * L, 9); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c0281e';
    for (let i = -3; i <= 3; i++) { const bx = i * .1 * L; ctx.fillRect(bx - 3, -5.5, 6, 11); }
    // butt spike
    ctx.fillStyle = '#ffd25a'; ctx.beginPath(); ctx.moveTo(-.42 * L, -6); ctx.lineTo(-.48 * L, 0); ctx.lineTo(-.42 * L, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    // vajra-style guard: two pairs of curving prongs + ruby orb
    const gx = .4 * L;
    ctx.strokeStyle = '#ffd25a'; ctx.lineWidth = 4;
    [-1, 1].forEach(s => {
      ctx.beginPath(); ctx.moveTo(gx - 4, 0); ctx.bezierCurveTo(gx - 10, 26 * s, gx + 18, 30 * s, gx + 22, 10 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(gx - 4, 0); ctx.bezierCurveTo(gx - 20, 18 * s, gx - 30, 22 * s, gx - 30, 8 * s); ctx.stroke();
    });
    ctx.fillStyle = '#ff3a2a'; ctx.beginPath(); ctx.arc(gx, 0, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe0c0'; ctx.beginPath(); ctx.arc(gx - 2, -2, 2.5, 0, Math.PI * 2); ctx.fill();
    // blade — broad leaf of solar gold
    const b0 = gx + 8, b1 = .66 * L;
    const bg = ctx.createLinearGradient(b0, -24, b0, 24); bg.addColorStop(0, '#ffb12a'); bg.addColorStop(.5, '#fffbe0'); bg.addColorStop(1, '#ff9a1a');
    ctx.fillStyle = bg; ctx.strokeStyle = '#7a3a04'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(b0, 0); ctx.bezierCurveTo(b0 + 10, -30, b0 + (b1 - b0) * .55, -26, b1, 0); ctx.bezierCurveTo(b0 + (b1 - b0) * .55, 26, b0 + 10, 30, b0, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#c0281e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(b0 + 6, 0); ctx.lineTo(b1 - 12, 0); ctx.stroke();
    ctx.save(); ctx.translate(b0 + (b1 - b0) * .35, 0); ctx.rotate(t * 2); sunMark(ctx, 11, 8, '#ff8a1a', '#fff4c0'); ctx.restore();
    ctx.restore();
    // crackling vajra lightning around the spear
    if (glow > .2 && reveal > .3) {
      const n = 3;
      for (let i = 0; i < n; i++) {
        const a = U.rand(-.4, .6) * L * reveal, b = a + U.rand(60, 140), s1 = U.rand(-30, 30), s2 = U.rand(-30, 30);
        const p1 = [x + dir * (Math.cos(ang) * a - Math.sin(ang) * s1), y + Math.sin(ang) * a + Math.cos(ang) * s1];
        const p2 = [x + dir * (Math.cos(ang) * b - Math.sin(ang) * s2), y + Math.sin(ang) * b + Math.cos(ang) * s2];
        U.lightning(ctx, p1[0], p1[1], p2[0], p2[1], { segs: 6, jag: 12, width: 5, color: '#f4f8ff', glow: 'rgba(160,190,255,.4)' });
      }
    }
  }

  // vajra symbol (double-ended thunderbolt glyph) in the sky
  function drawVajra(ctx, x, y, sc, a) {
    if (a <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 2); ctx.scale(sc, sc); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    const path = () => {
      ctx.moveTo(-20, 0); ctx.lineTo(20, 0);
      [-1, 1].forEach(s => {
        ctx.moveTo(s * 20, 0); ctx.lineTo(s * 95, 0);
        ctx.moveTo(s * 22, 0); ctx.bezierCurveTo(s * 40, -36, s * 80, -30, s * 95, 0);
        ctx.moveTo(s * 22, 0); ctx.bezierCurveTo(s * 40, 36, s * 80, 30, s * 95, 0);
        ctx.moveTo(s * 95, 0); ctx.lineTo(s * 112, 0);
      });
    };
    [[18, `rgba(255,190,80,${.18 * a})`], [7, `rgba(255,225,150,${.5 * a})`], [2.5, `rgba(255,255,240,${a})`]].forEach(([w, c]) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); path(); ctx.stroke(); });
    ctx.strokeStyle = `rgba(255,240,200,${a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, 14, 22, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  Game.register({
    id: 'karna', name: 'Karna', title: 'Son of the Sun', side: 'kaurava',
    weapon: 'Vijaya bow & Vasavi Shakti',
    blurb: 'Born with the Sun\'s golden armour and earrings; generous unto death, peerless in arms.',
    stats: { speed: .98, jump: .95, health: 1.12 },
    rig: {
      build: { height: 1.1, bulk: 1.06 },
      head: 'tallcrown',
      colors: { skin: '#c98d58', hair: '#1a0e08', cloth: '#a3172a', armour: '#d9a12a', trim: '#ffd25a', accent: '#ff6a1a', jewel: '#ff2a3a' },
      moustache: true, beard: false, tilak: '#ff3a1a', angryBrow: true, hairLong: true, earring: false, eyeColor: '#2a1205',
      drawWeapon(ctx, f) {
        const bh = backHandLocal(f), S = .7, pz = f.pose || {};
        let pull = null;
        if (bh && pz.elB > 2.4 && pz.shB < -.8 && bh[0] < -18 && bh[0] > -125 && Math.abs(bh[1]) < 34) pull = [bh[0] / S, bh[1] / S];
        ctx.save(); ctx.scale(S, S); drawVijaya(ctx, { pull, glow: pull ? .5 : .15, t: f.st }); ctx.restore();
      },
      decorate(ctx, J, f, layer) {
        const s = J.scale, T = J.L.torso, t = f.st || 0;
        const boost = f.kavachGlow || 0;
        if (layer === 'back') {
          // sun halo behind the head
          ctx.save(); ctx.translate(J.head[0] - 4 * s, J.head[1] - 2 * s); ctx.rotate(t * .5);
          ctx.globalCompositeOperation = 'lighter';
          U.glow(ctx, 0, 0, 38 * s, 'rgba(255,170,50,.5)', .5 + boost * .5);
          ctx.globalAlpha = .45 + boost * .5; ctx.strokeStyle = '#ffc04a'; ctx.lineWidth = 1.6 * s;
          ctx.beginPath(); ctx.arc(0, 0, 21 * s, 0, Math.PI * 2); ctx.stroke();
          for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r2 = (i % 2 ? 27 : 32) * s; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 23 * s, Math.sin(a) * 23 * s); ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); ctx.stroke(); }
          ctx.restore();
          // crimson cape
          const sw = Math.sin(t * 3) * 4;
          ctx.save(); ctx.translate(J.hip[0], J.hip[1]); ctx.rotate(J.lean);
          ctx.fillStyle = '#7d0f1d'; ctx.strokeStyle = '#3a0508'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(-14 * s, -T + 4 * s); ctx.quadraticCurveTo(-40 * s + sw, -T * .3, -44 * s + sw, 40 * s);
          ctx.lineTo(-24 * s + sw, 46 * s); ctx.quadraticCurveTo(-18 * s, -T * .2, 8 * s, -T + 2 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#ffd25a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-44 * s + sw, 40 * s); ctx.lineTo(-24 * s + sw, 46 * s); ctx.stroke();
          ctx.restore();
          return;
        }
        // ---- Kavach: golden plate armour fused to the body ----
        ctx.save(); ctx.translate(J.hip[0], J.hip[1]); ctx.rotate(J.lean);
        const bk = J.bulk;
        ctx.strokeStyle = 'rgba(140,80,10,.75)'; ctx.lineWidth = 1.2 * s;
        for (let r = 0; r < 4; r++) {
          const y = -12 * s - r * 10 * s, w = (14 + r * 1.6) * s * bk;
          for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * w * .42, y, w * .22, 0, Math.PI); ctx.stroke(); }
        }
        // chest sun
        const pulse = .55 + .45 * Math.sin(t * 4);
        ctx.save(); ctx.translate(2 * s, -T * .66); ctx.rotate(t * .8);
        sunMark(ctx, 9 * s, 10, '#fff1a6', '#ff7a1a'); ctx.restore();
        U.glow(ctx, 2 * s, -T * .66, (18 + 14 * boost) * s, 'rgba(255,200,80,.9)', .45 + .3 * pulse + boost * .5);
        if (boost > 0) U.glow(ctx, 0, -T * .5, 60 * s, 'rgba(255,190,60,.6)', boost);
        ctx.restore();
        // ---- Kundal: glowing sun earrings ----
        ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate(J.headAng);
        ctx.strokeStyle = '#ffd25a'; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.arc(-2 * s, 9 * s, 4.5 * s, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#ffeaa0'; ctx.beginPath(); ctx.arc(-2 * s, 14 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
        U.glow(ctx, -2 * s, 11 * s, (13 + 12 * boost) * s, 'rgba(255,210,90,.95)', .55 + .25 * pulse + boost * .4);
        ctx.restore();
      }
    },
    poses: { windup: AIM, special: LOOSE, victory: HERO, super: SUN },
    projectile: {
      speed: 1050, dmg: 64,
      draw(ctx, p) {
        const d = p.vx > 0 ? 1 : -1;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 7; i++) {
          const k = i / 7, x = p.x - d * (24 + k * 150), w = (1 - k) * 12 * (.8 + .3 * Math.sin(p.t * 40 + i * 1.7));
          ctx.fillStyle = `rgba(255,${Math.round(220 - k * 140)},${Math.round(90 - k * 70)},${.55 * (1 - k)})`;
          ctx.beginPath(); ctx.ellipse(x, p.y + Math.sin(p.t * 30 + i) * 3 * k, 26 * (1 - k * .5), w, 0, 0, Math.PI * 2); ctx.fill();
        }
        U.glow(ctx, p.x, p.y, 36, 'rgba(255,210,100,.9)');
        ctx.restore();
        U.arrow(ctx, p.x, p.y, d > 0 ? 0 : Math.PI, 66, '#ffe08a', 'rgba(255,140,40,.6)');
      }
    },
    finisher: {
      name: 'Vasavi Shakti', weapon: 'Vasavi Shakti — spear of Indra', duration: 5.6,
      start(fx) {
        const d = fx.data;
        fx.zoom = 1.0; fx.dim = .5;
        fx.pose('A', SUN); fx.A.hideWeapon = true; fx.A.kavachGlow = 0;
        const h = fx.at('A', 'handF');
        fx.burst(h[0], h[1], 30, '#ffb347', 320, { g: -150 });
        d.beams = []; for (let i = 0; i < 9; i++) d.beams.push({ a: i / 9 * Math.PI * 2 + U.rand(-.2, .2), r: U.rand(380, 620), d: U.rand(0, .5) });
        d.bolts = [];
      },
      update(fx, dt) {
        const d = fx.data, t = fx.t, dir = fx.dir, A = fx.A, D = fx.D, G = fx.GROUND;
        d.sun = [A.x - dir * 70, G - 370];
        const hand = fx.at('A', 'handF');
        if (t > .25 && !d.s0) { d.s0 = 1; fx.sfx('super'); }
        // beat 1: sun blazes; rays converge into the raised hand (0 - 1.9)
        if (t > .6 && t < 1.85) {
          for (let i = 0; i < 4; i++) {
            const a = Math.random() * Math.PI * 2, r = U.rand(120, 260);
            fx.emit({ x: hand[0] + Math.cos(a) * r, y: hand[1] + Math.sin(a) * r, vx: -Math.cos(a) * r * 2.8, vy: -Math.sin(a) * r * 2.8, life: .34, size: U.rand(2, 4), color: Math.random() < .5 ? '#ffd27a' : '#fff4d0', shape: 'streak' });
          }
        }
        if (t > 1.0 && !d.form) { d.form = 1; fx.flash('#ffe6a0', .2, .4); fx.shake(6, .3); fx.sfx('whoosh'); }
        if (t > 1.85 && !d.formed) { d.formed = 1; fx.shake(10, .3); fx.flash('#fff2c0', .15, .35); fx.burst(hand[0], hand[1] - 120, 30, '#fff0b0', 520, { shape: 'streak' }); }
        // beat 2: Kavach defensive aura (1.9 - 2.75)
        if (t > 1.9 && !d.guard) { d.guard = 1; fx.pose('A', GUARD); fx.zoom = 1.18; fx.sfx('super'); A.tint = 'brightness(1.12) saturate(1.2)'; }
        A.kavachGlow = U.win(t, 1.85, 2.9);
        if (t > 2.0 && t < 2.75 && Math.random() < .5) {
          const c = fx.at('A', 'chest'), a = Math.random() * Math.PI * 2;
          fx.emit({ x: c[0] + Math.cos(a) * 120, y: c[1] + Math.sin(a) * 150, vx: 0, vy: -60, life: .6, size: 3, color: '#ffd27a', shape: 'petal', rot: a, vr: 3 });
        }
        if (t > 2.15 && !d.pulse1) { d.pulse1 = 1; const c = fx.at('A', 'chest'); fx.emit({ x: c[0], y: c[1], shape: 'ring', size: 40, life: .6, color: '#ffd27a' }); fx.shake(5, .2); }
        // beat 3: wind up and hurl (2.75 - 3.05)
        if (t > 2.75 && !d.wind) { d.wind = 1; fx.pose('A', WIND); fx.zoom = 1.14; A.tint = null; fx.sfx('whoosh'); }
        if (t > 3.02 && !d.thrown) {
          d.thrown = 1; fx.pose('A', THROW);
          d.spear = { x: hand[0], y: hand[1], sx: hand[0], sy: hand[1], tx: D.x - dir * 20, ty: G + D.y - 150 };
          fx.flash('#fff2c0', .12, .5); fx.shake(14, .25); fx.sfx('whoosh'); fx.zoom = 1.04;
        }
        if (d.spear && !d.pierce) {
          d.spear.x += dir * 2900 * dt; d.spear.y = U.lerp(d.spear.y, d.spear.ty, 1 - Math.exp(-dt * 20));
          if (Math.random() < .9) fx.emit({ x: d.spear.x - dir * 60, y: d.spear.y + U.rand(-10, 10), vx: -dir * U.rand(100, 300), vy: U.rand(-80, 80), life: .5, size: U.rand(3, 6), color: U.pick(['#ffd27a', '#ff9a3c', '#fff4d0']) });
          if ((d.spear.x - d.spear.tx) * dir >= 0) {
            d.pierce = t; d.spear.x = d.spear.tx; d.spear.y = d.spear.ty;
            fx.hit(.25, { x: d.spear.tx, y: d.spear.ty, color: '#ffe08a', shake: 18 });
            fx.flash('#ffd27a', .12, .45); fx.pose('D', 'hit'); fx.zoom = 1.2;
          }
        }
        // beat 4: blinding golden explosion + vajra aftershock
        if (d.pierce && t > d.pierce + .18 && !d.boom) {
          d.boom = t; const x = d.spear.tx, y = d.spear.ty;
          fx.hit(.45, { x, y, color: '#fff2c0', shake: 36 });
          fx.flash('#fff6d8', .6, .97); fx.shake(36, .8); fx.sfx('boom'); fx.zoom = 1.34;
          fx.burst(x, y, 80, '#ffd27a', 1000, { size: 5 });
          fx.burst(x, y, 40, '#fff4d0', 700, { shape: 'streak', size: 3 });
          fx.burst(x, G - 10, 30, '#ff9a3c', 600, { g: 1200, life: .9 });
          for (let i = 0; i < 3; i++) fx.emit({ x, y, shape: 'ring', size: 30 + i * 20, life: .7 + i * .2, color: i ? '#ffb347' : '#ffffff' });
        }
        if (d.boom && t > d.boom + .42 && !d.after) {
          d.after = t; const x = d.spear.tx;
          fx.hit(.3, { x, y: G - 120, color: '#e8f0ff', shake: 22 });
          fx.flash('#eaf0ff', .18, .5); fx.sfx('boom');
          fx.burst(x, G - 10, 40, '#dfe8ff', 700, { g: 900 });
        }
        if (d.after && t < d.after + .3) d.bolts = [0, 1, 2].map(() => ({ x: d.spear.tx + U.rand(-60, 60) }));
        else d.bolts = [];
        if (d.pierce) {
          const k = U.ramp(t, d.pierce, d.pierce + 1.2);
          fx.defOffset(dir * (30 + 110 * U.easeOut(k)), -Math.sin(U.ramp(t, d.pierce + .15, d.pierce + 1.2) * Math.PI) * 110, -dir * .6 * U.ramp(t, d.pierce + .2, d.pierce + 1.1));
        }
        if (d.boom && t > d.boom + .7) fx.zoom = 1.14;
        // beat 5: hero pose, Vijaya returns, sun sets
        if (t > 4.6 && !d.hero) {
          d.hero = 1; fx.pose('A', HERO); A.hideWeapon = false;
          const h = fx.at('A', 'handF'); fx.burst(h[0], h[1], 26, '#ffd27a', 260, { g: -120 });
        }
        if (d.hero) A.kavachGlow = .5 + .3 * Math.sin(t * 6);
      },
      drawBack(ctx, fx) {
        const d = fx.data, t = fx.t, dir = fx.dir, G = fx.GROUND, W = fx.W;
        const S = d.sun || [fx.A.x - dir * 40, G - 350];
        const rise = U.easeOut(U.ramp(t, .05, 1.1)), fade = 1 - U.ramp(t, 4.9, 5.6) * .6;
        const blaze = rise * fade * (1 + .5 * U.win(t, .9, 2.0));
        // golden sky
        let g = ctx.createLinearGradient(0, -60, 0, G);
        g.addColorStop(0, `rgba(120,40,10,${.55 * rise * fade})`); g.addColorStop(.6, `rgba(255,130,30,${.22 * rise * fade})`); g.addColorStop(1, `rgba(255,200,90,${.15 * rise * fade})`);
        ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, G + 200);
        // sun rays (rotating wedges)
        ctx.save(); ctx.translate(S[0], S[1] + (1 - rise) * 160); ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 20; i++) {
          const a = i * Math.PI / 10 + t * .25, w = i % 2 ? .035 : .06, len = i % 2 ? 700 : 1000;
          ctx.fillStyle = `rgba(255,${i % 2 ? 200 : 170},90,${.16 * blaze})`;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - w) * len, Math.sin(a - w) * len); ctx.lineTo(Math.cos(a + w) * len, Math.sin(a + w) * len); ctx.fill();
        }
        U.glow(ctx, 0, 0, 420 * Math.min(1.3, blaze), 'rgba(255,160,50,.6)', Math.min(1, blaze));
        U.glow(ctx, 0, 0, 170, 'rgba(255,230,150,.7)', Math.min(1, blaze));
        // sun disc with a turning mandala rim
        const R = 88 * rise;
        if (R > 2) {
          const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, R); sg.addColorStop(0, '#fffbe8'); sg.addColorStop(.6, '#ffe08a'); sg.addColorStop(1, '#ffa02a');
          ctx.globalAlpha = fade; ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
          ctx.rotate(-t * .6);
          ctx.strokeStyle = 'rgba(255,140,30,.7)'; ctx.lineWidth = 3;
          for (let i = 0; i < 24; i++) { ctx.rotate(Math.PI / 12); ctx.beginPath(); ctx.moveTo(R * 1.06, 0); ctx.lineTo(R * 1.22, -6); ctx.lineTo(R * 1.38, 0); ctx.lineTo(R * 1.22, 6); ctx.closePath(); ctx.stroke(); }
          ctx.strokeStyle = 'rgba(255,190,80,.8)'; ctx.beginPath(); ctx.arc(0, 0, R * .72, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
        // vajra glyph in the sky while the Shakti forms
        const va = U.win(t, 1.0, 3.2);
        if (va > 0) {
          const vx = U.lerp(fx.A.x, fx.D.x, .6), vy = 255;
          U.glow(ctx, vx, vy, 200, 'rgba(255,200,110,.4)', va);
          drawVajra(ctx, vx, vy, .75, va);
          if (Math.random() < .3) U.lightning(ctx, vx + U.rand(-100, 100), vy, vx + U.rand(-260, 260), vy + U.rand(60, 160), { segs: 8, jag: 18, width: 6, color: '#fffbe8', glow: 'rgba(255,200,110,.35)' });
        }
        // converging beams from the sun and sky into the hand
        if (t > .55 && t < 2.0) {
          const h = fx.at('A', 'handF');
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          d.beams.forEach(b => {
            const k = U.win(t, .55 + b.d * .6, 1.95), sx = h[0] + Math.cos(b.a) * b.r, sy = h[1] + Math.sin(b.a) * b.r * .8;
            if (k <= 0) return;
            const nx = -Math.sin(b.a), ny = Math.cos(b.a), w = 26 * k;
            const bg = ctx.createLinearGradient(sx, sy, h[0], h[1]); bg.addColorStop(0, 'rgba(255,200,90,0)'); bg.addColorStop(1, `rgba(255,245,200,${.8 * k})`);
            ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(sx + nx * w, sy + ny * w); ctx.lineTo(h[0], h[1]); ctx.lineTo(sx - nx * w, sy - ny * w); ctx.fill();
          });
          ctx.restore();
        }
        // Kavach aura: sun-mandala dome
        const ka = U.win(t, 1.85, 2.95);
        if (ka > 0) {
          const c = fx.at('A', 'chest');
          ctx.save(); ctx.translate(c[0], c[1] + 30); ctx.globalCompositeOperation = 'lighter';
          U.glow(ctx, 0, 0, 260, 'rgba(255,190,60,.55)', ka);
          for (let r = 0; r < 2; r++) {
            ctx.save(); ctx.rotate(t * (r ? -.9 : .7)); ctx.strokeStyle = `rgba(255,${r ? 200 : 230},120,${.7 * ka})`; ctx.lineWidth = r ? 3 : 5;
            const RR = 170 + r * 34; ctx.beginPath(); ctx.ellipse(0, 0, RR * .82, RR, 0, 0, Math.PI * 2); ctx.stroke();
            for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; ctx.beginPath(); ctx.moveTo(Math.cos(a) * RR * .82, Math.sin(a) * RR); ctx.lineTo(Math.cos(a) * RR * .95, Math.sin(a) * RR * 1.15); ctx.stroke(); }
            ctx.restore();
          }
          ctx.fillStyle = `rgba(255,200,90,${.12 * ka})`; ctx.beginPath(); ctx.ellipse(0, 0, 140, 170, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        // explosion backdrop
        if (d.boom) {
          const k = U.ramp(t, d.boom, d.boom + 1.2), x = d.spear.tx, y = d.spear.ty;
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          for (let i = 0; i < 18; i++) {
            const a = i * Math.PI / 9 + d.boom * 7, len = 900 * U.easeOut(k * 2);
            ctx.fillStyle = `rgba(255,220,140,${.35 * (1 - k)})`;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a - .05) * len, y + Math.sin(a - .05) * len); ctx.lineTo(x + Math.cos(a + .05) * len, y + Math.sin(a + .05) * len); ctx.fill();
          }
          ctx.restore();
          U.glow(ctx, x, y, 200 + 500 * U.easeOut(k), 'rgba(255,170,60,.8)', 1 - k);
        }
      },
      drawFront(ctx, fx) {
        const d = fx.data, t = fx.t, dir = fx.dir, A = fx.A, G = fx.GROUND;
        const L = 310;
        // the Shakti held: forms upright above the hand, then drawn back for the throw
        if (t > .95 && !d.thrown && A.J) {
          const h = fx.at('A', 'handF');
          const reveal = U.easeOut(U.ramp(t, .95, 1.85));
          const windK = U.easeInOut(U.ramp(t, 2.72, 2.98));
          const ang = U.lerp(-Math.PI / 2 + Math.sin(t * 3) * .03, -.12, windK);
          const glow = .7 + .3 * Math.sin(t * 20) + (t > 2.6 ? .3 : 0);
          // grip a little below the centre so the blade towers over him
          drawShakti(ctx, h[0], h[1], ang, dir, L, reveal, t, glow);
          if (reveal < 1) {
            const tipD = .66 * L * reveal;
            U.glow(ctx, h[0] + dir * Math.cos(ang) * tipD, h[1] + Math.sin(ang) * tipD, 60, 'rgba(255,245,200,.95)');
            U.glow(ctx, h[0] - dir * Math.cos(ang) * .42 * L * reveal, h[1] - Math.sin(ang) * .42 * L * reveal, 40, 'rgba(255,230,160,.9)');
          }
          U.glow(ctx, h[0], h[1], 50, 'rgba(255,230,150,.8)', .7);
        }
        // in flight: sun-flare trail
        if (d.spear && !d.boom) {
          const sp = d.spear, x0 = sp.sx, x1 = sp.x;
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          const tg = ctx.createLinearGradient(x1, 0, x0, 0); tg.addColorStop(0, 'rgba(255,245,210,.95)'); tg.addColorStop(.4, 'rgba(255,170,60,.5)'); tg.addColorStop(1, 'rgba(255,120,30,0)');
          ctx.fillStyle = tg; ctx.beginPath(); ctx.moveTo(x1, sp.y - 26); ctx.lineTo(x0, sp.sy - 4); ctx.lineTo(x0, sp.sy + 4); ctx.lineTo(x1, sp.y + 26); ctx.fill();
          // lens-flare discs strung along the path
          for (let i = 1; i <= 5; i++) { const k = i / 6; const fxp = U.lerp(x1, x0, k), fyp = U.lerp(sp.y, sp.sy, k); U.ring(ctx, fxp, fyp, 14 + i * 7, '#ffd27a', 3, .6 * (1 - k)); U.glow(ctx, fxp, fyp, 20 + i * 6, 'rgba(255,200,110,.5)', .7 * (1 - k)); }
          ctx.restore();
          if (!d.pierce) drawShakti(ctx, sp.x, sp.y, Math.atan2(sp.ty - sp.y, Math.abs(sp.tx - sp.x) + 200), dir, L, 1, t, 1.3);
        }
        // embedded spear, glowing as it detonates
        if (d.pierce && !d.boom) {
          U.glow(ctx, d.spear.tx, d.spear.ty, 120 + 400 * U.ramp(t, d.pierce, d.pierce + .18), 'rgba(255,240,190,.95)');
        }
        if (d.boom) {
          const k = U.ramp(t, d.boom, d.boom + 1.0), x = d.spear.tx, y = d.spear.ty;
          // fireball layers
          U.glow(ctx, x, y, 140 + 300 * U.easeOut(k), 'rgba(255,250,220,.95)', 1 - k);
          U.glow(ctx, x, y, 80 + 200 * U.easeOut(k), 'rgba(255,200,90,.9)', 1 - k);
          U.ring(ctx, x, y, 40 + 460 * U.easeOut(k), '#ffe08a', 12, 1 - k);
          U.ring(ctx, x, G - 4, 30 + 600 * U.easeOut(k), '#ffb347', 8, (1 - k) * .8);
          // dust/light dome on the ground
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,190,90,${.35 * (1 - k)})`;
          ctx.beginPath(); ctx.ellipse(x, G, 120 + 380 * U.easeOut(k), 40 + 60 * k, 0, Math.PI, 0); ctx.fill(); ctx.restore();
        }
        // vajra lightning aftershock from the sky
        d.bolts.forEach(b => U.lightning(ctx, b.x + U.rand(-80, 80), -20, b.x, G - 20, { segs: 14, jag: 30, width: 12, color: '#ffffff', glow: 'rgba(170,190,255,.45)' }));
        if (d.after) { const k = U.ramp(t, d.after, d.after + .5); U.ring(ctx, d.spear.tx, G - 10, 30 + 300 * k, '#dfe8ff', 6, 1 - k); }
      },
      end(fx) { fx.A.hideWeapon = false; fx.A.kavachGlow = 0; }
    }
  });
})();
