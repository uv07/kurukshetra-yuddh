/* Dushasana — The Unyielding Brute. Second of the Kaurava brothers, iron club and iron grip. */
(function () {
  const U = Game.util;
  const PI = Math.PI;
  const P = (lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF) => ({ lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF });

  /* ---------- studded iron club (local: grip at origin, +x along the forearm) ---------- */
  function clubHead(ctx) {
    ctx.beginPath(); ctx.moveTo(30, -9); ctx.lineTo(80, -17); ctx.quadraticCurveTo(93, 0, 80, 17); ctx.lineTo(30, 9); ctx.closePath();
  }
  function drawClub(ctx, S, heat) {
    ctx.save(); ctx.scale(S, S); ctx.lineJoin = 'round';
    if (heat > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(255,90,20,${.35 * heat})`; ctx.lineWidth = 14; clubHead(ctx); ctx.stroke();
      ctx.restore();
      U.glow(ctx, 60, 0, 60, `rgba(255,110,30,${.5 * heat})`);
    }
    // handle with leather wrap
    ctx.fillStyle = '#3a2620'; ctx.strokeStyle = '#120a08'; ctx.lineWidth = 1.5;
    ctx.fillRect(-14, -4.5, 44, 9); ctx.strokeRect(-14, -4.5, 44, 9);
    ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 1.4;
    for (let x = -12; x < 26; x += 5) { ctx.beginPath(); ctx.moveTo(x, -4.5); ctx.lineTo(x + 3, 4.5); ctx.stroke(); }
    // pommel
    ctx.fillStyle = '#5a5e66'; ctx.strokeStyle = '#15161a';
    ctx.beginPath(); ctx.arc(-16, 0, 6, 0, PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-21, -3); ctx.lineTo(-28, 0); ctx.lineTo(-21, 3); ctx.closePath(); ctx.fill();
    // collar
    ctx.fillStyle = '#6a6e76'; ctx.fillRect(25, -10, 7, 20); ctx.strokeRect(25, -10, 7, 20);
    // spikes on the edges (behind the head body)
    ctx.fillStyle = '#4a4e56';
    [42, 58, 74].forEach(x => {
      const h = 9 + (x - 30) / 50 * 8;
      ctx.beginPath(); ctx.moveTo(x - 4, -h + 1); ctx.lineTo(x, -h - 8); ctx.lineTo(x + 4, -h + 1); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 4, h - 1); ctx.lineTo(x, h + 8); ctx.lineTo(x + 4, h - 1); ctx.closePath(); ctx.fill(); ctx.stroke();
    });
    ctx.beginPath(); ctx.moveTo(88, -4); ctx.lineTo(99, 0); ctx.lineTo(88, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    // head
    const g = ctx.createLinearGradient(0, -17, 0, 17);
    g.addColorStop(0, '#2c2e34'); g.addColorStop(.3, '#8a9098'); g.addColorStop(.55, '#4a4e56'); g.addColorStop(1, '#1c1d22');
    ctx.fillStyle = g; ctx.strokeStyle = '#0e0f12'; ctx.lineWidth = 1.8; clubHead(ctx); ctx.fill(); ctx.stroke();
    // iron bands
    ctx.strokeStyle = '#1a1b20'; ctx.lineWidth = 3;
    [46, 66].forEach(x => { const h = 9 + (x - 30) / 50 * 8; ctx.beginPath(); ctx.moveTo(x, -h); ctx.lineTo(x + 1.5, h); ctx.stroke(); });
    // heat cracks
    if (heat > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      ctx.strokeStyle = `rgba(255,140,40,${heat})`; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(33, -3); ctx.lineTo(40, 2); ctx.lineTo(50, -4); ctx.lineTo(57, 3); ctx.lineTo(68, -5); ctx.lineTo(76, 4); ctx.lineTo(86, -1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(52, 8); ctx.lineTo(58, 3); ctx.moveTo(70, -11); ctx.lineTo(73, -4); ctx.stroke();
      ctx.restore();
    }
    // studs
    [38, 55, 73].forEach((x, i) => {
      const h = 9 + (x - 30) / 50 * 8;
      [-.55, 0, .55].forEach(k => {
        const y = h * k + (i % 2 ? 2 : -2) * (k === 0 ? 1 : 0);
        ctx.fillStyle = heat > .3 ? '#ffb060' : '#a8aeb6'; ctx.beginPath(); ctx.arc(x, y, 2.7, 0, PI * 2); ctx.fill();
        ctx.fillStyle = heat > .3 ? '#fff0c0' : '#e6eaee'; ctx.beginPath(); ctx.arc(x - .8, y - .8, 1, 0, PI * 2); ctx.fill();
      });
    });
    ctx.restore();
  }

  /* ---------- red-hot chain along a list of points ---------- */
  function chain(ctx, pts, heat, alpha) {
    if (pts.length < 2) return;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(255,70,10,${.45 * heat})`; ctx.lineWidth = 18;
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      ctx.save(); ctx.translate(mx, my); ctx.rotate(ang);
      if (i % 2) {
        ctx.strokeStyle = '#2a2224'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 0, 10, 6, 0, 0, PI * 2); ctx.stroke();
        ctx.strokeStyle = `rgb(255,${120 + 80 * heat | 0},${40 + 60 * heat | 0})`; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(0, 0, 10, 6, 0, 0, PI * 2); ctx.stroke();
      } else {
        ctx.strokeStyle = '#2a2224'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(11, 0); ctx.stroke();
        ctx.strokeStyle = '#ff8a30'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function bez(p0, p1, p2, k) {
    const u = 1 - k; return [u * u * p0[0] + 2 * u * k * p1[0] + k * k * p2[0], u * u * p0[1] + 2 * u * k * p1[1] + k * k * p2[1]];
  }
  function chainCurve(p0, p1, p2, prog) {
    const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const n = Math.max(2, Math.round(len / 17)), out = [];
    for (let i = 0; i <= n; i++) { const k = i / n; if (k > prog) break; out.push(bez(p0, p1, p2, k)); }
    return out;
  }
  // a wrapped band of chain around the body at (x,y)
  function band(ctx, x, y, rx, ry, rot, heat, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= alpha;
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,80,20,${.5 * heat})`; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, PI * 2); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    ctx.setLineDash([9, 5]); ctx.strokeStyle = '#2a2224'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, PI); ctx.stroke();
    ctx.strokeStyle = '#ff9a40'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, PI); ctx.stroke();
    ctx.restore();
  }

  // place the defender so its hip lands on world point (hx, hy) with body rotation rot
  function placeD(fx, hx, hy, rot) {
    const D = fx.D, SC = Game.SC, J = D.J || Game.solveRig(D.pose, D.def.rig.build);
    const q = [J.hip[0] + 20, J.hip[1] + 6], c = Math.cos(rot), s = Math.sin(rot);
    const w = [q[0] * c - q[1] * s - 20, q[0] * s + q[1] * c - 6];
    fx.defOffset(hx - D.x - D.facing * SC * w[0], hy - fx.GROUND - D.y - SC * w[1], rot);
  }
  // hip world position (approx) of the defender, using the same transform
  function hipOf(fx) {
    const D = fx.D, SC = Game.SC, J = D.J || Game.solveRig(D.pose, D.def.rig.build), o = D.offset;
    const q = [J.hip[0] + 20, J.hip[1] + 6], c = Math.cos(o.rot), s = Math.sin(o.rot);
    const w = [q[0] * c - q[1] * s - 20, q[0] * s + q[1] * c - 6];
    return [D.x + o.x + D.facing * SC * w[0], fx.GROUND + D.y + o.y + SC * w[1]];
  }

  const POSE_HOIST = P(-.2, -.35, -.5, .3, .55, .35, 1.2, 1.4, 2.05, 2.2);   // giant club hoisted over the shoulder
  const POSE_SMASH = P(.55, .25, -.65, .15, .95, .75, .5, .3, .7, .12);    // smash into the ground
  const POSE_PULL = P(-.42, -.1, -.05, .5, .8, .15, 1.0, .7, 1.15, .6);      // hauling the chains
  const POSE_LIFT = P(-.1, -.45, -.45, .3, .5, .35, 2.85, .25, 2.95, .2);     // foe overhead
  const POSE_SLAM = P(.6, .3, -.7, .25, 1.15, 1.35, 1.7, .2, 1.6, .15);       // crushing slam
  const POSE_FLEX = P(-.06, -.32, -.42, .25, .48, .3, -1.5, -1.65, 1.5, 1.65);// roar & flex
  const POSE_BOUND = P(-.15, -.25, -.12, .15, .12, .2, .08, .05, .1, .05);

  Game.register({
    id: 'dushasana', name: 'Dushasana', title: 'The Unyielding Brute', side: 'kaurava',
    weapon: 'Iron mace-club', blurb: 'Second of the hundred Kauravas — iron club, iron grip, iron will.',
    stats: { speed: .95, jump: .95, health: 1.1 },
    rig: {
      build: { height: 1.05, bulk: 1.3 },
      head: 'helmet', helmetColor: '#2e3036',
      colors: { skin: '#8e5d3b', hair: '#14100e', cloth: '#2b2a2e', armour: '#4b4f57', trim: '#b5652a', accent: '#e8581a', jewel: '#ff8a2a' },
      moustache: true, beard: true, angryBrow: true, eyeColor: '#3a0a00', hairLong: false,
      drawWeapon(ctx, f) {
        const big = f._dsScale || 1, heat = f.state === 'super' ? (f._dsHeat != null ? f._dsHeat : 1) : 0;
        drawClub(ctx, .8 * big, heat);
      },
      decorate(ctx, J, f, layer) {
        const s = J.scale, bk = J.bulk;
        const glow = f.state === 'super' ? (f._dsGlow != null ? f._dsGlow : 1) : 0;
        if (layer === 'back') {
          if (glow > 0) U.glow(ctx, J.chest[0], J.chest[1], 150, `rgba(255,80,20,${.45 * glow})`);
          // dark bear-fur mantle over the shoulders
          const n = J.neck, h = J.hip;
          ctx.save(); ctx.fillStyle = '#1b1a1c'; ctx.strokeStyle = '#0a0a0b'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(n[0] + 6 * s, n[1] - 2);
          ctx.quadraticCurveTo(n[0] - 30 * s * bk, n[1] - 4, n[0] - 28 * s * bk, U.lerp(n[1], h[1], .55));
          for (let i = 0; i < 5; i++) { const k = i / 4; ctx.lineTo(U.lerp(n[0] - 28 * s * bk, n[0] - 4 * s, k) + (i % 2 ? 4 : -2), U.lerp(n[1], h[1], .55 + (i % 2 ? .12 : 0))); }
          ctx.lineTo(n[0] + 10 * s, n[1] + 12 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = 'rgba(120,115,120,.5)'; ctx.lineWidth = 1;
          for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(n[0] - 4 * i * s, n[1] + 2); ctx.lineTo(n[0] - 4 * i * s - 6, n[1] + 18 * s); ctx.stroke(); }
          ctx.restore();
        } else {
          // clean dark dhoti panel over the front thigh with a blood-orange hem
          { const dh = J.hip, kf = J.kneeF;
            const kx = U.lerp(dh[0], kf[0], 1.1), ky = U.lerp(dh[1], kf[1], 1.1);
            const ang = Math.atan2(ky - dh[1], kx - dh[0]) - PI / 2, ox = Math.cos(ang) * 17 * s, oy = Math.sin(ang) * 17 * s;
            ctx.save(); ctx.fillStyle = '#34323a'; ctx.strokeStyle = '#121114'; ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
            ctx.beginPath(); ctx.moveTo(dh[0] - 14 * s, dh[1] - 4); ctx.lineTo(kx - ox, ky - oy); ctx.lineTo(kx + ox, ky + oy); ctx.lineTo(dh[0] + 22 * s * bk, dh[1] - 4); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = '#c8561c'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(kx - ox, ky - oy); ctx.lineTo(kx + ox, ky + oy); ctx.stroke();
            ctx.strokeStyle = 'rgba(90,88,96,.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(dh[0] + 4 * s, dh[1]); ctx.lineTo(kx + ox * .2, ky + oy * .2); ctx.stroke();
            ctx.restore(); }
          // spiked iron pauldron on the front shoulder
          ctx.save(); ctx.translate(J.shF[0], J.shF[1]); ctx.rotate(Math.atan2(-(J.elF[0] - J.shF[0]), J.elF[1] - J.shF[1])); ctx.scale(1.25, 1.25);
          ctx.fillStyle = '#3c3f46'; ctx.strokeStyle = '#121316'; ctx.lineWidth = 1.6;
          [-.9, -.25, .4].forEach(a => { ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-4, -11 * s); ctx.lineTo(0, -21 * s); ctx.lineTo(4, -11 * s); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); });
          const pg = ctx.createLinearGradient(0, -12, 0, 10); pg.addColorStop(0, '#7d838c'); pg.addColorStop(1, '#2a2c31');
          ctx.fillStyle = pg; ctx.beginPath(); ctx.ellipse(0, 0, 14 * s, 11 * s, 0, PI, PI * 2); ctx.lineTo(14 * s, 4 * s); ctx.lineTo(-14 * s, 4 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = glow > 0 ? '#ff8a30' : '#b5652a'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-14 * s, 4 * s); ctx.lineTo(14 * s, 4 * s); ctx.stroke();
          ctx.restore();
          // iron bracer on the club forearm
          const e = J.elF, hd = J.handF, a = Math.atan2(hd[1] - e[1], hd[0] - e[0]);
          ctx.save(); ctx.translate(U.lerp(e[0], hd[0], .55), U.lerp(e[1], hd[1], .55)); ctx.rotate(a);
          ctx.fillStyle = '#3a3d44'; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.5;
          ctx.fillRect(-11 * s, -8 * s * bk * .8, 22 * s, 16 * s * bk * .8); ctx.strokeRect(-11 * s, -8 * s * bk * .8, 22 * s, 16 * s * bk * .8);
          ctx.fillStyle = glow > .3 ? '#ffb060' : '#a8aeb6';
          [-6, 0, 6].forEach(x => { ctx.beginPath(); ctx.arc(x * s, 0, 1.8, 0, PI * 2); ctx.fill(); });
          ctx.restore();
          // molten-iron veins
          if (glow > 0) {
            const tt = (f.st || 0);
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            const vein = (pts, w) => {
              const jit = (i) => Math.sin(i * 12.9898 + pts.length) * 3;
              [[w + 5, `rgba(255,70,10,${.35 * glow})`], [w, `rgba(255,170,60,${.9 * glow * (.75 + .25 * Math.sin(tt * 14))})`]].forEach(([lw, col]) => {
                ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
                for (let i = 0; i < pts.length - 1; i++) {
                  const A = pts[i], B = pts[i + 1];
                  for (let k = 0; k <= 3; k++) {
                    const x = U.lerp(A[0], B[0], k / 3) + (k % 3 ? jit(i * 4 + k) : 0), y = U.lerp(A[1], B[1], k / 3) + (k % 3 ? jit(i * 4 + k + 7) : 0);
                    (i === 0 && k === 0) ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
                  }
                }
                ctx.stroke();
              });
            };
            vein([J.shF, J.elF, J.handF], 1.8);
            vein([J.hip, J.kneeF, J.footF], 1.8);
            vein([J.hip, J.chest, J.neck], 2.2);
            vein([J.chest, [J.chest[0] + 12 * s, J.chest[1] - 10 * s]], 1.5);
            vein([J.chest, [J.chest[0] - 10 * s, J.chest[1] + 14 * s]], 1.5);
            // burning eyes
            const hd2 = J.head, ha = J.headAng, r = J.L.head;
            const ex = hd2[0] + Math.cos(ha) * r * .5 - Math.sin(ha) * -2 * s, ey = hd2[1] + Math.sin(ha) * r * .5 + Math.cos(ha) * -2 * s;
            U.glow(ctx, ex, ey, 9, `rgba(255,190,80,${glow})`);
            ctx.restore();
          }
        }
      }
    },
    poses: {
      windup: P(-.25, -.1, -.4, .25, .5, .35, .35, 1.0, 2.95, .85),
      special: P(.5, .2, -.55, .15, .85, .6, .1, 1.2, 1.25, -.05),
      super: P(-.14, -.35, -.5, .3, .55, .35, -1.95, -.55, 1.95, .55),
      victory: POSE_FLEX
    },
    finisher: {
      name: 'Krodh Pakad', weapon: 'Grip of Fury — chains of red-hot iron', duration: 5.4,
      start(fx) {
        const d = fx.data, A = fx.A, D = fx.D, dir = fx.dir, G = fx.GROUND;
        fx.dim = .6; fx.zoom = 1.08;
        fx.pose('A', POSE_HOIST);
        A._dsScale = 1; A._dsGlow = 0; A._dsHeat = 0;
        // the fissure from the smash point to the foe
        d.smashX = A.x + dir * 150;
        const x0 = d.smashX, x1 = D.x, n = Math.max(4, Math.round(Math.abs(x1 - x0) / 26));
        d.crack = []; for (let i = 0; i <= n; i++) d.crack.push([U.lerp(x0, x1, i / n), G + 10 + (i && i < n ? U.rand(-7, 7) : 0)]);
        d.branches = []; for (let i = 0; i < 7; i++) { const k = U.rand(.1, 1), x = U.lerp(x0, x1, k); d.branches.push({ k, pts: [[x, G + 10], [x + U.rand(-30, 30), G + 24 + U.rand(0, 18)], [x + U.rand(-50, 50), G + 40 + U.rand(0, 30)]] }); }
        d.anch = [-125, -60, 62, 128].map((o, i) => ({ x: D.x + o, y: G + 8, side: o < 0 ? -1 : 1, to: i % 2 ? 'hip' : 'chest', delay: i * .06 }));
        d.embers = 0; d.debris = [];
        fx.sfx('super');
      },
      update(fx, dt) {
        const d = fx.data, t = fx.t, A = fx.A, D = fx.D, dir = fx.dir, G = fx.GROUND;
        A._dsGlow = U.ramp(t, .1, .8);
        // rising embers everywhere
        d.embers += dt * 60;
        while (d.embers > 1) {
          d.embers--;
          fx.emit({ x: U.rand(-150, 1430), y: G + U.rand(-10, 30), vx: U.rand(-30, 30), vy: U.rand(-220, -90), life: U.rand(.8, 1.5), size: U.rand(1.5, 3.2), color: U.pick(['#ff6a1a', '#ffb347', '#ff3d0a']) });
        }
        // --- beat 1: forging the giant club (0 - 1.0)
        if (t < 1.0) {
          A._dsScale = 1 + 1.4 * U.easeOut(U.ramp(t, .15, .95));
          A._dsHeat = U.ramp(t, .1, .7);
          const h = fx.at('A', 'handF'), e = fx.at('A', 'elF');
          const ang = Math.atan2(h[1] - e[1], h[0] - e[0]);
          for (let i = 0; i < 3; i++) {
            const along = U.rand(20, 230), px = h[0] + Math.cos(ang) * along, py = h[1] + Math.sin(ang) * along;
            const a = U.rand(0, PI * 2), r = U.rand(140, 240);
            fx.emit({ x: px + Math.cos(a) * r, y: py + Math.sin(a) * r, vx: -Math.cos(a) * r / .35, vy: -Math.sin(a) * r / .35, life: .35, size: U.rand(2, 3.5), color: U.pick(['#ffb347', '#ff7a22', '#fff0c0']), shape: 'streak', drag: 0 });
          }
        }
        if (t > .95 && !d.forged) { d.forged = 1; fx.flash('#ff7a22', .2, .35); fx.shake(8, .25); fx.sfx('whoosh'); }
        // --- beat 2: smash into the earth (1.0 - 1.35)
        if (t > 1.02 && !d.swing) { d.swing = 1; fx.pose('A', POSE_SMASH); fx.zoom = 1.15; }
        if (t > 1.3 && !d.smash) {
          d.smash = 1;
          { // where the giant club's head actually meets the earth -> the fissure starts there
            const h = fx.at('A', 'handF'), e = fx.at('A', 'elF'), ang = Math.atan2(h[1] - e[1], h[0] - e[0]);
            const L = 80 * .8 * (A._dsScale || 1) * Game.SC * A.def.rig.build.height;
            d.smashX = h[0] + Math.cos(ang) * L;
            const x0 = d.smashX, x1 = D.x, n = Math.max(4, Math.round(Math.abs(x1 - x0) / 26));
            d.crack = []; for (let i = 0; i <= n; i++) d.crack.push([U.lerp(x0, x1, i / n), G + 10 + (i && i < n ? U.rand(-7, 7) : 0)]);
            d.branches.forEach(b => { const x = U.lerp(x0, x1, b.k); b.pts = [[x, G + 10], [x + U.rand(-30, 30), G + 24 + U.rand(0, 18)], [x + U.rand(-50, 50), G + 40 + U.rand(0, 30)]]; });
          } fx.shake(22, .45); fx.flash('#ff9a40', .18, .55); fx.sfx('boom');
          fx.burst(d.smashX, G - 5, 36, '#ffb347', 700, { g: 1400, size: 4 });
          fx.burst(d.smashX, G - 5, 14, '#3a2a22', 520, { g: 1400, glow: false, size: 5 });
          fx.emit({ x: d.smashX, y: G, shape: 'ring', size: 30, life: .5, color: '#ff8a30' });
          fx.zoom = 1.0;
        }
        if (t > 1.4 && t < 1.9) A._dsScale = U.lerp(A._dsScale, 1, 1 - Math.exp(-dt * 10));
        // --- beat 3: chains burst from the ground and bind (1.45 - 1.9)
        if (t > 1.45 && !d.erupt) { d.erupt = 1; fx.sfx('whoosh'); fx.pose('D', POSE_BOUND); fx.pose('A', POSE_PULL); d.anch.forEach(a => fx.burst(a.x, G, 10, '#ff7a22', 420, { g: 900 })); }
        if (t > 1.8 && !d.bind) {
          d.bind = 1; const c = fx.at('D', 'chest');
          fx.hit(.1, { x: c[0], y: c[1], color: '#ff9a40', shake: 12 }); fx.flash('#ff5a1a', .12, .3);
          D.tint = 'sepia(.5) saturate(1.6) hue-rotate(-20deg) brightness(.95)';
        }
        // --- beat 4: haul the foe in (1.95 - 2.5)
        if (t > 1.95 && !d.haul) {
          d.haul = 1; fx.sfx('whoosh'); fx.zoom = 1.12;
          d.anch.forEach(a => { for (let i = 0; i < 6; i++) fx.burst(U.lerp(a.x, D.x, i / 6), U.lerp(G, G - 120, i / 6), 3, '#ffb347', 300); });
          d.hipStart = hipOf(fx);
        }
        const catchX = A.x + dir * 92;
        if (t > 1.95 && t < 2.5) {
          const k = U.easeIn(U.ramp(t, 1.95, 2.48));
          fx.defOffset((catchX - D.x) * k, -Math.sin(k * PI) * 18, -dir * .25 * Math.sin(k * PI) * D.facing);
          if (Math.random() < .5) fx.emit({ x: D.x + D.offset.x, y: G - 4, vx: -dir * 200, vy: -60, life: .4, size: 4, color: '#6b4a30', glow: false });
        }
        // --- beat 5: LIFT (grab)  2.5
        if (t > 2.5 && !d.grab) {
          d.grab = 1; fx.pose('A', POSE_LIFT); fx.pose('D', 'lie');
          const c = fx.at('D', 'chest');
          fx.hit(.15, { x: c[0], y: c[1], color: '#ffb347', shake: 16 }); fx.sfx('hit'); fx.zoom = 1.2;
        }
        const top = [A.x - dir * 6, G - 315];
        if (t > 2.5 && t < 2.85) {
          const k = U.easeOut(U.ramp(t, 2.5, 2.8));
          const from = [catchX, G - 120];
          placeD(fx, U.lerp(from[0], top[0], k), U.lerp(from[1], top[1], k), U.lerp(0, -PI / 2, k));
        }
        // --- beat 6: SPIN overhead (2.85 - 3.55)
        if (t >= 2.85 && t < 3.55) {
          const k = U.easeInOut(U.ramp(t, 2.85, 3.55)), th = k * PI * 4;
          placeD(fx, top[0] + Math.sin(th) * 95 * dir, top[1] - 8 + Math.cos(th) * 14 - 6, -PI / 2 + th);
          fx.atkOffset(0, 0, Math.sin(th) * .06);
          if (Math.random() < .7) { const hp = hipOf(fx); fx.emit({ x: hp[0], y: hp[1], vx: U.rand(-80, 80), vy: U.rand(-80, 40), life: .35, size: 5, color: '#ff7a22' }); }
          if (!d.spinHit && t > 3.2) { d.spinHit = 1; const hp = hipOf(fx); fx.hit(.15, { x: hp[0], y: hp[1], color: '#ffd080', shake: 14 }); fx.flash('#ff8a30', .1, .3); fx.sfx('whoosh'); }
        }
        // --- beat 7: SLAM (3.55 - 3.82)
        d.slamX = A.x + dir * 175;
        if (t >= 3.55 && t < 3.82) {
          if (!d.slamPose) { d.slamPose = 1; fx.pose('A', POSE_SLAM); fx.atkOffset(0, 0, 0); fx.zoom = 1.28; }
          const k = U.ramp(t, 3.55, 3.82), ke = U.easeIn(k);
          placeD(fx, U.lerp(top[0], d.slamX, k), U.lerp(top[1], G - 30, ke) - Math.sin(k * PI) * 60, -PI / 2 + PI * 4 + 0);
        }
        if (t >= 3.82 && !d.slam) {
          d.slam = 1;
          placeD(fx, d.slamX, G - 30, -PI / 2);
          fx.hit(.35, { x: d.slamX, y: G - 40, color: '#ffb347', shake: 30 });
          fx.shake(30, .5); fx.flash('#ff6a1a', .16, .45); fx.sfx('boom');
          fx.burst(d.slamX, G - 10, 50, '#ffb347', 900, { g: 1600, size: 4.5 });
          fx.burst(d.slamX, G - 10, 20, '#2a1a14', 700, { g: 1600, glow: false, size: 6 });
          fx.emit({ x: d.slamX, y: G - 10, shape: 'ring', size: 40, life: .5, color: '#ffd080' });
          D.tint = 'sepia(.6) saturate(2) hue-rotate(-25deg) brightness(.85)';
        }
        if (t >= 3.82 && t < 4.12) placeD(fx, d.slamX, G - 30 + Math.sin(U.ramp(t, 3.82, 3.95) * PI) * -14, -PI / 2);
        // --- beat 8: molten crater shockwave launches the foe out (4.12)
        if (t >= 4.12 && !d.quake) {
          d.quake = 1; d.qHip = hipOf(fx);
          fx.hit(.25, { x: d.slamX, y: G - 30, color: '#ff9a40', shake: 26 });
          fx.shake(24, .6); fx.flash('#ffb347', .14, .3); fx.sfx('boom'); fx.zoom = 1.05;
          for (let i = 0; i < 26; i++) { const a = -PI * U.rand(.05, .95); fx.emit({ x: d.slamX + U.rand(-60, 60), y: G - 8, vx: Math.cos(a) * U.rand(300, 800), vy: Math.sin(a) * U.rand(500, 1100), life: U.rand(.6, 1), size: U.rand(3, 6), color: U.pick(['#ff7a22', '#ffb347', '#ffe0a0']), g: 1800 }); }
        }
        if (t >= 4.12 && t < 4.6) {
          // ride the blast back to where the foe started
          const k = U.ramp(t, 4.12, 4.55), ke = U.easeOut(k);
          // interpolate the offset itself so the last frame is offset 0 (lying at the foe's own spot)
          if (!d.qOff) d.qOff = [D.offset.x, D.offset.y];
          fx.defOffset(U.lerp(d.qOff[0], 0, ke), U.lerp(d.qOff[1], 0, ke) - Math.sin(k * PI) * 150, -PI / 2 - (1 - ke) * PI * 2);
        }
        if (t >= 4.6 && !d.landed) { d.landed = 1; fx.defOffset(0, 0, -PI / 2); fx.shake(10, .2); fx.burst(D.x, G - 10, 16, '#c08050', 380, { g: 900, glow: false }); }
        // --- beat 9: roar
        if (t > 4.5 && !d.roar) { d.roar = 1; fx.pose('A', POSE_FLEX); fx.zoom = 1.08; fx.shake(6, .4); }
        if (t > 4.5) A._dsHeat = .6 + .4 * Math.sin(t * 8);
      },
      drawBack(ctx, fx) {
        const d = fx.data, t = fx.t, A = fx.A, D = fx.D, dir = fx.dir, G = fx.GROUND;
        const mood = U.ramp(t, .05, .8);
        // blood-orange furnace sky
        ctx.save();
        let g = ctx.createLinearGradient(0, -100, 0, G + 40);
        g.addColorStop(0, `rgba(12,2,2,${.75 * mood})`); g.addColorStop(.55, `rgba(70,10,4,${.55 * mood})`); g.addColorStop(1, `rgba(190,55,10,${.55 * mood})`);
        ctx.fillStyle = g; ctx.fillRect(-300, -300, 1880, G + 340);
        g = ctx.createLinearGradient(0, G, 0, 800); g.addColorStop(0, `rgba(30,6,2,${.55 * mood})`); g.addColorStop(1, `rgba(5,0,0,${.75 * mood})`);
        ctx.fillStyle = g; ctx.fillRect(-300, G, 1880, 500);
        // smoke bands
        for (let i = 0; i < 5; i++) {
          const y = 90 + i * 70, x = ((t * 40 * (i % 2 ? 1 : -1) + i * 300) % 1600) - 200;
          ctx.fillStyle = `rgba(20,6,4,${.35 * mood})`; ctx.beginPath(); ctx.ellipse(x, y, 380, 26, 0, 0, PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(x + 800, y + 10, 300, 20, 0, 0, PI * 2); ctx.fill();
        }
        ctx.restore();
        U.glow(ctx, A.x, G - 150, 300 * mood, 'rgba(255,70,15,.45)');
        // forge sigil under the brute
        const sig = U.ramp(t, .1, .7) * (1 - U.ramp(t, 1.4, 1.9));
        if (sig > 0) {
          ctx.save(); ctx.translate(A.x, G + 6); ctx.scale(1, .22); ctx.globalAlpha = sig; ctx.globalCompositeOperation = 'lighter';
          U.ring(ctx, 0, 0, 170, '#ff6a1a', 8, .9); U.ring(ctx, 0, 0, 135, '#ffb347', 3, .8);
          ctx.strokeStyle = 'rgba(255,140,40,.8)'; ctx.lineWidth = 4;
          for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + t; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 135, Math.sin(a) * 135); ctx.lineTo(Math.cos(a + .5) * 170, Math.sin(a + .5) * 170); ctx.stroke(); }
          ctx.restore();
          // heat pillar rising from the sigil
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          const pg = ctx.createLinearGradient(A.x - 150, 0, A.x + 150, 0);
          pg.addColorStop(0, 'rgba(255,90,20,0)'); pg.addColorStop(.5, `rgba(255,110,30,${.28 * sig})`); pg.addColorStop(1, 'rgba(255,90,20,0)');
          ctx.fillStyle = pg; ctx.fillRect(A.x - 150, -200, 300, G + 200); ctx.restore();
        }
        // the fissure
        if (d.smash) {
          const k = U.ramp(t, 1.3, 1.5), heat = 1 - .6 * U.ramp(t, 2.2, 3.2) + .3 * U.ramp(t, 3.8, 3.9);
          const n = Math.max(1, Math.floor(d.crack.length * k));
          ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.strokeStyle = '#120604'; ctx.lineWidth = 9; ctx.beginPath(); d.crack.slice(0, n).forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = `rgba(255,90,20,${.6 * heat})`; ctx.lineWidth = 12; ctx.stroke();
          ctx.strokeStyle = `rgba(255,200,90,${heat})`; ctx.lineWidth = 3; ctx.stroke();
          d.branches.forEach(b => { if (b.k > k) return; ctx.beginPath(); b.pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.strokeStyle = `rgba(255,150,50,${.8 * heat})`; ctx.lineWidth = 2.5; ctx.stroke(); });
          ctx.restore();
        }
        // ground chains (back ones)
        drawChains(ctx, fx, -1);
        // molten crater
        if (d.slam) {
          const k = U.easeOut(U.ramp(t, 3.82, 4.0)), cool = 1 - .4 * U.ramp(t, 4.6, 5.4);
          ctx.save(); ctx.translate(d.slamX, G + 8);
          ctx.fillStyle = '#140604'; ctx.beginPath(); ctx.ellipse(0, 0, 150 * k, 30 * k, 0, 0, PI * 2); ctx.fill();
          const cg = ctx.createRadialGradient(0, 0, 5, 0, 0, 140 * k + 1);
          cg.addColorStop(0, `rgba(255,230,150,${cool})`); cg.addColorStop(.45, `rgba(255,110,25,${.9 * cool})`); cg.addColorStop(1, 'rgba(120,20,0,0)');
          ctx.scale(1, .2); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, 140 * k + 1, 0, PI * 2); ctx.fill();
          ctx.restore();
          // crater rim rocks
          ctx.save(); ctx.fillStyle = '#2a140c';
          for (let i = 0; i < 9; i++) { const a = PI + i / 8 * PI, x = d.slamX + Math.cos(a) * 150 * k, y = G + 8 + Math.sin(a) * 30 * k; ctx.beginPath(); ctx.moveTo(x - 14, y + 4); ctx.lineTo(x - 4, y - 14 - (i % 3) * 5); ctx.lineTo(x + 12, y + 4); ctx.closePath(); ctx.fill(); }
          ctx.restore();
        }
        // fire ring while spinning (back half)
        if (t > 2.85 && t < 3.7) spinRing(ctx, fx, false);
      },
      drawFront(ctx, fx) {
        const d = fx.data, t = fx.t, A = fx.A, D = fx.D, dir = fx.dir, G = fx.GROUND;
        drawChains(ctx, fx, 1);
        // the haul chain from his fists to the foe
        if (t > 1.88 && t < 2.62) {
          const h = fx.at('A', 'handF'), c = fx.at('D', 'chest');
          const k = U.ramp(t, 1.88, 1.98), slack = (1 - U.ramp(t, 1.95, 2.1)) * 50;
          const mid = [(h[0] + c[0]) / 2, (h[1] + c[1]) / 2 + slack];
          chain(ctx, chainCurve(h, mid, c, k), 1, 1 - U.ramp(t, 2.5, 2.62));
        }
        // bands around the bound foe until the lift
        if (t > 1.7 && t < 2.6) {
          const a = U.ramp(t, 1.7, 1.85) * (1 - U.ramp(t, 2.5, 2.6));
          const c = fx.at('D', 'chest'), hp = fx.at('D', 'hip');
          band(ctx, c[0], c[1] + 6, 40, 11, -.1, 1, a); band(ctx, U.lerp(c[0], hp[0], .6), U.lerp(c[1], hp[1], .6), 38, 10, .08, 1, a);
        }
        // binding aura while lifted / spun
        if (t > 2.5 && t < 4.1) {
          const hp = hipOf(fx);
          U.glow(ctx, hp[0], hp[1], 120, 'rgba(255,90,20,.45)');
          U.ring(ctx, hp[0], hp[1], 60 + 8 * Math.sin(t * 20), '#ff8a30', 4, .7);
        }
        if (t > 2.85 && t < 3.7) spinRing(ctx, fx, true);
        // slam & shockwave rings
        if (d.slam) {
          const k = U.ramp(t, 3.82, 4.4);
          ctx.save(); ctx.translate(d.slamX, G + 4); ctx.scale(1, .28);
          U.ring(ctx, 0, 0, 40 + k * 600, '#ffd080', 14 * (1 - k) + 1, 1 - k); ctx.restore();
        }
        if (d.quake) {
          const k = U.ramp(t, 4.12, 4.9);
          ctx.save(); ctx.translate(d.slamX, G + 4); ctx.scale(1, .3);
          U.ring(ctx, 0, 0, 60 + k * 900, '#ff7a22', 22 * (1 - k) + 1, 1 - k);
          U.ring(ctx, 0, 0, 30 + k * 600, '#ffe0a0', 8 * (1 - k) + 1, 1 - k); ctx.restore();
          // molten pillars erupting from the crater
          const pk = U.win(t, 4.12, 4.75);
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          for (let i = -3; i <= 3; i++) {
            const x = d.slamX + i * 42, hgt = (260 - Math.abs(i) * 50) * pk * (1 + .15 * Math.sin(t * 30 + i));
            const pg = ctx.createLinearGradient(0, G - hgt, 0, G);
            pg.addColorStop(0, 'rgba(255,60,10,0)'); pg.addColorStop(.35, `rgba(255,90,20,${.5 * pk})`); pg.addColorStop(.8, `rgba(255,150,40,${.7 * pk})`); pg.addColorStop(1, `rgba(255,210,120,${.8 * pk})`);
            const wob = Math.sin(t * 25 + i * 2) * 12;
            ctx.fillStyle = pg; ctx.beginPath(); ctx.moveTo(x - 26, G + 6); ctx.bezierCurveTo(x - 30, G - hgt * .4, x - 6 + wob, G - hgt * .7, x + wob, G - hgt); ctx.bezierCurveTo(x + 6 + wob, G - hgt * .7, x + 30, G - hgt * .4, x + 26, G + 6); ctx.fill();
          }
          ctx.restore();
        }
        // forge flash on the giant club as it is completed
        if (t > .2 && t < 1.35) {
          const h = fx.at('A', 'handF'), e = fx.at('A', 'elF'), ang = Math.atan2(h[1] - e[1], h[0] - e[0]);
          const L = 160 * (A._dsScale || 1) / 2.6;
          U.glow(ctx, h[0] + Math.cos(ang) * L, h[1] + Math.sin(ang) * L, 150 * U.win(t, .2, 1.35), 'rgba(255,120,30,.55)');
        }
        if (t > 4.5) {
          const k = U.ramp(t, 4.5, 4.9), hd = fx.at('A', 'head');
          U.glow(ctx, hd[0], hd[1], 180 * k, 'rgba(255,90,20,.35)');
        }
      },
      end(fx) { const A = fx.A; A._dsScale = 1; A._dsGlow = 0; A._dsHeat = 0; }
    }
  });

  function drawChains(ctx, fx, layer) {
    const d = fx.data, t = fx.t, G = fx.GROUND;
    if (t < 1.45 || t > 2.05) return;
    const alpha = 1 - U.ramp(t, 1.95, 2.05);
    d.anch.forEach((a, i) => {
      if ((i % 2 ? 1 : -1) !== layer) return;
      const k = U.easeOut(U.ramp(t, 1.45 + a.delay, 1.75 + a.delay));
      if (k <= 0) return;
      const to = fx.at('D', a.to);
      const end = [to[0] - a.side * 30, to[1] + (layer > 0 ? 6 : -4)];
      const ctrl = [a.x + a.side * 50, Math.min(a.y, end[1]) - 170];
      chain(ctx, chainCurve([a.x, a.y], ctrl, end, k), 1, alpha);
      // glowing breach in the ground
      U.glow(ctx, a.x, a.y, 40, 'rgba(255,120,30,.8)', alpha);
    });
  }
  function spinRing(ctx, fx, front) {
    const t = fx.t, A = fx.A, G = fx.GROUND;
    const a = U.win(t, 2.85, 3.7);
    const cx = A.x, cy = G - 318, rx = 120, ry = 26;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
    ctx.translate(cx, cy);
    [[16, 'rgba(255,80,20,.45)'], [5, 'rgba(255,190,90,.9)']].forEach(([w, c]) => {
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, front ? 0 : PI, front ? PI : PI * 2); ctx.stroke();
    });
    ctx.restore();
  }
})();
