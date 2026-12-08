/* Bhima — second Pandava, son of Vayu. Massive gada, strength of ten thousand elephants. */
(function () {
  const U = Game.util, SC = Game.SC, TAU = Math.PI * 2;
  const P = (lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF) => ({ lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF });
  const COL = { skin: '#a8673a', hair: '#1a110b', cloth: '#e0761c', armour: '#6b3a1a', trim: '#d9a441', accent: '#8a3a12', jewel: '#e8442a' };

  // ---- the gada, drawn along +x from the grip (origin). s = scale, e = energy 0..1 (glow / wind)
  function drawGada(ctx, s, e, time) {
    ctx.save(); ctx.scale(s, s);
    const hx = 92, R = 25;
    if (e > 0) {
      U.glow(ctx, hx, 0, R * 3.2, 'rgba(255,150,50,.75)', e * .8);
      U.glow(ctx, hx, 0, R * 1.9, 'rgba(255,240,190,.9)', e * .55);
    }
    // shaft
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#2a170b'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(hx - 18, 0); ctx.stroke();
    const sg = ctx.createLinearGradient(0, -4, 0, 4); sg.addColorStop(0, '#9a6a3a'); sg.addColorStop(.5, '#5e3a1c'); sg.addColorStop(1, '#2e1a0c');
    ctx.strokeStyle = sg; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-15, 0); ctx.lineTo(hx - 18, 0); ctx.stroke();
    // wrapped grip
    ctx.strokeStyle = '#3a1d0c'; ctx.lineWidth = 2;
    for (let x = -10; x < 18; x += 5) { ctx.beginPath(); ctx.moveTo(x, -4.5); ctx.lineTo(x + 4, 4.5); ctx.stroke(); }
    // brass rings along shaft
    ctx.fillStyle = '#e3b04a'; ctx.strokeStyle = '#7a5418'; ctx.lineWidth = 1;
    [[22, 4], [42, 3], [58, 3]].forEach(([x, w]) => { ctx.beginPath(); ctx.rect(x - w / 2, -5.5, w, 11); ctx.fill(); ctx.stroke(); });
    // pommel
    ctx.beginPath(); ctx.arc(-18, 0, 6, 0, TAU); ctx.fill(); ctx.stroke();
    // collar (lotus cup holding the head)
    ctx.fillStyle = '#d9a441'; ctx.beginPath();
    ctx.moveTo(hx - 26, -5); ctx.quadraticCurveTo(hx - 20, -17, hx - 12, -20); ctx.lineTo(hx - 12, 20); ctx.quadraticCurveTo(hx - 20, 17, hx - 26, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(hx - 24, i * 2.2); ctx.lineTo(hx - 13, i * 7.5); ctx.stroke(); }
    // head: heavy bronze-iron sphere
    const hg = ctx.createRadialGradient(hx - 8, -9, 3, hx, 0, R * 1.05);
    hg.addColorStop(0, '#f6d58a'); hg.addColorStop(.35, '#b5772f'); hg.addColorStop(.8, '#5a3215'); hg.addColorStop(1, '#2a1608');
    ctx.fillStyle = hg; ctx.strokeStyle = '#1e0f05'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(hx, 0, R, 0, TAU); ctx.fill(); ctx.stroke();
    // fluted ribs (meridians, axis along the shaft)
    ctx.save(); ctx.beginPath(); ctx.arc(hx, 0, R - 1, 0, TAU); ctx.clip();
    ctx.strokeStyle = 'rgba(30,14,4,.55)'; ctx.lineWidth = 1.6;
    [.35, .7, .95].forEach(k => { ctx.beginPath(); ctx.ellipse(hx, 0, R, R * k, 0, 0, TAU); ctx.stroke(); });
    ctx.strokeStyle = 'rgba(255,225,150,.35)'; ctx.lineWidth = 1;
    [.52, .83].forEach(k => { ctx.beginPath(); ctx.ellipse(hx, -1, R, R * k, 0, Math.PI, TAU); ctx.stroke(); });
    ctx.restore();
    // gold equator band with studs
    ctx.fillStyle = '#e8b64c'; ctx.strokeStyle = '#7a5418'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(hx, 0, 5.5, R + .5, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff5a2a';
    [-16, -6, 6, 16].forEach(y => { ctx.beginPath(); ctx.arc(hx, y, 2.2, 0, TAU); ctx.fill(); });
    // finial
    ctx.fillStyle = '#e3b04a'; ctx.strokeStyle = '#7a5418';
    ctx.beginPath(); ctx.moveTo(hx + R - 3, -7); ctx.lineTo(hx + R + 6, -5); ctx.lineTo(hx + R + 18, 0); ctx.lineTo(hx + R + 6, 5); ctx.lineTo(hx + R - 3, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(hx + R + 6, 0, 4, 0, TAU); ctx.fill(); ctx.stroke();
    // specular
    ctx.fillStyle = 'rgba(255,245,210,.55)'; ctx.beginPath(); ctx.ellipse(hx - 9, -11, 7, 3.5, -.5, 0, TAU); ctx.fill();
    if (e > 0) {
      // Vayu: wind gusts coiling around the head
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      for (let i = 0; i < 5; i++) {
        const a = time * (5 + i) + i * 1.3, rr = R * (1.25 + i * .18);
        ctx.strokeStyle = `rgba(215,240,255,${.5 * e})`; ctx.lineWidth = 2.2 - i * .25;
        ctx.beginPath(); ctx.ellipse(hx, 0, rr * 1.15, rr * .55, .4 + i * .3, a, a + 2.2); ctx.stroke();
      }
      // runic sparks on the band
      ctx.fillStyle = `rgba(255,210,120,${e})`;
      for (let i = 0; i < 6; i++) { const a = time * 3 + i * 1.05; ctx.beginPath(); ctx.arc(hx + Math.cos(a) * 4, Math.sin(a) * R, 1.6, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
    ctx.restore();
  }

  function limb(ctx, a, b, c, w, col, dark) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = dark; ctx.lineWidth = w + 3; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
  }

  function frontCloth(ctx, J, c, beltShade) {
    const s = J.scale, bk = J.bulk, dh = J.hip, kf = J.kneeF, clothD = U.shade(c.cloth, -.32);
    const legW = 15 * s * bk;
    const kx = U.lerp(dh[0], kf[0], 1.05), ky = U.lerp(dh[1], kf[1], 1.05);
    const path = () => { ctx.beginPath(); ctx.moveTo(dh[0] - 4 * s, dh[1]); ctx.lineTo(kx - 9 * s, ky - 2); ctx.lineTo(kx + 9 * s, ky + 2); ctx.lineTo(dh[0] + 19 * s * bk, dh[1] - 2); ctx.closePath(); };
    ctx.lineJoin = 'round';
    path(); ctx.strokeStyle = clothD; ctx.lineWidth = legW + 3; ctx.stroke();
    ctx.strokeStyle = c.cloth; ctx.lineWidth = legW - 1; ctx.stroke(); ctx.fillStyle = c.cloth; ctx.fill();
    // pleat folds
    ctx.strokeStyle = clothD; ctx.lineWidth = 1.6;
    [.3, .62].forEach(k => { ctx.beginPath(); ctx.moveTo(U.lerp(dh[0] - 2 * s, dh[0] + 16 * s * bk, k), dh[1] + 2); ctx.lineTo(U.lerp(kx - 6 * s, kx + 6 * s, k), ky - 4); ctx.stroke(); });
    // gold hem at the knee
    ctx.strokeStyle = c.trim; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(kx - 14 * s, ky - 3); ctx.lineTo(kx + 14 * s, ky + 3); ctx.stroke();
    // belt over the top
    const tw = 17 * s * bk;
    ctx.save(); ctx.translate(dh[0], dh[1]); ctx.rotate(J.lean);
    ctx.fillStyle = c.trim; ctx.fillRect(-tw - 2, -8 * s, tw * 2 + 4, 8 * s);
    ctx.fillStyle = beltShade; ctx.fillRect(-tw - 2, -2 * s, tw * 2 + 4, 2 * s);
    ctx.fillStyle = c.jewel; ctx.beginPath(); ctx.arc(tw * .4, -4 * s, 3 * s, 0, TAU); ctx.fill();
    ctx.restore();
  }

  const rig = {
    build: { height: 1.12, bulk: 1.35 },
    head: 'jata',
    colors: COL,
    moustache: true, beard: false, tilak: '#c8161c', angryBrow: true, hairLong: false, sash: true, sashColor: '#8a3a12', armour: false,
    drawWeapon(ctx, f) { drawGada(ctx, 1, 0, 0); },
    decorate(ctx, J, f, layer) {
      const s = J.scale, bk = J.bulk, clock = (Game.match && Game.match.clock) || 0;
      if (layer === 'back') {
        // saffron uttariya streaming behind
        const w = Math.sin(clock * 4) * 5;
        ctx.fillStyle = '#c9601a'; ctx.strokeStyle = '#6e2e0a'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(J.shB[0] + 4, J.shB[1] - 4);
        ctx.quadraticCurveTo(J.shB[0] - 30 * s, J.shB[1] + 10 + w, J.shB[0] - 44 * s, J.shB[1] + 46 * s + w);
        ctx.lineTo(J.shB[0] - 30 * s, J.shB[1] + 50 * s + w * .6);
        ctx.quadraticCurveTo(J.shB[0] - 16 * s, J.shB[1] + 20, J.shB[0] + 2, J.shB[1] + 12); ctx.closePath(); ctx.fill(); ctx.stroke();
        if (f.state === 'super') U.glow(ctx, J.chest[0], J.chest[1], 150, 'rgba(255,140,40,.45)');
        return;
      }
      // clean, baggy dhoti over the front thigh (+ belt) drawn over the base garment
      frontCloth(ctx, J, COL, '#5a2a10');
      // powerful torso: pectorals and abdominals over the bare chest
      const T = J.L.torso, skinD = U.shade(COL.skin, -.3), skinL = U.shade(COL.skin, .12);
      ctx.save(); ctx.translate(J.hip[0], J.hip[1]); ctx.rotate(J.lean);
      ctx.fillStyle = skinL; ctx.globalAlpha = .55;
      ctx.beginPath(); ctx.ellipse(-6 * s * bk, -T * .7, 8 * s * bk, 6 * s, -.2, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(9 * s * bk, -T * .7, 8.5 * s * bk, 6 * s, .2, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = skinD; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-15 * s * bk, -T * .78); ctx.quadraticCurveTo(-8 * s * bk, -T * .5, 1 * s, -T * .62); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(18 * s * bk, -T * .78); ctx.quadraticCurveTo(10 * s * bk, -T * .5, 2 * s, -T * .62); ctx.stroke();
      ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(1.5 * s, -T * .6); ctx.lineTo(1.5 * s, -12 * s); ctx.stroke();
      [-.46, -.34, -.23].forEach(y => { ctx.beginPath(); ctx.moveTo(-6 * s, T * y); ctx.quadraticCurveTo(1.5 * s, T * y + 2, 9 * s, T * y); ctx.stroke(); });
      // rudraksha + gold chain across chest
      ctx.strokeStyle = '#5a2a10'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.arc(2 * s, -T + 2 * s, 14 * s, .5, Math.PI - .5); ctx.stroke();
      ctx.restore();
      // re-draw front arm on top of the chest detail, with bajuband armlets
      const armW = 12 * s * bk;
      limb(ctx, J.shF, J.elF, J.handF, armW, COL.skin, U.shade(COL.skin, -.38));
      const mid = [U.lerp(J.shF[0], J.elF[0], .45), U.lerp(J.shF[1], J.elF[1], .45)];
      ctx.fillStyle = COL.trim; ctx.strokeStyle = '#7a5418'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(mid[0], mid[1], 7.5 * s * bk, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = COL.jewel; ctx.beginPath(); ctx.arc(mid[0], mid[1], 2.6 * s, 0, TAU); ctx.fill();
      ctx.fillStyle = COL.trim; ctx.beginPath(); ctx.arc(J.handF[0], J.handF[1], 5 * s * bk, 0, TAU); ctx.fill();
      if (!f.hideWeapon) { ctx.save(); ctx.translate(J.handF[0], J.handF[1]); ctx.rotate(J.handFAng); drawGada(ctx, 1, f.state === 'super' ? .4 : 0, clock); ctx.restore(); }
    }
  };

  // ---------- finisher helpers ----------
  const POSE = {
    roar: P(-.2, -.45, -.55, .35, .6, .45, .9, 2.3, 1.75, .15),
    crouch: P(.4, -.05, .5, 1.7, 1.15, 1.8, .5, 1.1, -1.6, -.4),
    over: P(-.25, -.15, -.35, .3, .5, .4, 2.6, .6, 4.1, .25),
    slam: P(.5, .18, -.65, .2, 1.05, 1.05, 1.0, .4, .95, .1),
    hero: P(-.06, -.28, -.3, .2, .32, .25, -.55, 1.6, .35, 3.35)
  };
  function rockDraw(ctx, p) {
    ctx.translate(p.x, p.y); ctx.rotate(p.rot); const r = p.size;
    ctx.fillStyle = p.color; ctx.strokeStyle = '#1a0c05'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-r, -r * .3); ctx.lineTo(-r * .3, -r); ctx.lineTo(r * .8, -r * .6); ctx.lineTo(r, r * .4); ctx.lineTo(0, r); ctx.lineTo(-r * .8, r * .6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,140,40,.75)'; ctx.beginPath(); ctx.moveTo(-r * .4, -r * .1); ctx.lineTo(r * .3, -r * .3); ctx.lineTo(r * .1, r * .3); ctx.fill();
  }
  function rocks(fx, x, n, power) {
    for (let i = 0; i < n; i++) fx.emit({ x: x + U.rand(-60, 60), y: fx.GROUND + U.rand(-6, 6), vx: U.rand(-420, 420), vy: -U.rand(450, 1000) * power, g: 1900, life: U.rand(.8, 1.3), size: U.rand(6, 15), color: U.pick(['#5a3218', '#4a2a14', '#6e3e1c']), glow: false, rot: U.rand(0, 6), vr: U.rand(-10, 10), draw: rockDraw });
  }
  function dust(fx, x, n) {
    for (let i = 0; i < n; i++) fx.emit({ x: x + U.rand(-40, 40), y: fx.GROUND - U.rand(0, 20), vx: U.rand(-560, 560), vy: -U.rand(30, 200), drag: 2.5, life: U.rand(.8, 1.4), size: U.rand(16, 34), color: 'rgba(160,100,55,.32)', glow: false });
  }
  function makeCrack(x0, dir, len, spread) {
    const pts = [[x0, 0]]; let x = x0, y = 0;
    for (let i = 0; i < 10; i++) { x += dir * len / 10 * U.rand(.7, 1.3); y = U.clamp(y + U.rand(-spread, spread), -14, 40); pts.push([x, y]); }
    return pts;
  }
  function strokeCrack(ctx, pts, k, G, width, col) {
    const n = Math.max(1, Math.floor((pts.length - 1) * k));
    ctx.beginPath(); ctx.moveTo(pts[0][0], G + pts[0][1]);
    for (let i = 1; i <= n; i++) ctx.lineTo(pts[i][0], G + pts[i][1]);
    ctx.strokeStyle = col; ctx.lineWidth = width; ctx.stroke();
  }
  // where the head of the (possibly giant) gada is in world space
  function gadaHead(fx, gs) {
    const A = fx.A, J = A.J; if (!J) return [A.x, fx.GROUND - 200];
    const hp = fx.at('A', 'handF'), a = J.handFAng + A.offset.rot, L = 92 * gs * SC;
    return [hp[0] + fx.dir * Math.cos(a) * L, hp[1] + Math.sin(a) * L];
  }
  const SLAMS = [2.1, 2.6, 3.1], FINAL = 4.0;

  Game.register({
    id: 'bhima', name: 'Bhima', title: 'Strength of Ten Thousand Elephants', side: 'pandava',
    weapon: 'Gada (mace)', blurb: 'Son of Vayu, mightiest of the Pandavas — his gada splits the earth itself.',
    stats: { speed: .85, jump: .9, health: 1.2 },
    rig,
    poses: {
      windup: P(-.2, -.1, -.35, .3, .45, .4, .3, 1.2, 3.5, .2),
      special: P(.45, .1, -.55, .15, .8, .6, .4, 1.3, 1.1, .05),
      super: POSE.roar,
      victory: POSE.hero
    },
    finisher: {
      name: "Gada Prahar — Bhima's Wrath", weapon: "Gada of the Wind-God's Son", duration: 5.6,
      start(fx) {
        const d = fx.data, dir = fx.dir;
        fx.dim = .5; fx.zoom = 1.03; fx.pose('A', POSE.roar); fx.A.hideWeapon = true;
        d.gs = 1; d.ge = 0; d.dy = 0; d.dvy = 0; d.rot = 0; d.spin = 0; d.dx = 0; d.hits = 0; d.waves = [];
        d.cracks = [];
        for (let i = 0; i < 8; i++) d.cracks.push({ pts: makeCrack(fx.A.x + U.rand(-20, 20), i % 2 ? dir : -dir, U.rand(160, 400), 9), w: U.rand(2, 4.5) });
        d.landX = fx.D.x - dir * 290;
        d.fissure = makeCrack(fx.D.x - dir * 60, dir, 900, 10);
        d.fissureB = makeCrack(fx.D.x - dir * 60, -dir, 520, 10);
        d.head = [fx.A.x, fx.GROUND - 200];
        fx.shake(5, .4);
      },
      update(fx, dt) {
        const d = fx.data, t = fx.t, dir = fx.dir, G = fx.GROUND, A = fx.A, ax = A.x, offX = d.landX - ax;
        // gada swells, shrinks back for the hero pose
        d.gs = 1 + 1.1 * U.easeOut(U.ramp(t, .35, 1.3)) + .8 * U.easeOut(U.ramp(t, 3.25, 3.85)) - 1.3 * U.easeInOut(U.ramp(t, 4.5, 5.1));
        d.ge = U.ramp(t, .2, 1.1) * (1 - .5 * U.ramp(t, 4.8, 5.6));
        d.head = gadaHead(fx, d.gs);
        // ---- beat 1: roar — the earth trembles and cracks (0 – 1.4)
        if (t < 1.4) {
          if (Math.random() < .55) fx.emit({ x: ax + U.rand(-170, 170), y: G - U.rand(0, 10), vy: -U.rand(60, 200), vx: U.rand(-30, 30), life: U.rand(.8, 1.4), size: U.rand(2, 4), color: U.pick(['#ffb347', '#ff7a1a', '#ffe0a0']) });
          if (Math.random() < .3) fx.emit({ x: ax + U.rand(-150, 150), y: G, vx: U.rand(-40, 40), vy: -U.rand(90, 230), g: -20, life: 1.3, size: U.rand(4, 9), color: '#4a2a14', glow: false, rot: U.rand(0, 6), vr: U.rand(-3, 3), draw: rockDraw });
          if (t > .35 && !d.roar) { d.roar = 1; fx.shake(12, 1.0); fx.flash('#ff9a3c', .25, .35); fx.sfx('boom'); }
        }
        // ---- beat 2: crouch & leap toward the foe (1.4 – 2.1)
        if (t >= 1.3 && t < 1.55) fx.pose('A', POSE.crouch);
        if (t >= 1.55 && t < SLAMS[0]) {
          if (!d.leap) { d.leap = 1; fx.sfx('whoosh'); dust(fx, ax, 10); rocks(fx, ax, 6, .6); fx.zoom = 1.0; }
          const k = U.ramp(t, 1.55, 2.1);
          fx.atkOffset(offX * U.easeInOut(k), -Math.sin(k * Math.PI) * 130, -.12 * Math.sin(k * Math.PI));
          fx.pose('A', t > SLAMS[0] - .14 ? POSE.slam : POSE.over);
        }
        // ---- beat 3: three earth-shaking slams
        SLAMS.forEach((ts, i) => {
          if (t >= ts && d.hits === i) {
            d.hits++;
            const hx = U.clamp(d.head[0], 40, fx.W - 40);
            fx.atkOffset(offX, 0, 0);
            fx.hit(i === 0 ? .22 : .2, { x: fx.D.x, y: G - 120 + d.dy, color: '#ffb347', shake: 16 + i * 5 });
            fx.flash('#ffcf80', .14, .35); fx.sfx('boom');
            d.waves.push({ x: hx, t0: t, big: 0 });
            rocks(fx, hx, 12, 1); dust(fx, hx, 8); fx.burst(hx, G - 4, 20, '#ff9a3c', 620, { g: 900 });
            if (i < 2) { const target = 150 + i * 45, cur = -d.dy; d.dvy = -Math.sqrt(2 * 2600 * Math.max(60, target - cur)); }
            else { const T = FINAL - t; d.dvy = -(1800 * T * T / 2 + d.dy) / T; } // lands exactly as the final blow falls
            d.spin = 5 + i * 2;
            fx.zoom = 1.14 + i * .04;
          }
        });
        if (t > SLAMS[0] + .12 && t < SLAMS[2]) {
          const prev = t < SLAMS[1] ? SLAMS[0] : SLAMS[1], next = prev === SLAMS[0] ? SLAMS[1] : SLAMS[2];
          const k = U.ramp(t, prev + .12, next);
          fx.pose('A', t > next - .14 ? POSE.slam : POSE.over);
          fx.atkOffset(offX, -Math.sin(k * Math.PI) * 50, 0);
        }
        if (t >= SLAMS[2] && t < SLAMS[2] + .15) fx.pose('A', POSE.slam);
        // ---- beat 4: the colossal final blow (3.25 – 4.0)
        if (t >= SLAMS[2] + .15 && t < FINAL) {
          const k = U.ramp(t, SLAMS[2] + .15, FINAL);
          fx.zoom = 1.24;
          fx.pose('A', t > FINAL - .15 ? POSE.slam : POSE.over);
          if (d.finOff == null) { const Js = Game.solveRig(POSE.slam, rig.build), gsF = 2.9; d.finOff = fx.D.x + d.dx - dir * (Js.handF[0] * SC + 92 * gsF * SC * Math.cos(Js.handFAng)) - ax; }
          fx.atkOffset(U.lerp(offX, d.finOff, U.easeInOut(k)), -Math.sin(k * Math.PI) * 110, -.1 * Math.sin(k * Math.PI));
          if (!d.hang) { d.hang = 1; fx.sfx('super'); }
          // wind of Vayu rushes into the weapon
          for (let i = 0; i < 2; i++) { const a = U.rand(0, TAU), r = U.rand(180, 300); fx.emit({ x: d.head[0] + Math.cos(a) * r, y: d.head[1] + Math.sin(a) * r * .7, vx: -Math.cos(a) * r * 3, vy: -Math.sin(a) * r * 2, life: .3, size: 2.5, color: '#e6f6ff', shape: 'streak' }); }
          if (Math.random() < .3) fx.emit({ x: d.head[0], y: d.head[1], shape: 'ring', size: 30, life: .35, color: 'rgba(200,235,255,.8)' });
        }
        if (t >= FINAL && !d.final) {
          d.final = 1; d.finalT = t; fx.pose('A', POSE.slam); fx.atkOffset(d.finOff, 0, 0);
          const hx = U.clamp(d.head[0], 40, fx.W - 40);
          d.dvy = 2800;
          fx.hit(1, { x: fx.D.x, y: G - 80, color: '#fff0c0', shake: 34 });
          fx.flash('#fff2d0', .4, .85); fx.sfx('boom'); fx.sfx('hit');
          d.waves.push({ x: hx, t0: t, big: 1 });
          rocks(fx, hx, 26, 1.4); dust(fx, hx, 14);
          fx.burst(hx, G - 10, 40, '#ffb347', 950, { g: 1100 });
          fx.zoom = 1.06;
        }
        // ---- beat 5: hero pose — the wind settles
        if (t >= 4.7) { fx.pose('A', POSE.hero); fx.atkOffset(d.finOff, 0, 0); fx.zoom = 1.1; }
        if (t >= 4.7 && Math.random() < .3) fx.emit({ x: ax + d.finOff + U.rand(-90, 90), y: G - U.rand(0, 20), vy: -U.rand(40, 120), life: 1.2, size: U.rand(2, 3.5), color: '#ffcf80' });
        // defender juggled by the shockwaves
        if (d.hits > 0) {
          const grav = d.hits === 3 && !d.final ? 1800 : 2600;
          d.dvy += grav * dt; d.dy += d.dvy * dt;
          if (d.dy > 0) { d.dy = 0; d.dvy = 0; d.spin = 0; }
          d.rot -= d.spin * dt * .35;
          if (d.dy < 0 && !d.final) d.dx += dir * 50 * dt;
          if (d.final) { d.dy = Math.min(d.dy, 0); d.rot = U.lerp(d.rot, -1.4, .25); }
          fx.defOffset(d.dx, d.dy, d.rot);
          fx.pose('D', 'hit');
        }
      },
      drawBack(ctx, fx) {
        const d = fx.data, t = fx.t, G = fx.GROUND, dir = fx.dir, ax = fx.A.x + fx.A.offset.x;
        const mood = U.ramp(t, 0, .8) * (1 - U.ramp(t, 5.2, 5.6));
        // ember sky: blood-orange wash from above, molten heat from the ground
        let g = ctx.createLinearGradient(0, -40, 0, G);
        g.addColorStop(0, `rgba(50,8,0,${.6 * mood})`); g.addColorStop(.6, `rgba(150,50,10,${.25 * mood})`); g.addColorStop(1, `rgba(255,120,30,${.35 * mood})`);
        ctx.fillStyle = g; ctx.fillRect(-200, -200, fx.W + 400, G + 200);
        // Vayu: great wind vortex arcs across the sky
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        const vk = mood * (1 + .8 * U.win(t, 3.2, 4.1));
        for (let i = 0; i < 9; i++) {
          const a = t * (1.4 + i * .12) * dir + i * .7, r = 160 + i * 46;
          ctx.strokeStyle = `rgba(210,235,255,${.1 * vk})`; ctx.lineWidth = 10 - i * .7;
          ctx.beginPath(); ctx.ellipse(ax, G - 230, r * 1.3, r * .45, -.15 * dir, a, a + 1.6); ctx.stroke();
        }
        ctx.restore();
        U.glow(ctx, ax, G - 30, 380, 'rgba(255,120,30,.5)', mood);
        // ground mandala of the earth beneath him while he roars
        const mk = U.win(t, .25, 1.7);
        if (mk > 0) {
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(fx.A.x, G + 4); ctx.scale(1, .2);
          ctx.strokeStyle = `rgba(255,190,90,${.8 * mk})`; ctx.lineWidth = 6;
          [150, 190].forEach(r => { ctx.beginPath(); ctx.arc(0, 0, r * U.easeOut(mk), 0, TAU); ctx.stroke(); });
          ctx.rotate(t * .8);
          for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); ctx.beginPath(); ctx.moveTo(150 * mk, 0); ctx.lineTo(170 * mk, 12); ctx.lineTo(190 * mk, 0); ctx.lineTo(170 * mk, -12); ctx.closePath(); ctx.stroke(); }
          ctx.restore();
        }
        // glowing cracks beneath Bhima
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        const ck = U.easeOut(U.ramp(t, .35, 1.4)), fade = 1 - U.ramp(t, 5.0, 5.6);
        d.cracks.forEach(c => {
          strokeCrack(ctx, c.pts, ck, G + 6, c.w * 3.2, `rgba(255,110,20,${.35 * fade})`);
          strokeCrack(ctx, c.pts, ck, G + 6, c.w, `rgba(255,220,140,${.9 * fade})`);
        });
        // the earth splits — final fissure with light geysers
        if (d.final) {
          const k = U.easeOut(U.ramp(t, d.finalT, d.finalT + .35));
          [d.fissure, d.fissureB].forEach(fs => {
            strokeCrack(ctx, fs, k, G + 8, 36 * fade, `rgba(255,90,10,${.5 * fade})`);
            strokeCrack(ctx, fs, k, G + 8, 12 * fade, `rgba(255,240,180,${fade})`);
          });
          const lk = U.win(t, d.finalT, d.finalT + 1.2);
          d.fissure.forEach((p, i) => {
            if (i === 0 || i / d.fissure.length > k) return;
            const h = (170 + (i * 53) % 140) * lk;
            g = ctx.createLinearGradient(0, G, 0, G - h);
            g.addColorStop(0, 'rgba(255,200,100,.8)'); g.addColorStop(1, 'rgba(255,120,30,0)');
            ctx.fillStyle = g; ctx.fillRect(p[0] - 8, G - h + p[1] + 8, 16, h);
          });
        }
        ctx.restore();
      },
      drawFront(ctx, fx) {
        const d = fx.data, t = fx.t, G = fx.GROUND, dir = fx.dir, A = fx.A;
        // shockwave rings on the ground
        d.waves.forEach(w => {
          const k = (t - w.t0) / (w.big ? 1.1 : .7); if (k > 1) return;
          const r = (w.big ? 640 : 360) * U.easeOut(k);
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = `rgba(255,200,120,${(1 - k) * .9})`; ctx.lineWidth = (w.big ? 16 : 9) * (1 - k) + 2;
          ctx.beginPath(); ctx.ellipse(w.x, G + 4, r, r * .16, 0, 0, TAU); ctx.stroke();
          ctx.strokeStyle = `rgba(220,240,255,${(1 - k) * .6})`; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.ellipse(w.x, G - 2, r * .7, r * .12, 0, Math.PI, TAU); ctx.stroke();
          // dust wall kicked up by the wave
          ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(120,70,35,${.35 * (1 - k)})`;
          [-1, 1].forEach(sd => { ctx.beginPath(); ctx.ellipse(w.x + sd * r * .9, G - 14, 60 * (1 - k * .5), 34 * (1 - k * .3), 0, 0, TAU); ctx.fill(); });
          ctx.restore();
          if (k < .3) U.glow(ctx, w.x, G - 20, (w.big ? 360 : 200) * (1 - k), 'rgba(255,220,150,.8)', 1 - k / .3);
        });
        // the colossal gada in Bhima's hand
        if (A.J) {
          const J = A.J, hp = fx.at('A', 'handF');
          ctx.save(); ctx.translate(hp[0], hp[1]); ctx.scale(dir * SC, SC); ctx.rotate(J.handFAng + A.offset.rot);
          const hx = 92 * d.gs, sk = U.win(t, .3, 1.7);
          if (sk > 0) { // materialising: radiant rays around the head + rising sparks
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(hx, 0); ctx.rotate(t * .6);
            for (let i = 0; i < 16; i++) {
              ctx.rotate(TAU / 16); const L = (90 + (i % 3) * 40) * sk * d.gs * .55;
              ctx.fillStyle = 'rgba(255,190,90,.28)'; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(L, 0); ctx.lineTo(0, 6); ctx.fill();
            }
            ctx.restore();
          }
          drawGada(ctx, d.gs, d.ge, t);
          ctx.restore();
        }
        // final dust veil
        if (d.final) {
          const k = U.ramp(t, d.finalT, d.finalT + .2) * (1 - U.ramp(t, d.finalT + .25, d.finalT + 1.3));
          ctx.fillStyle = `rgba(255,235,200,${.22 * k})`; ctx.fillRect(-200, -200, fx.W + 400, fx.H + 400);
        }
        if (t > 4.75) { const hd = d.head; U.glow(ctx, hd[0], hd[1], 110 * U.win(t, 4.75, 5.6), 'rgba(255,230,170,.75)'); }
      },
      end(fx) { fx.A.hideWeapon = false; }
    }
  });
})();
