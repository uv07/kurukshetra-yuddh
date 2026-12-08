/* Bhishma — Pitamaha, the Grandsire. Kaurava commander, son of the river Ganga. */
(function () {
  const U = Game.util;
  const PI = Math.PI;
  const P = (lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF) => ({ lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF });

  /* ---------- the great silver bow (local: grip at origin, +x = shooting direction) ---------- */
  function bowLimbs(ctx) {
    ctx.beginPath();
    ctx.moveTo(-15, -92); ctx.quadraticCurveTo(-30, -88, -25, -79);
    ctx.bezierCurveTo(-6, -70, 13, -42, 8, -11); ctx.lineTo(8, 11);
    ctx.bezierCurveTo(13, 42, -6, 70, -25, 79); ctx.quadraticCurveTo(-30, 88, -15, 92);
  }
  function drawBow(ctx, pull, o) {
    o = o || {};
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // string
    if (!o.noString) {
      ctx.strokeStyle = o.stringColor || 'rgba(235,245,255,.9)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-25, -79); ctx.lineTo(-25 - pull, 0); ctx.lineTo(-25, 79); ctx.stroke();
      if (pull > 2 && o.nock) {
        ctx.strokeStyle = '#f4f8ff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-25 - pull, 0); ctx.lineTo(26, 0); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(36, 0); ctx.lineTo(24, -5); ctx.lineTo(24, 5); ctx.closePath(); ctx.fill();
      }
    }
    if (o.glow) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = o.glow; ctx.lineWidth = 16; bowLimbs(ctx); ctx.stroke();
      ctx.lineWidth = 9; bowLimbs(ctx); ctx.stroke(); ctx.restore();
    }
    ctx.strokeStyle = '#4c5563'; ctx.lineWidth = 8; bowLimbs(ctx); ctx.stroke();
    const g = ctx.createLinearGradient(0, -90, 0, 90);
    g.addColorStop(0, '#ffffff'); g.addColorStop(.3, '#c7d0dc'); g.addColorStop(.5, '#f4f7fb'); g.addColorStop(.7, '#c7d0dc'); g.addColorStop(1, '#ffffff');
    ctx.strokeStyle = g; ctx.lineWidth = 5.2; bowLimbs(ctx); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-22, -76); ctx.bezierCurveTo(-4, -68, 11, -42, 6, -12); ctx.stroke();
    // gold rings on limbs
    ctx.fillStyle = '#e2b84a'; ctx.strokeStyle = '#7a5a18'; ctx.lineWidth = 1;
    [[7.5, -34], [7.5, 34], [-12, -70], [-12, 70]].forEach(([x, y]) => { ctx.beginPath(); ctx.ellipse(x, y, 4.5, 2.6, 0, 0, PI * 2); ctx.fill(); ctx.stroke(); });
    // tip finials
    [[-15, -92], [-15, 92]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 3, 0, PI * 2); ctx.fill(); });
    // grip
    ctx.fillStyle = '#d9a93a'; ctx.fillRect(3, -12, 10, 24); ctx.strokeStyle = '#7a5a18'; ctx.strokeRect(3, -12, 10, 24);
    ctx.strokeStyle = '#a5782a'; ctx.lineWidth = 1.2;
    for (let y = -9; y <= 9; y += 4.5) { ctx.beginPath(); ctx.moveTo(3, y); ctx.lineTo(13, y + 2.5); ctx.stroke(); }
    ctx.fillStyle = '#8fe0ff'; ctx.beginPath(); ctx.arc(14, 0, 3.2, 0, PI * 2); ctx.fill();
    ctx.restore();
  }

  /* ---------- a silver arrow of light (world coords) ---------- */
  function lightArrow(ctx, x, y, ang, len, a, glowW) {
    if (a <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha *= a; ctx.lineCap = 'round';
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(120,190,255,.35)'; ctx.lineWidth = glowW || 10;
    ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(6, 0); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = '#eef6ff'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(0, 0); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-3, -6); ctx.lineTo(0, 0); ctx.lineTo(-3, 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e2b84a'; ctx.fillRect(-4, -1.8, 4, 3.6);
    ctx.fillStyle = '#cfe6ff';
    ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(-len - 7, -6); ctx.lineTo(-len + 9, -1); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(-len - 7, 6); ctx.lineTo(-len + 9, 1); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  /* ---------- Ganga ribbons: helical bands of water-light (front / back halves) ---------- */
  function ribbons(ctx, cx, baseY, t, amt, front, height) {
    if (amt <= 0) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let r = 0; r < 3; r++) {
      const ph = r * 2.094, hTop = height * (.8 + .2 * r / 2);
      let px = null, py = null;
      for (let y = 0; y <= hTop; y += 9) {
        const phi = t * 2.4 + y * .016 + ph;
        const R = 62 + y * .22 + 14 * Math.sin(t * 1.3 + r);
        const x = cx + Math.cos(phi) * R, yy = baseY - y - 8 * Math.sin(phi);
        const depth = Math.sin(phi);
        if (px !== null && (depth > 0) === front) {
          const fade = Math.sin(PI * y / hTop);
          ctx.strokeStyle = `rgba(150,215,255,${.32 * amt * fade})`; ctx.lineWidth = 11 * (.6 + .4 * Math.abs(depth));
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, yy); ctx.stroke();
          ctx.strokeStyle = `rgba(240,250,255,${.75 * amt * fade})`; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, yy); ctx.stroke();
        }
        px = x; py = yy;
      }
    }
    ctx.restore();
  }

  const POSE_SUPER = P(-.14, -.3, -.4, .25, .45, .3, -2.2, -.35, 2.55, .2);       // invoking the sky
  const POSE_SKY = P(-.22, -.55, -.45, .25, .45, .35, -.75, 2.85, 2.55, .05);      // drawing at the heavens
  const POSE_COMMAND = P(-.05, -.2, -.35, .25, .42, .32, .25, .5, 2.05, .1);       // bow levelled at the canopy
  const POSE_RELEASE = P(.22, .05, -.5, .2, .65, .45, -.9, .4, 1.35, .05);        // sweeping the bow down
  const POSE_VICTORY = P(-.04, -.12, -.25, .2, .3, .25, .2, .35, 2.95, .1);       // bow raised, calm
  const POSE_PINNED = P(.38, .3, .7, 2.1, 1.2, 2.2, -.35, .5, .15, .6);

  Game.register({
    id: 'bhishma', name: 'Bhishma', title: 'Pitamaha, the Grandsire', side: 'kaurava',
    weapon: 'Great silver bow & sword',
    blurb: 'Son of Ganga, bound by his vow; none could defeat him while he held his bow.',
    stats: { speed: .9, jump: .9, health: 1.15 },
    rig: {
      build: { height: 1.12, bulk: 1.05 },
      head: 'tallcrown',
      colors: { skin: '#c98f62', hair: '#ebe7dd', cloth: '#f3efe4', armour: '#c9d0da', trim: '#e2b84a', accent: '#4f9fd0', jewel: '#8fe0ff' },
      moustache: '#f2efe6', beard: '#f2efe6', beardLong: true, hairLong: true, tilak: '#e2b84a', eyeColor: '#2a3a4a',
      drawWeapon(ctx, f) { drawBow(ctx, 0, { noString: !!f._bhDrawn, glow: f.state === 'super' ? 'rgba(140,200,255,.25)' : null }); },
      decorate(ctx, J, f, layer) {
        const s = J.scale, r = J.L.head;
        if (layer === 'back') {
          f._bhDrawn = !!(f.pose && f.pose.elB > 2.3);
          if (f.state === 'super') U.glow(ctx, J.chest[0], J.chest[1] - 20, 150, 'rgba(170,215,255,.45)');
          // quiver on the back
          ctx.save(); ctx.translate(J.chest[0] - 14 * s, J.chest[1] - 4); ctx.rotate(J.lean - .55);
          ctx.fillStyle = '#6e5a3c'; ctx.strokeStyle = '#3a2c18'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-7, -30, 14, 58, 4) : ctx.rect(-7, -30, 14, 58); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#e2b84a'; ctx.fillRect(-8, -30, 16, 5); ctx.fillRect(-8, 18, 16, 4);
          ctx.fillStyle = '#e8f2ff';
          for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-5 + i * 3.5, -30); ctx.lineTo(-7 + i * 3.5, -44); ctx.lineTo(-2 + i * 3.5, -40); ctx.closePath(); ctx.fill(); }
          ctx.restore();
          // sheathed sword at the hip
          ctx.save(); ctx.translate(J.hip[0] - 6 * s, J.hip[1] - 6 * s); ctx.rotate(J.lean + 2.2);
          ctx.fillStyle = '#3a3f4a'; ctx.fillRect(-3, 0, 6, 52); ctx.fillStyle = '#e2b84a'; ctx.fillRect(-3, 46, 6, 7);
          ctx.fillRect(-7, -3, 14, 4); ctx.fillStyle = '#c9d0da'; ctx.fillRect(-2, -14, 4, 11);
          ctx.restore();
          // long flowing white hair down the back
          ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate(J.headAng * .5);
          const sway = Math.sin((f.st || 0) * 2.2) * 3;
          ctx.fillStyle = '#e9e5da'; ctx.strokeStyle = '#b9b3a3'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(-2, -r * .9);
          ctx.quadraticCurveTo(-r * 2.1, -r * .2, -r * 1.6 + sway, r * 2.4);
          ctx.quadraticCurveTo(-r * 1.3 + sway, r * 3.6, -r * .7 + sway, r * 3.9);
          ctx.quadraticCurveTo(-r * .6, r * 2.2, r * .1, r * .6); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = 'rgba(160,150,130,.6)'; ctx.lineWidth = 1;
          for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-r * .6 - i * 4, -r * .3); ctx.quadraticCurveTo(-r * 1.5 - i * 2, r * 1.2, -r * 1.1 + sway - i * 3, r * 3.3); ctx.stroke(); }
          ctx.restore();
          // pale blue angavastram over the back shoulder
          ctx.save(); ctx.strokeStyle = 'rgba(79,159,208,.95)'; ctx.lineWidth = 7 * s; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(J.shB[0], J.shB[1]); ctx.quadraticCurveTo(J.shB[0] - 26 * s, J.shB[1] + 30 * s, J.hip[0] - 24 * s + sway, J.hip[1] + 8 * s); ctx.stroke(); ctx.restore();
        } else {
          // long flowing beard down to the chest
          ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate(J.headAng);
          ctx.fillStyle = '#f2efe6'; ctx.strokeStyle = '#bdb6a5'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(-r * .35, 3 * s);
          ctx.quadraticCurveTo(-r * .55, r * 2.4, r * .05, r * 3.5);
          ctx.quadraticCurveTo(r * .25, r * 2.9, r * .45, r * 3.1);
          ctx.quadraticCurveTo(r * .75, r * 1.9, r * 1.0, 7 * s);
          ctx.quadraticCurveTo(r * .55, r * .85, -r * .35, 3 * s); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = 'rgba(170,160,140,.7)'; ctx.lineWidth = 1;
          for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(r * (.1 + i * .25), r * .9); ctx.quadraticCurveTo(r * (.05 + i * .15), r * 2, r * (.05 + i * .12), r * (2.8 + i * .1)); ctx.stroke(); }
          // white moustache over beard
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.8 * s; ctx.beginPath(); ctx.moveTo(r * .95, 6 * s); ctx.quadraticCurveTo(r * .55, 5 * s, r * .25, 10 * s); ctx.stroke();
          ctx.restore();
          // re-dress the front thigh in a clean white dhoti panel with gold border
          { const dh = J.hip, kf = J.kneeF, bk = J.bulk;
            const kx = U.lerp(dh[0], kf[0], 1.1), ky = U.lerp(dh[1], kf[1], 1.1);
            const ang = Math.atan2(ky - dh[1], kx - dh[0]) - PI / 2, ox = Math.cos(ang) * 17 * s, oy = Math.sin(ang) * 17 * s;
            ctx.save(); ctx.fillStyle = '#f3efe4'; ctx.strokeStyle = '#b9b2a0'; ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
            ctx.beginPath(); ctx.moveTo(dh[0] - 14 * s, dh[1] - 4); ctx.lineTo(kx - ox, ky - oy); ctx.lineTo(kx + ox, ky + oy); ctx.lineTo(dh[0] + 22 * s * bk, dh[1] - 4); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = '#e2b84a'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(kx - ox, ky - oy); ctx.lineTo(kx + ox, ky + oy); ctx.stroke();
            ctx.strokeStyle = 'rgba(170,160,140,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(dh[0] + 4 * s, dh[1]); ctx.lineTo(kx + ox * .2, ky + oy * .2); ctx.stroke();
            ctx.restore(); }
          // bowstring drawn back to the archer's hand + nocked arrow
          if (f._bhDrawn && !f.hideWeapon) {
            const a = J.handFAng, c = Math.cos(a), sn = Math.sin(a), h = J.handF;
            const tp = (x, y) => [h[0] + x * c - y * sn, h[1] + x * sn + y * c];
            const t1 = tp(-25, -79), t2 = tp(-25, 79), hb = J.handB, tipA = tp(34, 0);
            ctx.save(); ctx.lineCap = 'round';
            ctx.strokeStyle = 'rgba(235,245,255,.95)'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(t1[0], t1[1]); ctx.lineTo(hb[0], hb[1]); ctx.lineTo(t2[0], t2[1]); ctx.stroke();
            ctx.strokeStyle = '#f4f8ff'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(hb[0], hb[1]); ctx.lineTo(tipA[0], tipA[1]); ctx.stroke();
            const aa = Math.atan2(tipA[1] - hb[1], tipA[0] - hb[0]);
            ctx.translate(tipA[0], tipA[1]); ctx.rotate(aa); ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-3, -5); ctx.lineTo(-3, 5); ctx.closePath(); ctx.fill();
            if (f.state === 'super' || f.state === 'move') U.glow(ctx, 0, 0, 22, 'rgba(160,215,255,.8)');
            ctx.restore();
          }
        }
      }
    },
    poses: {
      windup: P(-.1, -.05, -.35, .25, .4, .35, -.6, 2.0, 1.3, .35),
      special: P(-.02, -.05, -.5, .2, .55, .35, -1.45, 2.95, 1.57, 0),
      super: POSE_SUPER,
      victory: POSE_VICTORY
    },
    projectile: {
      speed: 1150, dmg: 62,
      draw(ctx, p) {
        const d = p.vx > 0 ? 1 : -1;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let i = 1; i <= 4; i++) { ctx.strokeStyle = `rgba(150,210,255,${.18 / i})`; ctx.lineWidth = 12 - i * 2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - d * (60 + i * 30), p.y); ctx.stroke(); }
        U.glow(ctx, p.x, p.y, 34, 'rgba(170,220,255,.7)');
        ctx.restore();
        lightArrow(ctx, p.x, p.y, d > 0 ? 0 : PI, 64, 1, 8);
      }
    },
    finisher: {
      name: 'Shar Varsha', weapon: "Pitamaha's Arrow Storm", duration: 5.6,
      start(fx) {
        const d = fx.data;
        fx.dim = .35; fx.zoom = 1.05;
        fx.pose('A', POSE_SUPER);
        d.N = 22; d.up = []; d.volley = 0; d.wave = 0; d.ringN = 16;
        d.dome = []; for (let i = 0; i < d.N; i++) d.dome.push({ jx: U.rand(-14, 14), jy: U.rand(-14, 14), off: U.rand(-35, 35) });
        d.ring = []; for (let i = 0; i < d.ringN; i++) d.ring.push({ a: i / d.ringN * PI * 2 + U.rand(-.08, .08), tilt: U.rand(-.12, .12), delay: U.rand(0, .12) });
        d.motes = 0;
        fx.sfx('super');
      },
      update(fx, dt) {
        const d = fx.data, t = fx.t, A = fx.A, D = fx.D, dir = fx.dir;
        // ambient water-light droplets rising
        d.motes += dt * (t < 4.6 ? 40 : 18);
        while (d.motes > 1) {
          d.motes--;
          fx.emit({ x: A.x + U.rand(-120, 120), y: fx.GROUND - U.rand(0, 40), vx: U.rand(-20, 20), vy: U.rand(-160, -60), life: U.rand(.8, 1.4), size: U.rand(1.5, 3.5), color: U.pick(['#dff3ff', '#9fd4ff', '#ffffff']) });
        }
        // --- beat 1: summoning (0 - 1.25)
        if (t > .9 && !d.sumFlash) { d.sumFlash = 1; fx.flash('#eaf6ff', .3, .45); fx.sfx('whoosh'); }
        // --- beat 2: raise the bow to the heavens
        if (t > 1.25 && !d.aim) { d.aim = 1; fx.pose('A', POSE_SKY); A.hideWeapon = true; fx.zoom = 1.22; fx.shake(6, .3); }
        const VOL = [1.62, 1.84, 2.06, 2.28];
        if (d.volley < VOL.length && t > VOL[d.volley]) {
          const h = fx.at('A', 'handF');
          const base = dir > 0 ? -1.2 : PI + 1.2;
          for (let i = 0; i < 6; i++) d.up.push({ x: h[0], y: h[1], ang: base + U.rand(-.16, .16), t0: t + i * .015, sp: U.rand(1700, 2100) });
          fx.sfx('whoosh'); fx.shake(5, .12); fx.flash('#dff3ff', .1, .25);
          fx.burst(h[0], h[1], 10, '#e8f6ff', 380, { shape: 'streak', size: 2 });
          d.volley++;
        }
        // --- beat 3: canopy of arrows over the foe
        if (t > 2.05 && !d.canopy) { d.canopy = 1; fx.zoom = 1.0; }
        if (t > 2.75 && !d.cmd) { d.cmd = 1; fx.pose('A', POSE_COMMAND); A.hideWeapon = false; }
        // --- beat 4: rhythmic rain
        const WAV = [2.95, 3.4, 3.85];
        if (d.wave < WAV.length && t > WAV[d.wave]) {
          d.wave++; fx.sfx('whoosh'); fx.zoom = 1.06;
          for (let i = 0; i < 14; i++) {
            const sx = D.x + U.rand(-260, 260), sy = U.rand(-60, 120), tx = D.x + U.rand(-60, 60), ty = fx.GROUND - U.rand(60, 200);
            const tt = U.rand(.18, .3);
            fx.emit({ x: sx, y: sy, vx: (tx - sx) / tt, vy: (ty - sy) / tt, life: tt, size: 3, color: U.pick(['#ffffff', '#cfeaff']), shape: 'streak' });
          }
        }
        for (let w = 0; w < 3; w++) {
          const key = 'wh' + w;
          if (!d[key] && t > WAV[w] + .16) {
            d[key] = 1;
            const c = fx.at('D', 'chest');
            fx.hit(.2, { x: c[0], y: c[1], color: '#dff3ff', shake: 12 + w * 3 });
            fx.flash('#eaf6ff', .12, .3 + w * .08); fx.pose('D', 'hit'); d.jolt = t;
            fx.burst(c[0], c[1], 16, '#bfe6ff', 500, { shape: 'streak', size: 2.5 });
            fx.emit({ x: c[0], y: c[1], shape: 'ring', size: 14, life: .35, color: '#e8f6ff' });
            fx.zoom = 1.1 + w * .04;
          }
        }
        if (d.jolt != null && !d.pinned) {
          const k = U.clamp((t - d.jolt) / .25, 0, 1);
          fx.defOffset(dir * 22 * Math.sin(k * PI) * (1 - k * .4), 0, 0);
        }
        // --- beat 5: final volley pins a ring of arrows
        if (t > 4.2 && !d.release) { d.release = 1; fx.pose('A', POSE_RELEASE); fx.sfx('whoosh'); fx.zoom = 1.0; }
        if (t > 4.45 && !d.pinned) {
          d.pinned = 1;
          const c = fx.at('D', 'chest');
          fx.hit(.4, { x: c[0], y: c[1], color: '#ffffff', shake: 28 });
          fx.flash('#f4fbff', .3, .7); fx.sfx('boom'); fx.shake(26, .5);
          fx.pose('D', POSE_PINNED); fx.defOffset(0, 0, 0);
          D.tint = 'brightness(1.15) saturate(.55) hue-rotate(180deg) sepia(.15)';
          fx.burst(D.x, fx.GROUND - 10, 40, '#dff3ff', 700, { g: 500, shape: 'streak', size: 2.5 });
          fx.emit({ x: D.x, y: fx.GROUND - 20, shape: 'ring', size: 30, life: .6, color: '#ffffff' });
          fx.zoom = 1.28;
        }
        if (t > 4.6 && !d.unTint) { d.unTint = 1; D.tint = 'saturate(.75) brightness(.95)'; }
        // --- beat 6: calm majestic pose
        if (t > 4.85 && !d.vic) { d.vic = 1; fx.pose('A', POSE_VICTORY); fx.zoom = 1.14; }
      },
      drawBack(ctx, fx) {
        const d = fx.data, t = fx.t, A = fx.A, D = fx.D, dir = fx.dir, G = fx.GROUND;
        const sky = U.ramp(t, .05, .9) * (1 - .35 * U.ramp(t, 4.9, 5.6));
        // silver-white sky like the river Ganga
        ctx.save();
        let g = ctx.createLinearGradient(0, -100, 0, G);
        g.addColorStop(0, `rgba(250,252,255,${.9 * sky})`); g.addColorStop(.45, `rgba(222,236,248,${.72 * sky})`);
        g.addColorStop(.85, `rgba(120,160,190,${.45 * sky})`); g.addColorStop(1, `rgba(70,100,130,${.5 * sky})`);
        ctx.fillStyle = g; ctx.fillRect(-300, -300, 1880, G + 300);
        g = ctx.createLinearGradient(0, G - 40, 0, 900);
        g.addColorStop(0, `rgba(80,110,140,${.45 * sky})`); g.addColorStop(1, `rgba(20,30,50,${.6 * sky})`);
        ctx.fillStyle = g; ctx.fillRect(-300, G - 40, 1880, 700);
        // flowing river bands across the sky
        ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        for (let j = 0; j < 6; j++) {
          const y0 = 40 + j * 62, ph = j * 1.7;
          ctx.strokeStyle = `rgba(190,230,255,${(.12 + .05 * Math.sin(t * 2 + j)) * sky})`; ctx.lineWidth = 16 - j;
          ctx.beginPath();
          for (let x = -200; x <= 1500; x += 40) {
            const y = y0 + Math.sin(x * .006 + ph - t * 1.6 * dir) * 18 + Math.sin(x * .017 + t + j) * 5;
            x === -200 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.restore();
        U.glow(ctx, A.x, G - 170, 320 * sky, 'rgba(200,235,255,.55)');
        // summoning: the great bow rises from light behind the grandsire
        const sum = U.ramp(t, .15, 1.05), sumOut = U.ramp(t, 1.15, 1.4);
        if (sum > 0 && sumOut < 1) {
          const hF = fx.at('A', 'handF'), m = U.easeInOut(sumOut);
          const cx = U.lerp(A.x + dir * 30, hF[0], m), cy = U.lerp(G - 290 - 40 * U.easeOut(sum), hF[1], m), a = 1 - sumOut;
          ctx.save(); ctx.globalAlpha = a;
          // deep river-blue mandala behind so the silver bow reads
          { const bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, 250 * sum);
            bg.addColorStop(0, 'rgba(20,50,90,.75)'); bg.addColorStop(.7, 'rgba(30,70,120,.45)'); bg.addColorStop(1, 'rgba(30,70,120,0)');
            ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(cx, cy, 250 * sum, 0, PI * 2); ctx.fill(); }
          // rays
          ctx.save(); ctx.translate(cx, cy); ctx.globalCompositeOperation = 'lighter';
          for (let i = 0; i < 18; i++) {
            const ang = i / 18 * PI * 2 + t * .4, len = 260 * sum * (i % 2 ? .7 : 1);
            const rg = ctx.createLinearGradient(0, 0, Math.cos(ang) * len, Math.sin(ang) * len);
            rg.addColorStop(0, 'rgba(220,240,255,.5)'); rg.addColorStop(1, 'rgba(220,240,255,0)');
            ctx.strokeStyle = rg; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len); ctx.stroke();
          }
          // rune wheel
          U.ring(ctx, 0, 0, 150 * sum, '#dff3ff', 3, .8); U.ring(ctx, 0, 0, 175 * sum, '#9fd4ff', 1.5, .6);
          ctx.fillStyle = 'rgba(230,245,255,.9)';
          for (let i = 0; i < 12; i++) {
            const ang = i / 12 * PI * 2 - t * .8, rr = 162 * sum;
            ctx.save(); ctx.translate(Math.cos(ang) * rr, Math.sin(ang) * rr); ctx.rotate(ang);
            ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(5, 0); ctx.lineTo(0, 6); ctx.lineTo(-5, 0); ctx.closePath(); ctx.fill(); ctx.restore();
          }
          ctx.restore();
          U.glow(ctx, cx, cy, 200 * sum, 'rgba(150,210,255,.3)');
          // the bow itself, revealed from the grip outward
          ctx.save(); ctx.translate(cx, cy); ctx.scale(dir, 1); ctx.rotate(U.lerp(-PI / 2, -1.2, m));
          const S = 2.25;
          ctx.beginPath(); ctx.rect(-200, -95 * S * U.easeOut(sum), 400, 190 * S * U.easeOut(sum)); ctx.clip();
          ctx.scale(S, S); drawBow(ctx, 0, { glow: 'rgba(150,210,255,.45)' });
          ctx.restore();
          // bright reveal edges
          const e = 95 * S * U.easeOut(sum);
          if (sum < 1) { U.glow(ctx, cx - e, cy, 40, 'rgba(255,255,255,.9)'); U.glow(ctx, cx + e, cy, 40, 'rgba(255,255,255,.9)'); }
          ctx.restore();
        }
        // ribbons (back half)
        const rib = U.ramp(t, .1, .8) * (1 - .6 * U.ramp(t, 2.8, 3.4)) + .25 * U.ramp(t, 4.9, 5.5);
        ribbons(ctx, A.x, G, t, rib, false, 320 * U.easeOut(U.ramp(t, .1, 1)));
        // the canopy (dome) of arrows over the foe
        if (t > 2.0) {
          const C = [D.x, G - 40], RX = 270, RY = 330, tgt = [D.x, G - 150];
          const domeA = U.ramp(t, 2.05, 2.7) * (1 - U.ramp(t, 4.4, 4.7));
          if (domeA > 0) {
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = domeA;
            const dg = ctx.createRadialGradient(C[0], C[1], 30, C[0], C[1], RY);
            dg.addColorStop(0, 'rgba(180,225,255,.05)'); dg.addColorStop(.8, 'rgba(180,225,255,.18)'); dg.addColorStop(1, 'rgba(180,225,255,0)');
            ctx.fillStyle = dg; ctx.beginPath(); ctx.ellipse(C[0], C[1], RX + 30, RY + 30, 0, PI, PI * 2); ctx.fill();
            for (let k = 0; k < 2; k++) {
              ctx.strokeStyle = k ? 'rgba(240,250,255,.6)' : 'rgba(140,200,255,.35)'; ctx.lineWidth = k ? 2 : 10;
              ctx.beginPath(); ctx.ellipse(C[0], C[1], RX + 20, RY + 20, 0, PI, PI * 2); ctx.stroke();
              ctx.beginPath(); ctx.ellipse(C[0], C[1], RX - 40, RY - 50, 0, PI * 1.08, PI * 1.92); ctx.stroke();
            }
            ctx.restore();
          }
          for (let i = 0; i < d.N; i++) {
            const it = d.dome[i];
            const th = PI + (i + .5) / d.N * PI;
            const px = C[0] + Math.cos(th) * RX + it.jx, py = C[1] + Math.sin(th) * RY + it.jy;
            const arrive = 2.05 + i * .032, k = U.ramp(t, arrive, arrive + .22);
            if (k <= 0) continue;
            const w = i % 3, launch = [2.95, 3.4, 3.85][w];
            if (t > launch) continue;            // launched — drawn in front
            const sx = px - dir * 160, sy = -120;
            const x = U.lerp(sx, px, U.easeOut(k)), y = U.lerp(sy, py, U.easeOut(k));
            const aim = Math.atan2(tgt[1] - py, tgt[0] - px), fall = Math.atan2(py - sy, px - sx);
            const ang = k < 1 ? U.lerp(fall, aim, U.easeInOut(k)) : aim;
            const quiver = t > launch - .25 ? Math.sin(t * 60 + i) * 2 : 0;
            lightArrow(ctx, x + quiver, y, ang, 68, Math.min(1, k * 2), 12);
          }
        }
        // ring of pinned arrows — back half
        if (t > 4.2) drawRing(ctx, fx, false);
      },
      drawFront(ctx, fx) {
        const d = fx.data, t = fx.t, A = fx.A, D = fx.D, dir = fx.dir, G = fx.GROUND;
        const rib = U.ramp(t, .1, .8) * (1 - .6 * U.ramp(t, 2.8, 3.4)) + .25 * U.ramp(t, 4.9, 5.5);
        ribbons(ctx, A.x, G, t, rib, true, 320 * U.easeOut(U.ramp(t, .1, 1)));
        // the great bow in his hand, drawn at the heavens
        const inHand = U.ramp(t, 1.15, 1.4) * (1 - U.ramp(t, 2.45, 2.8));
        if (inHand > 0) {
          const h = fx.at('A', 'handF');
          const VOL = [1.62, 1.84, 2.06, 2.28];
          let pull = 0;
          for (let i = 0; i < VOL.length; i++) { const a = (i ? VOL[i - 1] : 1.3) + .03; if (t > a && t <= VOL[i]) pull = U.easeOut((t - a) / (VOL[i] - a)); }
          if (t > VOL[3] && t < 2.45) pull = 0;
          ctx.save(); ctx.globalAlpha = inHand; ctx.translate(h[0], h[1]); ctx.scale(dir, 1); ctx.rotate(-1.2);
          U.glow(ctx, 0, 0, 220, 'rgba(190,230,255,.55)');
          ctx.scale(1.85, 1.85);
          drawBow(ctx, pull * 34, { nock: true, glow: 'rgba(150,210,255,.5)', stringColor: '#ffffff' });
          if (pull > .1) { ctx.globalCompositeOperation = 'lighter'; U.glow(ctx, 30, 0, 30, 'rgba(220,245,255,.9)'); }
          ctx.restore();
        }
        // upward volleys
        for (const u of d.up) {
          const k = t - u.t0; if (k < 0 || k > .55) continue;
          const x = u.x + Math.cos(u.ang) * u.sp * k, y = u.y + Math.sin(u.ang) * u.sp * k;
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(200,235,255,.4)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(u.ang) * 220, y - Math.sin(u.ang) * 220); ctx.stroke(); ctx.restore();
          lightArrow(ctx, x, y, u.ang, 80, 1 - k / .55, 14);
        }
        // waves: canopy arrows streaking down onto the foe
        if (t > 2.9 && t < 4.2) {
          const C = [D.x, G - 40], RX = 270, RY = 330;
          for (let i = 0; i < d.N; i++) {
            const w = i % 3, launch = [2.95, 3.4, 3.85][w], k = (t - launch) / .16;
            if (k < 0 || k > 1.05) continue;
            const it = d.dome[i], th = PI + (i + .5) / d.N * PI;
            const px = C[0] + Math.cos(th) * RX + it.jx, py = C[1] + Math.sin(th) * RY + it.jy;
            const tx = D.x + it.off, ty = G - 130 + it.off * .6;
            const kk = U.easeIn(Math.min(1, k));
            const x = U.lerp(px, tx, kk), y = U.lerp(py, ty, kk), ang = Math.atan2(ty - py, tx - px);
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(200,235,255,.45)'; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.moveTo(U.lerp(px, tx, Math.max(0, kk - .5)), U.lerp(py, ty, Math.max(0, kk - .5))); ctx.lineTo(x, y); ctx.stroke(); ctx.restore();
            lightArrow(ctx, x, y, ang, 60, 1, 12);
          }
        }
        // final volley falling + ring front half
        if (t > 4.2) drawRing(ctx, fx, true);
        if (d.pinned) {
          const k = U.ramp(t, 4.45, 5.1);
          U.ring(ctx, D.x, G - 120, 40 + k * 420, '#f0f8ff', 10 * (1 - k) + 1, 1 - k);
          U.ring(ctx, D.x, G - 120, 20 + k * 260, '#9fd4ff', 6 * (1 - k) + 1, 1 - k);
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          const pa = .55 * (1 - U.ramp(t, 4.45, 5.0));
          const pg = ctx.createLinearGradient(D.x - 110, 0, D.x + 110, 0);
          pg.addColorStop(0, 'rgba(220,240,255,0)'); pg.addColorStop(.5, `rgba(230,245,255,${pa})`); pg.addColorStop(1, 'rgba(220,240,255,0)');
          ctx.fillStyle = pg; ctx.fillRect(D.x - 110, -200, 220, G + 200); ctx.restore();
        }
        // calm: falling motes of light in the end pose
        if (t > 4.85) {
          const k = U.ramp(t, 4.85, 5.3);
          U.glow(ctx, A.x + dir * 20, G - 330, 140 * k, 'rgba(230,245,255,.5)');
          const tip = fx.at('A', 'handF');
          U.glow(ctx, tip[0], tip[1] - 40, 90 * k, 'rgba(200,235,255,.6)');
        }
      },
      end(fx) { fx.A._bhDrawn = false; }
    }
  });

  function drawRing(ctx, fx, front) {
    const d = fx.data, t = fx.t, D = fx.D, G = fx.GROUND;
    const RX = 150, RY = 30;
    const glowK = U.ramp(t, 4.4, 4.5) * (1 - .5 * U.ramp(t, 4.9, 5.6));
    if (!front && glowK > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(170,225,255,${.5 * glowK})`; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.ellipse(D.x, G + 4, RX, RY, 0, 0, PI * 2); ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${.8 * glowK})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(D.x, G + 4, RX, RY, 0, 0, PI * 2); ctx.stroke();
      ctx.restore();
    }
    for (let i = 0; i < d.ringN; i++) {
      const r = d.ring[i];
      const sn = Math.sin(r.a);
      if ((sn > 0) !== front) continue;
      const gx = D.x + Math.cos(r.a) * RX, gy = G + 4 + sn * RY;
      const t0 = 4.25 + r.delay, k = U.ramp(t, t0, t0 + .16);
      if (k <= 0) continue;
      const lean = -Math.cos(r.a) * .35 + r.tilt;          // slant outward-in, pointing toward the foe
      const ang = PI / 2 + lean;
      const sy = gy - 620, sx = gx - Math.cos(ang) * 620 / Math.sin(ang);
      const kk = U.easeIn(k);
      const x = U.lerp(sx, gx, kk), y = U.lerp(sy, gy, kk);
      if (k < 1) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(210,240,255,.5)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(U.lerp(sx, gx, Math.max(0, kk - .4)), U.lerp(sy, gy, Math.max(0, kk - .4))); ctx.lineTo(x, y); ctx.stroke(); ctx.restore();
      } else {
        const pulse = .5 + .5 * Math.sin(t * 6 + i);
        U.glow(ctx, gx, gy - 4, 26 + pulse * 8, 'rgba(180,230,255,.75)', glowK || .4);
      }
      // stuck arrow: tip buried; shaft visible above ground
      lightArrow(ctx, x + Math.cos(ang) * 8, y + Math.sin(ang) * 8 - 10, ang, 62, 1, 10);
    }
  }
})();
