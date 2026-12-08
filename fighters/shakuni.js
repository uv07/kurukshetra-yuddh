/* Shakuni — Prince of Gandhara, Master of Dice. Enchanted pasha dice + curved dagger; finisher: Pasha Ka Khel. */
(function () {
  const U = Game.util;
  const GREEN = '#3fe07a', PURPLE = '#5a2470', BRONZE = '#b07a3a';

  /* ---- 3D dice (orthographic). Model: x right, y down, z toward viewer. ---- */
  function rot(v, ax, ay, az) {
    let [x, y, z] = v, c, s, t;
    c = Math.cos(ax); s = Math.sin(ax); t = y * c - z * s; z = y * s + z * c; y = t;
    c = Math.cos(ay); s = Math.sin(ay); t = x * c + z * s; z = -x * s + z * c; x = t;
    c = Math.cos(az); s = Math.sin(az); t = x * c - y * s; y = x * s + y * c; x = t;
    return [x, y, z];
  }
  const PIPS = {
    1: [[0, 0]], 2: [[-.5, -.5], [.5, .5]], 3: [[-.5, -.5], [0, 0], [.5, .5]],
    4: [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]], 5: [[-.5, -.5], [.5, -.5], [0, 0], [-.5, .5], [.5, .5]],
    6: [[-.55, -.5], [0, -.5], [.55, -.5], [-.55, .5], [0, .5], [.55, .5]]
  };
  // pasha (long die): faces 6/1 front-back, 5 top, 2 bottom, ends blank. cube: standard die.
  function faces(hx, hy, hz, cube) {
    return [
      { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0], hu: hx, hv: hy, val: 6 },
      { n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0], hu: hx, hv: hy, val: 1 },
      { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1], hu: hx, hv: hz, val: 5 },
      { n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1], hu: hx, hv: hz, val: 2 },
      { n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0], hu: hz, hv: hy, val: cube ? 3 : 0 },
      { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0], hu: hz, hv: hy, val: cube ? 4 : 0 }
    ];
  }
  const LIGHT = (() => { const l = [-.4, -.65, .65], m = Math.hypot(...l); return l.map(x => x / m); })();
  function drawDie(ctx, x, y, hx, hy, hz, ax, ay, az, o = {}) {
    const glowA = o.glow == null ? .6 : o.glow;
    if (glowA > 0) U.glow(ctx, x, y, Math.max(hx, hy) * 2.2, `rgba(80,255,140,${.35 * glowA})`);
    const F = faces(hx, hy, hz, o.cube);
    for (const f of F) {
      const n = rot(f.n, ax, ay, az); if (n[2] <= 0.001) continue;
      const c = rot(f.n.map((k, i) => k * [hx, hy, hz][i]), ax, ay, az);
      const pu = rot(f.u.map(k => k * f.hu), ax, ay, az), pv = rot(f.v.map(k => k * f.hv), ax, ay, az);
      const lum = .5 + .5 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      ctx.save(); ctx.translate(x, y); ctx.transform(pu[0], pu[1], pv[0], pv[1], c[0], c[1]);
      const base = [255 * lum, 244 * lum, 214 * lum].map(Math.round);
      const g = ctx.createLinearGradient(-1, -1, 1, 1);
      g.addColorStop(0, `rgb(${Math.min(255, base[0] + 20)},${Math.min(255, base[1] + 20)},${Math.min(255, base[2] + 20)})`);
      g.addColorStop(1, `rgb(${base[0] - 30},${base[1] - 34},${base[2] - 40})`);
      ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2);
      // carved border
      ctx.strokeStyle = 'rgba(176,130,50,.85)'; ctx.lineWidth = .05; ctx.strokeRect(-.9, -.9, 1.8, 1.8);
      ctx.strokeStyle = 'rgba(110,80,40,.45)'; ctx.lineWidth = .025; ctx.strokeRect(-.82, -.82, 1.64, 1.64);
      // pips: ring + dot (ellipse-corrected so they stay round)
      const pr = Math.min(f.hu, f.hv) * .16, rx = pr / f.hu, ry = pr / f.hv;
      if (f.val) {
        for (const [px, py] of PIPS[f.val]) {
          const X = f.hu > f.hv * 1.5 ? px * 1.0 : px, Y = py;
          ctx.fillStyle = o.cursed ? '#0c3a1c' : '#3a1206';
          ctx.beginPath(); ctx.ellipse(X, Y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = o.cursed ? `rgba(90,255,150,${.6 + .4 * lum})` : '#8a2010';
          ctx.beginPath(); ctx.ellipse(X, Y, rx * .45, ry * .45, 0, 0, Math.PI * 2); ctx.fill();
        }
      } else { // engraved end cap
        ctx.strokeStyle = 'rgba(120,80,30,.8)'; ctx.lineWidth = .08;
        ctx.beginPath(); ctx.ellipse(0, 0, .55, .55, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }
    if (o.cursed) { // green fire lick on the edges
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      U.glow(ctx, x, y, Math.max(hx, hy) * 1.2, 'rgba(60,255,120,.25)'); ctx.restore();
    }
  }
  // "rest" orientation: six facing the viewer, top face just visible
  const REST = [-.42, 0, 0];

  // coin particle
  function coinDraw(c, p) { c.translate(p.x, p.y); c.scale(Math.cos(p.rot * 3), 1); c.fillStyle = '#e6b84a'; c.beginPath(); c.arc(0, 0, p.size, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff0a0'; c.beginPath(); c.arc(-p.size * .3, -p.size * .3, p.size * .35, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#8a5a14'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, p.size * .65, 0, Math.PI * 2); c.stroke(); }
  // smoke particle
  function smokeDraw(c, p, k) {
    const r = p.size * (1.6 - k * .6);
    const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
    g.addColorStop(0, `rgba(60,200,110,${.32 * k})`); g.addColorStop(.6, `rgba(40,110,70,${.16 * k})`); g.addColorStop(1, 'rgba(20,40,30,0)');
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, r, 0, Math.PI * 2); c.fill();
  }

  // chaupar board on the floor: true perspective projection of a cross-shaped board
  function chaupar(ctx, cx, G, k, t, alpha) {
    if (k <= 0 || alpha <= 0) return;
    const cell = 58, arm = 8, c = cell * 1.5, L = c + cell * arm * k;
    const P = (u, v) => { const z = 900 + v; return [cx + u * 900 / z, G - 193 + 178000 / z]; };
    const poly = (pts) => { ctx.beginPath(); pts.forEach((q, i) => { const p = P(q[0], q[1]); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); };
    ctx.save(); ctx.globalAlpha *= alpha;
    // cloth
    ctx.fillStyle = '#3d0f1f'; ctx.strokeStyle = '#c99a3a'; ctx.lineWidth = 3;
    poly([[-c, L], [c, L], [c, c], [L, c], [L, -c], [c, -c], [c, -L], [-c, -L], [-c, -c], [-L, -c], [-L, c], [-c, c]]); ctx.fill(); ctx.stroke();
    const n = Math.floor(arm * k), pulse = .55 + .45 * Math.sin(t * 5);
    ctx.lineWidth = 1.6;
    // arms: (dirU, dirV) along the arm, (pu, pv) across
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([au, av]) => {
      const bu = -av, bv = au;
      for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) {
        const a0 = c + i * cell + 3, a1 = c + (i + 1) * cell - 3, b0 = -c + j * cell + 3, b1 = -c + (j + 1) * cell - 3;
        const q = [[a0, b0], [a1, b0], [a1, b1], [a0, b1]].map(([a, b]) => [au * a + bu * b, av * a + bv * b]);
        ctx.fillStyle = (i + j) % 2 ? '#5a1a2c' : '#24402a'; poly(q); ctx.fill();
        ctx.strokeStyle = `rgba(90,255,150,${.35 + .4 * pulse})`; ctx.stroke();
        if ((i === 3 && j !== 1) || (i === arm - 1 && j === 1)) { // castle squares
          const p0 = P(q[0][0], q[0][1]), p1 = P(q[2][0], q[2][1]), p2 = P(q[1][0], q[1][1]), p3 = P(q[3][0], q[3][1]);
          ctx.strokeStyle = '#f2c94c'; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.moveTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.stroke();
        }
      }
    });
    // centre home (charkoni)
    const m = P(0, 0);
    ctx.fillStyle = `rgba(90,230,140,${.55 + .35 * pulse})`; poly([[-c + 4, -c + 4], [c - 4, -c + 4], [c - 4, c - 4], [-c + 4, c - 4]]); ctx.fill();
    ctx.strokeStyle = '#f2c94c'; ctx.lineWidth = 3;
    const e = [P(-c, -c), P(c, c), P(c, -c), P(-c, c)];
    ctx.beginPath(); ctx.moveTo(e[0][0], e[0][1]); ctx.lineTo(e[1][0], e[1][1]); ctx.moveTo(e[2][0], e[2][1]); ctx.lineTo(e[3][0], e[3][1]); ctx.stroke();
    // glow over the board
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alpha * k;
    ctx.save(); ctx.translate(m[0], m[1]); ctx.scale(1, .12);
    const gg = ctx.createRadialGradient(0, 0, 10, 0, 0, 640); gg.addColorStop(0, 'rgba(60,255,130,.35)'); gg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, 0, 640, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.restore();
  }

  // cursed chain between two points (sagging), links alternate face-on / edge-on
  function chain(ctx, x1, y1, x2, y2, sag, prog, t) {
    const n = 22, m = Math.floor(n * prog);
    for (let i = 0; i < m; i++) {
      const k = i / n, k2 = (i + 1) / n;
      const px = U.lerp(x1, x2, k) + Math.sin(k * 9 + t * 8) * 4, py = U.lerp(y1, y2, k) + Math.sin(k * Math.PI) * sag;
      const qx = U.lerp(x1, x2, k2), qy = U.lerp(y1, y2, k2) + Math.sin(k2 * Math.PI) * sag;
      const a = Math.atan2(qy - py, qx - px), len = Math.hypot(qx - px, qy - py);
      ctx.save(); ctx.translate(px, py); ctx.rotate(a);
      ctx.strokeStyle = '#1b2a22'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(len / 2, 0, len * .62, i % 2 ? 2.5 : 8, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = i % 2 ? '#6aff9e' : '#9dffc0'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(len / 2, 0, len * .62, i % 2 ? 2.5 : 8, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  // in-hand curved dagger with dice charm
  function dagger(ctx, f) {
    ctx.save(); ctx.lineCap = 'round';
    // hilt
    ctx.fillStyle = '#2a1410'; ctx.fillRect(-12, -4, 20, 8);
    ctx.strokeStyle = BRONZE; ctx.lineWidth = 1.5; for (let x = -10; x < 8; x += 5) { ctx.beginPath(); ctx.moveTo(x, -4); ctx.lineTo(x + 3, 4); ctx.stroke(); }
    ctx.fillStyle = BRONZE; ctx.beginPath(); ctx.arc(-14, 0, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = GREEN; ctx.beginPath(); ctx.arc(-14, 0, 2.2, 0, Math.PI * 2); ctx.fill();
    // guard
    ctx.fillStyle = '#d4a04a'; ctx.strokeStyle = '#6a4414'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(8, -10); ctx.quadraticCurveTo(13, 0, 8, 10); ctx.lineTo(12, 10); ctx.quadraticCurveTo(17, 0, 12, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
    // curved blade (curves toward -y = up when held forward)
    const bg = ctx.createLinearGradient(0, -14, 0, 6); bg.addColorStop(0, '#f2f6ff'); bg.addColorStop(1, '#7d8696');
    ctx.fillStyle = bg; ctx.strokeStyle = '#3e4450';
    ctx.beginPath(); ctx.moveTo(13, -4.5); ctx.quadraticCurveTo(40, -6, 58, -24); ctx.quadraticCurveTo(46, 0, 13, 4.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(80,255,140,.7)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(16, 0); ctx.quadraticCurveTo(38, -3, 52, -18); ctx.stroke();
    // dice charm hanging from pommel
    const sw = Math.sin((f.st || 0) * 4) * .3;
    ctx.save(); ctx.translate(-16, 3); ctx.rotate(-(f.facing || 1) * 0 + sw - (f.J ? 0 : 0));
    ctx.strokeStyle = '#d4a04a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-2, 12); ctx.stroke();
    ctx.fillStyle = '#f4ead0'; ctx.strokeStyle = '#7a5a2a'; ctx.fillRect(-7, 12, 10, 6); ctx.strokeRect(-7, 12, 10, 6);
    ctx.fillStyle = '#5a1206'; [[-5, 14], [-2, 16], [1, 14]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, .9, 0, Math.PI * 2); ctx.fill(); });
    ctx.restore();
    ctx.restore();
  }
  // back hand: a pair of small ivory pasha
  function backDice(ctx, f) {
    const sup = f.state === 'super';
    if (sup) U.glow(ctx, 6, 0, 26, 'rgba(80,255,140,.6)');
    ctx.save();
    [[-2, -6, .2], [6, 4, -.3]].forEach(([x, y, r]) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(r);
      ctx.fillStyle = '#f4ead0'; ctx.strokeStyle = '#7a5a2a'; ctx.lineWidth = 1;
      ctx.fillRect(-9, -4, 18, 8); ctx.strokeRect(-9, -4, 18, 8);
      ctx.fillStyle = '#6a1a08'; [-5, 0, 5].forEach(px => { ctx.beginPath(); ctx.arc(px, -1.6, 1, 0, Math.PI * 2); ctx.arc(px, 1.6, 1, 0, Math.PI * 2); ctx.fill(); });
      ctx.restore();
    });
    ctx.restore();
  }

  const PZ = {
    conjure: { lean: -.08, head: -.2, hipB: -.3, kneeB: .4, hipF: .35, kneeF: .5, shB: 2.2, elB: .4, shF: .9, elF: 1.6 },
    toss: { lean: .3, head: .05, hipB: -.45, kneeB: .3, hipF: .6, kneeF: .45, shB: 1.9, elB: -.2, shF: .5, elF: 1.5 },
    bind: { lean: .1, head: -.05, hipB: -.3, kneeB: .4, hipF: .4, kneeF: .5, shB: 1.4, elB: .3, shF: 1.3, elF: .4 },
    call: { lean: -.18, head: -.3, hipB: -.25, kneeB: .3, hipF: .3, kneeF: .35, shB: 2.8, elB: .2, shF: 2.7, elF: .3 },
    laugh: { lean: -.2, head: -.42, hipB: -.22, kneeB: .25, hipF: .28, kneeF: .3, shB: -.5, elB: -1.9, shF: .7, elF: 2.0 }
  };

  Game.register({
    id: 'shakuni', name: 'Shakuni', title: 'Prince of Gandhara, Master of Dice', side: 'kaurava',
    weapon: 'Pasha (enchanted dice) & curved dagger', blurb: 'The schemer of Gandhara — his dice won a kingdom and lit the fire of war.',
    stats: { speed: 1.12, jump: 1.08, health: .88 },
    rig: {
      build: { height: 1.0, bulk: .85 }, head: 'turban', turbanColor: PURPLE,
      colors: { skin: '#bd8758', hair: '#2a211c', cloth: '#3e1c52', armour: '#1f4a35', trim: BRONZE, accent: '#7a3398', jewel: GREEN },
      moustache: '#4a4038', beard: '#4a4038', beardLong: true, tilak: false, angryBrow: true, hairLong: false, eyeColor: '#1a4a1a', sashColor: '#7a3398',
      drawWeapon: dagger, drawWeaponBack: backDice,
      decorate(ctx, J, f, layer) {
        const s = J.scale;
        if (layer === 'back') {
          if (f.state === 'super') U.glow(ctx, J.chest[0], J.chest[1], 100, 'rgba(60,255,120,.35)');
          // dark green shawl draped behind
          const n = J.neck, sw = Math.sin((f.st || 0) * 2.6) * 3;
          ctx.fillStyle = '#163826'; ctx.strokeStyle = BRONZE; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(n[0] + 4, n[1] + 2);
          ctx.quadraticCurveTo(n[0] - 30 * s, n[1] + 30 * s, n[0] - 30 * s + sw, J.hip[1] + 18 * s);
          ctx.lineTo(n[0] - 22 * s + sw, J.hip[1] + 26 * s); ctx.lineTo(n[0] - 12 * s + sw, J.hip[1] + 16 * s);
          ctx.quadraticCurveTo(n[0] - 6 * s, n[1] + 30 * s, n[0] + 8, n[1] + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else {
          // turban feather plume + jewel strand
          ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate(J.headAng);
          const r = J.L.head;
          ctx.strokeStyle = '#1f4a35'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(r * .5, -r * 1.1); ctx.quadraticCurveTo(r * .1, -r * 2.2, -r * .7, -r * 2.4); ctx.stroke();
          ctx.strokeStyle = GREEN; ctx.lineWidth = 1.2 * s; ctx.beginPath(); ctx.moveTo(r * .5, -r * 1.1); ctx.quadraticCurveTo(r * .1, -r * 2.2, -r * .7, -r * 2.4); ctx.stroke();
          ctx.strokeStyle = BRONZE; ctx.lineWidth = 1.6 * s; ctx.beginPath(); ctx.moveTo(-r * 1.1, -r * .45); ctx.quadraticCurveTo(0, -r * .1, r * 1.1, -r * .45); ctx.stroke();
          ctx.restore();
          // bronze armlet + belt dice pouch
          ctx.fillStyle = BRONZE; ctx.beginPath(); ctx.arc(J.elB[0], J.elB[1], 5 * s, 0, Math.PI * 2); ctx.fill();
        }
      }
    },
    poses: {
      idle: { lean: .14, head: .05, hipB: -.3, kneeB: .35, hipF: .3, kneeF: .5, shB: .5, elB: 1.5, shF: .85, elF: 1.55 },
      special: { lean: .38, head: .1, hipB: -.55, kneeB: .2, hipF: .75, kneeF: .55, shB: -.2, elB: 1.2, shF: 1.35, elF: .25 },
      windup: { lean: -.1, head: -.05, hipB: -.3, kneeB: .3, hipF: .4, kneeF: .45, shB: .9, elB: 1.0, shF: -1.2, elF: 1.9 },
      victory: PZ.laugh,
      super: PZ.conjure
    },
    finisher: {
      name: 'Pasha Ka Khel', weapon: 'Enchanted dice of Gandhara', duration: 5.6,
      start(fx) {
        fx.dim = .6; fx.zoom = 1.1; fx.pose('A', PZ.conjure);
        const d = fx.data;
        d.cx = (fx.A.x + fx.D.x) / 2; d.hits = 0;
        // dice: two pasha + one giant cube
        d.d1 = { spin: [U.rand(-3, 3), U.rand(-2, 2)] };
        d.d2 = { spin: [U.rand(-3, 3), U.rand(-2, 2)] };
        fx.sfx('super');
      },
      update(fx, dt) {
        const t = fx.t, d = fx.data, A = fx.A, D = fx.D, G = fx.GROUND, dir = fx.dir;
        // sinister smoke rolling over the board
        if (t < 5.0 && Math.random() < .55) {
          fx.emit({ x: d.cx + U.rand(-500, 500), y: G + U.rand(-10, 30), vx: U.rand(-30, 30), vy: U.rand(-40, -15), life: 1.8, size: U.rand(40, 80), glow: false, draw: smokeDraw });
        }
        if (t < 1.2 && Math.random() < .5) { const h = fx.at('A', 'handB'); fx.emit({ x: h[0], y: h[1], vx: U.rand(-60, 60), vy: U.rand(-200, -80), life: .8, size: 3, color: GREEN }); }
        // beat 1 — first roll (1.2 → 2.0) crashes onto the enemy
        if (t > 1.15 && !d.toss1) { d.toss1 = 1; fx.pose('A', PZ.toss); fx.sfx('whoosh'); fx.zoom = 1.18; }
        if (t > 1.95 && d.hits === 0) {
          d.hits = 1; fx.pose('D', 'hit');
          fx.hit(.2, { x: D.x, y: G - 200, color: '#bfffd0', shake: 16 }); fx.sfx('boom'); fx.flash('#9dffc0', .15, .22);
          for (let i = 0; i < 18; i++) fx.emit({ x: D.x, y: G - 200, vx: U.rand(-400, 400), vy: U.rand(-500, -100), g: 1200, life: 1.1, size: U.rand(5, 8), rot: U.rand(0, 6), vr: U.rand(-8, 8), glow: false, draw: coinDraw });
        }
        // beat 2 — second roll lands, cursed chains erupt (2.15 → 3.3)
        if (t > 2.1 && !d.toss2) { d.toss2 = 1; fx.pose('A', PZ.toss); fx.sfx('whoosh'); }
        if (t > 2.6 && !d.land2) { d.land2 = 1; fx.shake(8, .2); fx.pose('A', PZ.bind); fx.sfx('block'); fx.burst(d.cx + dir * 60, G, 20, GREEN, 380); }
        if (t > 2.85 && d.hits === 1) {
          d.hits = 2; D.tint = 'sepia(.6) hue-rotate(70deg) saturate(1.6)'; fx.pose('D', { lean: -.1, head: -.35, hipB: -.1, kneeB: .2, hipF: .12, kneeF: .2, shB: .2, elB: .2, shF: .25, elF: .2 });
          fx.hit(.2, { x: D.x, y: G - 150, color: '#7dffb0', shake: 12 }); fx.sfx('hit');
        }
        if (t > 3.25 && d.hits === 2) { d.hits = 3; fx.hit(.1, { x: D.x, y: G - 120, color: '#7dffb0', shake: 10 }); fx.zoom = 1.22; }
        if (t > 2.85 && t < 4.1) fx.defOffset(Math.sin(t * 40) * 2, -30 * U.easeOut(U.ramp(t, 2.85, 3.3)), 0);
        // beat 3 — the giant six (3.4 → 4.25)
        if (t > 3.4 && !d.call) { d.call = 1; fx.pose('A', PZ.call); fx.sfx('super'); fx.zoom = 1.12; }
        if (t > 4.2 && d.hits === 3) {
          d.hits = 4; fx.hit(.5, { x: D.x, y: G - 60, color: '#bfffd0', shake: 32 });
          fx.flash('#c8ffd8', .25, .4); fx.sfx('boom'); fx.zoom = 1.38;
          fx.pose('D', 'lie'); D.tint = null;
          fx.burst(D.x, G - 10, 36, '#d8c49a', 700, { g: 1000, glow: false });
          fx.burst(D.x, G - 80, 30, GREEN, 900);
          for (let i = 0; i < 30; i++) fx.emit({ x: D.x + U.rand(-60, 60), y: G - 40, vx: U.rand(-650, 650), vy: U.rand(-850, -250), g: 1500, life: 1.3, size: U.rand(5, 9), rot: U.rand(0, 6), vr: U.rand(-10, 10), glow: false, draw: coinDraw });
        }
        if (t > 4.2) { fx.defOffset(-D.facing * 30, 0, -1.45 * U.easeOut(U.ramp(t, 4.2, 4.35))); }
        if (t > 4.7) fx.zoom = 1.18;
        // resolution — the cunning laugh
        if (t > 4.6) {
          const b = Math.sin((t - 4.6) * 22) * U.ramp(t, 4.6, 4.8) * (1 - U.ramp(t, 5.3, 5.6));
          fx.pose('A', Object.assign({}, PZ.laugh, { head: PZ.laugh.head + b * .12, lean: PZ.laugh.lean + b * .04 }));
        }
      },
      drawBack(ctx, fx) {
        const t = fx.t, d = fx.data, G = fx.GROUND;
        const mood = U.ramp(t, 0, 1) * (1 - U.ramp(t, 5.1, 5.6));
        ctx.save();
        const sky = ctx.createLinearGradient(0, -100, 0, G);
        sky.addColorStop(0, `rgba(40,8,50,${.55 * mood})`); sky.addColorStop(.7, `rgba(20,70,40,${.35 * mood})`); sky.addColorStop(1, `rgba(40,160,80,${.25 * mood})`);
        ctx.fillStyle = sky; ctx.fillRect(-200, -200, fx.W + 400, G + 200);
        // giant ghostly die-face constellation in the sky (six pips)
        ctx.globalCompositeOperation = 'lighter';
        const sa = .4 * mood * (.7 + .3 * Math.sin(t * 3));
        for (const [px, py] of PIPS[6]) U.glow(ctx, d.cx + px * 260, 210 + py * 120, 50, `rgba(80,255,140,${sa})`);
        ctx.restore();
        // the chaupar board
        const bk = U.easeOut(U.ramp(t, .15, 1.1));
        chaupar(ctx, d.cx, G, bk, t, 1 - U.ramp(t, 5.0, 5.55));
      },
      drawFront(ctx, fx) {
        const t = fx.t, d = fx.data, A = fx.A, D = fx.D, G = fx.GROUND, dir = fx.dir;
        const S = 1; // half-size for pasha
        const hB = fx.at('A', 'handB');
        // phase 0: both pasha rise from his hand and spin above him (0.2 → 1.15)
        const hover = (i) => [A.x + dir * (60 + i * 130), G - 270 - i * 20 + Math.sin(t * 3 + i) * 10];
        const pasha = (x, y, rx, ry, rz, a, cursed) => { ctx.save(); ctx.globalAlpha *= a; drawDie(ctx, x, y, 78 * S, 34 * S, 34 * S, rx, ry, rz, { cursed, glow: .8 }); ctx.restore(); };
        if (t > .2 && t < 1.2) {
          for (let i = 0; i < 2; i++) {
            const k = U.easeOut(U.ramp(t, .2 + i * .15, 1.0)), h = hover(i);
            const x = U.lerp(hB[0], h[0], k), y = U.lerp(hB[1], h[1], k), sc = .2 + .8 * k;
            ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
            pasha(0, 0, t * 5 + i, t * 2.3, t * 1.4 * (i ? -1 : 1), U.ramp(t, .2, .5), false);
            ctx.restore();
            if (k < 1) U.glow(ctx, x, y, 90 * (1 - k) + 30, 'rgba(150,255,190,.7)');
          }
        }
        // die 1: tumbling arc onto the enemy, lands on SIX
        const roll = (i, t0, t1, tx, ty) => {
          const k = U.ramp(t, t0, t1), e = U.easeIn(k), h = hover(i);
          const x = U.lerp(h[0], tx, k), y = U.lerp(h[1], ty, e) - Math.sin(k * Math.PI) * 70;
          const turns = (1 - U.easeOut(k)) * Math.PI * 6;
          pasha(x, y, REST[0] - turns, (1 - k) * 1.8, (1 - U.easeOut(k)) * 3 * (i ? -1 : 1), 1, true);
          if (k < 1) for (let j = 1; j < 4; j++) { ctx.save(); ctx.globalAlpha = .12 / j; drawDie(ctx, x - dir * j * 30, y - j * 18, 78, 34, 34, REST[0] - turns - j * .3, 0, 0, { glow: 0 }); ctx.restore(); }
        };
        if (t >= 1.2 && t < 1.95) { roll(0, 1.2, 1.95, D.x, G - 210); pasha(hover(1)[0], hover(1)[1], t * 5, t * 2.3, -t * 1.4, 1, false); }
        if (t >= 1.95 && t < 2.15) pasha(hover(1)[0], hover(1)[1], t * 5, t * 2.3, -t * 1.4, 1, false);
        if (t >= 1.95 && t < 2.6) { // die 1 bounced, resting on the board in front of enemy
          const k = U.ramp(t, 1.95, 2.25); const bx = D.x - dir * 90 * k, by = G - 210 + 180 * U.easeIn(k) - Math.sin(k * Math.PI) * 90;
          pasha(bx, Math.min(by, G - 30), REST[0], 0, 0, 1 - U.ramp(t, 2.3, 2.6), true);
          if (t < 2.2) { U.text(ctx, '6', D.x, G - 300 - 60 * U.ramp(t, 1.95, 2.2), 64, '#9dffc0'); }
        }
        // die 2: lands on the board between them
        const l2x = d.cx + dir * 60;
        if (t >= 2.15 && t < 2.6) roll(1, 2.15, 2.6, l2x, G - 30);
        if (t >= 2.6 && t < 3.6) {
          pasha(l2x, G - 30, REST[0], 0, 0, 1 - U.ramp(t, 3.3, 3.6), true);
          if (t < 2.9) U.text(ctx, '6', l2x, G - 120 - 60 * U.ramp(t, 2.6, 2.9), 64, '#9dffc0');
        }
        // cursed chains from the board squares to the enemy
        if (t > 2.6 && t < 4.25) {
          const prog = U.easeOut(U.ramp(t, 2.6, 2.95)), fade = 1 - U.ramp(t, 4.0, 4.25);
          const dx = D.x + D.offset.x, dy = G + D.offset.y;
          ctx.save(); ctx.globalAlpha *= fade;
          ctx.globalCompositeOperation = 'source-over';
          [[-230, 0, -150], [230, 10, -150], [-150, 20, -80], [150, 30, -80]].forEach(([ox, oy, ty]) => {
            chain(ctx, dx + ox, G + 30 + oy, dx + ox * .1, dy + ty, -40, prog, t);
            U.glow(ctx, dx + ox, G + 30 + oy, 40, 'rgba(80,255,140,.6)');
          });
          // binding rings around the body
          if (prog >= 1) {
            ctx.strokeStyle = '#9dffc0'; ctx.lineWidth = 5;
            [-170, -110, -60].forEach((yy, i) => { ctx.beginPath(); ctx.ellipse(dx, dy + yy, 42 - i * 4, 10, .1, 0, Math.PI * 2); ctx.stroke(); });
            U.glow(ctx, dx, dy - 110, 110, 'rgba(60,255,120,.35)');
          }
          ctx.restore();
        }
        // the giant six: summoned high above the enemy, then crashes down
        if (t > 3.35 && t < 5.0) {
          const H = 110; // half-size cube
          const appear = U.easeOut(U.ramp(t, 3.35, 3.8));
          const fall = U.easeIn(U.ramp(t, 3.85, 4.2));
          const x = D.x, y0 = G - 385, y1 = G - H * .95;
          const y = U.lerp(y0, y1, fall);
          const spin = (1 - U.easeOut(U.ramp(t, 3.35, 4.2)));
          const fade = 1 - U.ramp(t, 4.55, 5.0);
          // green fire aura while hovering
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          U.glow(ctx, x, y, 260 * appear, `rgba(60,255,120,${.45 * fade})`);
          for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t * 2; ctx.strokeStyle = `rgba(140,255,180,${.5 * appear * fade})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 170, y + Math.sin(a) * 170); ctx.lineTo(x + Math.cos(a) * 230, y + Math.sin(a) * 230); ctx.stroke(); }
          ctx.restore();
          if (fall > 0 && fall < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(160,255,190,.5)'; ctx.lineWidth = 6; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * 50, y - 140); ctx.lineTo(x + i * 50, y - 380); ctx.stroke(); } ctx.restore(); }
          ctx.save(); ctx.globalAlpha *= fade * appear;
          ctx.translate(x, y); ctx.scale(appear, appear);
          drawDie(ctx, 0, 0, H, H, H, REST[0] * .7 - spin * Math.PI * 4, spin * 2.2, spin * 1.2, { cube: true, cursed: true, glow: .9 });
          ctx.restore();
          if (t > 4.2) {
            const k = U.ramp(t, 4.2, 4.9);
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k;
            ctx.strokeStyle = '#9dffc0'; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(x, G, 60 + k * 600, 12 + k * 50, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = '#f2c94c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x, G, 30 + k * 420, 8 + k * 34, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
            if (t < 4.6) U.text(ctx, 'SIX!', x, G - 330 - 40 * k, 70, '#9dffc0');
          }
        }
        // resolution: a pair of dice dancing over his palm
        if (t > 4.6) {
          const a = U.ramp(t, 4.6, 4.8) * (1 - U.ramp(t, 5.3, 5.6)), h = fx.at('A', 'handF');
          for (let i = 0; i < 2; i++) {
            const yy = h[1] - 40 - Math.abs(Math.sin(t * 7 + i * 1.6)) * 40;
            ctx.save(); ctx.globalAlpha *= a; drawDie(ctx, h[0] + (i - .5) * 34, yy, 16, 8, 8, t * 9 + i, t * 4, t * 3, { glow: .6 }); ctx.restore();
          }
        }
      },
      end(fx) { fx.D.tint = null; }
    }
  });
})();
