/* Arjuna — The Peerless Archer. Gandiva + inexhaustible quiver. Finisher: Pashupatastra. */
(function () {
  const U = Game.util, SC = Game.SC;
  const P = (lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF) => ({ lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF });

  // ---- poses ----
  const AIM = P(.04, .06, -.52, .14, .56, .36, -1.65, 3.0, 1.57, 0);          // full draw, horizontal
  const LOOSE = P(.02, .04, -.52, .14, .56, .36, -1.8, .35, 1.6, 0);          // follow-through after release
  const RAISE = P(-.14, -.38, -.35, .22, .42, .3, 2.45, .45, 2.8, .2);        // both arms to the sky (summon)
  const AIM_UP = P(-.18, -.28, -.62, .1, .62, .52, -1.07, 3.0, 2.17, 0);      // full draw aimed at the clouds
  const LOOSE_UP = P(-.2, -.3, -.62, .1, .62, .52, -1.4, .3, 2.2, 0);
  const HERO = P(-.1, -.16, -.48, .12, .5, .3, .6, 1.75, 2.05, 0);        // Gandiva raised, other fist at hip

  // back hand position expressed in the front-hand (bow) frame, fighter units
  function backHandLocal(f) {
    const J = f.J; if (!J) return null;
    const dx = J.handB[0] - J.handF[0], dy = J.handB[1] - J.handF[1], a = -J.handFAng;
    return [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)];
  }

  // ---- the Gandiva, drawn in "bow units" (grip at 0,0; limbs along y; belly toward -x). ~190 units tall ----
  function limb(ctx, s) {
    ctx.moveTo(0, 10 * s);
    ctx.bezierCurveTo(11, 32 * s, 5, 62 * s, -15, 79 * s);
    ctx.quadraticCurveTo(-25, 87 * s, -11, 95 * s);
  }
  function drawGandiva(ctx, o) {
    o = o || {};
    const t = o.t || 0, glow = o.glow || 0;
    const tipU = [-13, -92], tipL = [-13, 92];
    // string
    const pull = o.pull;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(150,210,255,${.35 + glow * .5})`; ctx.lineWidth = 2.5 + glow * 2.2;
    ctx.beginPath(); ctx.moveTo(tipU[0], tipU[1]); if (pull) ctx.lineTo(pull[0], pull[1]); ctx.lineTo(tipL[0], tipL[1]); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = '#eef8ff'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(tipU[0], tipU[1]); if (pull) ctx.lineTo(pull[0], pull[1]); ctx.lineTo(tipL[0], tipL[1]); ctx.stroke();
    // nocked arrow
    if (pull && o.arrow !== false) {
      const ax = pull[0], ay = pull[1];
      ctx.strokeStyle = '#7a5a2e'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(30, 0); ctx.stroke();
      ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.moveTo(40, 0); ctx.lineTo(29, -4.5); ctx.lineTo(29, 4.5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#cfe9ff';
      ctx.beginPath(); ctx.moveTo(ax + 2, ay); ctx.lineTo(ax + 12, ay - 5); ctx.lineTo(ax + 15, ay); ctx.lineTo(ax + 12, ay + 5); ctx.closePath(); ctx.fill();
    }
    // aura around the limbs
    if (glow > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(90,170,255,${.28 * glow})`; ctx.lineWidth = 22;
      ctx.beginPath(); limb(ctx, -1); ctx.moveTo(0, 0); limb(ctx, 1); ctx.stroke();
      ctx.strokeStyle = `rgba(200,235,255,${.35 * glow})`; ctx.lineWidth = 10;
      ctx.beginPath(); limb(ctx, -1); limb(ctx, 1); ctx.stroke();
      ctx.restore();
    }
    // limbs: dark outline, blue lacquer, gold inlay
    [[10, '#0b1a3e'], [7, '#2456b8'], [3.2, '#4f8ae8']].forEach(([w, c]) => {
      ctx.strokeStyle = c; ctx.lineWidth = w;
      ctx.beginPath(); limb(ctx, -1); ctx.stroke(); ctx.beginPath(); limb(ctx, 1); ctx.stroke();
    });
    ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 1.3;
    ctx.beginPath(); limb(ctx, -1); ctx.stroke(); ctx.beginPath(); limb(ctx, 1); ctx.stroke();
    // gold bands along the limbs
    ctx.fillStyle = '#f5c84a';
    [[6.5, -30], [5.5, -52], [-3, -68], [6.5, 30], [5.5, 52], [-3, 68]].forEach(([x, y]) => { ctx.beginPath(); ctx.ellipse(x, y, 5.5, 2.2, -.2 * Math.sign(y), 0, Math.PI * 2); ctx.fill(); });
    // tip finials (small curled gold crescents with sapphire)
    [-1, 1].forEach(s => {
      ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(-9, 95 * s, 5, s > 0 ? -1.2 : 1.2, s > 0 ? 2.2 : -2.2, s < 0); ctx.stroke();
      ctx.fillStyle = '#5fd0ff'; ctx.beginPath(); ctx.arc(-11, 95 * s, 2.2, 0, Math.PI * 2); ctx.fill();
    });
    // grip: gold sheath with lotus and sapphire
    const gg = ctx.createLinearGradient(-6, 0, 8, 0); gg.addColorStop(0, '#8a5d16'); gg.addColorStop(.5, '#ffe08a'); gg.addColorStop(1, '#a8761e');
    ctx.fillStyle = gg; ctx.strokeStyle = '#5a3a0a'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-4, -16); ctx.quadraticCurveTo(9, -12, 8, 0); ctx.quadraticCurveTo(9, 12, -4, 16); ctx.quadraticCurveTo(1, 0, -4, -16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3fb4ff'; ctx.beginPath(); ctx.arc(4, 0, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(3.2, -1, 1, 0, Math.PI * 2); ctx.fill();
    if (glow > .2) U.glow(ctx, 4, 0, 26 * glow, 'rgba(140,210,255,.9)', glow);
  }

  // ---- trident symbol in the clouds (divine presence: symbol only) ----
  function tridentPath(ctx) {
    ctx.moveTo(0, 150); ctx.lineTo(0, -128);                                  // shaft + centre prong
    ctx.moveTo(-11, -122); ctx.lineTo(0, -160); ctx.lineTo(11, -122);          // centre head
    ctx.moveTo(0, -38); ctx.bezierCurveTo(-46, -38, -66, -70, -56, -132);      // left prong
    ctx.moveTo(-64, -112); ctx.lineTo(-56, -136); ctx.lineTo(-46, -116);
    ctx.moveTo(0, -38); ctx.bezierCurveTo(46, -38, 66, -70, 56, -132);         // right prong
    ctx.moveTo(64, -112); ctx.lineTo(56, -136); ctx.lineTo(46, -116);
    ctx.moveTo(-22, -24); ctx.lineTo(22, -24);                                 // collar
    ctx.moveTo(-14, -12); ctx.lineTo(14, -12);
  }
  function drawTrident(ctx, x, y, sc, reveal, alpha, t) {
    if (alpha <= 0 || reveal <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    ctx.beginPath(); ctx.rect(-120, 160 - 330 * reveal, 240, 330 * reveal); ctx.clip();
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const fl = .85 + .15 * Math.sin(t * 23);
    [[26, `rgba(70,130,255,${.16 * alpha * fl})`], [13, `rgba(120,190,255,${.35 * alpha})`], [5, `rgba(200,235,255,${.8 * alpha})`], [2, `rgba(255,255,255,${alpha})`]].forEach(([w, c]) => {
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); tridentPath(ctx); ctx.stroke();
    });
    U.glow(ctx, 0, -30, 70, 'rgba(160,210,255,.7)', alpha * fl);
    ctx.restore();
  }

  // bow-local <-> world helpers for the giant bow
  const toWorld = (B, lx, ly) => [B.x + B.dir * (Math.cos(B.ang) * lx - Math.sin(B.ang) * ly) * B.s, B.y + (Math.sin(B.ang) * lx + Math.cos(B.ang) * ly) * B.s];
  const toLocal = (B, wx, wy) => {
    const dx = (wx - B.x) * B.dir / B.s, dy = (wy - B.y) / B.s, a = -B.ang;
    return [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)];
  };

  function drawFireArrow(ctx, x, y, ang, len, k, t, hot) {
    // a blazing arrow of blue-white cosmic fire; hot>0 adds an orange-white core
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalCompositeOperation = 'lighter';
    U.glow(ctx, 0, 0, 60 + 60 * k, hot ? 'rgba(255,220,160,.8)' : 'rgba(120,190,255,.8)', .9);
    for (let i = 0; i < 6; i++) {
      const fx = -len * (i / 6) - 6, r = (13 - i * 1.6) * (.7 + .5 * k) * (.8 + .4 * Math.sin(t * 40 + i * 2));
      ctx.fillStyle = i < 1 ? 'rgba(235,248,255,.7)' : `rgba(${hot ? 255 : 110},${hot ? 170 : 170},255,${.45 - i * .06})`;
      ctx.beginPath(); ctx.ellipse(fx, Math.sin(t * 50 + i) * 3, r * 2.6, r * .32, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4 + 3 * k; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(14, 0); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(30 + 10 * k, 0); ctx.lineTo(8, -10 - 4 * k); ctx.lineTo(8, 10 + 4 * k); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  Game.register({
    id: 'arjuna', name: 'Arjuna', title: 'The Peerless Archer', side: 'pandava',
    weapon: 'Gandiva (divine bow)',
    blurb: 'Wielder of the Gandiva, whose quiver never empties and whose aim never strays.',
    stats: { speed: 1.1, jump: 1.08, health: .94 },
    rig: {
      build: { height: 1.07, bulk: .93 },
      head: 'crown',
      colors: { skin: '#b07650', hair: '#120c0a', cloth: '#f1d68c', armour: '#1f4596', trim: '#f2c64a', accent: '#5fb8ff', jewel: '#3fa9ff' },
      moustache: true, beard: false, tilak: '#ffcf4a', angryBrow: false, hairLong: true, eyeColor: '#0e1a33',
      drawWeapon(ctx, f) {
        const bh = backHandLocal(f), S = .7, pz = f.pose || {};
        let pull = null;
        if (bh && pz.elB > 2.4 && pz.shB < -.8 && bh[0] < -18 && bh[0] > -125 && Math.abs(bh[1]) < 34) pull = [bh[0] / S, bh[1] / S];
        ctx.save(); ctx.scale(S, S);
        drawGandiva(ctx, { pull, glow: f.state === 'super' ? .6 : (pull ? .35 : .12), t: f.st });
        ctx.restore();
      },
      decorate(ctx, J, f, layer) {
        if (layer === 'back') {
          // inexhaustible quiver slung across the back
          ctx.save(); ctx.translate(J.chest[0], J.chest[1]); ctx.rotate(J.lean - .5); ctx.translate(-15, 0);
          // arrows poking out
          for (let i = 0; i < 6; i++) {
            const x = -6 + i * 2.6, top = -66 - (i % 2) * 6;
            ctx.strokeStyle = '#6b4a24'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, -40); ctx.lineTo(x, top + 8); ctx.stroke();
            ctx.fillStyle = i % 2 ? '#e9f6ff' : '#7cc4ff';
            ctx.beginPath(); ctx.moveTo(x, top + 12); ctx.lineTo(x - 3.5, top + 3); ctx.lineTo(x, top - 3); ctx.lineTo(x + 3.5, top + 3); ctx.closePath(); ctx.fill();
          }
          const qg = ctx.createLinearGradient(-9, 0, 9, 0); qg.addColorStop(0, '#0f2560'); qg.addColorStop(.5, '#2f62c8'); qg.addColorStop(1, '#122c6a');
          ctx.fillStyle = qg; ctx.strokeStyle = '#08142e'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(-9, -44); ctx.lineTo(9, -44); ctx.lineTo(7, 32); ctx.quadraticCurveTo(0, 38, -7, 32); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#f2c64a';
          [-44, -14, 16].forEach(y => ctx.fillRect(-9.5, y - 2, 19, 4));
          ctx.fillStyle = '#3fa9ff'; ctx.beginPath(); ctx.arc(0, 1, 3, 0, Math.PI * 2); ctx.fill();
          if (f.state === 'super') U.glow(ctx, 0, -50, 26, 'rgba(120,200,255,.6)', .7);
          ctx.restore();
          // quiver strap is visible across the chest (front layer below)
        } else {
          ctx.save(); ctx.translate(J.hip[0], J.hip[1]); ctx.rotate(J.lean);
          const T = J.L.torso, s = J.scale;
          ctx.strokeStyle = '#6a4a20'; ctx.lineWidth = 3.2 * s;
          ctx.beginPath(); ctx.moveTo(-14 * s, -T + 4 * s); ctx.lineTo(14 * s, -14 * s); ctx.stroke();
          ctx.strokeStyle = '#f2c64a'; ctx.lineWidth = 1 * s; ctx.stroke();
          ctx.restore();
        }
      }
    },
    poses: { windup: AIM, special: LOOSE, victory: HERO, super: RAISE },
    projectile: {
      speed: 1150, dmg: 62,
      draw(ctx, p) {
        const d = p.vx > 0 ? 1 : -1;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createLinearGradient(p.x, 0, p.x - d * 170, 0); g.addColorStop(0, 'rgba(150,210,255,.7)'); g.addColorStop(1, 'rgba(60,120,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(p.x, p.y - 4); ctx.lineTo(p.x - d * 170, p.y); ctx.lineTo(p.x, p.y + 4); ctx.fill();
        for (let i = 0; i < 4; i++) { const k = ((p.t * 9 + i / 4) % 1); U.glow(ctx, p.x - d * (20 + k * 120), p.y + Math.sin(i * 3 + p.t * 30) * 6, 7 * (1 - k), 'rgba(190,230,255,.9)'); }
        ctx.restore();
        U.arrow(ctx, p.x, p.y, d > 0 ? 0 : Math.PI, 66, '#eaf6ff', 'rgba(110,180,255,.7)');
      }
    },
    finisher: {
      name: 'Pashupatastra', weapon: 'Gandiva', duration: 5.8,
      start(fx) {
        const d = fx.data;
        fx.zoom = 1.08; fx.dim = .45;
        fx.pose('A', RAISE); fx.A.hideWeapon = true;
        const h = fx.at('A', 'handF');
        fx.burst(h[0], h[1], 30, '#9fd4ff', 300, { g: -200 });
        d.clouds = []; for (let i = 0; i < 16; i++) d.clouds.push({ x: U.rand(-150, 1430), y: U.rand(30, 300), w: U.rand(170, 360), h: U.rand(26, 60), s: U.rand(8, 30) * (Math.random() < .5 ? -1 : 1), sh: U.rand(.6, 1) });
        d.rain = []; d.stuck = []; d.spawn = 0; d.bolt = 0; d.bolts = [];
        d.sheet = []; for (let i = 0; i < 70; i++) d.sheet.push({ o: Math.random(), x: U.rand(-240, 240), sp: U.rand(1.6, 2.6) });
        d.tri = { x: U.lerp(fx.A.x, fx.D.x, .55), y: 238 };
      },
      update(fx, dt) {
        const d = fx.data, t = fx.t, dir = fx.dir, A = fx.A, D = fx.D, G = fx.GROUND;
        // storm lightning flickers
        d.bolt -= dt;
        if (t > .5 && t < 4.9 && d.bolt <= 0) {
          d.bolt = U.rand(.35, .8);
          const x = U.rand(100, 1180);
          d.bolts.push({ x1: x, y1: 40, x2: x + U.rand(-120, 120), y2: U.rand(200, 330), t: 0 });
        }
        d.bolts.forEach(b => b.t += dt); d.bolts = d.bolts.filter(b => b.t < .18);

        // --- beat 1: summon (0 - 1.35) — rising motes of light around the forming bow
        if (t < 1.4) {
          const bx = A.x + dir * 100, by = G - 300;
          for (let i = 0; i < 3; i++) fx.emit({ x: bx + U.rand(-90, 90), y: by + U.rand(40, 200), vy: U.rand(-160, -60), vx: U.rand(-20, 20), life: U.rand(.5, 1), size: U.rand(2, 4), color: Math.random() < .5 ? '#9fd4ff' : '#ffe08a' });
        }
        if (t > .2 && !d.s1) { d.s1 = 1; fx.sfx('super'); }
        if (t > .95 && !d.s2) { d.s2 = 1; fx.flash('#cfe8ff', .2, .45); fx.shake(6, .25); }
        // --- beat 2: take the bow, draw, charge (1.35 - 2.6)
        if (t > 1.35 && !d.aim) { d.aim = 1; fx.pose('A', AIM_UP); fx.zoom = 1.14; fx.sfx('whoosh'); }
        if (t > 1.7 && t < 2.6 && d.B) {
          const tip = toWorld(d.B, 42, 0);
          for (let i = 0; i < 4; i++) {
            const a = Math.random() * Math.PI * 2, r = U.rand(90, 190);
            fx.emit({ x: tip[0] + Math.cos(a) * r, y: tip[1] + Math.sin(a) * r, vx: -Math.cos(a) * r * 2.6, vy: -Math.sin(a) * r * 2.6, life: .36, size: U.rand(2, 3.5), color: Math.random() < .6 ? '#cfeaff' : '#6fb0ff', shape: 'streak' });
          }
        }
        if (t > 2.2 && !d.ch) { d.ch = 1; fx.shake(4, .45); }
        // --- beat 3: release skyward, arrow splits in the clouds (2.6 - 2.95)
        if (t > 2.6 && !d.rel && d.B) {
          d.rel = 1; fx.pose('A', LOOSE_UP); fx.zoom = 1.0;
          const tip = toWorld(d.B, 42, 0), ang = d.B.ang;
          d.shot = { x: tip[0], y: tip[1], vx: dir * Math.cos(ang) * 2700, vy: Math.sin(ang) * 2700, ang: Math.atan2(Math.sin(ang), dir * Math.cos(ang)) };
          fx.flash('#e6f4ff', .14, .4); fx.shake(12, .25); fx.sfx('whoosh');
          fx.burst(tip[0], tip[1], 24, '#bfe3ff', 520);
        }
        if (d.shot && !d.split) {
          d.shot.x += d.shot.vx * dt; d.shot.y += d.shot.vy * dt;
          if (d.shot.y < 165 || t > 2.95) {
            d.split = t; d.sx = d.shot.x; d.sy = d.shot.y;
            fx.flash('#bfe0ff', .18, .35); fx.sfx('boom'); fx.shake(10, .3);
            fx.burst(d.sx, d.sy, 50, '#d8efff', 700, { shape: 'streak', size: 2.5 });
            fx.emit({ x: d.sx, y: d.sy, shape: 'ring', size: 22, life: .5, color: '#cfe8ff' });
          }
        }
        // --- beat 4: the storm of arrows (2.85 - 4.1)
        if (d.split && t < 4.1) {
          d.spawn += dt * 130;
          while (d.spawn >= 1) {
            d.spawn--;
            const tx = D.x + U.rand(-230, 230) + dir * 20, ty = G - U.rand(0, 18);
            const vy = U.rand(1500, 1900), vx = dir * U.rand(200, 380), dur = U.rand(.35, .5);
            d.rain.push({ x: tx - vx * dur, y: ty - vy * dur, vx, vy, ty, len: U.rand(50, 85), hot: Math.random() < .25 });
          }
          fx.zoom = 1.06;
        }
        for (let i = d.rain.length - 1; i >= 0; i--) {
          const r = d.rain[i]; r.x += r.vx * dt; r.y += r.vy * dt;
          if (r.y >= r.ty) {
            d.rain.splice(i, 1);
            if (Math.random() < .5) fx.burst(r.x, r.y, 3, r.hot ? '#ffe0a0' : '#bfe3ff', 260, { g: 900, life: .3 });
            d.stuck.push({ x: r.x, y: r.y, ang: Math.atan2(r.vy, r.vx), b: 1 });
            if (d.stuck.length > 90) d.stuck.shift();
          }
        }
        d.stuck.forEach(s => s.b = Math.max(0, s.b - dt * 1.2));
        [3.15, 3.5, 3.85].forEach((ht, i) => {
          if (t > ht && !d['h' + i]) {
            d['h' + i] = 1; fx.hit(.17, { y: G + D.y - U.rand(80, 200), color: '#cfe8ff', shake: 12 });
            fx.flash('#a8d4ff', .1, .25); fx.sfx('hit');
          }
        });
        if (d.split && t < 4.25) fx.defOffset(Math.sin(t * 60) * 4, 0, 0);
        // --- beat 5: final blazing arrow (3.95 - 4.5)
        if (t > 3.95 && !d.aim2) { d.aim2 = 1; fx.pose('A', AIM); fx.zoom = 1.2; fx.sfx('whoosh'); }
        if (t > 4.05 && t < 4.4 && d.B) {
          const tip = toWorld(d.B, 42, 0);
          for (let i = 0; i < 3; i++) { const a = Math.random() * Math.PI * 2, r = U.rand(70, 140); fx.emit({ x: tip[0] + Math.cos(a) * r, y: tip[1] + Math.sin(a) * r, vx: -Math.cos(a) * r * 3, vy: -Math.sin(a) * r * 3, life: .3, size: 3, color: '#ffe6b0', shape: 'streak' }); }
        }
        if (t > 4.4 && !d.rel2 && d.B) {
          d.rel2 = 1; fx.pose('A', LOOSE);
          const tip = toWorld(d.B, 42, 0);
          d.fin = { x: tip[0], y: tip[1], tx: D.x - dir * 10, ty: G + D.y - 150 };
          fx.flash('#fff4dc', .15, .6); fx.shake(10, .2); fx.sfx('whoosh');
        }
        if (d.fin && !d.boom) {
          d.fin.x += dir * 3800 * dt;
          if ((d.fin.x - d.fin.tx) * dir >= 0) {
            d.boom = t; fx.hit(1, { x: d.fin.tx, y: d.fin.ty, color: '#ffffff', shake: 34 });
            fx.flash('#eaf6ff', .5, .85); fx.shake(34, .7); fx.sfx('boom'); fx.zoom = 1.36;
            fx.burst(d.fin.tx, d.fin.ty, 70, '#cfe8ff', 900, { size: 4 });
            fx.burst(d.fin.tx, d.fin.ty, 40, '#ffe8b0', 600, { shape: 'streak', size: 3 });
            for (let i = 0; i < 3; i++) fx.emit({ x: d.fin.tx, y: d.fin.ty, shape: 'ring', size: 30 + i * 18, life: .6 + i * .2, color: i ? '#9fd0ff' : '#ffffff' });
            fx.pose('D', 'hit');
          }
        }
        if (d.boom) {
          const k = U.ramp(t, d.boom, d.boom + .7);
          fx.defOffset(dir * 105 * U.easeOut(k), -Math.sin(k * Math.PI) * 70, -dir * .5 * k);
          if (t > d.boom + .3) fx.zoom = 1.15;
        }
        // --- beat 6: hero pose
        if (t > 5.0 && !d.hero) { d.hero = 1; fx.pose('A', HERO); fx.A.hideWeapon = false; fx.burst(...fx.at('A', 'handF'), 26, '#bfe3ff', 260, { g: -150 }); }
      },
      drawBack(ctx, fx) {
        const d = fx.data, t = fx.t, W = fx.W, G = fx.GROUND;
        const storm = U.ramp(t, .05, .9) * (1 - U.ramp(t, 5.0, 5.7) * .75);
        // darkened storm sky
        let g = ctx.createLinearGradient(0, -60, 0, G);
        g.addColorStop(0, `rgba(4,8,26,${.85 * storm})`); g.addColorStop(.6, `rgba(14,22,56,${.6 * storm})`); g.addColorStop(1, `rgba(20,30,60,${.25 * storm})`);
        ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, G + 200);
        const lit = d.bolts.length ? .9 : 0, boomLit = d.boom ? 1 - U.ramp(t, d.boom, d.boom + .8) : 0;
        if (lit || boomLit) { ctx.fillStyle = `rgba(150,190,255,${(.12 * lit + .3 * boomLit) * storm})`; ctx.fillRect(-200, -200, W + 400, fx.H + 400); }
        // swirling clouds
        d.clouds.forEach((c, i) => {
          const x = ((c.x + c.s * t * 3 + 1600) % 1700) - 200;
          ctx.fillStyle = `rgba(${22 + lit * 60},${30 + lit * 70},${60 + lit * 90},${.75 * storm * c.sh})`;
          ctx.beginPath(); ctx.ellipse(x, c.y, c.w, c.h, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(120,150,230,${.1 * storm})`;
          ctx.beginPath(); ctx.ellipse(x - c.w * .2, c.y + c.h * .4, c.w * .7, c.h * .35, 0, 0, Math.PI * 2); ctx.fill();
        });
        // vortex glow where the trident forms
        const tr = d.tri, triA = U.ramp(t, .6, 1.6) * (1 - U.ramp(t, 5.0, 5.7));
        if (triA > 0) {
          U.glow(ctx, tr.x, tr.y - 20, 320, 'rgba(70,120,255,.45)', triA);
          ctx.save(); ctx.translate(tr.x, tr.y - 20); ctx.globalCompositeOperation = 'lighter';
          for (let i = 0; i < 3; i++) { ctx.strokeStyle = `rgba(140,180,255,${.18 * triA})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, 150 + i * 60, 40 + i * 14, 0, t * (1.5 + i * .4), t * (1.5 + i * .4) + 4.2); ctx.stroke(); }
          ctx.restore();
          const reveal = U.easeOut(U.ramp(t, .6, 1.7));
          const pulse = 1 + (d.boom ? .9 * (1 - U.ramp(t, d.boom, d.boom + .6)) : 0) + (t > 2.1 && t < 2.6 ? .4 : 0);
          drawTrident(ctx, tr.x, tr.y, .8, reveal, Math.min(1, triA * pulse), t);
        }
        d.bolts.forEach(b => U.lightning(ctx, b.x1, b.y1, b.x2, b.y2, { segs: 10, jag: 26, width: 8, color: '#e8f2ff', glow: 'rgba(120,170,255,.35)' }));
        // energy tether from the trident to the charging arrow
        if (t > 2.05 && t < 2.6 && d.B) { const tip = toWorld(d.B, 42, 0); U.lightning(ctx, tr.x, tr.y + 112, tip[0], tip[1], { segs: 12, jag: 22, width: 9, color: '#ffffff', glow: 'rgba(130,190,255,.45)' }); }
        // blue aura behind Arjuna
        const ac = fx.at('A', 'chest');
        U.glow(ctx, ac[0], ac[1], 200 + 40 * Math.sin(t * 8), 'rgba(80,150,255,.5)', U.ramp(t, .1, .8) * (1 - U.ramp(t, 5.2, 5.8) * .6));
        // impact pillar
        if (d.boom) {
          const k = U.ramp(t, d.boom, d.boom + .9), a = 1 - k;
          const x = d.fin.tx;
          const pg = ctx.createLinearGradient(x - 90, 0, x + 90, 0);
          pg.addColorStop(0, 'rgba(120,180,255,0)'); pg.addColorStop(.5, `rgba(230,245,255,${.85 * a})`); pg.addColorStop(1, 'rgba(120,180,255,0)');
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = pg; ctx.fillRect(x - 90 * (1 + k), -100, 180 * (1 + k), G + 100); ctx.restore();
        }
        // stuck glowing arrows
        d.stuck.forEach(s => {
          ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.ang);
          ctx.strokeStyle = '#d8ecff'; ctx.globalAlpha = .45 + .55 * s.b; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(0, 0); ctx.stroke();
          ctx.fillStyle = '#9fd0ff'; ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-42, -4); ctx.lineTo(-40, 0); ctx.lineTo(-42, 4); ctx.fill();
          if (s.b > .05) U.glow(ctx, 0, 0, 14, 'rgba(140,200,255,.9)', s.b);
          ctx.restore();
        });
      },
      drawFront(ctx, fx) {
        const d = fx.data, t = fx.t, dir = fx.dir, A = fx.A, G = fx.GROUND;
        // ---- giant Gandiva: float -> hand -> shrink ----
        const J = A.J;
        if (t > .12 && t < 5.15 && J) {
          const h = fx.at('A', 'handF');
          const float = { x: A.x + dir * 100, y: G - 285, ang: 0, s: SC * 1.32, dir };
          const held = { x: h[0], y: h[1], ang: J.handFAng, s: SC * 1.55, dir };
          const m = U.easeInOut(U.ramp(t, 1.2, 1.5)), back = U.ramp(t, 4.85, 5.1);
          const B = {
            x: U.lerp(float.x, held.x, m), y: U.lerp(float.y, held.y, m), ang: U.lerp(float.ang, held.ang, m),
            s: U.lerp(float.s, held.s, m) * (1 - back * .5), dir
          };
          d.B = B;
          const reveal = U.easeOut(U.ramp(t, .12, 1.0));
          const glow = Math.min(1, .5 + reveal * .5 + (t > 1.7 && t < 2.6 ? .4 : 0));
          // runic mandala while forming
          const mand = U.win(t, .1, 1.5);
          if (mand > 0) {
            ctx.save(); ctx.translate(float.x, float.y); ctx.globalCompositeOperation = 'lighter';
            for (let r = 0; r < 2; r++) {
              const R = 128 + r * 40, rot = t * (r ? -1.2 : 1.6);
              ctx.strokeStyle = `rgba(140,200,255,${.55 * mand})`; ctx.lineWidth = 2;
              ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
              for (let i = 0; i < 16; i++) {
                const a = rot + i * Math.PI / 8; ctx.save(); ctx.rotate(a); ctx.translate(R, 0);
                ctx.strokeStyle = `rgba(255,225,140,${.8 * mand})`; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(0, 6); ctx.lineTo(6, -6); if (i % 2) { ctx.moveTo(0, -8); ctx.lineTo(0, 8); } ctx.stroke(); ctx.restore();
              }
            }
            // radiant rays
            for (let i = 0; i < 12; i++) {
              const a = i * Math.PI / 6 + t * .4; ctx.fillStyle = `rgba(150,210,255,${.12 * mand})`;
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - .05) * 420, Math.sin(a - .05) * 420); ctx.lineTo(Math.cos(a + .05) * 420, Math.sin(a + .05) * 420); ctx.fill();
            }
            ctx.restore();
          }
          // pull point: back hand while held
          let pull = null;
          if (m >= 1 && back <= 0) {
            const hb = toLocal(B, ...fx.at('A', 'handB'));
            if (hb[0] < -10 && hb[0] > -120 && Math.abs(hb[1]) < 40) pull = hb;
          }
          ctx.save(); ctx.translate(B.x, B.y); ctx.scale(dir * B.s, B.s); ctx.rotate(B.ang);
          ctx.beginPath(); ctx.rect(-60, -100 * reveal, 120, 200 * reveal); ctx.clip();
          drawGandiva(ctx, { pull, glow, t, arrow: !!pull && !(d.rel && !d.aim2) });
          ctx.restore();
          if (reveal < 1) { // glowing seams where the bow is still forming
            [-1, 1].forEach(s => { const p = toWorld(B, -6, s * 100 * reveal); U.glow(ctx, p[0], p[1], 40, 'rgba(200,235,255,.9)'); });
          }
          // charging cosmic fire on the nocked arrow
          if (pull && ((t > 1.7 && t < 2.6) || (t > 4.0 && t < 4.4))) {
            const k = t < 2.6 ? U.ramp(t, 1.7, 2.55) : U.ramp(t, 4.0, 4.4);
            const tip = toWorld(B, 42, 0);
            const ang = Math.atan2(Math.sin(B.ang), dir * Math.cos(B.ang));
            drawFireArrow(ctx, tip[0], tip[1], ang, 60 * B.s * .7, k, t, t > 3);
            U.glow(ctx, tip[0], tip[1], 40 + 120 * k, t > 3 ? 'rgba(255,230,190,.8)' : 'rgba(190,225,255,.8)', .6 + .4 * Math.sin(t * 30));
          }
        }
        // ---- skyward arrow ----
        if (d.shot && !d.split) drawFireArrow(ctx, d.shot.x, d.shot.y, d.shot.ang, 120, 1, t, 0);
        if (d.split) {
          const k = U.ramp(t, d.split, d.split + .5);
          if (k < 1) { U.glow(ctx, d.sx, d.sy, 260 * U.easeOut(k), 'rgba(210,235,255,.9)', 1 - k); U.ring(ctx, d.sx, d.sy, 40 + 300 * U.easeOut(k), '#dff0ff', 6, 1 - k); }
        }
        // ---- sheets of distant arrows (gives the 'hundreds') ----
        if (d.split && t < 4.25) {
          const a = U.ramp(t, d.split, d.split + .2) * (1 - U.ramp(t, 4.0, 4.25));
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
          d.sheet.forEach(s => {
            const ph = (s.o + t * s.sp) % 1, y = U.lerp(120, G, ph), x = fx.D.x + s.x + dir * (ph - 1) * 140;
            ctx.strokeStyle = `rgba(170,215,255,${.45 * a})`; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - dir * 9, y - 46); ctx.stroke();
          });
          ctx.restore();
        }
        // ---- the near rain ----
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        d.rain.forEach(r => {
          const n = Math.hypot(r.vx, r.vy), ux = r.vx / n, uy = r.vy / n;
          ctx.strokeStyle = r.hot ? 'rgba(255,200,130,.35)' : 'rgba(110,170,255,.35)'; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - ux * r.len * 1.6, r.y - uy * r.len * 1.6); ctx.stroke();
          ctx.strokeStyle = r.hot ? '#fff0d0' : '#eaf6ff'; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - ux * r.len, r.y - uy * r.len); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(r.x, r.y, 2.6, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
        // ---- final blazing arrow + cosmic impact ----
        if (d.fin && !d.boom) {
          const ang = dir > 0 ? 0 : Math.PI;
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          const g = ctx.createLinearGradient(d.fin.x, 0, d.fin.x - dir * 380, 0); g.addColorStop(0, 'rgba(255,240,210,.9)'); g.addColorStop(1, 'rgba(90,150,255,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(d.fin.x, d.fin.y - 16); ctx.lineTo(d.fin.x - dir * 380, d.fin.y); ctx.lineTo(d.fin.x, d.fin.y + 16); ctx.fill(); ctx.restore();
          drawFireArrow(ctx, d.fin.x, d.fin.y, ang, 130, 1.4, t, 1);
        }
        if (d.boom) {
          const k = U.ramp(t, d.boom, d.boom + 1.1), x = d.fin.tx, y = d.fin.ty;
          U.glow(ctx, x, y, 120 + 380 * U.easeOut(k), 'rgba(220,240,255,.95)', 1 - k);
          U.ring(ctx, x, G - 6, 40 + 520 * U.easeOut(k), '#bfe0ff', 10, 1 - k);
          U.ring(ctx, x, y, 30 + 300 * U.easeOut(U.ramp(t, d.boom, d.boom + .5)), '#ffffff', 5, 1 - U.ramp(t, d.boom, d.boom + .5));
          if (k < .5) {
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7 + d.boom * 9; ctx.fillStyle = `rgba(200,230,255,${.5 * (1 - k * 2)})`; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a - .04) * 600, y + Math.sin(a - .04) * 600); ctx.lineTo(x + Math.cos(a + .04) * 600, y + Math.sin(a + .04) * 600); ctx.fill(); }
            ctx.restore();
            drawTrident(ctx, x, y - 40, .7 + .4 * k, 1, 1 - k * 2, t); // the sigil stamped on the impact
          }
        }
      },
      end(fx) { fx.A.hideWeapon = false; }
    }
  });
})();
