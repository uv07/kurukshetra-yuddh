/* Ashwatthama — The Immortal Wrath (son of Drona). Kaurava side. */
(function () {
  const U = Game.util, SC = Game.SC, TAU = Math.PI * 2;

  // a single tongue of flame pointing up from (x, y)
  function flame(ctx, x, y, w, h, col) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - w, y);
    ctx.bezierCurveTo(x - w, y - h * .45, x - w * .2, y - h * .55, x, y - h);
    ctx.bezierCurveTo(x + w * .3, y - h * .55, x + w, y - h * .4, x + w, y);
    ctx.quadraticCurveTo(x, y + w * .6, x - w, y); ctx.fill();
  }

  // broad sword with flame-wave edges, along +x
  function drawSword(ctx, L, t, o = {}) {
    const bw = L * .085, base = L * .16;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (o.glow) U.glow(ctx, L * .6, 0, L * .55, o.glow, o.glowA || .7);
    // blue fire licking the blade
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const x = base + (L - base) * (i + .6) / 5.5, fl = Math.sin(t * 14 + i * 1.9) * .3 + 1, w = bw * (1 - Math.pow((x - base) / (L - base), 2.2));
      [-1, 1].forEach(sg => {
        ctx.save(); ctx.translate(x, sg * w * .7); ctx.rotate(sg > 0 ? Math.PI + 1.1 : -1.1);
        flame(ctx, 0, 0, bw * .5, bw * 2.0 * fl * (o.fire || 1), 'rgba(70,140,255,.35)');
        flame(ctx, 0, 0, bw * .25, bw * 1.1 * fl * (o.fire || 1), 'rgba(170,215,255,.3)');
        ctx.restore();
      });
    }
    ctx.restore();
    // blade: wavy flame-like edges tapering to a point
    const edge = (sg) => {
      for (let i = 0; i <= 16; i++) {
        const k = i / 16, x = base + (L - base) * k;
        const w = bw * (1 - Math.pow(k, 2.2)) * (1 + .22 * Math.sin(k * 18 + (sg > 0 ? 1.4 : 0)));
        ctx.lineTo(x, sg * w);
      }
    };
    const g = ctx.createLinearGradient(0, -bw, 0, bw);
    g.addColorStop(0, '#eef4ff'); g.addColorStop(.45, '#9fb0cc'); g.addColorStop(.55, '#6c7a96'); g.addColorStop(1, '#2c3346');
    ctx.fillStyle = g; ctx.strokeStyle = '#151a28'; ctx.lineWidth = Math.max(1.2, L * .012);
    ctx.beginPath(); ctx.moveTo(base, -bw); edge(-1); ctx.lineTo(L * 1.02, 0);
    for (let i = 16; i >= 0; i--) { const k = i / 16, x = base + (L - base) * k; const w = bw * (1 - Math.pow(k, 2.2)) * (1 + .22 * Math.sin(k * 18 + 1.4)); ctx.lineTo(x, w); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // fuller + glowing edge
    ctx.strokeStyle = 'rgba(30,40,70,.7)'; ctx.lineWidth = Math.max(1, L * .012); ctx.beginPath(); ctx.moveTo(base + 4, 0); ctx.lineTo(L * .8, 0); ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = o.edge || 'rgba(120,190,255,.8)'; ctx.lineWidth = Math.max(1.4, L * .014);
    ctx.beginPath(); ctx.moveTo(base, -bw); edge(-1); ctx.lineTo(L * 1.02, 0); ctx.stroke(); ctx.restore();
    // crossguard (curved, crimson-gold) + grip + pommel
    ctx.fillStyle = '#7a1622'; ctx.strokeStyle = '#2a0508'; ctx.lineWidth = Math.max(1, L * .01);
    ctx.beginPath(); ctx.moveTo(base, -bw * 2.1); ctx.quadraticCurveTo(base - L * .05, 0, base, bw * 2.1); ctx.lineTo(base + L * .03, bw * 1.6); ctx.quadraticCurveTo(base - L * .01, 0, base + L * .03, -bw * 1.6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c9a24a'; ctx.beginPath(); ctx.arc(base - L * .01, 0, bw * .55, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2a1a14'; ctx.fillRect(-L * .1, -bw * .4, base - L * .02 + L * .1, bw * .8);
    ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 1; for (let x = -L * .08; x < base - L * .03; x += L * .03) { ctx.beginPath(); ctx.moveTo(x, -bw * .4); ctx.lineTo(x + L * .015, bw * .4); ctx.stroke(); }
    ctx.fillStyle = '#c9a24a'; ctx.beginPath(); ctx.arc(-L * .11, 0, bw * .55, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function headLocal(J, x, y) { const a = J.headAng, c = Math.cos(a), s = Math.sin(a); return [J.head[0] + x * c - y * s, J.head[1] + x * s + y * c]; }
  function gemPos(J) { const s = J.scale, r = J.L.head; return headLocal(J, r * .66, -9.5 * s); }

  const rig = {
    build: { height: 1.05, bulk: 1.12 }, head: 'topknot',
    colors: { skin: '#b07a52', hair: '#0e0a0b', cloth: '#7c7888', armour: '#7a1a24', trim: '#b4bfd8', accent: '#2a5bd7', jewel: '#7fd8ff' },
    moustache: true, beard: true, angryBrow: true, hairLong: false, eyeColor: '#1a0606', sashColor: '#2a5bd7',
    drawWeapon(ctx, f) { ctx.save(); ctx.translate(-4, 0); drawSword(ctx, 112, (f.st || 0) + (f.x || 0) * .01, f.state === 'super' ? { glow: 'rgba(90,150,255,.4)', fire: 1.5 } : {}); ctx.restore(); },
    drawWeaponBack(ctx) { // small round shield-buckler on the back arm
      ctx.fillStyle = '#2a2830'; ctx.strokeStyle = '#b4bfd8'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(-2, 0, 16, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7a1a24'; ctx.beginPath(); ctx.arc(-2, 0, 7, 0, TAU); ctx.fill();
    },
    decorate(ctx, J, f, layer) {
      const s = J.scale, t = (f.st || 0), sup = f.state === 'super';
      if (layer === 'back') {
        // rage aura: blue + crimson flame tongues rising around the body
        const k = sup ? 1 : .25;
        U.glow(ctx, J.chest[0], J.chest[1], (sup ? 170 : 110), sup ? 'rgba(255,60,60,.35)' : 'rgba(200,40,40,.18)');
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const pts = [J.head, J.neck, J.shB, J.chest, J.hip, J.shF, J.kneeB, J.kneeF];
        pts.forEach((p, i) => {
          const fl = Math.sin(t * 11 + i * 2.3) * .3 + 1;
          ctx.globalAlpha = k * (.6 + .4 * Math.sin(t * 7 + i));
          flame(ctx, p[0] + Math.sin(i * 4.1) * 18 * s, p[1] + 8 * s, 14 * s, 52 * s * fl * (sup ? 1.4 : 1), i % 2 ? 'rgba(220,40,50,.55)' : 'rgba(70,130,255,.55)');
          flame(ctx, p[0] + Math.sin(i * 4.1) * 18 * s, p[1] + 8 * s, 7 * s, 30 * s * fl * (sup ? 1.4 : 1), 'rgba(255,220,200,.4)');
        });
        ctx.restore();
        // trailing crimson scarf from the neck
        ctx.fillStyle = '#7a1a24'; ctx.strokeStyle = '#3a080e'; ctx.lineWidth = 1.5;
        const w = Math.sin(t * 6) * 5 * s;
        ctx.beginPath(); ctx.moveTo(J.neck[0] - 2, J.neck[1] + 2); ctx.quadraticCurveTo(J.neck[0] - 30 * s, J.neck[1] + 10 * s + w, J.neck[0] - 52 * s, J.neck[1] + 34 * s - w);
        ctx.lineTo(J.neck[0] - 40 * s, J.neck[1] + 40 * s - w); ctx.quadraticCurveTo(J.neck[0] - 20 * s, J.neck[1] + 20 * s, J.neck[0] + 4, J.neck[1] + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
        return;
      }
      // front: crimson pauldron on the front shoulder
      const a = Math.atan2(J.elF[1] - J.shF[1], J.elF[0] - J.shF[0]);
      ctx.save(); ctx.translate(J.shF[0], J.shF[1]); ctx.rotate(a);
      ctx.fillStyle = '#7a1a24'; ctx.strokeStyle = '#b4bfd8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(4 * s, 0, 14 * s, 11 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#2a0508'; ctx.beginPath(); ctx.moveTo(-6 * s, -6 * s); ctx.quadraticCurveTo(6 * s, 0, -6 * s, 6 * s); ctx.stroke();
      ctx.restore();
      // the divine mani on his forehead
      const gp = gemPos(J), pulse = .75 + .25 * Math.sin(t * 6);
      U.glow(ctx, gp[0], gp[1], (sup ? 46 : 18) * s * pulse, 'rgba(140,220,255,.95)');
      ctx.save(); ctx.translate(gp[0], gp[1]); ctx.rotate(J.headAng);
      const gg = ctx.createRadialGradient(-1, -1, 0, 0, 0, 4.5 * s); gg.addColorStop(0, '#ffffff'); gg.addColorStop(.5, '#8fe6ff'); gg.addColorStop(1, '#1f6fd0');
      ctx.fillStyle = gg; ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, -5 * s); ctx.lineTo(3.4 * s, 0); ctx.lineTo(0, 5 * s); ctx.lineTo(-3.4 * s, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  };

  // ---------- divine weapons ----------
  function drawDivine(ctx, type, sz, t, alpha) {
    ctx.save(); ctx.globalAlpha *= alpha;
    U.glow(ctx, 0, 0, sz * 1.5, 'rgba(255,150,60,.6)');
    ctx.globalCompositeOperation = 'lighter';
    if (type === 0) { // chakra-disc
      ctx.rotate(t * 9);
      ctx.fillStyle = '#ffb347'; ctx.beginPath();
      for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? sz * .55 : sz * .8; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff1c4'; ctx.beginPath(); ctx.arc(0, 0, sz * .35, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#6fb8ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, sz * .5, 0, TAU); ctx.stroke();
    } else if (type === 1) { // spear
      ctx.strokeStyle = '#ffcf7a'; ctx.lineWidth = sz * .09; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-sz * 1.4, 0); ctx.lineTo(sz * .6, 0); ctx.stroke();
      ctx.fillStyle = '#fff1c4'; ctx.beginPath(); ctx.moveTo(sz * .5, -sz * .22); ctx.quadraticCurveTo(sz * 1.1, -sz * .2, sz * 1.5, 0); ctx.quadraticCurveTo(sz * 1.1, sz * .2, sz * .5, sz * .22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff6a3c'; ctx.beginPath(); ctx.arc(sz * .45, 0, sz * .14, 0, TAU); ctx.fill();
    } else { // arrow of fire
      ctx.strokeStyle = '#ffd48a'; ctx.lineWidth = sz * .07; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-sz * 1.3, 0); ctx.lineTo(sz * .8, 0); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(sz * 1.25, 0); ctx.lineTo(sz * .7, -sz * .22); ctx.lineTo(sz * .7, sz * .22); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#6fb8ff'; ctx.lineWidth = sz * .06;
      ctx.beginPath(); ctx.moveTo(-sz * 1.3, 0); ctx.lineTo(-sz * 1.55, -sz * .25); ctx.moveTo(-sz * 1.3, 0); ctx.lineTo(-sz * 1.55, sz * .25); ctx.moveTo(-sz * 1.1, 0); ctx.lineTo(-sz * 1.35, -sz * .25); ctx.moveTo(-sz * 1.1, 0); ctx.lineTo(-sz * 1.35, sz * .25); ctx.stroke();
    }
    ctx.restore();
  }

  // the great blazing discus of light (a symbol of Narayana's power, no figure)
  function drawDiscus(ctx, R, t, a) {
    if (R < 1) return;
    ctx.save(); ctx.globalAlpha *= a;
    U.glow(ctx, 0, 0, R * 2.4, 'rgba(255,150,60,.5)');
    U.glow(ctx, 0, 0, R * 1.45, 'rgba(120,190,255,.45)');
    ctx.rotate(t * 7);
    // flame teeth (additive)
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) {
      ctx.save(); ctx.rotate(i / 16 * TAU); ctx.translate(R * .92, 0); ctx.rotate(Math.PI / 2 + .6);
      flame(ctx, 0, 0, R * .1, R * (.45 + .12 * Math.sin(t * 20 + i)), 'rgba(255,120,40,.75)');
      flame(ctx, 0, 0, R * .05, R * .28, 'rgba(255,230,170,.7)');
      ctx.restore();
    }
    ctx.restore();
    // solid serrated rim
    const rg = ctx.createRadialGradient(0, 0, R * .6, 0, 0, R);
    rg.addColorStop(0, '#ffe7a0'); rg.addColorStop(.7, '#ffa632'); rg.addColorStop(1, '#d8561a');
    ctx.fillStyle = rg; ctx.strokeStyle = '#8a2a0a'; ctx.lineWidth = Math.max(1, R * .02);
    ctx.beginPath();
    for (let i = 0; i < 48; i++) { const an = i / 48 * TAU, r = i % 2 ? R * .84 : R; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // inner face: blue-white light with spokes
    const ig = ctx.createRadialGradient(0, 0, 0, 0, 0, R * .74);
    ig.addColorStop(0, '#ffffff'); ig.addColorStop(.35, '#dff2ff'); ig.addColorStop(1, '#5aa2ff');
    ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(0, 0, R * .74, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#ffcf6a'; ctx.lineWidth = R * .05; ctx.beginPath(); ctx.arc(0, 0, R * .74, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,170,60,.95)'; ctx.lineWidth = R * .045;
    for (let i = 0; i < 12; i++) { const an = i / 12 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(an) * R * .2, Math.sin(an) * R * .2); ctx.lineTo(Math.cos(an) * R * .7, Math.sin(an) * R * .7); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = R * .03; ctx.beginPath(); ctx.arc(0, 0, R * .46, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#fff8e0'; ctx.strokeStyle = '#ffb347'; ctx.lineWidth = R * .04; ctx.beginPath(); ctx.arc(0, 0, R * .19, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  const P = (lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF) => ({ lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF });
  const POSE = {
    invoke: P(-.15, -.35, -.4, .25, .45, .3, 2.3, 1.0, 2.9, .2),     // head back, gem to the sky, sword raised
    command: P(.12, -.05, -.45, .2, .55, .4, -.6, .4, 1.75, .05),     // sword pointed at the foe
    hurl: P(.32, .1, -.55, .15, .7, .5, -.9, .3, 1.35, .05),
    vict: P(-.05, -.2, -.35, .25, .4, .3, .2, 1.6, 2.95, .1)
  };

  const N = 27, WAVES = [2.4, 2.85, 3.3], FLY = .32, T_DISC = 3.75, T_HURL = 4.4, T_IMP = 4.62, DUR = 5.9;

  Game.register({
    id: 'ashwatthama', name: 'Ashwatthama', title: 'The Immortal Wrath', side: 'kaurava',
    weapon: 'Sword & Narayanastra', blurb: 'Son of Drona, born with a gem on his brow — undying, and terrible in rage.',
    stats: { speed: 1.05, jump: 1.0, health: 1.0 },
    rig,
    poses: {
      windup: P(-.15, -.05, -.3, .25, .35, .35, .5, 1.3, -2.6, .3),
      special: P(.35, .1, -.5, .15, .7, .4, .1, 1.5, 1.45, .05),
      super: POSE.invoke, victory: POSE.vict
    },
    finisher: {
      name: 'Narayanastra', weapon: 'Narayanastra — the astra of a thousand weapons', duration: DUR,
      start(fx) {
        const d = fx.data;
        fx.dim = .6; fx.zoom = 1.32; fx.pose('A', POSE.invoke);
        d.cx = (fx.A.x + fx.D.x) / 2; d.cy = 238;
        d.w = [];
        for (let i = 0; i < N; i++) d.w.push({ i, type: i % 3, a0: i / N * TAU, born: 1.45 + (i * 7 % N) / N * .8, wave: i < 24 ? Math.floor(i / 8) : -1, sz: 36 + (i * 13 % 7) * 2.5 });
        d.acc = 0;
      },
      update(fx, dt) {
        const d = fx.data, t = fx.t, A = fx.A, D = fx.D, GR = fx.GROUND;
        const gem = fx.at('A', 'head');
        // beat 1: the gem blazes
        if (t > .55 && !d.blaze) { d.blaze = 1; fx.flash('#bfe8ff', .18, .45); fx.sfx('super'); fx.shake(6, .5); }
        if (t > .95 && !d.split) { d.split = 1; fx.zoom = 1.0; fx.dim = .78; fx.sfx('boom'); fx.shake(14, .4); fx.flash('#ffe2b0', .2, .3); }
        d.acc += dt;
        if (d.acc > .035) {
          d.acc = 0;
          // embers of rage rising around him throughout
          fx.emit({ x: A.x + U.rand(-70, 70), y: GR - U.rand(0, 200), vx: U.rand(-30, 30), vy: U.rand(-220, -90), life: U.rand(.5, .9), size: U.rand(2, 4), color: Math.random() < .5 ? '#ff5a4a' : '#7ab8ff', drag: .6 });
          if (t > .95 && t < 2.3) fx.emit({ x: d.cx + U.rand(-300, 300), y: d.cy + U.rand(-60, 60), vx: 0, vy: 0, life: .5, size: U.rand(2, 4), color: '#ffd48a', drag: 0 });
        }
        if (t > 1.5 && !d.cmd) { d.cmd = 1; fx.pose('A', POSE.command); fx.sfx('whoosh'); }
        // beat 3: weapons rain in waves
        d.w.forEach(w => {
          if (w.wave < 0 || w.launched) return;
          const lt = WAVES[w.wave] + (w.i % 8) * .025;
          if (t > lt) {
            w.launched = lt;
            const p = ringPos(fx, w, lt);
            w.sx = p[0]; w.sy = p[1]; w.tx = D.x + U.rand(-70, 70); w.ty = GR - U.rand(40, 230);
          }
        });
        WAVES.forEach((wt, i) => {
          const key = 'h' + i;
          if (t > wt + FLY + .1 && !d[key]) {
            d[key] = 1; fx.hit(i === 2 ? .2 : .15, { x: D.x, y: GR - 140, color: '#ffb347', shake: 14 + i * 4 });
            fx.flash(i === 1 ? '#7ab8ff' : '#ff8a3c', .12, .3); fx.sfx('boom'); d.jolt = t;
            fx.burst(D.x, GR - 120, 26, i === 1 ? '#9fd0ff' : '#ffb347', 620, { shape: 'streak', size: 3 });
            fx.emit({ x: D.x, y: GR - 130, shape: 'ring', size: 22, life: .4, color: '#ffe2b0' });
            if (i === 2) fx.zoom = 1.1;
          }
        });
        if (t > WAVES[0] + FLY && t < T_IMP) { fx.pose('D', 'hit'); const k = d.jolt ? Math.max(0, 1 - (t - d.jolt) * 4) : 0; fx.defOffset(-D.facing * 22 * k, 0, -D.facing * .15 * k); }
        // beat 4: the great discus forms and is hurled
        if (t > T_DISC && !d.disc) { d.disc = 1; fx.zoom = 1.0; fx.sfx('super'); fx.shake(8, .6); }
        if (t > T_HURL && !d.hurl) { d.hurl = 1; fx.pose('A', POSE.hurl); fx.sfx('whoosh'); }
        if (t > T_IMP && !d.imp) {
          d.imp = 1; d.impT = t; fx.zoom = 1.3;
          fx.hit(1, { x: D.x, y: GR - 130, color: '#fff1c4', shake: 44 }); fx.shake(44, .6); fx.flash('#fff6dc', .35, .75); fx.sfx('boom');
          fx.burst(D.x, GR - 130, 60, '#ffb347', 1000, { shape: 'streak', size: 4, drag: 2 });
          fx.burst(D.x, GR - 130, 30, '#9fd0ff', 700, { drag: 2 });
          for (let i = 0; i < 12; i++) fx.emit({ x: D.x + U.rand(-30, 30), y: GR - 10, vx: U.rand(-400, 400), vy: U.rand(-300, -60), life: U.rand(.6, 1), size: U.rand(12, 24), color: 'rgba(90,50,40,.5)', glow: false, drag: 2.5 });
          fx.pose('D', 'hit');
        }
        if (d.imp) { const k = U.ramp(t, d.impT, d.impT + .3); fx.defOffset(-D.facing * 70 * U.easeOut(k), -40 * U.win(t, d.impT, d.impT + .6), -D.facing * .5 * k); }
        if (d.imp && t > d.impT + .4 && !d.vic) {
          d.vic = 1; fx.zoom = 1.12; fx.pose('A', POSE.vict); fx.sfx('whoosh');
          const g = gemWorld(fx); fx.burst(g[0], g[1], 24, '#bfe8ff', 420, { drag: 2.5 });
          fx.emit({ x: g[0], y: g[1], shape: 'ring', size: 14, life: .5, color: '#bfe8ff' });
        }
      },
      drawBack(ctx, fx) {
        const d = fx.data, t = fx.t, A = fx.A, GR = fx.GROUND;
        const mood = U.ramp(t, .3, 1.1) * (1 - .4 * U.ramp(t, DUR - .7, DUR));
        // wrathful sky
        ctx.save();
        const g = ctx.createLinearGradient(0, -100, 0, GR);
        g.addColorStop(0, `rgba(30,4,10,${.9 * mood})`); g.addColorStop(.5, `rgba(70,10,20,${.6 * mood})`); g.addColorStop(1, `rgba(20,20,60,${.45 * mood})`);
        ctx.fillStyle = g; ctx.fillRect(-200, -200, 1680, GR + 200); ctx.restore();
        // beam from the gem to the heavens
        const gem = gemWorld(fx);
        const beam = U.win(t, .5, 1.6);
        if (beam > 0) {
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          const bg = ctx.createLinearGradient(gem[0], gem[1], d.cx, d.cy);
          bg.addColorStop(0, `rgba(200,240,255,${.9 * beam})`); bg.addColorStop(1, `rgba(120,180,255,${.2 * beam})`);
          ctx.strokeStyle = bg; ctx.lineWidth = 26 * beam; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(gem[0], gem[1]); ctx.lineTo(d.cx, d.cy); ctx.stroke();
          ctx.lineWidth = 7 * beam; ctx.strokeStyle = `rgba(255,255,255,${beam})`; ctx.beginPath(); ctx.moveTo(gem[0], gem[1]); ctx.lineTo(d.cx, d.cy); ctx.stroke();
          ctx.restore();
        }
        // the sky splits: a jagged fissure of light that opens into a vortex
        const sp = U.easeOut(U.ramp(t, .95, 1.5)), spA = 1 - U.ramp(t, DUR - .9, DUR - .2);
        if (sp > 0) {
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = spA;
          const half = 760 * sp;
          if (!d.crack) { d.crack = []; for (let i = 0; i <= 26; i++) d.crack.push([i / 26 * 2 - 1, U.rand(-14, 14)]); }
          [[30, 'rgba(255,120,60,.25)'], [12, 'rgba(255,200,140,.6)'], [4, 'rgba(255,255,240,.95)']].forEach(([w, c]) => {
            ctx.strokeStyle = c; ctx.lineWidth = w * (1 + U.win(t, .95, 1.6)); ctx.beginPath();
            d.crack.forEach(([k, j], i) => { const x = d.cx + k * half, y = d.cy - 48 + j + Math.abs(k) * -22; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
          });
          ctx.restore();
          // vortex
          const vr = 210 * U.easeOut(U.ramp(t, 1.0, 1.9)) * (1 - U.ramp(t, DUR - .9, DUR - .2));
          if (vr > 2) {
            ctx.save(); ctx.translate(d.cx, d.cy); ctx.scale(1, .42); ctx.globalCompositeOperation = 'lighter';
            const vg = ctx.createRadialGradient(0, 0, 0, 0, 0, vr * 1.3);
            vg.addColorStop(0, 'rgba(255,250,230,.95)'); vg.addColorStop(.25, 'rgba(255,170,80,.6)'); vg.addColorStop(.6, 'rgba(120,40,120,.35)'); vg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = vg; ctx.beginPath(); ctx.arc(0, 0, vr * 1.3, 0, TAU); ctx.fill();
            for (let arm = 0; arm < 6; arm++) {
              ctx.strokeStyle = arm % 2 ? 'rgba(120,180,255,.55)' : 'rgba(255,150,70,.6)'; ctx.lineWidth = 7;
              ctx.beginPath();
              for (let k = 0; k <= 30; k++) { const r = vr * k / 30 * 1.15, a = arm / 6 * TAU + t * 3 + k * .22; k ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
              ctx.stroke();
            }
            ctx.restore();
          }
        }
        // ring of divine weapons (not yet launched)
        d.w.forEach(w => {
          if (w.launched) return;
          const k = U.easeOut(U.ramp(t, w.born, w.born + .3));
          if (k <= 0) return;
          const gone = w.wave < 0 ? U.ramp(t, T_DISC - .25, T_DISC + .1) : 0;
          let p = ringPos(fx, w, t);
          if (gone > 0) p = [U.lerp(p[0], d.cx, U.easeIn(gone)), U.lerp(p[1], d.cy, U.easeIn(gone))];
          const ang = Math.atan2(GR - 140 - p[1], fx.D.x - p[0]);
          ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(w.type === 0 ? 0 : ang);
          ctx.scale(k * (1 + .6 * (1 - k)), k * (1 + .6 * (1 - k)));
          if (k < 1) U.glow(ctx, 0, 0, 80, 'rgba(255,240,200,.9)', 1 - k);
          drawDivine(ctx, w.type, w.sz, t + w.i, 1 - gone);
          ctx.restore();
        });
        // rage aura on Ashwatthama
        const ap = fx.at('A', 'chest');
        U.glow(ctx, ap[0], ap[1], 200 + 20 * Math.sin(t * 9), 'rgba(255,50,50,.35)', mood);
        U.glow(ctx, ap[0], ap[1] - 40, 150, 'rgba(80,140,255,.3)', mood);
      },
      drawFront(ctx, fx) {
        const d = fx.data, t = fx.t, D = fx.D, GR = fx.GROUND;
        // gem blaze rays
        const gb = U.ramp(t, .1, .6) * (1 - U.ramp(t, 1.4, 2.2)) + .35 * U.ramp(t, T_DISC - .3, T_DISC) * (1 - U.ramp(t, T_IMP, DUR));
        if (gb > 0) {
          const gem = gemWorld(fx);
          U.glow(ctx, gem[0], gem[1], 120 * gb, 'rgba(170,230,255,.95)');
          ctx.save(); ctx.translate(gem[0], gem[1]); ctx.globalCompositeOperation = 'lighter'; ctx.rotate(t * .8);
          for (let i = 0; i < 12; i++) {
            ctx.rotate(TAU / 12); const len = (90 + 50 * Math.sin(t * 9 + i * 2)) * gb;
            ctx.fillStyle = i % 2 ? 'rgba(160,220,255,.5)' : 'rgba(255,255,255,.55)';
            ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(len, 0); ctx.lineTo(0, 2); ctx.fill();
          }
          ctx.restore();
        }
        // flying weapons
        d.w.forEach(w => {
          if (!w.launched) return;
          const k = (t - w.launched) / FLY;
          if (k > 1.05) return;
          const e = U.easeIn(U.clamp(k, 0, 1));
          const x = U.lerp(w.sx, w.tx, e), y = U.lerp(w.sy, w.ty, e), ang = Math.atan2(w.ty - w.sy, w.tx - w.sx);
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = 'rgba(255,150,60,.45)'; ctx.lineWidth = 10; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(U.lerp(w.sx, w.tx, Math.max(0, e - .3)), U.lerp(w.sy, w.ty, Math.max(0, e - .3))); ctx.lineTo(x, y); ctx.stroke();
          ctx.restore();
          ctx.save(); ctx.translate(x, y); ctx.rotate(w.type === 0 ? 0 : ang); drawDivine(ctx, w.type, w.sz, t * 2 + w.i, 1); ctx.restore();
          if (k >= 1 && !w.sparked) { w.sparked = 1; fx.burst(x, y, 6, '#ffd48a', 300); }
        });
        // the great discus
        if (t > T_DISC - .3 && (!d.impT || t < d.impT + .15)) {
          const grow = U.easeOut(U.ramp(t, T_DISC - .3, T_HURL));
          const fly = U.easeIn(U.ramp(t, T_HURL, T_IMP));
          const x = U.lerp(d.cx, D.x, fly), y = U.lerp(d.cy + 20, GR - 130, fly);
          if (fly > 0) { // blazing trail
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
            ctx.strokeStyle = 'rgba(255,170,70,.5)'; ctx.lineWidth = 120 * fly; ctx.beginPath(); ctx.moveTo(d.cx, d.cy + 20); ctx.lineTo(x, y); ctx.stroke();
            ctx.strokeStyle = 'rgba(255,250,230,.7)'; ctx.lineWidth = 34 * fly; ctx.beginPath(); ctx.moveTo(U.lerp(d.cx, x, .4), U.lerp(d.cy + 20, y, .4)); ctx.lineTo(x, y); ctx.stroke();
            ctx.restore();
          }
          ctx.save(); ctx.translate(x, y); ctx.scale(1, 1 - .25 * fly);
          drawDiscus(ctx, 120 * grow * (1 - .2 * fly), t, 1);
          ctx.restore();
        }
        // final impact: rings + pillar of light
        if (d.impT) {
          const k = U.ramp(t, d.impT, d.impT + .9);
          U.glow(ctx, D.x, GR - 130, 360, 'rgba(255,230,180,.9)', 1 - U.ramp(t, d.impT, d.impT + .5));
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 1 - k;
          ctx.fillStyle = 'rgba(255,220,160,.6)'; ctx.fillRect(D.x - 60 * (1 - k), -100, 120 * (1 - k), GR + 100);
          ctx.restore();
          ctx.save(); ctx.translate(D.x, GR); ctx.scale(1, .24);
          fx.util.ring(ctx, 0, 0, 50 + k * 640, '#ffb347', 16, 1 - k);
          fx.util.ring(ctx, 0, 0, 30 + k * 420, '#9fd0ff', 8, 1 - k);
          ctx.restore();
          ctx.save(); ctx.translate(D.x, GR - 130);
          fx.util.ring(ctx, 0, 0, 40 + k * 300, '#fff1c4', 10, 1 - k);
          ctx.restore();
        }
      },
      end(fx) {}
    }
  });

  function gemWorld(fx) {
    const A = fx.A, J = A.J || Game.solveRig(A.pose, rig.build), p = gemPos(J);
    return [A.x + A.offset.x + A.facing * p[0] * SC, fx.GROUND + A.y + A.offset.y + p[1] * SC];
  }
  function ringPos(fx, w, t) {
    const d = fx.data, a = w.a0 + t * .35;
    return [d.cx + Math.cos(a) * 470, d.cy + Math.sin(a) * 105];
  }
})();
