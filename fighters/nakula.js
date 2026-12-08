/* Nakula — the Swift Swordsman. Fourth Pandava, master of horses and the long sword (khadga). */
(function () {
  const TAU = Math.PI * 2;
  const U = Game.util;
  const clock = () => (Game.match && Game.match.clock) || 0;

  /* ---------- path helpers (one union path => clean translucent silhouette) ---------- */
  function addPoly(path, pts) {
    let a = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }
    if (a < 0) pts = pts.slice().reverse();
    path.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) path.lineTo(pts[i][0], pts[i][1]);
    path.closePath();
  }
  function addSeg(path, a, b, w1, w2) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    addPoly(path, [[a[0] + nx * w1, a[1] + ny * w1], [b[0] + nx * w2, b[1] + ny * w2], [b[0] - nx * w2, b[1] - ny * w2], [a[0] - nx * w1, a[1] - ny * w1]]);
    path.moveTo(b[0] + w2, b[1]); path.arc(b[0], b[1], w2, 0, TAU);
  }
  const rot = (p, c, a) => { const s = Math.sin(a), co = Math.cos(a), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * co - y * s, c[1] + x * s + y * co]; };

  /* ---------- the spectral horse (local: facing +x, hooves at y=0, ~190 tall) ---------- */
  // o: {alpha, fill, fill2, rim, rear (0..1), shadow, mane}
  function drawHorse(ctx, x, y, s, face, ph, o) {
    ctx.save(); ctx.translate(x, y); ctx.scale(face * s, s);
    const rear = o.rear || 0;
    if (rear) { ctx.translate(-44, -92); ctx.rotate(-.8 * rear); ctx.translate(44, 92); }
    const P = new Path2D();
    const bob = Math.sin(ph * 2) * 3 * (1 - rear);
    // torso, chest, haunch
    P.moveTo(64, -98 + bob); P.ellipse(0, -98 + bob, 64, 25, 0, 0, TAU);
    P.moveTo(70, -98 + bob); P.ellipse(40, -98 + bob, 30, 29, 0, 0, TAU);
    P.moveTo(-14, -102 + bob); P.ellipse(-44, -102 + bob, 30, 30, 0, 0, TAU);
    // neck + head (nods with the gallop)
    const nc = [44, -110 + bob], na = (.08 * Math.sin(ph + 1)) * (1 - rear) - .25 * rear;
    const R = pts => pts.map(p => rot([p[0], p[1] + bob], nc, na));
    const neck = R([[26, -112], [50, -152], [66, -176], [86, -172], [82, -146], [66, -104], [46, -80]]);
    addPoly(P, neck);
    const head = R([[64, -180], [80, -186], [96, -170], [118, -146], [118, -136], [106, -130], [92, -138], [70, -158]]);
    addPoly(P, head);
    const ear = R([[72, -182], [74, -200], [84, -184]]); addPoly(P, ear);
    // legs
    const legs = [[44, -86, 0, 1], [32, -88, .55, 1], [-40, -90, 2.5, 0], [-52, -92, 3.05, 0]];
    const feet = [];
    legs.forEach(([hx, hy, off, front]) => {
      const c = Math.sin(ph + off), cc = Math.cos(ph + off);
      let a, b;
      if (front) { a = .2 + .8 * c; b = a - (.15 + 1.5 * Math.max(0, cc)); }
      else { a = -.15 + .7 * c; b = a + (.25 + 1.1 * Math.max(0, -cc)); }
      if (rear) {
        if (front) { a = U.lerp(a, 1.7 + .25 * Math.sin(ph * 2 + off), rear); b = U.lerp(b, -.3 + .3 * Math.sin(ph * 2 + off), rear); }
        else { a = U.lerp(a, -.75 + (off > 2.8 ? .25 : 0), rear); b = U.lerp(b, -.55 + (off > 2.8 ? .2 : 0), rear); }
      }
      const h = [hx, hy + bob], k = [h[0] + 40 * Math.sin(a), h[1] + 40 * Math.cos(a)], f = [k[0] + 44 * Math.sin(b), k[1] + 44 * Math.cos(b)];
      addSeg(P, h, k, front ? 12 : 15, 6.5); addSeg(P, k, f, 6.5, 4.5);
      feet.push([f, b]);
    });
    feet.forEach(([f, b]) => { P.moveTo(f[0] + 7, f[1]); P.ellipse(f[0], f[1], 7, 5, b, 0, TAU); });

    ctx.globalAlpha *= (o.alpha == null ? 1 : o.alpha);
    // tail (behind) — flowing light
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = o.mane || 'rgba(170,255,240,.5)'; ctx.lineWidth = 9 - i * 2;
      ctx.beginPath(); ctx.moveTo(-68, -110 + bob);
      const w = Math.sin(ph * 1.3 + i) * 14;
      ctx.bezierCurveTo(-100, -120 + w, -120 - i * 6, -90 - w, -160 - i * 8, -96 + w * 1.4 + i * 6); ctx.stroke();
    }
    ctx.restore();
    // body fill
    const g = ctx.createLinearGradient(0, -200, 0, 0);
    g.addColorStop(0, o.fill2 || 'rgba(200,255,250,.6)'); g.addColorStop(.5, o.fill || 'rgba(60,190,190,.45)'); g.addColorStop(1, 'rgba(30,110,150,.25)');
    ctx.save();
    if (o.shadow) { ctx.shadowColor = o.rim || '#9ffff0'; ctx.shadowBlur = o.shadow; }
    ctx.fillStyle = o.solid || g; ctx.fill(P);
    ctx.restore();
    // rim light along the topline
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = o.rim || '#c9fff6'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    ctx.beginPath(); const n0 = neck[2], n1 = head[1];
    ctx.moveTo(-70, -104 + bob); ctx.quadraticCurveTo(-40, -134 + bob, 0, -123 + bob); ctx.quadraticCurveTo(25, -120 + bob, neck[1][0], neck[1][1]); ctx.lineTo(n0[0], n0[1]); ctx.lineTo(n1[0], n1[1]); ctx.stroke();
    // mane: flame streaks flowing back off the neck
    ctx.strokeStyle = o.mane || 'rgba(170,255,240,.55)';
    const ex = neck[1][0] - neck[2][0], ey = neck[1][1] - neck[2][1], el = Math.hypot(ex, ey) || 1;
    const ux = ex / el, uy = ey / el, nx = -uy, ny = ux;   // along the crest, and outward from it
    for (let i = 0; i < 6; i++) {
      const k = i / 5, bx = neck[2][0] + ex * k, by = neck[2][1] + ey * k;
      const w = Math.sin(ph * 1.7 + i * 1.1) * 5, L = 26 - k * 6;
      ctx.lineWidth = 5 - k * 2; ctx.beginPath(); ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + nx * L * .6 + ux * 6, by + ny * L * .6 + uy * 6, bx + nx * L + ux * (16 + w), by + ny * L + uy * (16 + w)); ctx.stroke();
    }
    // eye
    const eye = R([[94, -160]])[0];
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(eye[0], eye[1], 3.2, 0, TAU); ctx.fill();
    U.glow(ctx, eye[0], eye[1], 14, 'rgba(200,255,250,.9)');
    ctx.restore();
    ctx.restore();
  }

  /* ---------- the khadga (curved long sword), along +x from the hand ---------- */
  function swordPath(len, curve) {
    const N = 14, back = [], edge = [];
    for (let i = 0; i <= N; i++) {
      const k = i / N, x = 8 + k * len, cy = -curve * k * k;
      let w = 6.2 * (1 - k * .55);
      if (k > .72) w *= 1 + (k - .72) * 1.6;           // yelman (flared tip)
      if (k > .9) w *= (1 - k) / .1;                    // point
      back.push([x, cy - w * .35]); edge.push([x, cy + w * .65 + .01]);
    }
    return { back, edge };
  }
  function drawKhadga(ctx, len, glowA) {
    const curve = len * .14, sp = swordPath(len, curve);
    if (glowA) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= glowA; ctx.strokeStyle = 'rgba(120,255,235,.35)'; ctx.lineWidth = 16; ctx.lineCap = 'round';
      ctx.beginPath(); sp.edge.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.restore();
    }
    // blade
    const g = ctx.createLinearGradient(0, -6, 0, 6);
    g.addColorStop(0, '#8d9aa6'); g.addColorStop(.45, '#f4fbff'); g.addColorStop(1, '#b9c8d4');
    ctx.fillStyle = g; ctx.strokeStyle = '#4c5a66'; ctx.lineWidth = 1.2;
    ctx.beginPath(); sp.back.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    for (let i = sp.edge.length - 1; i >= 0; i--) ctx.lineTo(sp.edge[i][0], sp.edge[i][1]);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // fuller + edge glint
    ctx.strokeStyle = 'rgba(90,110,130,.8)'; ctx.lineWidth = 1;
    ctx.beginPath(); for (let i = 1; i < 10; i++) { const p = sp.back[i], q = sp.edge[i]; const x = U.lerp(p[0], q[0], .35), y = U.lerp(p[1], q[1], .35); i > 1 ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    ctx.strokeStyle = 'rgba(220,255,250,.9)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); sp.edge.forEach((p, i) => i ? ctx.lineTo(p[0], p[1] - .6) : ctx.moveTo(p[0], p[1] - .6)); ctx.stroke();
    // guard: gold cross with curled quillons
    ctx.fillStyle = '#f2c94c'; ctx.strokeStyle = '#8a6418'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(4, -10); ctx.quadraticCurveTo(10, -12, 9, -7); ctx.lineTo(9, 7); ctx.quadraticCurveTo(10, 12, 4, 10); ctx.lineTo(6, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(8, 0, 4, 6.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2fd6c4'; ctx.beginPath(); ctx.arc(8, 0, 2.4, 0, TAU); ctx.fill();
    // grip (teal wrap, gold rings) and disc pommel
    ctx.fillStyle = '#145a5a'; ctx.fillRect(-14, -3.6, 18, 7.2);
    ctx.fillStyle = '#f2c94c'; [-11, -5, 1].forEach(x => ctx.fillRect(x, -3.8, 1.8, 7.6));
    ctx.beginPath(); ctx.ellipse(-16, 0, 3.4, 7.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-19, 0); ctx.lineTo(-25, 0); ctx.lineWidth = 2.5; ctx.strokeStyle = '#f2c94c'; ctx.stroke();
    ctx.fillStyle = '#2fd6c4'; ctx.beginPath(); ctx.arc(-26, 0, 2.6, 0, TAU); ctx.fill();
  }

  /* ---------- crescent slash ---------- */
  function crescent(ctx, x, y, r, ang, a, col) {
    if (a <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha *= a; ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = col || 'rgba(150,255,240,.85)';
    ctx.beginPath(); ctx.arc(0, 0, r, -1.35, 1.35); ctx.arc(-r * .28, 0, r * .9, 1.2, -1.2, true); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.95)';
    ctx.beginPath(); ctx.arc(0, 0, r, -1.15, 1.15); ctx.arc(-r * .1, 0, r * .93, 1.1, -1.1, true); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // soft dust puff particle
  function puff(ctx, p, k) {
    const r = p.size * (1.6 - k * .6);
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
    g.addColorStop(0, `rgba(205,170,120,${.32 * k})`); g.addColorStop(1, 'rgba(205,170,120,0)');
    ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
  }

  const RIDE = { lean: .3, head: -.12, hipB: 1.15, kneeB: 1.75, hipF: 1.45, kneeF: 1.95, shB: .7, elB: 1.1, shF: 2.6, elF: .5 };
  const VICTORY = { lean: -.02, head: -.18, hipB: -.3, kneeB: .2, hipF: .35, kneeF: .25, shB: .55, elB: 1.75, shF: 2.85, elF: .25 };

  // lead-horse track for the ride: returns {x, face, ph} (x is world)
  function ridePath(fx) {
    const t = fx.t, d = fx.dir, A0 = fx.data.ax, D0 = fx.data.dx;
    const farA = A0 - d * 700, farD = D0 + d * 520;
    // pass 1 (1.2-2.25): the herd thunders in from behind; Nakula vaults onto the leader, through the foe
    if (t < 2.3) { const k = U.ramp(t, 1.2, 2.25); return { x: U.lerp(farA, farD, k), face: d, k }; }
    // pass 2 (2.3-3.05): wheel round and charge back
    if (t < 3.1) { const k = U.ramp(t, 2.3, 3.05); return { x: U.lerp(farD + d * 80, A0 - d * 300, k), face: -d, k }; }
    // pass 3 (3.1-3.7): final charge, slowing to rear beside the foe
    const k = U.easeOut(U.ramp(t, 3.1, 3.75)); return { x: U.lerp(A0 - d * 420, D0 - d * 150, k), face: d, k };
  }

  Game.register({
    id: 'nakula', name: 'Nakula', title: 'The Swift Swordsman', side: 'pandava',
    weapon: 'Khadga (long sword)', blurb: 'Fairest of the Pandavas, master of horses, whose sword moves faster than sight.',
    stats: { speed: 1.2, jump: 1.1, health: .9 },
    rig: {
      build: { height: 1.06, bulk: .9 },
      head: 'crown',
      colors: { skin: '#c99466', hair: '#17110d', cloth: '#16807c', armour: '#aab6c2', trim: '#f2c94c', accent: '#3fd0c2', jewel: '#2fe0cf' },
      moustache: false, beard: false, tilak: '#e8402a', hairLong: true, eyeColor: '#1b2a2a', sashColor: '#3fd0c2',
      drawWeapon(ctx, f) { drawKhadga(ctx, 100, f.state === 'super' ? 1 : 0); },
      decorate(ctx, J, f, layer) {
        const t = clock(), s = J.scale;
        if (layer === 'back') {
          if (f.state === 'super') U.glow(ctx, J.chest[0], J.chest[1], 110, 'rgba(80,240,220,.35)');
          // flowing teal uttariya (scarf) from the shoulders, streaming behind in two tails
          const sh = J.shB;
          [[0, 1], [1.7, .75]].forEach(([o, L]) => {
            const w1 = Math.sin(t * 5 + o) * 7, w2 = Math.sin(t * 4.2 + o + 1.6) * 10;
            const p0 = [sh[0] + 2, sh[1] - 2], p1 = [sh[0] - 26 * L, sh[1] + 14 + w1], p2 = [sh[0] - 50 * L, sh[1] + 28 + w2], p3 = [sh[0] - 72 * L * s, sh[1] + 44 + w2 * 1.3];
            const g = ctx.createLinearGradient(p0[0], p0[1], p3[0], p3[1]);
            g.addColorStop(0, o ? '#1d9a90' : '#2bb5aa'); g.addColorStop(1, 'rgba(43,181,170,.25)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(p0[0], p0[1] - 5);
            ctx.bezierCurveTo(p1[0], p1[1] - 6, p2[0], p2[1] - 4, p3[0], p3[1]);
            ctx.bezierCurveTo(p2[0] + 2, p2[1] + 6, p1[0] + 4, p1[1] + 8, p0[0] + 2, p0[1] + 10);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(242,201,76,.9)'; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(p0[0], p0[1] - 5); ctx.bezierCurveTo(p1[0], p1[1] - 6, p2[0], p2[1] - 4, p3[0], p3[1]); ctx.stroke();
          });
        } else {
          // silver-gold bracer on the sword arm
          const e = J.elF, h = J.handF;
          ctx.strokeStyle = '#d7e2ea'; ctx.lineWidth = 9 * s; ctx.lineCap = 'butt';
          ctx.beginPath(); ctx.moveTo(U.lerp(e[0], h[0], .35), U.lerp(e[1], h[1], .35)); ctx.lineTo(U.lerp(e[0], h[0], .8), U.lerp(e[1], h[1], .8)); ctx.stroke();
          ctx.strokeStyle = '#f2c94c'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(U.lerp(e[0], h[0], .35), U.lerp(e[1], h[1], .35)); ctx.lineTo(U.lerp(e[0], h[0], .8), U.lerp(e[1], h[1], .8)); ctx.stroke();
        }
      }
    },
    poses: {
      special: { lean: .4, head: .1, hipB: -.6, kneeB: .1, hipF: .85, kneeF: .7, shB: -.4, elB: .9, shF: 1.45, elF: .05 },
      windup: { lean: -.15, head: -.05, hipB: -.3, kneeB: .3, hipF: .4, kneeF: .4, shB: .4, elB: 1.2, shF: -2.6, elF: .5 },
      super: { lean: -.1, head: -.3, hipB: -.35, kneeB: .25, hipF: .45, kneeF: .35, shB: 1.9, elB: .3, shF: 3.0, elF: .1 },
      victory: VICTORY
    },
    finisher: {
      name: 'Ashva Vegam', weapon: 'Khadga & the spectral herd', duration: 5.5,
      start(fx) {
        const d = fx.data;
        d.ax = fx.A.x; d.dx = fx.D.x; d.hits = 0; d.slashes = []; d.dust = [];
        for (let i = 0; i < 26; i++) d.dust.push({ a: Math.random() * TAU, h: Math.random(), r: .6 + Math.random() * .6, w: 2 + Math.random() * 4 });
        d.herd = [];
        for (let i = 0; i < 6; i++) d.herd.push({ dy: (i % 2) * 14 - 6, s: .85 + Math.random() * .25, ph: Math.random() * TAU, a: .55 + Math.random() * .25, gap: 150 + i * 120 + Math.random() * 30 });
        // when the leader reaches Nakula (mount) and crosses the foe (slashes)
        const A0 = d.ax, D0 = d.dx, dd = fx.dir, farA = A0 - dd * 700, farD = D0 + dd * 520;
        d.mountT = 1.2 + 1.05 * (A0 - farA) / (farD - farA);
        d.hitT = [1.2 + 1.05 * (D0 - farA) / (farD - farA), 2.3 + .75 * ((farD + dd * 80) - D0) / ((farD + dd * 80) - (A0 - dd * 300)), 3.45];
        fx.zoom = 1.12; fx.dim = .7; fx.pose('A', 'super'); fx.pose('D', 'hit'); fx.A.hideWeapon = true;
        fx.sfx('whoosh');
      },
      update(fx, dt) {
        const t = fx.t, d = fx.data, dir = fx.dir, G = fx.GROUND;
        // --- beat 1: whirlwind of dust + sword summoning
        if (t < 1.5) {
          const cx = d.ax, k = U.ramp(t, 0, 1.2);
          for (let i = 0; i < 3; i++) {
            const a = Math.random() * TAU, r = 60 + Math.random() * 90 * (.5 + k);
            fx.emit({ x: cx + Math.cos(a) * r, y: G - 4 - Math.random() * 30, vx: -Math.sin(a) * 260 * dir, vy: -120 - Math.random() * 260 * k, life: .9, size: 9 + Math.random() * 10, glow: false, drag: .6, draw: puff });
          }
          if (Math.random() < .5) fx.emit({ x: cx + U.rand(-40, 40), y: G - 200 - U.rand(0, 220) * k, vx: U.rand(-20, 20), vy: -60, life: .8, size: 2.5, color: '#bffff4' });
        }
        if (t > 1.25 && !d.grasp) { d.grasp = 1; fx.A.hideWeapon = false; fx.flash('#c9fff6', .25, .45); fx.sfx('super'); fx.shake(8, .25); fx.pose('A', 'windup'); }
        // --- the ride
        if (t > 1.2 && !d.ride) { d.ride = 1; fx.zoom = 1.05; fx.sfx('whoosh'); }
        if (d.ride && t >= d.mountT && !fx.A.hidden && !d.leap) { fx.A.hidden = true; fx.A.hideWeapon = false; fx.flash('#c9fff6', .15, .3); fx.burst(d.ax, G - 150, 24, '#9ffff0', 420); fx.shake(8, .2); }
        if (d.ride && t < 3.85) {
          const r = ridePath(fx);
          d.rx = r.x; d.rface = r.face;
          if (Math.random() < .9) fx.emit({ x: r.x + U.rand(-60, 60), y: G - 4, vx: -r.face * U.rand(80, 260), vy: -U.rand(40, 160), life: .7, size: 12 + Math.random() * 10, glow: false, drag: 1.5, draw: puff });
          // slash when the rider crosses the foe
          d.hitT.forEach((ht, i) => { const fr = .2;
            if (t >= ht && d.hits === i) {
              d.hits++;
              const y = G + fx.D.y - 165;
              fx.hit(fr, { x: fx.D.x, y, color: '#bffff4', shake: 16 });
              d.slashes.push({ t, x: fx.D.x, y, ang: i === 1 ? Math.PI + .5 * dir : .45 * (i ? -1 : 1), face: i === 1 ? -dir : dir });
              fx.flash('#e8fffb', .1, .22); fx.sfx('whoosh');
              fx.burst(fx.D.x, y, 16, '#7ff7e6', 520, { shape: 'streak', size: 3 });
            }
          });
        }
        // defender reels from the passes
        if (t > d.hitT[0] && t < 3.9) {
          const j = (h, m) => t > h ? Math.max(0, 1 - (t - h) * 3) * m : 0;
          const kb = j(d.hitT[0], 34) - j(d.hitT[1], 30) + j(d.hitT[2], 24);
          const lift = U.easeOut(U.ramp(t, 3.45, 3.85)) * 80;
          fx.defOffset(dir * (kb + 10), -lift, -dir * .15 * U.ramp(t, 3.45, 3.85));
        }
        // --- beat 3: rearing horse, Nakula leaps from it
        if (t > 3.75 && !d.leap) { d.leap = 1; fx.A.hidden = false; fx.pose('A', 'windup'); fx.zoom = 1.22; fx.shake(6, .3); fx.sfx('whoosh'); }
        if (d.leap && t < 4.4) {
          const k = U.ramp(t, 3.75, 4.3), rx = d.dx - dir * 150;
          const x = U.lerp(rx, d.dx - dir * 70, U.easeInOut(k)), y = -Math.sin(k * Math.PI) * 120 - (1 - k) * 80;
          fx.atkOffset(x - d.ax, y, 0);
          if (k > .55) fx.pose('A', 'strike');
          if (Math.random() < .8) fx.emit({ x: fx.A.x + x - d.ax, y: G + y - 150, vx: -dir * 100, vy: 0, life: .4, size: 5, color: '#9ffff0' });
        }
        if (t > 4.3 && !d.final) {
          d.final = 1;
          fx.hit(1, { x: fx.D.x, y: G - 120, color: '#e9fffb', shake: 32 });
          fx.flash('#ffffff', .35, .85); fx.sfx('boom'); fx.zoom = 1.38;
          fx.burst(fx.D.x, G - 60, 40, '#8ff9ea', 800, { shape: 'streak', size: 4, g: 400 });
          fx.burst(fx.D.x, G - 6, 30, 'rgba(200,160,110,.7)', 500, { glow: false, g: 600, size: 9 });
          fx.emit({ x: fx.D.x, y: G - 6, shape: 'ring', size: 30, life: .6, color: '#c9fff6' });
          d.slashes.push({ t, x: fx.D.x, y: G - 140, ang: Math.PI / 2, face: dir, big: 1 });
        }
        if (d.final) {
          const k = U.ramp(t, 4.3, 4.45); fx.defOffset(dir * (20 + 40 * k), -95 * (1 - U.easeIn(k)), -dir * (.15 + 1.2 * k));
        }
        // --- resolve: bound back home, hero pose
        if (t > 4.55 && !d.home) { d.home = 1; fx.pose('A', 'jump'); }
        if (d.home) {
          const k = U.ramp(t, 4.55, 4.85);
          const x = U.lerp(d.dx - dir * 70, d.ax, U.easeInOut(k)) - d.ax, y = -Math.sin(k * Math.PI) * 110;
          fx.atkOffset(x, y, 0);
          if (k >= 1 && !d.vic) { d.vic = 1; fx.pose('A', VICTORY); fx.zoom = 1.12; fx.shake(5, .2); fx.burst(fx.A.x, G - 4, 14, 'rgba(200,160,110,.6)', 300, { glow: false, g: 500 }); }
        }
      },
      drawBack(ctx, fx) {
        const t = fx.t, d = fx.data, dir = fx.dir, G = fx.GROUND;
        const mood = U.ramp(t, 0, .8) * (1 - U.ramp(t, 4.9, 5.5) * .6);
        // dusk-teal sky wash
        ctx.save();
        const sky = ctx.createLinearGradient(0, 0, 0, G);
        sky.addColorStop(0, `rgba(4,30,40,${.75 * mood})`); sky.addColorStop(.7, `rgba(20,80,85,${.45 * mood})`); sky.addColorStop(1, `rgba(140,110,70,${.35 * mood})`);
        ctx.fillStyle = sky; ctx.fillRect(-200, -200, Game.W + 400, G + 200);
        ctx.restore();
        // the moon, rising and growing through the finisher
        const mx = (d.ax + d.dx) / 2 + dir * 40, my = U.lerp(330, 250, U.ramp(t, 0, 4)), mr = U.lerp(60, 120, U.ramp(t, 3.4, 4.2));
        U.glow(ctx, mx, my, mr * 3.4, 'rgba(150,240,230,.38)', mood);
        ctx.save(); ctx.globalAlpha = .9 * mood; const mg = ctx.createRadialGradient(mx - mr * .3, my - mr * .3, mr * .1, mx, my, mr);
        mg.addColorStop(0, '#ffffff'); mg.addColorStop(1, '#bfeee6'); ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
        ctx.globalAlpha = .12 * mood; ctx.fillStyle = '#6aa'; [[-.3, -.2, .22], [.25, .15, .16], [.1, -.4, .1]].forEach(([a, b, c]) => { ctx.beginPath(); ctx.arc(mx + a * mr, my + b * mr, c * mr, 0, TAU); ctx.fill(); });
        ctx.restore();
        // whirlwind of dust around Nakula
        const wk = U.win(t, 0, 1.9);
        if (wk > 0) {
          ctx.save(); ctx.lineCap = 'round';
          d.dust.forEach((p, i) => {
            const h = p.h * 330 * U.easeOut(U.ramp(t, 0, 1)), ang = p.a + t * (5 + p.h * 3);
            const r = (40 + h * .45) * p.r, x = d.ax + Math.cos(ang) * r, y = G - 6 - h;
            ctx.strokeStyle = `rgba(${200 - i},${165 - i},${115},${.35 * wk})`; ctx.lineWidth = p.w + h * .02;
            ctx.beginPath(); ctx.ellipse(d.ax, y, r, r * .22, 0, ang, ang + 1.4); ctx.stroke();
          });
          ctx.restore();
        }
        // rays + summoned giant khadga above Nakula
        const sk = U.ramp(t, .15, 1.0), sOut = U.ramp(t, 1.2, 1.45);
        if (sOut < 1) {
          const bx = d.ax, by = G - 250;
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          for (let i = 0; i < 14; i++) {
            const a = i / 14 * TAU + t * .6, l = 260 * sk * (1 - sOut);
            ctx.fillStyle = `rgba(150,255,240,${.10 * (1 - sOut)})`;
            ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a - .05) * l, by + Math.sin(a - .05) * l); ctx.lineTo(bx + Math.cos(a + .05) * l, by + Math.sin(a + .05) * l); ctx.fill();
          }
          ctx.restore();
          U.glow(ctx, bx, by, 220 * sk, 'rgba(120,255,235,.55)', 1 - sOut);
          // ring of runes at the hilt
          ctx.save(); ctx.translate(bx, by + 120); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = sk * (1 - sOut);
          ctx.strokeStyle = '#bffff4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 90, 22, 0, 0, TAU); ctx.stroke();
          for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 2; const x = Math.cos(a) * 90, y = Math.sin(a) * 22; ctx.fillStyle = '#e8fffb'; ctx.fillRect(x - 2, y - 6, 4, 12); ctx.fillRect(x - 5, y - 2, 10, 3); }
          ctx.restore();
          // the great blade, forged upward from hilt to tip
          const sc = U.lerp(2.7, 1, U.easeIn(sOut)), hy = U.lerp(by + 120, fx.at('A', 'handF')[1], sOut), hx = U.lerp(bx, fx.at('A', 'handF')[0], sOut);
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(-Math.PI / 2); ctx.scale(sc, sc * dir);
          ctx.beginPath(); ctx.rect(-40, -60, 40 + 112 * U.easeOut(sk), 120); ctx.clip();
          drawKhadga(ctx, 100, 1);
          ctx.restore();
          // tip spark that rides up the edge as it forms
          if (sk < 1) { const ty = hy - (8 + 104 * U.easeOut(sk)) * sc; U.glow(ctx, hx, ty, 50, 'rgba(230,255,250,.95)'); }
        }
        // spectral herd + lead horse with rider
        if (d.ride && t < 4.9) {
          const r = d.rx != null ? { x: d.rx, face: d.rface } : ridePath(fx);
          const herdA = U.ramp(t, 1.2, 1.4) * (1 - U.ramp(t, 3.8, 4.3));
          // herd: thunders across in the direction of each pass, trailing the leader
          d.herd.forEach((h, i) => {
            const hx = r.x - r.face * (h.gap + Math.sin(t * 3 + i) * 20);
            drawHorse(ctx, hx, G + h.dy, h.s, r.face, t * 15 + h.ph, { alpha: h.a * herdA, fill: 'rgba(70,200,200,.38)' });
          });
          // lead horse: gallops, then rears against the moon
          const rear = U.easeOut(U.ramp(t, 3.55, 3.85)) * (1 - U.ramp(t, 4.45, 4.9));
          const lx = t < 3.85 ? r.x : d.dx - dir * 150, lface = t < 3.85 ? r.face : dir;
          const lA = U.ramp(t, 1.2, 1.35) * (1 - U.ramp(t, 4.4, 4.9));
          d.lead = { x: lx, face: lface };
          U.glow(ctx, lx, G - 110, 200, 'rgba(110,255,235,.18)', lA);
          drawHorse(ctx, lx, G, 1.3, lface, t * 15 * (1 - rear * .6), { alpha: lA, shadow: 10, rear, fill: 'rgba(60,200,200,.62)', fill2: 'rgba(215,255,250,.85)' });
          // rider
          if (fx.A.hidden) {
            const rk = t;
            const swingT = d.hitT.map(h => U.ramp(rk, h - .14, h + .02) * (1 - U.ramp(rk, h + .1, h + .35)));
            const sw = Math.max(...swingT);
            const pose = Object.assign({}, RIDE, { shF: U.lerp(2.75, .95, sw), elF: U.lerp(.55, .05, sw), lean: RIDE.lean + .15 * sw });
            const def = fx.A.def, J = Game.solveRig(pose, def.rig.build);
            const bob = Math.sin(t * 30) * 3;
            const hx = lx - lface * 8 * 1.3, hy = G - 122 * 1.3 + bob;
            const rf = Object.assign({}, fx.A, { state: 'super', hideWeapon: false, J });
            ctx.save(); ctx.translate(hx - lface * J.hip[0] * Game.SC, hy - J.hip[1] * Game.SC); ctx.scale(lface * Game.SC, Game.SC);
            Game.drawHumanoid(ctx, rf, def, J);
            ctx.restore();
            // blazing sword trail
            if (sw > .05) {
              const hand = [hx + lface * (J.handF[0] - J.hip[0]) * Game.SC, hy + (J.handF[1] - J.hip[1]) * Game.SC];
              U.glow(ctx, hand[0], hand[1], 90 * sw, 'rgba(160,255,240,.7)');
            }
          }
        }
        // rearing horse silhouette against the moon (resolve)
        const sil = U.ramp(t, 4.35, 4.6) * (1 - U.ramp(t, 5.2, 5.5));
        if (sil > 0) {
          ctx.save(); ctx.globalAlpha = sil;
          drawHorse(ctx, mx - dir * 20, my + 175, .95, dir, t * 6, { rear: 1, solid: 'rgba(6,24,34,.95)', shadow: 22, rim: '#c9fff6', mane: 'rgba(150,255,240,.45)' });
          ctx.restore();
        }
      },
      drawFront(ctx, fx) {
        const t = fx.t, d = fx.data;
        // crescent sword arcs
        d.slashes.forEach(s => {
          const k = U.ramp(t, s.t, s.t + (s.big ? .55 : .4));
          if (k >= 1) return;
          const r = (s.big ? 170 : 110) * (0.6 + .6 * U.easeOut(k));
          crescent(ctx, s.x, s.y, r, s.ang, 1 - k);
          crescent(ctx, s.x + s.face * 20, s.y + 10, r * .7, s.ang + .4 * s.face, (1 - k) * .6, 'rgba(120,255,230,.8)');
          if (s.big) { fx.util.ring(ctx, s.x, fx.GROUND - 10, 60 + 400 * k, '#c9fff6', 10 * (1 - k), 1 - k); }
        });
        // speed lines while the herd thunders past
        const sp = U.ramp(t, 1.3, 1.5) * (1 - U.ramp(t, 3.7, 3.9));
        if (sp > 0 && d.rface) {
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(190,255,245,${.22 * sp})`; ctx.lineWidth = 2;
          for (let i = 0; i < 14; i++) {
            const y = fx.GROUND - 30 - ((i * 53 + t * 40) % 300), x = ((i * 197 - t * 2600 * d.rface) % 1500 + 1500) % 1500 - 100;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + d.rface * 160, y); ctx.stroke();
          }
          ctx.restore();
        }
        // hero glint on the raised sword
        if (d.vic) {
          const k = U.ramp(t, 4.85, 5.3), h = fx.at('A', 'handF');
          const tip = [h[0] + fx.dir * 10, h[1] - 125];
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.sin(k * Math.PI);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.moveTo(tip[0], tip[1] - 40); ctx.lineTo(tip[0] + 4, tip[1]); ctx.lineTo(tip[0], tip[1] + 40); ctx.lineTo(tip[0] - 4, tip[1]); ctx.fill();
          ctx.beginPath(); ctx.moveTo(tip[0] - 40, tip[1]); ctx.lineTo(tip[0], tip[1] - 4); ctx.lineTo(tip[0] + 40, tip[1]); ctx.lineTo(tip[0], tip[1] + 4); ctx.fill();
          ctx.restore();
          U.glow(ctx, tip[0], tip[1], 60, 'rgba(180,255,245,.8)', Math.sin(k * Math.PI));
        }
      },
      end(fx) { fx.A.hidden = false; }
    }
  });
})();
