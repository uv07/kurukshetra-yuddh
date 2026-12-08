/* Duryodhana — eldest Kaurava, the iron-bodied prince with the golden gada. */
(function () {
  const U = Game.util, SC = Game.SC, TAU = Math.PI * 2;
  const P = (lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF) => ({ lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF });
  const COL = { skin: '#c08658', hair: '#120b0b', cloth: '#7a0f18', armour: '#1d1517', trim: '#eab83c', accent: '#b0182a', jewel: '#ff2a40' };

  // ---- golden gada: faceted lotus-bud head, drawn along +x from the grip. s = scale, e = energy 0..1
  function drawGada(ctx, s, e, time) {
    ctx.save(); ctx.scale(s, s);
    const b0 = 64, b1 = 128, mx = 86, W = 21;
    if (e > 0) {
      U.glow(ctx, 96, 0, 80, 'rgba(255,190,60,.8)', e * .75);
      U.glow(ctx, 96, 0, 42, 'rgba(255,250,210,.9)', e * .5);
    }
    ctx.lineCap = 'round';
    // shaft: gold with crimson bands
    ctx.strokeStyle = '#4a2a06'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(b0, 0); ctx.stroke();
    const sg = ctx.createLinearGradient(0, -4, 0, 4); sg.addColorStop(0, '#fff0b0'); sg.addColorStop(.45, '#e0a92e'); sg.addColorStop(1, '#7a4f0c');
    ctx.strokeStyle = sg; ctx.lineWidth = 6.5; ctx.beginPath(); ctx.moveTo(-17, 0); ctx.lineTo(b0, 0); ctx.stroke();
    ctx.fillStyle = '#8e0f1c';
    [[-8, 22], [30, 6], [48, 6]].forEach(([x, w]) => ctx.fillRect(x, -4, w, 8));
    ctx.strokeStyle = '#f7d77a'; ctx.lineWidth = 1;
    for (let x = -6; x < 14; x += 4) { ctx.beginPath(); ctx.moveTo(x, -4); ctx.lineTo(x + 3, 4); ctx.stroke(); }
    // pommel: small faceted ruby cap
    ctx.fillStyle = '#e8b33a'; ctx.strokeStyle = '#6a440a'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-18, -6); ctx.lineTo(-26, 0); ctx.lineTo(-18, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff2a40'; ctx.beginPath(); ctx.arc(-26, 0, 3, 0, TAU); ctx.fill();
    // lotus-petal collar
    ctx.fillStyle = '#9a1020'; ctx.strokeStyle = '#f2c54a'; ctx.lineWidth = 1.2;
    for (let i = -2; i <= 2; i++) {
      ctx.save(); ctx.translate(b0 + 2, 0); ctx.rotate(i * .32);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, -6, 18, 0); ctx.quadraticCurveTo(10, 6, 0, 0); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    // bud-shaped head
    const bud = () => { ctx.beginPath(); ctx.moveTo(b0 + 4, -8); ctx.bezierCurveTo(b0 + 8, -W * 1.2, mx + 14, -W * 1.05, mx + 22, -W * .55); ctx.quadraticCurveTo(b1 - 8, -4, b1, 0); ctx.quadraticCurveTo(b1 - 8, 4, mx + 22, W * .55); ctx.bezierCurveTo(mx + 14, W * 1.05, b0 + 8, W * 1.2, b0 + 4, 8); ctx.closePath(); };
    const hg = ctx.createLinearGradient(0, -W, 0, W);
    hg.addColorStop(0, '#7a4a08'); hg.addColorStop(.18, '#ffe9a0'); hg.addColorStop(.42, '#e6a92a'); hg.addColorStop(.7, '#a86a10'); hg.addColorStop(1, '#4a2a04');
    ctx.fillStyle = hg; ctx.strokeStyle = '#3a2204'; ctx.lineWidth = 2; bud(); ctx.fill(); ctx.stroke();
    // flanges (ridges converging to the tip)
    ctx.save(); bud(); ctx.clip();
    [-.85, -.5, -.17, .17, .5, .85].forEach((k, i) => {
      ctx.strokeStyle = i % 2 ? 'rgba(60,30,0,.6)' : 'rgba(255,245,200,.7)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(b0 + 6, k * 9); ctx.quadraticCurveTo(mx + 6, k * W * 1.25, b1, 0); ctx.stroke();
    });
    // band of rubies
    ctx.fillStyle = '#f5cf62'; ctx.fillRect(mx - 3, -W * 1.2, 6, W * 2.4);
    ctx.fillStyle = '#ff2a40'; [-13, -4.5, 4.5, 13].forEach(y => { ctx.beginPath(); ctx.arc(mx, y, 2.2, 0, TAU); ctx.fill(); });
    ctx.restore();
    // finial spike + crest
    ctx.fillStyle = '#ffe08a'; ctx.strokeStyle = '#6a440a'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(b1 - 3, -4); ctx.lineTo(b1 + 16, 0); ctx.lineTo(b1 - 3, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,240,.7)'; ctx.beginPath(); ctx.ellipse(mx - 4, -W * .55, 10, 3, -.15, 0, TAU); ctx.fill();
    if (e > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) { // crimson-gold flame licks
        const a = time * 7 + i * 1.6, r = 30 + i * 6;
        ctx.strokeStyle = i % 2 ? `rgba(255,70,50,${.55 * e})` : `rgba(255,210,90,${.55 * e})`; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(96, 0, r * 1.3, r * .7, 0, a, a + 1.8); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function limb(ctx, a, b, c, w, col, dark) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = dark; ctx.lineWidth = w + 3; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
  }
  // clean front-thigh garment + belt (drawn over the base garment)
  function frontCloth(ctx, J, c) {
    const s = J.scale, bk = J.bulk, dh = J.hip, kf = J.kneeF, clothD = U.shade(c.cloth, -.22);
    const legW = 15 * s * bk;
    const kx = U.lerp(dh[0], kf[0], 1.05), ky = U.lerp(dh[1], kf[1], 1.05);
    const path = () => { ctx.beginPath(); ctx.moveTo(dh[0] - 4 * s, dh[1]); ctx.lineTo(kx - 9 * s, ky - 2); ctx.lineTo(kx + 9 * s, ky + 2); ctx.lineTo(dh[0] + 19 * s * bk, dh[1] - 2); ctx.closePath(); };
    ctx.lineJoin = 'round';
    path(); ctx.strokeStyle = '#2a0508'; ctx.lineWidth = legW + 3; ctx.stroke();
    ctx.strokeStyle = c.cloth; ctx.lineWidth = legW - 1; ctx.stroke(); ctx.fillStyle = c.cloth; ctx.fill();
    ctx.strokeStyle = clothD; ctx.lineWidth = 1.6;
    [.3, .62].forEach(k => { ctx.beginPath(); ctx.moveTo(U.lerp(dh[0] - 2 * s, dh[0] + 16 * s * bk, k), dh[1] + 2); ctx.lineTo(U.lerp(kx - 6 * s, kx + 6 * s, k), ky - 4); ctx.stroke(); });
    ctx.strokeStyle = c.trim; ctx.lineWidth = 3.5 * s; ctx.beginPath(); ctx.moveTo(kx - 14 * s, ky - 3); ctx.lineTo(kx + 14 * s, ky + 3); ctx.stroke();
    const tw = 17 * s * bk;
    ctx.save(); ctx.translate(dh[0], dh[1]); ctx.rotate(J.lean);
    ctx.fillStyle = c.trim; ctx.fillRect(-tw - 2, -9 * s, tw * 2 + 4, 9 * s);
    ctx.fillStyle = '#1d1517'; ctx.fillRect(-tw - 2, -5.5 * s, tw * 2 + 4, 2 * s);
    // royal belt clasp (lion face plaque)
    ctx.fillStyle = c.trim; ctx.strokeStyle = '#6a440a'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(tw * .35, -4.5 * s, 6 * s, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c.jewel; ctx.beginPath(); ctx.arc(tw * .35, -4.5 * s, 2.8 * s, 0, TAU); ctx.fill();
    // hanging gold tassel flap
    ctx.fillStyle = c.trim; ctx.beginPath(); ctx.moveTo(tw * .1, 0); ctx.lineTo(tw * .6, 0); ctx.lineTo(tw * .35, 14 * s); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function glint(ctx, x, y, r, a) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= a; ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x - r * .15, y - r * .15); ctx.lineTo(x, y - r); ctx.lineTo(x + r * .15, y - r * .15); ctx.lineTo(x + r, y); ctx.lineTo(x + r * .15, y + r * .15); ctx.lineTo(x, y + r); ctx.lineTo(x - r * .15, y + r * .15); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  const rig = {
    build: { height: 1.08, bulk: 1.25 },
    head: 'tallcrown',
    colors: COL,
    moustache: true, beard: true, beardLong: false, tilak: '#f2c54a', angryBrow: false, hairLong: true, sash: true, sashColor: '#b0182a', eyeColor: '#2a0a05',
    drawWeapon(ctx, f) { drawGada(ctx, 1, 0, 0); },
    decorate(ctx, J, f, layer) {
      const s = J.scale, bk = J.bulk, clock = (Game.match && Game.match.clock) || 0, vk = f.vajra || 0;
      if (layer === 'back') {
        // royal cape
        const w = Math.sin(clock * 3) * 4, n = J.neck, h = J.hip;
        const bx = Math.min(h[0], n[0]) - 26 * s, by = Math.max(J.kneeB[1], J.kneeF[1]) + 6;
        ctx.fillStyle = '#4e0810'; ctx.strokeStyle = COL.trim; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(n[0] + 6, n[1] + 2);
        ctx.quadraticCurveTo(n[0] - 34 * s, n[1] + 20, bx - 14 * s + w, by);
        ctx.lineTo(bx + 4 + w * .5, by + 6); ctx.lineTo(bx + 18 * s, by - 2);
        ctx.quadraticCurveTo(h[0] - 4 * s, h[1] - 20 * s, n[0] + 8 * s, n[1] + 14 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(n[0] - 6 * s, n[1] + 14); ctx.quadraticCurveTo(n[0] - 26 * s, n[1] + 60, bx - 2 + w * .7, by - 4); ctx.stroke();
        if (f.state === 'super') U.glow(ctx, J.chest[0], J.chest[1], 150, 'rgba(255,60,50,.4)');
        return;
      }
      frontCloth(ctx, J, COL);
      // gold breastplate rim + crimson gem on the black cuirass
      ctx.save(); ctx.translate(J.hip[0], J.hip[1]); ctx.rotate(J.lean);
      const T = J.L.torso;
      ctx.fillStyle = COL.trim; ctx.beginPath(); ctx.arc(1 * s, -T * .62, 7 * s, 0, TAU); ctx.fill();
      ctx.fillStyle = COL.jewel; ctx.beginPath(); ctx.arc(1 * s, -T * .62, 3.5 * s, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(234,184,60,.7)'; ctx.lineWidth = 1.5;
      [-.45, -.3].forEach(y => { ctx.beginPath(); ctx.moveTo(-13 * s * bk, T * y); ctx.quadraticCurveTo(0, T * y + 4, 14 * s * bk, T * y); ctx.stroke(); });
      ctx.restore();
      // front arm redrawn over the chest detail, with gold vambrace
      limb(ctx, J.shF, J.elF, J.handF, 12 * s * bk, COL.skin, U.shade(COL.skin, -.38));
      ctx.strokeStyle = COL.trim; ctx.lineWidth = 12 * s * bk + 2; ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.moveTo(U.lerp(J.elF[0], J.handF[0], .25), U.lerp(J.elF[1], J.handF[1], .25)); ctx.lineTo(U.lerp(J.elF[0], J.handF[0], .8), U.lerp(J.elF[1], J.handF[1], .8)); ctx.stroke();
      ctx.lineCap = 'round';
      // pauldron
      ctx.save(); ctx.translate(J.shF[0], J.shF[1]); ctx.rotate(Math.atan2(J.elF[1] - J.shF[1], J.elF[0] - J.shF[0]) - Math.PI / 2);
      ctx.fillStyle = '#1d1517'; ctx.strokeStyle = COL.trim; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(0, 3 * s, 13 * s * bk, 16 * s, 0, Math.PI * 1.0, Math.PI * 2.0); ctx.lineTo(13 * s * bk, 8 * s); ctx.quadraticCurveTo(0, 14 * s, -13 * s * bk, 8 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = COL.trim; ctx.beginPath(); ctx.arc(0, -2 * s, 3.5 * s, 0, TAU); ctx.fill();
      ctx.restore();
      if (!f.hideWeapon) { ctx.save(); ctx.translate(J.handF[0], J.handF[1]); ctx.rotate(J.handFAng); drawGada(ctx, 1, f.state === 'super' ? .35 : 0, clock); ctx.restore(); }
      // Vajra Deh: diamond/iron sheen over the whole body
      if (vk > 0) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        const seg = (a, b, w) => { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1] - 3); ctx.lineTo(b[0], b[1] - 3); ctx.stroke(); };
        ctx.strokeStyle = `rgba(200,230,255,${.3 * vk})`;
        [[J.shF, J.elF, 5], [J.elF, J.handF, 4], [J.kneeF, J.footF, 5]].forEach(([a, b, o]) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * o * s, ny = dx / L * o * s; seg([U.lerp(a[0], b[0], .15) - nx, U.lerp(a[1], b[1], .15) - ny + 3], [U.lerp(a[0], b[0], .85) - nx, U.lerp(a[1], b[1], .85) - ny + 3], 2); });
        // facets across the torso
        ctx.save(); ctx.translate(J.hip[0], J.hip[1]); ctx.rotate(J.lean);
        ctx.strokeStyle = `rgba(255,255,255,${.35 * vk})`; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(-18 * s * bk, -T * .9); ctx.lineTo(0, -T * .5); ctx.lineTo(18 * s * bk, -T * .9); ctx.moveTo(0, -T * .5); ctx.lineTo(-12 * s, -8 * s); ctx.moveTo(0, -T * .5); ctx.lineTo(12 * s, -8 * s); ctx.moveTo(-17 * s * bk, -T * .45); ctx.lineTo(17 * s * bk, -T * .45); ctx.stroke();
        // moving sheen band
        const yy = -T * (((clock * .9) % 1.4) - .2);
        const g = ctx.createLinearGradient(0, yy - 14, 0, yy + 14); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, `rgba(255,255,255,${.45 * vk})`); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g; ctx.fillRect(-22 * s * bk, yy - 14, 44 * s * bk, 28);
        ctx.restore();
        const pts = [J.head, J.shF, J.handF, J.kneeF, J.chest, J.footB, J.elF];
        pts.forEach((p, i) => { const tw = Math.max(0, Math.sin(clock * 6 + i * 2.1)); glint(ctx, p[0] + 4, p[1] - 4, 9 * tw + 2, vk * tw); });
        ctx.restore();
      }
    }
  };

  // ---------- finisher ----------
  const POSE = {
    receive: P(-.18, -.55, -.35, .3, .4, .3, 2.5, .3, 2.2, .35),
    proud: P(-.14, -.4, -.25, .25, .3, .25, -.45, 1.7, .9, 3.4),
    rush: P(.45, .05, -.6, .3, 1.0, .9, -.6, .6, 4.1, .3),
    strike: P(.35, .1, -.55, .15, .8, .5, .1, 1.3, 1.45, .1),
    low: P(.3, .05, -.5, .25, .7, .55, .3, 1.3, -.7, .3),
    upper: P(-.15, -.2, -.35, .2, .55, .35, .3, 1.4, 2.5, .25),
    over: P(-.2, -.1, -.3, .3, .45, .4, 2.6, .6, 3.9, .3),
    smash: P(.5, .15, -.6, .2, 1.0, 1.0, .9, .4, .8, .1),
    victory: P(-.16, -.42, -.25, .2, .3, .25, -.5, 1.8, .9, 3.45)
  };
  // beat schedule: [time, pose] — the attacker pose is set from this table every frame
  const SEQ = [[0, 'receive'], [1.55, 'proud'], [1.95, 'rush'], [2.24, 'strike'], [2.46, 'low'], [2.6, 'upper'], [2.84, 'over'], [3.0, 'strike'], [3.28, 'over'], [3.85, 'smash'], [4.65, 'victory']];
  const HITS = [[2.36, .15, 'h1'], [2.72, .15, 'h2'], [3.12, .18, 'h3']], FINAL = 4.0;
  function shard(ctx, p) {
    ctx.translate(p.x, p.y); ctx.rotate(p.rot); const r = p.size;
    ctx.fillStyle = p.color; ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * .45, 0); ctx.lineTo(0, r * 1.3); ctx.lineTo(-r * .45, 0); ctx.closePath(); ctx.fill();
  }
  function shards(fx, x, y, n, sp) {
    for (let i = 0; i < n; i++) { const a = U.rand(0, TAU), v = U.rand(.3, 1) * sp; fx.emit({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 200, g: 900, drag: 1, life: U.rand(.6, 1.1), size: U.rand(4, 9), color: U.pick(['#ffffff', '#cfe8ff', '#ffe08a', '#ff5a4a']), rot: U.rand(0, 6), vr: U.rand(-12, 12), draw: shard }); }
  }

  Game.register({
    id: 'duryodhana', name: 'Duryodhana', title: 'The Iron-Bodied Prince', side: 'kaurava',
    weapon: 'Golden Gada', blurb: 'Crown prince of Hastinapura — unyielding pride, a body blessed to be as iron.',
    stats: { speed: .95, jump: .9, health: 1.15 },
    rig,
    poses: {
      windup: P(-.2, -.1, -.3, .3, .45, .4, .4, 1.2, 3.9, .3),
      special: P(.4, .1, -.55, .15, .8, .5, .1, 1.3, 1.45, .1),
      super: POSE.receive,
      victory: POSE.victory
    },
    finisher: {
      name: 'Vajra Deh', weapon: "Gandhari's Blessing — the Iron Body", duration: 5.6,
      start(fx) {
        const d = fx.data;
        fx.dim = .62; fx.zoom = 1.05; fx.A.hideWeapon = true; fx.A.vajra = 0;
        d.gs = 1; d.ge = 0; d.dx = 0; d.dy = 0; d.dvy = 0; d.rot = 0; d.trail = []; d.trailT = 0; d.waves = [];
        d.eyeX = fx.A.x + fx.dir * 30; d.eyeY = 280; d.done = {};
      },
      update(fx, dt) {
        const d = fx.data, t = fx.t, dir = fx.dir, G = fx.GROUND, A = fx.A, D = fx.D;
        // pose schedule
        let pn = SEQ[0][1]; for (const [ts, n] of SEQ) if (t >= ts) pn = n;
        fx.pose('A', POSE[pn]);
        // Gandhari's gaze turns his body to diamond-iron
        const vk = U.easeInOut(U.ramp(t, .6, 1.05)) * (1 - .4 * U.ramp(t, 4.8, 5.5));
        A.vajra = vk;
        // silvering first, then (hidden by the blessing flash) the full diamond-iron look
        A.tint = t < 1.05 ? (vk > .01 ? `grayscale(${.9 * vk}) brightness(${1 + .18 * vk}) contrast(${1 + .3 * vk})` : null)
          : 'grayscale(.85) sepia(.3) hue-rotate(170deg) saturate(1.6) brightness(1.12) contrast(1.35)';
        d.gs = 1 + .75 * U.easeOut(U.ramp(t, .9, 1.7)) + .5 * U.easeOut(U.ramp(t, 3.3, 3.85)) - 1.05 * U.easeInOut(U.ramp(t, 4.4, 5.0));
        d.ge = U.ramp(t, .8, 1.5) * (1 - .5 * U.ramp(t, 4.9, 5.6));
        if (t > .45 && !d.done.eye) { d.done.eye = 1; fx.sfx('super'); fx.shake(4, .8); }
        if (t > 1.05 && !d.done.bless) { d.done.bless = 1; fx.flash('#fff6e0', .3, .6); fx.sfx('boom'); fx.shake(10, .3); const c = fx.at('A', 'chest'); shards(fx, c[0], c[1], 24, 500); fx.emit({ x: c[0], y: c[1], shape: 'ring', size: 40, life: .6, color: '#e8f4ff' }); }
        if (t > .6 && t < 1.6 && Math.random() < .6) { const c = fx.at('A', 'chest'); fx.emit({ x: c[0] + U.rand(-70, 70), y: G - U.rand(0, 40), vy: -U.rand(120, 260), life: 1, size: U.rand(2, 4), color: U.pick(['#fff3c4', '#cfe8ff']) }); }
        if (t > 1.6 && !d.done.proud) { d.done.proud = 1; fx.sfx('hit'); fx.shake(6, .2); const c = fx.at('A', 'neck'); fx.emit({ x: c[0], y: c[1], shape: 'ring', size: 26, life: .45, color: '#ffd36b' }); }
        // the crimson-gold rush
        const reach = 205;
        const target = () => D.x + d.dx - dir * reach - A.x;
        if (t >= 1.95 && t < 2.24) {
          if (!d.done.rush) { d.done.rush = 1; d.rx0 = 0; fx.sfx('whoosh'); fx.zoom = 1.12; }
          const k = U.easeIn(U.ramp(t, 1.95, 2.22));
          fx.atkOffset(U.lerp(0, target(), k), 0, 0);
          if (Math.random() < .9) fx.emit({ x: A.x + A.offset.x - dir * U.rand(0, 60), y: G - U.rand(10, 220), vx: -dir * U.rand(300, 700), life: .35, size: U.rand(3, 6), color: U.pick(['#ff3a2a', '#ffcf5a', '#ff7a3a']), shape: 'streak' });
        } else if (t >= 2.24 && t < 3.3) {
          fx.atkOffset(U.lerp(A.offset.x, target(), .25), 0, 0);
        }
        if (t >= 1.95 && t < 3.3) { d.trailT -= dt; if (d.trailT <= 0) { d.trailT = .045; d.trail.push({ x: A.x + A.offset.x, y: A.offset.y, pose: Object.assign({}, A.pose), t }); if (d.trail.length > 7) d.trail.shift(); } }
        // chain of mace blows
        HITS.forEach(([ts, frac, key], i) => {
          if (t >= ts && !d.done[key]) {
            d.done[key] = 1;
            const hp = [D.x + d.dx, G - 140 + d.dy];
            fx.hit(frac, { x: hp[0], y: hp[1], color: i % 2 ? '#ff5a3a' : '#ffd36b', shake: 12 + i * 4 });
            fx.flash(i % 2 ? '#ff6a4a' : '#ffe39a', .1, .3); fx.sfx('hit');
            shards(fx, hp[0], hp[1], 10, 600);
            fx.emit({ x: hp[0], y: hp[1], shape: 'ring', size: 22, life: .35, color: '#ffe8b0' });
            d.dx += dir * (i === 0 ? 30 : 18);
            if (i === 1) d.dvy = -760;
            if (i === 2) { const T = FINAL - t; d.dvy = -(1800 * T * T / 2 + d.dy) / T; }
            fx.zoom = 1.16 + i * .04;
          }
        });
        // leap for the overhead finishing smash
        if (t >= 3.28 && t < FINAL) {
          const k = U.ramp(t, 3.28, FINAL);
          if (!d.done.leap) { d.done.leap = 1; fx.sfx('whoosh'); fx.zoom = 1.26; d.lx0 = A.offset.x; const Js = Game.solveRig(POSE.smash, rig.build); d.lx1 = D.x + d.dx + dir * 10 - dir * (Js.handF[0] * SC + 96 * 2.25 * SC * Math.cos(Js.handFAng)) - A.x; }
          fx.atkOffset(U.lerp(d.lx0, d.lx1, U.easeInOut(k)), -Math.sin(k * Math.PI) * 150, -.08 * Math.sin(k * Math.PI));
          if (Math.random() < .7) { const a = U.rand(0, TAU); const hp = fx.at('A', 'handF'); fx.emit({ x: hp[0] + Math.cos(a) * 200, y: hp[1] + Math.sin(a) * 140, vx: -Math.cos(a) * 600, vy: -Math.sin(a) * 420, life: .3, size: 3, color: U.pick(['#ffd36b', '#ff4a3a']), shape: 'streak' }); }
        }
        if (t >= FINAL && !d.done.fin) {
          d.done.fin = 1; d.finT = t; fx.atkOffset(d.lx1, 0, 0);
          const x = D.x + d.dx;
          fx.hit(1, { x, y: G - 70, color: '#fff0c0', shake: 32 });
          fx.flash('#fff0d8', .35, .85); fx.sfx('boom');
          d.waves.push({ x, t0: t }); d.impX = x;
          shards(fx, x, G - 40, 40, 1000); fx.burst(x, G - 10, 40, '#ff5a3a', 900, { g: 1000 });
          for (let i = 0; i < 16; i++) fx.emit({ x: x + U.rand(-50, 50), y: G - 10, vx: U.rand(-600, 600), vy: -U.rand(80, 260), drag: 2.5, life: U.rand(.8, 1.3), size: U.rand(16, 30), color: 'rgba(120,40,30,.35)', glow: false });
          d.dvy = 2400; fx.zoom = 1.08;
        }
        if (t >= FINAL) fx.atkOffset(d.lx1, 0, 0);
        if (t >= 4.65) fx.zoom = 1.14;
        // defender physics
        if (d.done.h1) {
          const grav = d.done.h3 && !d.done.fin ? 1800 : 2600;
          d.dvy += grav * dt; d.dy += d.dvy * dt;
          if (d.dy > 0) { d.dy = 0; d.dvy = 0; }
          if (d.dy < 0 && !d.done.fin) d.rot = U.lerp(d.rot, -.9, .08);
          if (d.done.fin) { d.dy = Math.min(0, d.dy); d.rot = U.lerp(d.rot, -1.45, .25); }
          fx.defOffset(d.dx, d.dy, d.rot); fx.pose('D', 'hit');
        }
      },
      drawBack(ctx, fx) {
        const d = fx.data, t = fx.t, G = fx.GROUND, dir = fx.dir, A = fx.A;
        const mood = U.ramp(t, 0, .7) * (1 - U.ramp(t, 5.2, 5.6));
        // crimson night sky
        let g = ctx.createLinearGradient(0, -40, 0, G + 100);
        g.addColorStop(0, `rgba(30,0,8,${.75 * mood})`); g.addColorStop(.55, `rgba(110,8,20,${.4 * mood})`); g.addColorStop(1, `rgba(200,40,30,${.3 * mood})`);
        ctx.fillStyle = g; ctx.fillRect(-200, -200, fx.W + 400, fx.H + 400);
        // the eye of light opens in the sky
        const open = U.easeOut(U.ramp(t, .3, .9)) * (1 - U.easeIn(U.ramp(t, 4.6, 5.3)));
        const ea = 1 - .55 * U.win(t, 1.9, 4.4);
        if (open > 0) {
          const ex = d.eyeX, ey = d.eyeY, ew = 150, eh = 62 * open;
          U.glow(ctx, ex, ey, 260, 'rgba(255,210,140,.5)', open * ea);
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          ctx.translate(ex, ey);
          for (let i = 0; i < 24; i++) { // rays
            const a = i / 24 * TAU + t * .2, L = (190 + (i % 3) * 60) * open;
            ctx.strokeStyle = `rgba(255,220,160,${.18 * open * ea})`; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(Math.cos(a) * ew * .9, Math.sin(a) * 60); ctx.lineTo(Math.cos(a) * L * 1.2, Math.sin(a) * L * .6); ctx.stroke();
          }
          ctx.restore();
          ctx.save(); ctx.translate(ex, ey);
          const alm = () => { ctx.beginPath(); ctx.moveTo(-ew, 0); ctx.quadraticCurveTo(0, -eh * 1.6, ew, 0); ctx.quadraticCurveTo(0, eh * 1.6, -ew, 0); ctx.closePath(); };
          // almond of light: soft and luminous rather than solid
          alm(); const ag = ctx.createRadialGradient(0, 0, 10, 0, 0, ew);
          ag.addColorStop(0, `rgba(255,250,230,${.95 * ea})`); ag.addColorStop(.6, `rgba(255,215,150,${.75 * ea})`); ag.addColorStop(1, `rgba(255,170,90,${.35 * ea})`);
          ctx.fillStyle = ag; ctx.fill();
          ctx.save(); alm(); ctx.clip();
          ctx.globalCompositeOperation = 'lighter';
          // iris: a golden lotus of light
          ctx.strokeStyle = `rgba(255,170,40,${.9 * ea})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 2, 44, 0, TAU); ctx.stroke();
          ctx.lineWidth = 2;
          for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + t * .5; ctx.strokeStyle = `rgba(255,${150 + (i % 2) * 60},60,${.8 * ea})`; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 14, 2 + Math.sin(a) * 14); ctx.lineTo(Math.cos(a) * 42, 2 + Math.sin(a) * 42); ctx.stroke(); }
          ctx.globalCompositeOperation = 'source-over';
          const pg = ctx.createRadialGradient(0, 2, 0, 0, 2, 16); pg.addColorStop(0, '#ffffff'); pg.addColorStop(.6, '#fff0b0'); pg.addColorStop(1, '#ff9a2a');
          ctx.globalAlpha = ea; ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, 2, 15, 0, TAU); ctx.fill();
          ctx.restore();
          // lids of light with lashes as rays
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = `rgba(255,220,150,${ea})`; ctx.lineWidth = 4; alm(); ctx.stroke();
          ctx.lineWidth = 2;
          for (let i = 1; i < 10; i++) { const k = i / 10, x = U.lerp(-ew, ew, k), y = -eh * 1.6 * 2 * k * (1 - k); ctx.strokeStyle = `rgba(255,230,180,${.7 * ea})`; ctx.beginPath(); ctx.moveTo(x * .98, y * .98); ctx.lineTo(x * 1.12, y * 1.12 - 20 * open); ctx.stroke(); }
          ctx.restore();
          // gaze: cone of light bathing Duryodhana
          const gz = U.ramp(t, .55, .85) * (1 - U.ramp(t, 1.7, 2.1));
          if (gz > 0) {
            const bx = A.x + A.offset.x;
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            g = ctx.createLinearGradient(0, ey, 0, G);
            g.addColorStop(0, `rgba(255,240,200,${.55 * gz})`); g.addColorStop(1, `rgba(255,200,120,${.25 * gz})`);
            ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ex - 40, ey + 20); ctx.lineTo(ex + 40, ey + 20); ctx.lineTo(bx + 150, G + 10); ctx.lineTo(bx - 150, G + 10); ctx.closePath(); ctx.fill();
            ctx.restore();
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(bx, G + 4); ctx.scale(1, .18);
            ctx.strokeStyle = `rgba(255,230,170,${.8 * gz})`; ctx.lineWidth = 7;
            ctx.beginPath(); ctx.arc(0, 0, 160, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 120 + 20 * Math.sin(t * 8), 0, TAU); ctx.stroke();
            ctx.restore();
          }
        }
        // crimson-gold afterimages of the rush
        if (d.trail.length && t < 3.6) {
          const def = Game.fighters.duryodhana;
          d.trail.forEach((g2, i) => {
            const age = t - g2.t; const a = Math.max(0, .45 - age * 1.2) * (i + 1) / d.trail.length; if (a <= 0) return;
            ctx.save(); ctx.globalAlpha = a; ctx.translate(g2.x, G + g2.y);
            const J = Game.solveRig(g2.pose, def.rig.build); const v = A.vajra; A.vajra = 0;
            Game.tintedDraw(ctx, 'brightness(.6) sepia(1) saturate(6) hue-rotate(-28deg)', c => { c.scale(dir * SC, SC); Game.drawHumanoid(c, A, def, J); });
            A.vajra = v; ctx.restore();
          });
        }
        // rush fire trail on the ground
        if (t > 1.95 && t < 3.4) {
          const k = 1 - U.ramp(t, 2.6, 3.4), x0 = A.x, x1 = A.x + A.offset.x;
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, 'rgba(255,60,40,0)'); g.addColorStop(1, `rgba(255,170,60,${.7 * k})`);
          ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse((x0 + x1) / 2, G + 2, Math.abs(x1 - x0) / 2 + 1, 10, 0, 0, TAU); ctx.fill();
          ctx.restore();
        }
        // final eruption pillar
        if (d.done.fin) {
          const k = U.win(t, d.finT, d.finT + 1.2), x = d.impX;
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          g = ctx.createLinearGradient(x - 90, 0, x + 90, 0);
          g.addColorStop(0, 'rgba(255,40,30,0)'); g.addColorStop(.5, `rgba(255,210,120,${.8 * k})`); g.addColorStop(1, 'rgba(255,40,30,0)');
          ctx.fillStyle = g; ctx.fillRect(x - 90 * (1 + k), -100, 180 * (1 + k), G + 110);
          ctx.restore();
          // crater cracks
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,150,60,${.9 * (1 - U.ramp(t, d.finT + .8, 5.6))})`; ctx.lineWidth = 3;
          for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI + .1; ctx.beginPath(); ctx.moveTo(x, G + 4); ctx.lineTo(x + Math.cos(a) * 200 * (.6 + (i % 3) * .25), G + 4 + Math.sin(a) * 30); ctx.stroke(); }
          ctx.restore();
        }
      },
      drawFront(ctx, fx) {
        const d = fx.data, t = fx.t, G = fx.GROUND, dir = fx.dir, A = fx.A;
        d.waves.forEach(w => {
          const k = (t - w.t0) / 1.0; if (k > 1) return; const r = 600 * U.easeOut(k);
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = `rgba(255,90,60,${1 - k})`; ctx.lineWidth = 14 * (1 - k) + 2;
          ctx.beginPath(); ctx.ellipse(w.x, G + 4, r, r * .15, 0, 0, TAU); ctx.stroke();
          ctx.strokeStyle = `rgba(255,230,160,${1 - k})`; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.ellipse(w.x, G + 4, r * .75, r * .11, 0, 0, TAU); ctx.stroke();
          ctx.restore();
          if (k < .3) U.glow(ctx, w.x, G - 30, 340 * (1 - k), 'rgba(255,220,170,.85)', 1 - k / .3);
        });
        // the golden gada, grown and blazing
        if (A.J) {
          const hp = fx.at('A', 'handF');
          ctx.save(); ctx.translate(hp[0], hp[1]); ctx.scale(dir * SC, SC); ctx.rotate(A.J.handFAng + A.offset.rot);
          const sk = U.win(t, .8, 2.0);
          if (sk > 0) {
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(96 * d.gs, 0); ctx.rotate(-t * .7);
            for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); const L = (70 + (i % 2) * 40) * sk * d.gs * .6; ctx.fillStyle = i % 2 ? 'rgba(255,80,60,.3)' : 'rgba(255,210,110,.32)'; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(L, 0); ctx.lineTo(0, 6); ctx.fill(); }
            ctx.restore();
          }
          drawGada(ctx, d.gs, d.ge, t);
          ctx.restore();
        }
        if (d.done.fin) {
          const k = U.ramp(t, d.finT, d.finT + .15) * (1 - U.ramp(t, d.finT + .2, d.finT + 1.1));
          ctx.fillStyle = `rgba(255,220,200,${.25 * k})`; ctx.fillRect(-200, -200, fx.W + 400, fx.H + 400);
        }
        // arrogant crown gleam at the end
        if (t > 4.7) { const h = fx.at('A', 'head'); glint(ctx, h[0] + dir * 4, h[1] - 40, 26 * U.win(t, 4.75, 5.5), 1); }
      },
      end(fx) { fx.A.hideWeapon = false; fx.A.vajra = 0; }
    }
  });
})();
