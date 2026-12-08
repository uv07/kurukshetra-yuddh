/* Sahadeva — the Seer of Time. Youngest Pandava, sword-master and astrologer who foresaw the war. */
(function () {
  const TAU = Math.PI * 2;
  const U = Game.util;
  const clock = () => (Game.match && Game.match.clock) || 0;
  const SILVER = '#dfe6f5', INDIGO = '#26246a', STAR = '#cfe3ff';

  function star(ctx, x, y, r, n = 4, inner = .32) {
    ctx.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU - Math.PI / 2, rr = i % 2 ? r * inner : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill();
  }

  /* ---------- straight sword with a star-gem pommel, along +x ---------- */
  function drawSword(ctx, len, glowA) {
    const L = len;
    if (glowA) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= glowA;
      ctx.strokeStyle = 'rgba(140,160,255,.35)'; ctx.lineWidth = 16; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(L, 0); ctx.stroke(); ctx.restore();
    }
    // blade
    const g = ctx.createLinearGradient(0, -5, 0, 5);
    g.addColorStop(0, '#9aa6c4'); g.addColorStop(.5, '#f6f8ff'); g.addColorStop(1, '#8e98b8');
    ctx.fillStyle = g; ctx.strokeStyle = '#3c4466'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(9, -4.6); ctx.lineTo(L - 14, -4); ctx.lineTo(L, 0); ctx.lineTo(L - 14, 4); ctx.lineTo(9, 4.6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(70,80,130,.8)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(L - 18, 0); ctx.stroke();
    // engraved stars along the fuller
    ctx.fillStyle = '#e9f0ff'; for (let i = 0; i < 3; i++) star(ctx, 26 + i * (L - 50) / 3, 0, 2.4);
    // cross-guard: silver crescent with blue gems
    ctx.fillStyle = SILVER; ctx.strokeStyle = '#59607e';
    ctx.beginPath(); ctx.moveTo(5, -12); ctx.quadraticCurveTo(12, -6, 10, 0); ctx.quadraticCurveTo(12, 6, 5, 12); ctx.quadraticCurveTo(8, 0, 5, -12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5c7cff'; ctx.beginPath(); ctx.arc(8.5, 0, 2.5, 0, TAU); ctx.fill();
    // grip (indigo wrap, silver bands)
    ctx.fillStyle = '#23205e'; ctx.fillRect(-13, -3.4, 18, 6.8);
    ctx.fillStyle = SILVER; [-10, -4, 2].forEach(x => ctx.fillRect(x, -3.6, 1.6, 7.2));
    // star-gem pommel
    U.glow(ctx, -20, 0, 16, 'rgba(150,180,255,.8)', glowA ? 1 : .6);
    ctx.fillStyle = SILVER; star(ctx, -20, 0, 9, 4, .45);
    ctx.fillStyle = '#9fb8ff'; star(ctx, -20, 0, 5.5, 4, .4);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-20, 0, 1.8, 0, TAU); ctx.fill();
  }

  /* ---------- the star-chart disc (back hand) ---------- */
  function drawChart(ctx, r, spin, alpha = 1) {
    ctx.save(); ctx.globalAlpha *= alpha;
    ctx.fillStyle = '#1b1950'; ctx.strokeStyle = SILVER; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * .62, 0, TAU); ctx.stroke();
    ctx.rotate(spin);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * .62, Math.sin(a) * r * .62); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke(); }
    ctx.fillStyle = STAR; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; star(ctx, Math.cos(a) * r * .8, Math.sin(a) * r * .8, 1.8); }
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(0, 0, r * .2, 0, TAU); ctx.fill();
    ctx.restore();
  }

  /* ---------- draw any fighter as a ghost in a given pose ---------- */
  function drawAs(ctx, f, x, y, facing, pose, alpha, filter) {
    const def = f.def, J = Game.solveRig(pose, def.rig.build);
    const g = Object.assign({}, f, { state: 'move', st: 0, hideWeapon: false, J });
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, Game.GROUND + y);
    const paint = c => { c.scale(facing * Game.SC, Game.SC); if (def.draw) def.draw(c, g, J, 0); else Game.drawHumanoid(c, g, def, J); };
    if (filter && Game.tintedDraw) Game.tintedDraw(ctx, filter, paint); else paint(ctx);
    ctx.restore();
    return J;
  }

  /* ---------- clock ring that ticks ---------- */
  function clockRing(ctx, x, y, r, tk, alpha, prog) {
    if (alpha <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= alpha; ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(170,190,255,.75)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * .86, 0, TAU); ctx.stroke();
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU, l = i % 6 ? 6 : 13;
      ctx.lineWidth = i % 6 ? 1.5 : 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * .86, Math.sin(a) * r * .86); ctx.lineTo(Math.cos(a) * (r * .86 - l), Math.sin(a) * (r * .86 - l)); ctx.stroke();
    }
    // stepping hand (ticks once per ~.25s with a little overshoot)
    const step = Math.floor(tk * 4), fr = tk * 4 - step, a = (step + Math.min(1, fr * 5) + Math.sin(Math.min(1, fr * 5) * Math.PI) * .15) / 12 * TAU - Math.PI / 2;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * .75, Math.sin(a) * r * .75); ctx.stroke();
    if (prog != null) { ctx.strokeStyle = 'rgba(255,230,160,.95)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, r + 7, -Math.PI / 2, -Math.PI / 2 + TAU * prog); ctx.stroke(); }
    ctx.restore();
  }

  /* ---------- glass/star shard particle ---------- */
  function shard(ctx, p, k) {
    ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.globalAlpha = k; ctx.fillStyle = p.color; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1;
    const s = p.size;
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * .55, s * .3); ctx.lineTo(-s * .4, s * .7); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  const NAKS = 27;
  const SUPER = { lean: -.05, head: -.3, hipB: -.35, kneeB: .25, hipF: .4, kneeF: .3, shB: 2.5, elB: .3, shF: 1.2, elF: .3 };
  const READY = { lean: .12, head: .05, hipB: -.5, kneeB: .3, hipF: .7, kneeF: .9, shB: .6, elB: 1.3, shF: -2.3, elF: .6 };
  const CUT = { lean: .35, head: .12, hipB: -.75, kneeB: .15, hipF: .9, kneeF: .9, shB: -.5, elB: .7, shF: 1.55, elF: .02 };
  const UPCUT = { lean: .1, head: -.25, hipB: -.4, kneeB: .4, hipF: .7, kneeF: .9, shB: -.3, elB: .6, shF: 2.6, elF: .02 };
  const VICTORY = { lean: -.02, head: -.12, hipB: -.25, kneeB: .2, hipF: .3, kneeF: .25, shB: 1.05, elB: 1.3, shF: 2.2, elF: 1.3 };

  Game.register({
    id: 'sahadeva', name: 'Sahadeva', title: 'The Seer of Time', side: 'pandava',
    weapon: 'Sword & star-chart', blurb: 'Youngest Pandava, wisest of the brothers; he read the war in the stars.',
    stats: { speed: 1.05, jump: 1.0, health: 1.0 },
    rig: {
      build: { height: 1.0, bulk: .88 },
      head: 'topknot',
      colors: { skin: '#c08a5e', hair: '#120d18', cloth: '#3b3392', armour: '#24235f', trim: '#dfe6f5', accent: '#8a96ff', jewel: '#9fb8ff' },
      moustache: false, beard: false, tilak: '#f2f4ff', hairLong: false, eyeColor: '#1a1630', sashColor: '#4b4fb8',
      drawWeapon(ctx, f) { drawSword(ctx, 98, f.state === 'super' ? 1 : 0); },
      drawWeaponBack(ctx, f) { ctx.save(); ctx.translate(4, 0); drawChart(ctx, 11, clock() * .8); ctx.restore(); },
      decorate(ctx, J, f, layer) {
        const t = clock(), s = J.scale;
        if (layer === 'back') {
          if (f.state === 'super') U.glow(ctx, J.chest[0], J.chest[1], 120, 'rgba(120,140,255,.35)');
          // starry indigo shawl hanging from the shoulders
          const a = J.shB, n = J.neck, sway = Math.sin(t * 2.4) * 5, lean = J.lean;
          const bx = a[0] - 24 - Math.sin(lean) * 30, by = a[1] + 84 * s;
          const g = ctx.createLinearGradient(0, a[1], 0, by);
          g.addColorStop(0, '#2a2470'); g.addColorStop(1, '#141235');
          ctx.fillStyle = g; ctx.strokeStyle = SILVER; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(n[0] + 4, n[1] + 4); ctx.quadraticCurveTo(a[0] - 18, a[1] + 6, bx - 14 + sway, by);
          ctx.quadraticCurveTo(bx + 4 + sway, by + 6, bx + 18 + sway * .5, by - 6); ctx.quadraticCurveTo(a[0] + 4, a[1] + 40, n[0] + 8, n[1] + 10); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = STAR;
          [[.25, .3], [.55, .55], [.35, .8], [.7, .85], [.15, .62]].forEach(([u, v], i) => {
            const x = U.lerp(n[0], bx + sway, u) - 6 * v, y = U.lerp(n[1], by, v);
            star(ctx, x, y, (i % 2 ? 2.4 : 3.2) * (1 + .25 * Math.sin(t * 4 + i)));
          });
        } else {
          // silver armlet with a star
          const sh = J.shF, e = J.elF, p = [U.lerp(sh[0], e[0], .55), U.lerp(sh[1], e[1], .55)];
          ctx.fillStyle = SILVER; ctx.beginPath(); ctx.arc(p[0], p[1], 4.5 * s, 0, TAU); ctx.fill();
          ctx.fillStyle = '#6c7cff'; star(ctx, p[0], p[1], 3.2 * s);
        }
      }
    },
    poses: {
      special: { lean: .38, head: .1, hipB: -.65, kneeB: .1, hipF: .9, kneeF: .75, shB: -.6, elB: .8, shF: 1.57, elF: 0 },
      super: SUPER,
      victory: VICTORY
    },
    finisher: {
      name: 'Trikal Drishti', weapon: 'Vision of past, present & future', duration: 5.7,
      start(fx) {
        const d = fx.data, dir = fx.dir;
        d.ax = fx.A.x; d.dx = fx.D.x; d.done = 0;
        d.stars = []; for (let i = 0; i < 140; i++) d.stars.push({ x: Math.random() * (Game.W + 200) - 100, y: Math.random() * fx.GROUND, r: .6 + Math.random() * 1.8, p: Math.random() * TAU });
        d.cons = []; for (let i = 0; i < NAKS; i++) { const n = 2 + (i % 3); const pts = []; for (let j = 0; j < n; j++) pts.push([U.rand(-14, 14), U.rand(-10, 10)]); d.cons.push(pts); }
        // the three foreseen moves: [x offset from foe (toward Sahadeva), y, pose name, strike time]
        d.ghosts = [
          { ox: 250, y: 0, pose: 'punch', t: 1.95, cut: CUT },
          { ox: 130, y: -130, pose: 'kick', t: 2.75, cut: UPCUT },
          { ox: 20, y: 0, pose: 'windup', t: 3.55, cut: CUT }
        ].map((g, i) => Object.assign(g, { x: d.dx - dir * g.ox, appear: 1.15 + i * .18, hit: false }));
        d.path = [{ t: 1.2, x: d.ax }];
        d.ghosts.forEach(g => d.path.push({ t: g.t - .12, x: g.x - dir * 118 }));
        d.trail = [];
        fx.zoom = 1.1; fx.dim = .6; fx.pose('A', 'super'); fx.pose('D', 'windup');
      },
      update(fx, dt) {
        const t = fx.t, d = fx.data, dir = fx.dir, G = fx.GROUND;
        // --- time freezes
        if (t > .35 && !d.frozen) { d.frozen = 1; fx.D.tint = 'grayscale(.8) brightness(.8) sepia(.4) hue-rotate(195deg)'; fx.sfx('super'); fx.flash('#9fb0ff', .3, .4); }
        if (t < 1.2 && Math.random() < .7) {
          const h = fx.at('A', 'handF');
          fx.emit({ x: h[0] + U.rand(-50, 50), y: G - U.rand(0, 40), vx: 0, vy: -U.rand(60, 160), life: 1.1, size: 2.5, color: U.pick(['#cfe3ff', '#9fb0ff', '#ffe9a8']) });
        }
        if (t > 1.0 && !d.grip) { d.grip = 1; fx.pose('A', READY); fx.shake(6, .25); fx.sfx('whoosh'); }
        // --- slow-motion glide between the foreseen afterimages
        if (t > 1.2 && t < 4.0) {
          let p0 = d.path[0], p1 = d.path[d.path.length - 1];
          for (let i = 0; i < d.path.length - 1; i++) if (t >= d.path[i].t && t < d.path[i + 1].t) { p0 = d.path[i]; p1 = d.path[i + 1]; }
          const k = t >= p1.t ? 1 : U.easeInOut(U.ramp(t, p0.t + .1, p1.t));
          const x = U.lerp(p0.x, p1.x, k), gi = d.path.indexOf(p1) - 1;
          const air = gi === 1 ? -Math.sin(U.ramp(t, p0.t + .2, p1.t + .35) * Math.PI) * 95 : 0;
          fx.atkOffset(x - d.ax, air, 0);
          d.ax2 = x; d.ay2 = air;
          if (!d.lastTr || t - d.lastTr > .07) d.lastTr = t, d.trail.push({ x, y: air, t, pose: Object.assign({}, fx.A.pose) });
        }
        d.trail = d.trail.filter(p => t - p.t < .35);
        d.ghosts.forEach((g, i) => {
          if (t > g.t - .3 && !g.wind) { g.wind = 1; fx.pose('A', READY); }
          if (t > g.t - .08 && !g.swing) { g.swing = 1; fx.pose('A', g.cut); fx.sfx('whoosh'); }
          if (t > g.t && !g.hit) {
            g.hit = true; const y = G + g.y - 150;
            fx.hit(.2, { x: g.x, y, color: '#cfe3ff', shake: 10 });
            fx.flash('#c9d4ff', .12, .3); fx.zoom = 1.18 + i * .04;
            for (let j = 0; j < 26; j++) { const a = Math.random() * TAU, v = U.rand(120, 420); fx.emit({ x: g.x + U.rand(-30, 30), y: y + U.rand(-90, 90), vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: U.rand(.7, 1.2), size: U.rand(5, 11), color: U.pick(['rgba(150,170,255,.8)', 'rgba(220,230,255,.85)', 'rgba(120,110,230,.8)']), drag: 2.5, rot: Math.random() * TAU, vr: U.rand(-6, 6), glow: true, draw: shard }); }
            fx.emit({ x: g.x, y, shape: 'ring', size: 26, life: .5, color: '#dfe6ff' });
            d.jolt = t;
          }
        });
        // real foe registers each foreseen blow (frozen, but it lands)
        if (d.jolt && t < 4.3) { const k = Math.max(0, 1 - (t - d.jolt) * 4); fx.defOffset(dir * 12 * k * d.ghosts.filter(g => g.hit).length, 0, 0); }
        // --- converge: return to center, sword raised, the wheel aligns
        if (t > 3.85 && !d.align) { d.align = 1; fx.pose('A', UPCUT); fx.zoom = 1.08; fx.sfx('super'); }
        if (d.align && t < 4.4) { const k = U.easeInOut(U.ramp(t, 3.85, 4.25)); const x0 = d.ax2 != null ? d.ax2 : d.ax; fx.atkOffset(U.lerp(x0, d.dx - dir * 150, k) - d.ax, U.lerp(d.ay2 || 0, 0, k), 0); }
        // --- SNAP: time crashes back
        if (t > 4.3 && !d.snap) {
          d.snap = 1; fx.D.tint = null; fx.pose('A', CUT); fx.pose('D', 'hit');
          fx.hit(1, { x: fx.D.x, y: G - 160, color: '#ffffff', shake: 34 });
          fx.flash('#ffffff', .45, .95); fx.sfx('boom'); fx.zoom = 1.32;
          for (let j = 0; j < 70; j++) { const a = Math.random() * TAU, v = U.rand(300, 1100); fx.emit({ x: fx.D.x + U.rand(-120, 120), y: G - 200 + U.rand(-160, 160), vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: U.rand(.6, 1.1), size: U.rand(8, 20), color: U.pick(['rgba(150,170,255,.7)', 'rgba(230,235,255,.8)', 'rgba(110,100,220,.7)']), drag: 1.5, g: 500, rot: Math.random() * TAU, vr: U.rand(-8, 8), glow: true, draw: shard }); }
          fx.burst(fx.D.x, G - 160, 30, '#ffe9a8', 700, { shape: 'streak', size: 3 });
        }
        if (d.snap) {
          const k = U.ramp(t, 4.3, 4.75);
          fx.defOffset(dir * (12 + 110 * U.easeOut(k)), -Math.sin(k * Math.PI) * 120, -dir * 1.1 * k);
        }
        // --- resolve: step back home with a star trail, hero pose
        if (t > 4.55 && !d.home) { d.home = 1; fx.pose('A', 'jump'); fx.zoom = 1.12; }
        if (d.home) {
          const k = U.ramp(t, 4.55, 4.95);
          fx.atkOffset(U.lerp(d.dx - dir * 150, d.ax, U.easeInOut(k)) - d.ax, -Math.sin(k * Math.PI) * 90, 0);
          if (k < 1 && Math.random() < .8) fx.emit({ x: fx.at('A', 'chest')[0], y: fx.at('A', 'chest')[1], vx: 0, vy: 20, life: .6, size: 3, color: '#cfe3ff' });
          if (k >= 1 && !d.vic) { d.vic = 1; fx.pose('A', VICTORY); fx.shake(5, .2); fx.burst(fx.A.x, G - 4, 16, '#cfe3ff', 260); }
        }
      },
      drawBack(ctx, fx) {
        const t = fx.t, d = fx.data, dir = fx.dir, G = fx.GROUND;
        const cosmos = U.easeOut(U.ramp(t, .2, 1.0)) * (1 - U.ramp(t, 4.3, 4.85));
        // cosmic indigo sky
        if (cosmos > 0) {
          ctx.save(); ctx.globalAlpha = cosmos;
          const sky = ctx.createLinearGradient(0, -100, 0, G + 100);
          sky.addColorStop(0, '#05041a'); sky.addColorStop(.6, '#15124a'); sky.addColorStop(1, '#2a1f63');
          ctx.fillStyle = sky; ctx.fillRect(-200, -200, Game.W + 400, Game.H + 400);
          ctx.restore();
          U.glow(ctx, d.dx - dir * 380, 200, 420, 'rgba(110,60,200,.35)', cosmos);
          U.glow(ctx, d.dx + dir * 120, 330, 320, 'rgba(50,110,220,.28)', cosmos);
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          d.stars.forEach(s => { ctx.globalAlpha = cosmos * (.5 + .5 * Math.sin(t * 3 + s.p)); ctx.fillStyle = '#e6ecff'; ctx.fillRect(s.x, s.y, s.r * 1.5, s.r * 1.5); });
          ctx.restore();
          // horizon line of the frozen battlefield
          ctx.save(); ctx.globalAlpha = cosmos * .6; ctx.strokeStyle = '#7e86d8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-200, G); ctx.lineTo(Game.W + 200, G); ctx.stroke(); ctx.restore();
        }
        // the great wheel of nakshatras
        const wA = U.easeOut(U.ramp(t, .4, 1.3)) * (1 - U.ramp(t, 4.3, 4.6));
        if (wA > 0) {
          const cx = (d.ax + d.dx) / 2, cy = G - 250, R = 255 * (.6 + .4 * U.easeOut(U.ramp(t, .4, 1.3)));
          const spin = (t < 3.85 ? t * .35 : 3.85 * .35 + U.easeOut(U.ramp(t, 3.85, 4.2)) * .4) * dir;
          ctx.save(); ctx.translate(cx, cy); ctx.globalAlpha = wA; ctx.globalCompositeOperation = 'lighter';
          U.glow(ctx, 0, 0, R * 1.15, 'rgba(90,100,230,.25)');
          ctx.strokeStyle = 'rgba(170,185,255,.6)'; ctx.lineWidth = 3;
          [1, .93, .7, .62, .32].forEach(k => { ctx.beginPath(); ctx.arc(0, 0, R * k, 0, TAU); ctx.stroke(); });
          // outer ring: 27 nakshatras with constellations
          ctx.save(); ctx.rotate(spin);
          for (let i = 0; i < NAKS; i++) {
            const a = i / NAKS * TAU;
            ctx.strokeStyle = 'rgba(170,185,255,.45)'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * .93, Math.sin(a) * R * .93); ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); ctx.stroke();
            const am = a + TAU / NAKS / 2, px = Math.cos(am) * R * .815, py = Math.sin(am) * R * .815;
            ctx.save(); ctx.translate(px, py); ctx.rotate(am + Math.PI / 2);
            const pts = d.cons[i];
            ctx.strokeStyle = 'rgba(200,210,255,.55)'; ctx.lineWidth = 1; ctx.beginPath(); pts.forEach((p, j) => j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
            ctx.fillStyle = '#f2f5ff'; pts.forEach(p => star(ctx, p[0], p[1], 3.2));
            ctx.restore();
          }
          ctx.restore();
          // middle ring: 12 rashi segments with bright markers (counter-rotating)
          ctx.save(); ctx.rotate(-spin * 1.6);
          for (let i = 0; i < 12; i++) {
            const a = i / 12 * TAU;
            ctx.strokeStyle = 'rgba(170,185,255,.55)'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * .62, Math.sin(a) * R * .62); ctx.lineTo(Math.cos(a) * R * .7, Math.sin(a) * R * .7); ctx.stroke();
            const am = a + TAU / 24; ctx.fillStyle = i % 3 ? '#b9c6ff' : '#ffe9a8'; star(ctx, Math.cos(am) * R * .66, Math.sin(am) * R * .66, 6, i % 2 ? 4 : 5, .4);
          }
          // inner: the nine grahas orbit
          for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * .9; ctx.fillStyle = ['#ffd36b', '#e6ecff', '#ff7a5a', '#9fe6a0', '#ffe9a8', '#f2f5ff', '#8fa0ff', '#b48cff', '#c0c0d0'][i]; ctx.beginPath(); ctx.arc(Math.cos(a) * R * .47, Math.sin(a) * R * .47, 7, 0, TAU); ctx.fill(); }
          ctx.restore();
          // the sun-eye at the centre, and clock hands
          U.glow(ctx, 0, 0, R * .3, 'rgba(255,233,168,.55)');
          ctx.fillStyle = '#fff4d0'; ctx.beginPath(); ctx.arc(0, 0, 16, 0, TAU); ctx.fill();
          const tick = Math.floor(t * 2) + Math.min(1, (t * 2 % 1) * 6);
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.lineCap = 'round';
          [[tick / 12 * TAU, R * .58], [tick / 60 * TAU, R * .4]].forEach(([a, l]) => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * l * dir, -Math.cos(a) * l); ctx.stroke(); });
          ctx.restore();
        }
        // the sword of the seer, summoned large from the stars
        const sA = U.ramp(t, .25, .55) * (1 - U.ramp(t, 1.0, 1.2));
        if (sA > 0) {
          const form = U.easeOut(U.ramp(t, .25, .95));
          const h = fx.at('A', 'handF'), bx = U.lerp(d.ax, h[0], U.ramp(t, 1.0, 1.2)), by = G - 120;
          const sc = 3.4 * (1 - .7 * U.ramp(t, 1.0, 1.2));
          ctx.save(); ctx.translate(bx, by); ctx.rotate(-Math.PI / 2); ctx.scale(sc, sc); ctx.globalAlpha = sA;
          // constellation points forming the outline first
          ctx.globalCompositeOperation = 'lighter';
          const pts = [[-20, 0], [5, -12], [5, 12], [10, 0], [40, -5], [70, -4], [98, 0], [70, 4], [40, 5]];
          ctx.strokeStyle = `rgba(180,200,255,${.8 * (1 - form)})`; ctx.lineWidth = .8;
          ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
          ctx.fillStyle = '#ffffff'; pts.forEach(p => star(ctx, p[0], p[1], 2.5 * (1 - form * .6)));
          ctx.globalCompositeOperation = 'source-over';
          ctx.beginPath(); ctx.rect(-40, -30, 40 + 140 * form, 60); ctx.clip();
          drawSword(ctx, 98, 1);
          ctx.restore();
          // rays from the star-gem
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = sA;
          for (let i = 0; i < 12; i++) {
            const a = i / 12 * TAU + t * .5, l = 200 * form;
            ctx.fillStyle = 'rgba(160,180,255,.12)';
            ctx.beginPath(); ctx.moveTo(bx, by + 20 * sc / 3 * 3); ctx.lineTo(bx + Math.cos(a - .06) * l, by + 60 + Math.sin(a - .06) * l); ctx.lineTo(bx + Math.cos(a + .06) * l, by + 60 + Math.sin(a + .06) * l); ctx.fill();
          }
          ctx.restore();
          U.glow(ctx, bx, by - 98 * sc * form, 46, 'rgba(230,240,255,.9)', sA * (1 - form * .5));
        }
        // Sahadeva's own slow-motion afterimages
        d.trail.forEach(p => {
          const k = 1 - (t - p.t) / .35;
          drawAs(ctx, fx.A, p.x, p.y, dir, p.pose, .16 * k, 'brightness(1.4) hue-rotate(200deg) saturate(.5)');
        });
      },
      drawFront(ctx, fx) {
        const t = fx.t, d = fx.data, dir = fx.dir, G = fx.GROUND;
        // ghostly afterimages of the foe's future moves
        d.ghosts.forEach((g, i) => {
          const a = U.ramp(t, g.appear, g.appear + .35) * (g.hit ? 1 - U.ramp(t, g.t, g.t + .12) : 1) * (1 - U.ramp(t, 4.2, 4.3));
          const cy = G + g.y - 150;
          if (a > 0) {
            U.glow(ctx, g.x, cy, 110, 'rgba(120,130,255,.35)', a);
            drawAs(ctx, fx.D, g.x, g.y, -dir, Game.POSES[g.pose], .5 * a, 'grayscale(1) brightness(1.5) sepia(1) hue-rotate(195deg) saturate(2.2)');
            // numeral pips: 1, 2, 3 (the order in which they will come)
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.fillStyle = '#ffe9a8';
            for (let j = 0; j <= i; j++) star(ctx, g.x + (j - i / 2) * 18, cy - 150, 6, 4, .4);
            ctx.restore();
          }
          // ticking clock ring around each prediction
          const ra = U.ramp(t, g.appear, g.appear + .3) * (1 - U.ramp(t, g.t, g.t + .35));
          const prog = U.ramp(t, g.appear, g.t);
          const next = d.ghosts.find(q => !q.hit) === g;
          clockRing(ctx, g.x, cy, 84 + (g.hit ? (t - g.t) * 260 : 0), t - g.appear, ra * (next || g.hit ? 1 : .35), prog);
          // the precise cut
          if (g.hit) {
            const k = U.ramp(t, g.t - .05, g.t + .4);
            if (k < 1) {
              const ang = g.cut === UPCUT ? -1.1 : -.35, L = 300;
              ctx.save(); ctx.translate(g.x, cy); ctx.scale(dir, 1); ctx.rotate(ang); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k;
              const w = U.easeOut(Math.min(1, k * 4));
              const gr = ctx.createLinearGradient(-L / 2, 0, L / 2, 0); gr.addColorStop(0, 'rgba(160,180,255,0)'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(1, 'rgba(160,180,255,0)');
              ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(-L / 2 * w, 0); ctx.lineTo(0, -6); ctx.lineTo(L / 2 * w, 0); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill();
              ctx.fillStyle = '#ffffff'; star(ctx, 0, 0, 30 * (1 - k), 4, .2);
              ctx.restore();
            }
          }
        });
        // the snap: a crack of light across reality
        if (d.snap) {
          const k = U.ramp(t, 4.3, 4.9);
          if (k < 1) {
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k;
            const cx = fx.D.x, cy = G - 180;
            for (let i = 0; i < 10; i++) {
              const a = i / 10 * TAU + .3, l = 120 + 700 * U.easeOut(k);
              U.lightning(ctx, cx, cy, cx + Math.cos(a) * l, cy + Math.sin(a) * l * .6, { segs: 6, jag: 18, width: 6, color: '#f4f6ff', glow: 'rgba(150,170,255,.4)' });
            }
            ctx.restore();
            U.ring(ctx, cx, cy, 40 + 900 * U.easeOut(k), '#dfe6ff', 14 * (1 - k), 1 - k);
          }
        }
        // hero: star-gem pommel twinkles
        if (d.vic) {
          const k = U.ramp(t, 4.95, 5.6), h = fx.at('A', 'handF');
          const a = Math.sin(k * Math.PI);
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.fillStyle = '#ffffff';
          star(ctx, h[0], h[1] - 4, 34 + 8 * Math.sin(t * 20), 4, .12);
          ctx.restore();
          U.glow(ctx, h[0], h[1], 70, 'rgba(160,180,255,.7)', a);
        }
      },
      end(fx) { fx.D.tint = null; }
    }
  });
})();
