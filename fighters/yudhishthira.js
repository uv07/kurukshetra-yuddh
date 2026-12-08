/* Yudhishthira — Dharmaraja. Royal shakti spear; finisher: Dharma Shakti. */
(function () {
  const U = Game.util;
  const IVORY = '#f4eedb', GOLD = '#e8bd4a', GOLD_D = '#a87a1e', BLUE = '#2546a8', BLUE_D = '#162a6b';

  // in-hand ornate spear (origin = hand, +x along forearm)
  function handSpear(ctx, f) {
    const sup = f.state === 'super';
    ctx.save(); ctx.lineCap = 'round';
    // shaft
    ctx.strokeStyle = '#5b3b1c'; ctx.lineWidth = 6.5; ctx.beginPath(); ctx.moveTo(-66, 0); ctx.lineTo(82, 0); ctx.stroke();
    const g = ctx.createLinearGradient(0, -3, 0, 3); g.addColorStop(0, '#fff6df'); g.addColorStop(.5, '#e7d3a6'); g.addColorStop(1, '#b8955c');
    ctx.strokeStyle = g; ctx.lineWidth = 4.2; ctx.beginPath(); ctx.moveTo(-65, 0); ctx.lineTo(81, 0); ctx.stroke();
    // blue/gold bands
    for (let x = -52; x < 76; x += 20) { ctx.fillStyle = (x / 22 | 0) % 2 ? BLUE : GOLD; ctx.fillRect(x, -3.6, 4, 7.2); }
    // butt cap
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(-66, -4); ctx.lineTo(-77, 0); ctx.lineTo(-66, 4); ctx.closePath(); ctx.fill();
    // collar + jewel
    ctx.fillStyle = GOLD; ctx.strokeStyle = GOLD_D; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(82, 0, 4, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(84, -7); ctx.quadraticCurveTo(92, -11, 90, -3); ctx.lineTo(86, 0); ctx.lineTo(90, 3); ctx.quadraticCurveTo(92, 11, 84, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4f86ff'; ctx.beginPath(); ctx.arc(82, 0, 2.6, 0, Math.PI * 2); ctx.fill();
    // leaf blade
    const bg = ctx.createLinearGradient(0, -8, 0, 8); bg.addColorStop(0, '#ffffff'); bg.addColorStop(.5, '#d9dee8'); bg.addColorStop(1, '#8e97a8');
    ctx.fillStyle = bg; ctx.strokeStyle = '#59606e'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(88, 0); ctx.quadraticCurveTo(101, -10, 128, 0); ctx.quadraticCurveTo(101, 10, 88, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(92, 0); ctx.lineTo(121, 0); ctx.stroke();
    // tassel
    ctx.strokeStyle = '#f6f0ff'; ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(79, 6); ctx.quadraticCurveTo(77 + i * 3, 13, 75 + i * 4, 20); ctx.stroke(); }
    ctx.fillStyle = BLUE; ctx.beginPath(); ctx.arc(79, 7, 2.6, 0, Math.PI * 2); ctx.fill();
    if (sup) U.glow(ctx, 110, 0, 40, 'rgba(255,240,190,.6)');
    ctx.restore();
  }

  // big summoned spear in world space. len = full length; tip at +len/2 along angle
  function bigSpear(ctx, x, y, ang, len, light, reveal) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    const h = len / 2;
    if (reveal != null && reveal < 1) { // reveal from tip backwards
      const cut = h - len * reveal;
      ctx.beginPath(); ctx.rect(cut, -60, len + 40, 120); ctx.clip();
    }
    // outer aura
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const ag = ctx.createLinearGradient(0, -40, 0, 40);
    ag.addColorStop(0, 'rgba(255,230,150,0)'); ag.addColorStop(.5, `rgba(255,236,170,${.35 + .4 * light})`); ag.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = ag; ctx.fillRect(-h - 10, -40, len + 30, 80);
    ctx.restore();
    // shaft
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#4a2f14'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-h, 0); ctx.lineTo(h * .55, 0); ctx.stroke();
    const sg = ctx.createLinearGradient(0, -7, 0, 7); sg.addColorStop(0, '#fffaf0'); sg.addColorStop(.45, '#efdcaf'); sg.addColorStop(1, '#a9874e');
    ctx.strokeStyle = sg; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(-h + 2, 0); ctx.lineTo(h * .55, 0); ctx.stroke();
    // spiral gold inlay
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5;
    for (let s = -h + 30; s < h * .5; s += 26) { ctx.beginPath(); ctx.moveTo(s, -5.5); ctx.lineTo(s + 13, 5.5); ctx.stroke(); }
    // grip wrap (blue)
    ctx.fillStyle = BLUE; ctx.fillRect(-h * .25, -7, h * .3, 14);
    ctx.strokeStyle = '#6c8cff'; ctx.lineWidth = 1.5;
    for (let s = -h * .25; s < h * .05; s += 7) { ctx.beginPath(); ctx.moveTo(s, -7); ctx.lineTo(s + 5, 7); ctx.stroke(); }
    // butt finial
    ctx.fillStyle = GOLD; ctx.strokeStyle = GOLD_D; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-h, -9); ctx.lineTo(-h - 26, 0); ctx.lineTo(-h, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-h + 4, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // collar: lotus petals + sapphire
    const cx = h * .55;
    ctx.fillStyle = GOLD;
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath(); ctx.moveTo(cx - 14, 0); ctx.quadraticCurveTo(cx - 4, i * 30, cx + 18, i * 26); ctx.quadraticCurveTo(cx + 6, i * 12, cx + 10, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(cx, 0, 11, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3d74ff'; ctx.beginPath(); ctx.arc(cx, 0, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#cfe0ff'; ctx.beginPath(); ctx.arc(cx - 2, -2, 2.4, 0, Math.PI * 2); ctx.fill();
    // tassels
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(cx - 8, 14); ctx.quadraticCurveTo(cx - 14 - i * 4, 40, cx - 26 - i * 5, 58); ctx.stroke(); }
    // broad leaf blade
    const b0 = cx + 14, b1 = h + 10;
    const bg = ctx.createLinearGradient(0, -30, 0, 30);
    bg.addColorStop(0, '#ffffff'); bg.addColorStop(.5, light > .5 ? '#fff6dc' : '#dfe4ee'); bg.addColorStop(1, '#8792a6');
    ctx.fillStyle = bg; ctx.strokeStyle = '#4c5466'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(b0, 0);
    ctx.bezierCurveTo(b0 + 20, -34, b1 - 70, -30, b1, 0);
    ctx.bezierCurveTo(b1 - 70, 30, b0 + 20, 34, b0, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    // engraved inner line + ridge
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(b0 + 14, 0); ctx.bezierCurveTo(b0 + 30, -18, b1 - 70, -16, b1 - 18, 0); ctx.bezierCurveTo(b1 - 70, 16, b0 + 30, 18, b0 + 14, 0); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(b0 + 6, 0); ctx.lineTo(b1 - 6, 0); ctx.stroke();
    // small chakra engraving on blade
    ctx.strokeStyle = BLUE; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(b0 + 40, 0, 8, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(b0 + 40, 0); ctx.lineTo(b0 + 40 + Math.cos(a) * 8, Math.sin(a) * 8); ctx.stroke(); }
    // light fill
    if (light > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      U.glow(ctx, b1 - 30, 0, 90 + 60 * light, `rgba(255,240,190,${.7 * light})`);
      ctx.strokeStyle = `rgba(255,250,225,${.8 * light})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-h, 0); ctx.lineTo(b1, 0); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    if (reveal != null && reveal < 1) { // bright forging edge
      const ex = x + Math.cos(ang) * (h - len * reveal), ey = y + Math.sin(ang) * (h - len * reveal);
      U.glow(ctx, ex, ey, 70, 'rgba(255,245,200,.95)');
    }
  }

  // wheel of dharma
  function chakra(ctx, x, y, r, rot, a) {
    if (a <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= a; ctx.globalCompositeOperation = 'lighter';
    U.glow(ctx, 0, 0, r * 1.5, 'rgba(255,230,160,.25)');
    ctx.rotate(rot);
    ctx.strokeStyle = 'rgba(255,226,140,.95)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,240,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r * .9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 1.08, 0, Math.PI * 2); ctx.stroke();
    // 24 spokes with ornate tips
    for (let i = 0; i < 24; i++) {
      const an = i * Math.PI / 12, c = Math.cos(an), s = Math.sin(an);
      ctx.strokeStyle = 'rgba(255,236,180,.6)'; ctx.lineWidth = i % 2 ? 2 : 4;
      ctx.beginPath(); ctx.moveTo(c * r * .2, s * r * .2); ctx.lineTo(c * r * .9, s * r * .9); ctx.stroke();
      ctx.fillStyle = 'rgba(255,240,200,.9)';
      ctx.beginPath(); ctx.arc(c * r * .55, s * r * .55, i % 2 ? 2.5 : 4, 0, Math.PI * 2); ctx.fill();
      // outer petal flames
      ctx.save(); ctx.rotate(an); ctx.fillStyle = 'rgba(255,215,120,.55)';
      ctx.beginPath(); ctx.moveTo(r * 1.08, -7); ctx.quadraticCurveTo(r * 1.22, 0, r * 1.08, 7); ctx.quadraticCurveTo(r * 1.32, 0, r * 1.08, -7); ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = 'rgba(255,250,230,.95)'; ctx.beginPath(); ctx.arc(0, 0, r * .2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(90,130,255,.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, r * .14, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  // poses used in the finisher
  const PZ = {
    summon: { lean: -.06, head: -.22, hipB: -.1, kneeB: .55, hipF: .22, kneeF: .45, shB: -2.15, elB: -.35, shF: 2.15, elF: .35 },
    raise: { lean: -.12, head: -.12, hipB: -.15, kneeB: .5, hipF: .25, kneeF: .45, shB: .9, elB: 1.2, shF: -2.6, elF: .5 },
    hurl: { lean: .32, head: .08, hipB: -.5, kneeB: .4, hipF: .55, kneeF: .5, shB: -.4, elB: .6, shF: 1.6, elF: 0 },
    palm: { lean: .02, head: -.05, hipB: -.2, kneeB: .45, hipF: .25, kneeF: .4, shB: .5, elB: 1.9, shF: 1.6, elF: -.35 }
  };

  Game.register({
    id: 'yudhishthira', name: 'Yudhishthira', title: 'Dharmaraja', side: 'pandava',
    weapon: 'Shakti (royal spear)', blurb: 'Eldest Pandava, son of Dharma — his truthful spear felled King Shalya.',
    stats: { speed: .97, jump: .95, health: 1.12 },
    rig: {
      build: { height: 1.03, bulk: 1.0 }, head: 'crown',
      colors: { skin: '#c99263', hair: '#1a110c', cloth: IVORY, armour: '#ece4cc', trim: GOLD, accent: BLUE, jewel: '#3b6cff' },
      moustache: true, beard: '#1f1510', beardLong: false, tilak: '#e04a2a', angryBrow: false, hairLong: true, eyeColor: '#2a1608',
      drawWeapon: handSpear,
      decorate(ctx, J, f, layer) {
        const s = J.scale;
        if (layer === 'back') {
          if (f.state === 'super') U.glow(ctx, J.chest[0], J.chest[1], 110, 'rgba(255,236,170,.45)');
          // royal blue uttariya cape with gold border
          const n = J.neck, sw = Math.sin((f.st || 0) * 2.2) * 4;
          ctx.fillStyle = BLUE_D; ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(n[0] + 6, n[1] + 4);
          ctx.quadraticCurveTo(n[0] - 34 * s, n[1] + 40 * s, n[0] - 40 * s + sw, J.hip[1] + 30 * s);
          ctx.lineTo(n[0] - 12 * s + sw, J.hip[1] + 26 * s);
          ctx.quadraticCurveTo(n[0] - 8 * s, n[1] + 40 * s, n[0] + 10, n[1] + 10); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else {
          // ivory uttariya over shoulder with gold border
          ctx.save(); ctx.translate(J.hip[0], J.hip[1]); ctx.rotate(J.lean);
          const T = J.L.torso;
          ctx.strokeStyle = IVORY; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(-14 * s, -T + 6 * s); ctx.quadraticCurveTo(2 * s, -T * .55, 14 * s, -12 * s); ctx.stroke();
          ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5 * s; ctx.beginPath(); ctx.moveTo(-11 * s, -T + 6 * s); ctx.quadraticCurveTo(5 * s, -T * .55, 16 * s, -14 * s); ctx.stroke();
          // royal pendant
          ctx.fillStyle = '#3b6cff'; ctx.beginPath(); ctx.arc(2 * s, -T + 13 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }
    },
    poses: {
      special: { lean: .28, head: .05, hipB: -.5, kneeB: .15, hipF: .65, kneeF: .35, shB: .25, elB: 1.6, shF: 1.57, elF: .02 },
      windup: { lean: -.14, head: -.05, hipB: -.3, kneeB: .25, hipF: .35, kneeF: .35, shB: .5, elB: 1.4, shF: -1.4, elF: 2.5 },
      victory: { lean: 0, head: -.1, hipB: -.15, kneeB: .15, hipF: .2, kneeF: .2, shB: .35, elB: 2.0, shF: .55, elF: 2.55 },
      super: PZ.summon
    },
    finisher: {
      name: 'Dharma Shakti', weapon: 'Shakti — the spear of truth', duration: 5.4,
      start(fx) {
        fx.dim = .45; fx.zoom = 1.12; fx.pose('A', PZ.summon); fx.A.hideWeapon = true;
        Object.assign(fx.data, { hits: 0, spearX: 0, spearY: 0 });
        fx.sfx('super');
      },
      update(fx, dt) {
        const t = fx.t, d = fx.data, dir = fx.dir, A = fx.A, D = fx.D, G = fx.GROUND;
        // levitation — a hand's breadth above the earth (raised for the camera)
        const lift = 38 * U.easeInOut(U.ramp(t, .15, 1.2)) * (1 - U.easeInOut(U.ramp(t, 4.75, 5.25)));
        A.tint = t < 4.9 ? `brightness(${1 + .08 * U.ramp(t, .2, 1)})` : null;
        fx.atkOffset(0, -lift + Math.sin(t * 2.4) * 3 * (lift / 38), 0);
        // crumbling earth below
        if (t > .1 && t < 1.6 && Math.random() < .7) {
          const x = A.x + U.rand(-120, 120);
          fx.emit({ x, y: G + U.rand(-4, 10), vx: U.rand(-30, 30), vy: U.rand(40, 120), g: 900, life: .9, glow: false, color: '#4a2a16', rot: U.rand(0, 6), vr: U.rand(-6, 6),
            draw(c, p) { c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = '#5a3420'; c.fillRect(-6, -4, 12, 8); c.fillStyle = '#7a4a2a'; c.fillRect(-6, -4, 12, 3); } });
        }
        // rising motes of light
        if (t < 4.6 && Math.random() < .8) fx.emit({ x: A.x + U.rand(-140, 140), y: G - U.rand(0, 60), vx: 0, vy: U.rand(-90, -40), life: 1.6, size: U.rand(2, 4), color: U.pick(['#fff1c4', '#ffe08a', '#bcd0ff']) });
        // phase: summon (pose), raise (1.4), hurl (2.3), palm shockwave (3.45), victory (4.55)
        if (t > 1.45 && !d.raise) { d.raise = 1; fx.pose('A', PZ.raise); fx.zoom = 1.28; fx.sfx('whoosh'); }
        if (t > 2.3 && !d.hurl) { d.hurl = 1; fx.pose('A', PZ.hurl); fx.zoom = 1.18; fx.sfx('whoosh'); fx.shake(6, .2); d.hx = fx.at('A', 'handF'); }
        // spear passes straight through the guard
        const pierceT = 2.47;
        if (t > pierceT && d.hits === 0) {
          d.hits = 1; fx.pose('D', 'hit'); D.tint = 'brightness(1.6) sepia(.4)';
          fx.hit(.4, { x: D.x, y: G + D.y - 160, color: '#fff3c4', shake: 20 });
          fx.flash('#fffbe8', .2, .4); fx.sfx('boom');
          fx.burst(D.x, G - 160, 30, '#fff1c4', 700, { shape: 'streak', size: 3 });
          fx.emit({ x: D.x, y: G - 160, shape: 'ring', size: 26, life: .5, color: '#fff3c4' });
        }
        if (t > pierceT) {
          const k = U.easeOut(U.ramp(t, pierceT, 3.3));
          fx.defOffset(-D.facing * 60 * k, -38 * U.win(t, pierceT, 3.9), -.15 * k);
        }
        if (t > 2.95 && d.hits === 1) {
          d.hits = 2; fx.hit(.25, { x: D.x - dir * 30, y: G + D.y - 150, color: '#ffe08a', shake: 12 }); fx.flash('#ffe9a8', .15, .4);
          for (let i = 0; i < 16; i++) fx.emit({ x: D.x, y: G - 150 + U.rand(-30, 30), vx: dir * U.rand(500, 900), vy: U.rand(-80, 80), life: .5, size: 3, shape: 'streak', color: '#fff6d6' });
        }
        if (t > 3.45 && !d.palm) { d.palm = 1; fx.pose('A', PZ.palm); fx.zoom = 1.2; fx.sfx('super'); }
        if (t > 3.8 && d.hits === 2) {
          d.hits = 3; fx.hit(.35, { x: D.x, y: G + D.y - 140, color: '#fff3c4', shake: 28 });
          fx.flash('#ffffff', .3, .6); fx.sfx('boom'); fx.zoom = 1.36; D.tint = 'brightness(1.9)';
          fx.burst(D.x, G - 120, 40, '#ffe08a', 900, { g: 400 });
          fx.burst(D.x, G - 10, 24, '#d8c49a', 500, { g: 900, glow: false });
        }
        if (t > 3.8) { const k = U.easeOut(U.ramp(t, 3.8, 4.4)); fx.defOffset(-D.facing * (60 + 30 * k), -60 * U.win(t, 3.8, 4.6), -.15 - .5 * k); }
        if (t > 4.4) { fx.zoom = 1.15; D.tint = null; }
        if (t > 4.55 && !d.vic) { d.vic = 1; A.hideWeapon = false; fx.pose('A', 'victory'); fx.flash('#fff3c4', .2, .4); fx.burst(fx.at('A', 'handF')[0], fx.at('A', 'handF')[1], 22, '#fff1c4', 320); }
      },
      drawBack(ctx, fx) {
        const t = fx.t, A = fx.A, G = fx.GROUND, dir = fx.dir;
        const mood = U.ramp(t, 0, 1.2) * (1 - U.ramp(t, 5.0, 5.4));
        // serene white-gold sky
        ctx.save();
        const sky = ctx.createLinearGradient(0, -100, 0, G);
        sky.addColorStop(0, `rgba(255,246,220,${.3 * mood})`); sky.addColorStop(.6, `rgba(255,214,140,${.16 * mood})`); sky.addColorStop(1, `rgba(255,200,110,${.06 * mood})`);
        ctx.fillStyle = sky; ctx.fillRect(-200, -200, fx.W + 400, G + 200);
        ctx.restore();
        const cx = A.x - dir * 6, cy = G - 225 - 30 * U.ramp(t, .15, 1.2);
        // god rays
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 16; i++) {
          const a = i * Math.PI / 8 + t * .08, w = .06;
          ctx.fillStyle = `rgba(255,236,180,${(i % 2 ? .04 : .08) * mood})`;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a - w) * 1500, cy + Math.sin(a - w) * 1500); ctx.lineTo(cx + Math.cos(a + w) * 1500, cy + Math.sin(a + w) * 1500); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
        // dharma chakra
        const ca = U.easeOut(U.ramp(t, .25, 1.1)) * (1 - U.ramp(t, 4.9, 5.35));
        chakra(ctx, cx, cy, 170 * (.6 + .4 * U.easeOut(U.ramp(t, .25, 1.2))) + 14 * U.win(t, 3.45, 4.1), t * .35 * dir, ca);
        // the ground falls away beneath him
        const gk = U.easeOut(U.ramp(t, .1, 1.0)) * (1 - U.easeInOut(U.ramp(t, 4.9, 5.35)));
        if (gk > 0) {
          const rw = 190 * gk, rh = 46 * gk;
          ctx.save();
          const dg = ctx.createRadialGradient(A.x, G + 30, 20, A.x, G + 30, 420);
          dg.addColorStop(0, `rgba(8,4,12,${.55 * gk})`); dg.addColorStop(1, 'rgba(8,4,12,0)');
          ctx.fillStyle = dg; ctx.fillRect(A.x - 440, G - 20, 880, 200);
          const vg = ctx.createRadialGradient(A.x, G + 8, 4, A.x, G + 8, rw);
          vg.addColorStop(0, '#05030a'); vg.addColorStop(.7, '#120a14'); vg.addColorStop(1, '#2a1608');
          ctx.fillStyle = vg; ctx.beginPath(); ctx.ellipse(A.x, G + 8, rw, rh, 0, 0, Math.PI * 2); ctx.fill();
          // depth: light shining up from the abyss and crumbling rim
          ctx.globalCompositeOperation = 'lighter';
          U.glow(ctx, A.x, G + 8, rw * .8, `rgba(255,230,160,${.35 * gk})`);
          ctx.globalCompositeOperation = 'source-over';
          ctx.strokeStyle = '#3a2010'; ctx.lineWidth = 5;
          ctx.beginPath();
          for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2, j = 1 + Math.sin(i * 7.3) * .07; const px = A.x + Math.cos(a) * rw * j, py = G + 8 + Math.sin(a) * rh * j; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
          ctx.stroke();
          // cracks radiating outward
          ctx.strokeStyle = `rgba(30,14,6,${.8 * gk})`; ctx.lineWidth = 2.5;
          for (let i = 0; i < 9; i++) { const a = i * .7 + .2; const sx = A.x + Math.cos(a) * rw, sy = G + 8 + Math.sin(a) * rh; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a) * 60 * gk, sy + Math.sin(a) * 14 * gk + 4); ctx.lineTo(sx + Math.cos(a + .4) * 100 * gk, sy + Math.sin(a) * 20 * gk); ctx.stroke(); }
          ctx.restore();
        }
        // pillar of light under the floating king
        const pl = U.ramp(t, .3, 1.2) * (1 - U.ramp(t, 4.8, 5.3));
        if (pl > 0) {
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          ctx.translate(A.x, G - 20); ctx.scale(.4, 1);
          const pg = ctx.createRadialGradient(0, 0, 0, 0, 0, 260);
          pg.addColorStop(0, `rgba(255,244,200,${.5 * pl})`); pg.addColorStop(1, 'rgba(255,240,190,0)');
          ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, 0, 260, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          U.ring(ctx, A.x, G - 4, 0, '#fff', 1, 0);
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,236,170,${.7 * pl})`; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(A.x, G - 4, 80 + 8 * Math.sin(t * 3), 14, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        }
      },
      drawFront(ctx, fx) {
        const t = fx.t, A = fx.A, D = fx.D, G = fx.GROUND, dir = fx.dir, d = fx.data;
        const ang0 = dir > 0 ? 0 : Math.PI;
        // 1) materialise vertically before him
        if (t > .35 && t < 1.45) {
          const rv = U.easeInOut(U.ramp(t, .4, 1.25));
          const sx = A.x + dir * 50, sy = G - 315 - 20 * U.ramp(t, .15, 1.2) + Math.sin(t * 3) * 4;
          d.a0 = dir > 0 ? -.18 : -Math.PI + .18;
          bigSpear(ctx, sx, sy, d.a0, 400, .3 + .3 * Math.sin(t * 6), rv);
          // converging light streaks
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,240,200,.5)'; ctx.lineWidth = 2;
          for (let i = 0; i < 10; i++) { const a = i * .63 + t * 2, r1 = 220 * (1 - ((t * 1.7 + i * .1) % 1)); ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * r1, sy + Math.sin(a) * r1 * 1.4); ctx.lineTo(sx + Math.cos(a) * (r1 + 40), sy + Math.sin(a) * (r1 + 40) * 1.4); ctx.stroke(); }
          ctx.restore();
          d.spearX = sx; d.spearY = sy;
        }
        // 2) seized and raised, turns to aim, fills with light
        if (t >= 1.45 && t < 2.3) {
          const k = U.easeInOut(U.ramp(t, 1.45, 1.9));
          const h = fx.at('A', 'handF');
          const sx = U.lerp(d.spearX, h[0], k), sy = U.lerp(d.spearY, Math.max(h[1] - 10, G - 330), k);
          const ang = U.lerp(d.a0 || 0, dir > 0 ? -.12 : -Math.PI + .12, k);
          const light = U.ramp(t, 1.6, 2.25);
          bigSpear(ctx, sx, sy, ang, 400, light);
          if (light > 0) {
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + t * 3; const r = 160 * (1 - light) + 40; ctx.fillStyle = 'rgba(255,248,220,.8)'; ctx.beginPath(); ctx.arc(sx + Math.cos(a) * r, sy + Math.sin(a) * r * .6, 3, 0, Math.PI * 2); ctx.fill(); }
            ctx.restore();
            U.glow(ctx, sx + Math.cos(ang) * 200, sy + Math.sin(ang) * 200, 60 + 60 * light, `rgba(255,250,230,${.8 * light})`);
          }
          d.spearX = sx; d.spearY = sy;
        }
        // 3) hurled: a beam of truth
        if (t >= 2.3 && t < 3.7) {
          const k = U.easeIn(U.ramp(t, 2.3, 2.62));
          const startX = d.hx ? d.hx[0] : A.x, startY = d.hx ? d.hx[1] - 10 : G - 200;
          const endX = dir > 0 ? fx.W + 400 : -400;
          const tipX = U.lerp(startX, endX, k), tipY = U.lerp(startY, G - 160, Math.min(1, k * 2.2));
          const fade = 1 - U.ramp(t, 3.25, 3.7);
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
          const pulse = 1 + .25 * Math.sin(t * 40) + .5 * U.win(t, 2.9, 3.1);
          [[60 * pulse, `rgba(255,214,120,${.25 * fade})`], [30 * pulse, `rgba(255,236,180,${.5 * fade})`], [12, `rgba(255,255,245,${fade})`]].forEach(([w, c]) => {
            ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(startX, startY); ctx.lineTo(tipX, tipY); ctx.stroke();
          });
          // spiralling ribbons
          ctx.strokeStyle = `rgba(150,180,255,${.6 * fade})`; ctx.lineWidth = 3;
          for (let r = 0; r < 2; r++) {
            ctx.beginPath();
            for (let x = 0; x <= 1; x += .02) { const px = U.lerp(startX, tipX, x), py = U.lerp(startY, tipY, x) + Math.sin(x * 26 + t * 30 + r * Math.PI) * 22 * fade; x ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
            ctx.stroke();
          }
          ctx.restore();
          if (k < 1) bigSpear(ctx, tipX - Math.cos(ang0) * 200, tipY, ang0, 400, 1);
          U.glow(ctx, startX, startY, 90 * fade, 'rgba(255,245,210,.9)');
          // where the beam passes through the enemy
          if (t > 2.47) { U.glow(ctx, D.x + D.offset.x, G + D.offset.y - 160, 130 * fade, `rgba(255,250,230,${.9 * fade})`); }
        }
        // 4) calm final shockwave from the open palm
        if (t > 3.45 && t < 4.6) {
          const h = fx.at('A', 'handF');
          const k = U.ramp(t, 3.5, 4.3);
          U.glow(ctx, h[0], h[1], 80 * U.win(t, 3.4, 3.9) + 10, 'rgba(255,250,230,.9)');
          for (let i = 0; i < 3; i++) {
            const kk = U.clamp(k * 1.25 - i * .12, 0, 1); if (kk <= 0) continue;
            const r = 30 + kk * 520, al = (1 - kk);
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al;
            ctx.strokeStyle = i === 1 ? '#bcd0ff' : '#fff1c4'; ctx.lineWidth = 12 - i * 3;
            ctx.beginPath(); ctx.ellipse(h[0], h[1], r * .55, r, 0, dir > 0 ? -Math.PI / 2 : Math.PI / 2, dir > 0 ? Math.PI / 2 : Math.PI * 1.5); ctx.stroke();
            ctx.restore();
          }
          // ground ripple
          const gr = U.ramp(t, 3.55, 4.4);
          if (gr > 0 && gr < 1) U.ring(ctx, h[0], G, 0, '#fff', 1, 0);
          if (gr > 0 && gr < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - gr; ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(h[0], G, 40 + gr * 700, 10 + gr * 40, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
        }
        // 5) spear returns as a streak of light into his hand
        if (t > 4.15 && t < 4.6) {
          const k = U.easeInOut(U.ramp(t, 4.15, 4.55)); const h = fx.at('A', 'handF');
          const sx = U.lerp(dir > 0 ? fx.W + 100 : -100, h[0], k), sy = U.lerp(G - 330, h[1], k);
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,240,200,.7)'; ctx.lineWidth = 10; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + dir * 160, sy - 60); ctx.stroke(); ctx.restore();
          U.glow(ctx, sx, sy, 60, 'rgba(255,250,230,.95)');
        }
        // victory halo
        if (t > 4.55) { const h = fx.at('A', 'head'); U.glow(ctx, h[0], h[1] - 10, 70 * (1 - U.ramp(t, 5.0, 5.4)), 'rgba(255,240,190,.55)'); }
      },
      end(fx) { fx.A.tint = null; fx.D.tint = null; }
    }
  });
})();
