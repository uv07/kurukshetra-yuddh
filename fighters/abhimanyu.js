/* Abhimanyu — Breaker of the Chakravyuha (Pandava) */
(function () {
'use strict';
const U = Game.util;
const P = (lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF) => ({ lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF });
const TAU = Math.PI * 2;

// finisher-only poses
const FP = {
  ready: P(-.1, -.22, -.4, .3, .5, .45, -1.1, -.5, 2.75, .15),
  dash: P(.5, .12, -1.0, .45, 1.15, 1.0, -.7, .6, 1.35, .15),
  slashA: P(.32, .08, -.55, .2, .75, .55, -.5, .9, 2.55, .2),
  slashB: P(.45, .12, -.6, .15, .8, .6, .3, 1.3, .85, .05),
  hop: P(-.2, -.15, .5, 1.4, .9, 1.6, -.6, .8, 1.9, .4),
  lift: P(-.1, -.3, -.35, .25, .4, .35, 2.95, .2, 2.95, -.2),
  hurl: P(.45, .12, -.7, .15, .85, .5, 1.75, .1, 1.6, .05),
  hero: P(-.04, -.22, -.25, .2, .45, .3, .55, 1.75, 3.0, .12)
};

// ---------- drawing helpers ----------
function drawSword(ctx, len, glow) {
  // grip + guard + slightly curved blade along +x
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#3a1f10'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(6, 0); ctx.stroke();
  ctx.fillStyle = '#ffcf4a'; ctx.beginPath(); ctx.arc(-12, 0, 4.5, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e0a92a'; ctx.beginPath(); ctx.moveTo(6, -10); ctx.quadraticCurveTo(11, 0, 6, 10); ctx.lineTo(10, 10); ctx.quadraticCurveTo(15, 0, 10, -10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1f9d6a'; ctx.beginPath(); ctx.arc(8.5, 0, 2.6, 0, TAU); ctx.fill();
  const g = ctx.createLinearGradient(0, -5, 0, 5); g.addColorStop(0, '#ffffff'); g.addColorStop(.5, '#cfd8e0'); g.addColorStop(1, '#7d8a96');
  ctx.fillStyle = g; ctx.strokeStyle = '#4b5560'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(12, -4); ctx.quadraticCurveTo(12 + len * .55, -7, 12 + len, -12); ctx.quadraticCurveTo(12 + len * .6, 3, 12, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(16, -1.5); ctx.quadraticCurveTo(12 + len * .55, -4, 10 + len, -10); ctx.stroke();
  if (glow) { U.glow(ctx, 12 + len * .6, -5, 45, 'rgba(255,200,90,.7)', glow); }
}

// chariot wheel: x,y centre, R radius, rot, heat 0..1 (fire)
function drawWheel(ctx, x, y, R, rot, heat, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y);
  if (heat > 0) {
    U.glow(ctx, 0, 0, R * 2.4, 'rgba(255,120,30,.75)', heat);
    U.glow(ctx, 0, 0, R * 1.3, 'rgba(255,230,140,.8)', heat * .8);
  }
  ctx.rotate(rot);
  // flames trailing the spin
  if (heat > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const n = 18;
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU, fl = R * (.35 + .25 * Math.sin(i * 7.3 + rot * 3)) * heat;
      ctx.save(); ctx.rotate(a);
      ctx.fillStyle = i % 2 ? 'rgba(255,140,40,.75)' : 'rgba(255,220,110,.8)';
      ctx.beginPath(); ctx.moveTo(R * .92, -R * .12); ctx.quadraticCurveTo(R + fl * .6, -R * .05, R + fl, -R * .32);
      ctx.quadraticCurveTo(R + fl * .3, R * .02, R * .92, R * .14); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  const wood = heat > .3 ? '#7a3412' : '#5a3418', woodL = heat > .3 ? '#c4581c' : '#8a5a2c';
  // rim
  ctx.lineWidth = R * .17; ctx.strokeStyle = '#2a1408'; ctx.beginPath(); ctx.arc(0, 0, R * .9, 0, TAU); ctx.stroke();
  ctx.lineWidth = R * .12; ctx.strokeStyle = woodL; ctx.beginPath(); ctx.arc(0, 0, R * .9, 0, TAU); ctx.stroke();
  ctx.lineWidth = R * .035; ctx.strokeStyle = '#ffd36b';
  ctx.beginPath(); ctx.arc(0, 0, R * .98, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, R * .8, 0, TAU); ctx.stroke();
  // rim studs
  ctx.fillStyle = '#ffe9a0';
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * R * .9, Math.sin(a) * R * .9, R * .035, 0, TAU); ctx.fill(); }
  // spokes
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU;
    ctx.save(); ctx.rotate(a);
    ctx.fillStyle = '#2a1408'; ctx.fillRect(R * .16, -R * .055, R * .66, R * .11);
    ctx.fillStyle = wood; ctx.fillRect(R * .17, -R * .035, R * .64, R * .07);
    ctx.fillStyle = '#ffd36b'; ctx.fillRect(R * .45, -R * .06, R * .05, R * .12);
    ctx.restore();
  }
  // hub
  ctx.fillStyle = '#2a1408'; ctx.beginPath(); ctx.arc(0, 0, R * .22, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e0a92a'; ctx.beginPath(); ctx.arc(0, 0, R * .17, 0, TAU); ctx.fill();
  ctx.fillStyle = '#1f9d6a'; ctx.beginPath(); ctx.arc(0, 0, R * .08, 0, TAU); ctx.fill();
  if (heat > 0) { // molten overlay
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= heat * .55;
    ctx.strokeStyle = '#ff9a3c'; ctx.lineWidth = R * .1; ctx.beginPath(); ctx.arc(0, 0, R * .9, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}

// one spectral soldier with a shield and spear at ground point (x,y)
function drawSoldier(ctx, x, y, sc, alpha, hot) {
  if (alpha <= .01) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.globalCompositeOperation = 'lighter';
  // body ghost
  ctx.fillStyle = hot ? 'rgba(255,200,120,.32)' : 'rgba(255,110,70,.28)';
  ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-11, -70); ctx.quadraticCurveTo(0, -80, 11, -70); ctx.lineTo(14, 0); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -86, 10, 0, TAU); ctx.fill();
  // helmet spike
  ctx.strokeStyle = 'rgba(255,210,140,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -96); ctx.lineTo(0, -106); ctx.stroke();
  // spear
  ctx.strokeStyle = 'rgba(255,190,110,.65)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(16, 2); ctx.lineTo(16, -130); ctx.stroke();
  ctx.fillStyle = 'rgba(255,240,200,.9)'; ctx.beginPath(); ctx.moveTo(16, -146); ctx.lineTo(21, -128); ctx.lineTo(11, -128); ctx.closePath(); ctx.fill();
  // shield
  ctx.fillStyle = hot ? 'rgba(255,190,90,.5)' : 'rgba(210,70,40,.38)';
  ctx.strokeStyle = hot ? '#fff1c9' : 'rgba(255,205,110,.95)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, -48, 25, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, -48, 17, 0, TAU); ctx.stroke();
  ctx.fillStyle = 'rgba(255,235,170,.95)'; ctx.beginPath(); ctx.arc(0, -48, 5, 0, TAU); ctx.fill();
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78; ctx.beginPath(); ctx.arc(Math.cos(a) * 11, -48 + Math.sin(a) * 11, 2, 0, TAU); ctx.fill(); }
  ctx.restore();
}

// ---------- Chakravyuha geometry ----------
const RINGS = [{ r: 400, n: 17, sp: .35 }, { r: 300, n: 14, sp: -.5 }, { r: 210, n: 11, sp: .7 }, { r: 125, n: 7, sp: -1.0 }];
const BREAK = [1.65, 2.2, 2.75];   // rings 0..2 shattered by the sword; ring 3 by the wheel
const T_IMPACT = 4.75;
const SQ = .17; // ground-plane ellipse squash

function ringAppear(t, i) { return U.easeOut(U.ramp(t, .2 + i * .22, .75 + i * .22)); }
function ringBreakT(i) { return i < 3 ? BREAK[i] : T_IMPACT; }

function drawRings(ctx, fx, front) {
  const d = fx.data, t = fx.t;
  const fade = 1 - U.ramp(t, 5.0, 5.7);
  for (let i = RINGS.length - 1; i >= 0; i--) {
    const R = RINGS[i], app = ringAppear(t, i), tb = ringBreakT(i);
    if (app <= 0 || t > tb + .02) continue;
    const near = U.ramp(t, tb - .25, tb); // glow hot as he approaches
    // ground ring glow
    if (!front) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = app * fade * .7;
      ctx.strokeStyle = near > 0 ? '#ffe08a' : '#ff7a3c'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(d.cx, d.cy, R.r, R.r * SQ, 0, 0, TAU); ctx.stroke();
      ctx.globalAlpha = app * fade * .25; ctx.lineWidth = 14; ctx.stroke(); ctx.restore();
    }
    const rot = t * R.sp + i;
    for (let k = 0; k < R.n; k++) {
      const a = rot + k / R.n * TAU, s = Math.sin(a);
      if ((s >= 0) !== front) continue;
      const x = d.cx + Math.cos(a) * R.r, y = d.cy + s * R.r * SQ;
      const rise = (1 - app) * 70;
      const sc = (.82 + .22 * s) * (1.12 - .06 * i);
      drawSoldier(ctx, x, y + rise, sc, app * fade * (front ? .5 : .55 + .4 * (1 + s)) * (.6 + .4 * Math.min(1, app * 2)), near > .5);
    }
  }
}

function drawSpiral(ctx, fx, k) {
  if (k <= 0) return;
  const d = fx.data, t = fx.t;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  // sky labyrinth spiral, behind everything
  ctx.translate(d.cx, d.cy - 250);
  ctx.rotate(-t * .4 * fx.dir);
  for (let arm = 0; arm < 3; arm++) {
    ctx.strokeStyle = `rgba(255,190,90,${.22 * k})`; ctx.lineWidth = 3;
    ctx.beginPath();
    for (let s = 0; s <= 90; s++) {
      const th = s * .12 + arm * TAU / 3, r = 14 * Math.exp(th * .17);
      const x = Math.cos(th) * r, y = Math.sin(th) * r * .55;
      s ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

Game.register({
  id: 'abhimanyu', name: 'Abhimanyu', title: 'Breaker of the Chakravyuha', side: 'pandava',
  weapon: 'Sword & Chariot Wheel',
  blurb: 'Son of Arjuna, who alone pierced Drona\'s wheel formation and fought on with a chariot wheel.',
  stats: { speed: 1.15, jump: 1.1, health: 0.9 },
  rig: {
    build: { height: 0.95, bulk: 0.9 },
    head: 'crown',
    colors: { skin: '#c98d5c', hair: '#1a100c', cloth: '#f39a1e', armour: '#14805a', trim: '#ffd24a', accent: '#0f6b4a', jewel: '#ff3d5a' },
    moustache: false, beard: false, tilak: '#ff5a1f', angryBrow: true, hairLong: true, sashColor: '#ffb43a',
    drawWeapon(ctx, f) {
      const glow = f.state === 'super' ? .6 + .4 * Math.sin((f.st || 0) * 14) : 0;
      drawSword(ctx, 78, glow);
    },
    decorate(ctx, J, f, layer) {
      const s = J.scale;
      if (layer === 'back') {
        // flowing emerald scarf from the shoulders
        const t = (f.st || 0) + (f.x || 0) * .01;
        const n = J.neck, w = Math.sin(t * 6) * 6;
        ctx.fillStyle = '#0f6b4a'; ctx.strokeStyle = '#08402c'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(n[0] - 4 * s, n[1] + 4 * s);
        ctx.quadraticCurveTo(n[0] - 40 * s, n[1] + 20 * s + w, n[0] - 62 * s, n[1] + 30 * s - w);
        ctx.lineTo(n[0] - 56 * s, n[1] + 44 * s - w);
        ctx.quadraticCurveTo(n[0] - 30 * s, n[1] + 34 * s + w, n[0] + 2 * s, n[1] + 14 * s);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(n[0] - 62 * s, n[1] + 30 * s - w); ctx.lineTo(n[0] - 56 * s, n[1] + 44 * s - w); ctx.stroke();
        if (f.state === 'super') U.glow(ctx, J.chest[0], J.chest[1], 110, 'rgba(255,170,60,.45)');
      } else {
        // armlet on back arm + saffron waist sash tails
        ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(J.elB[0], J.elB[1], 5 * s, 0, TAU); ctx.fill();
        const h = J.hip; ctx.fillStyle = '#ffb43a';
        ctx.beginPath(); ctx.moveTo(h[0] + 8 * s, h[1] - 4 * s); ctx.lineTo(h[0] + 14 * s, h[1] + 26 * s); ctx.lineTo(h[0] + 4 * s, h[1] + 24 * s); ctx.closePath(); ctx.fill();
      }
    }
  },
  poses: {
    special: P(.38, .06, -.6, .12, .8, .55, -.3, 1.2, 1.62, 0),
    windup: P(-.15, -.08, -.35, .3, .4, .4, .3, 1.3, -2.7, .35),
    super: FP.ready,
    victory: FP.hero
  },
  finisher: {
    name: 'Chakravyuha Bhed', weapon: 'Sword & Blazing Chariot Wheel', duration: 5.9,
    start(fx) {
      const d = fx.data;
      d.cx = fx.D.x; d.cy = fx.GROUND - 4; d.dist = Math.abs(fx.D.x - fx.A.x);
      d.broken = [false, false, false, false]; d.adv = 0; d.trail = [];
      fx.dim = .62; fx.zoom = 1.12; fx.pose('A', FP.ready);
    },
    update(fx, dt) {
      const d = fx.data, t = fx.t, dir = fx.dir, G = fx.GROUND;
      // --- summoning: soldiers rise, pillars of light ---
      for (let i = 0; i < 4; i++) {
        const key = 'app' + i;
        if (!d[key] && t > .2 + i * .22) {
          d[key] = 1; fx.sfx('whoosh'); fx.shake(4 + i, .15);
          for (let k = 0; k < 10; k++) {
            const a = Math.random() * TAU;
            fx.emit({ x: d.cx + Math.cos(a) * RINGS[i].r, y: d.cy + Math.sin(a) * RINGS[i].r * SQ, vx: 0, vy: -U.rand(120, 260), life: .7, size: 3, color: '#ffb36b', shape: 'streak' });
          }
        }
      }
      // rising embers around Abhimanyu during summon
      if (t < 1.4 && Math.random() < .6) {
        fx.emit({ x: fx.A.x + U.rand(-60, 60), y: G - U.rand(0, 40), vy: -U.rand(90, 200), vx: U.rand(-20, 20), life: 1, size: 3, color: U.pick(['#ffd24a', '#3cf0a0', '#ff9a3c']) });
      }
      // --- the breach: dash through rings 0..2 ---
      const advTo = i => d.dist - RINGS[i].r + 35;
      let adv = 0;
      if (t < BREAK[0] - .38) { adv = 0; if (t > .15) fx.pose('A', FP.ready); }
      for (let i = 0; i < 3; i++) {
        const tb = BREAK[i], prev = i ? advTo(i - 1) : 0;
        if (t >= tb - .38 && t < tb + .17) {
          const k = U.easeIn(U.ramp(t, tb - .38, tb));
          adv = U.lerp(prev, advTo(i), k);
          fx.pose('A', t < tb - .06 ? FP.dash : (i % 2 ? FP.slashB : FP.slashA));
        } else if (t >= tb + .17 && (i === 2 || t < BREAK[i + 1] - .38)) adv = advTo(i);
        if (!d.broken[i] && t >= tb) {
          d.broken[i] = true;
          const R = RINGS[i], bx = d.cx - dir * R.r, by = G - 95;
          fx.hit(.15, { x: bx, y: by, color: '#ffe08a', shake: 14 + i * 4 });
          fx.flash(i === 2 ? '#fff6dc' : '#ffcf7a', .14, .45 + i * .1); fx.sfx('boom');
          fx.zoom = 1.16 + i * .04;
          // shatter all shields of this ring
          const rot = t * R.sp + i;
          for (let k = 0; k < R.n; k++) {
            const a = rot + k / R.n * TAU, x = d.cx + Math.cos(a) * R.r, y = d.cy + Math.sin(a) * R.r * SQ - 45;
            for (let m = 0; m < 3; m++) fx.emit({ x, y, vx: Math.cos(a) * U.rand(150, 380) + U.rand(-80, 80), vy: -U.rand(150, 460), g: 1100, drag: .5, life: .9, size: U.rand(5, 10), color: U.pick(['#ffcf7a', '#ff7a4c', '#fff1c9']), shape: 'petal', rot: U.rand(0, 6), vr: U.rand(-14, 14) });
          }
          fx.emit({ x: bx, y: by, shape: 'ring', size: 26, life: .4, color: '#fff3c4' });
          fx.burst(bx, by, 16, '#ffd24a', 600, { shape: 'streak', size: 3 });
          if (i === 2) { // his sword breaks against the third ring
            fx.A.hideWeapon = true;
            const [hx, hy] = fx.at('A', 'handF');
            for (let m = 0; m < 10; m++) fx.emit({ x: hx + dir * 30, y: hy, vx: dir * U.rand(-50, 250), vy: -U.rand(100, 400), g: 1300, life: 1, size: U.rand(3, 7), color: '#e8f0f8', shape: 'petal', rot: U.rand(0, 6), vr: U.rand(-20, 20), glow: false });
          }
        }
        // speed streaks while dashing
        if (t >= tb - .38 && t < tb && Math.random() < .9) fx.emit({ x: fx.A.x + dir * adv - dir * U.rand(0, 60), y: G - U.rand(40, 220), vx: -dir * U.rand(500, 900), vy: 0, life: .25, size: 3, color: '#ffe6a8', shape: 'streak' });
      }
      // --- hop back and summon the wheel ---
      const a2 = advTo(2);
      if (t >= 2.95) {
        const k = U.easeOut(U.ramp(t, 2.95, 3.35));
        adv = a2 - 70 * k;
        const yy = -Math.sin(k * Math.PI) * 50;
        fx.atkOffset(dir * adv, yy, 0);
        fx.pose('A', t < 3.3 ? FP.hop : t < 4.3 ? FP.lift : t < 5.05 ? FP.hurl : FP.hero);
      } else fx.atkOffset(dir * adv, t > BREAK[0] - .38 && t < BREAK[2] ? -Math.abs(Math.sin((t - 1.27) * 9)) * 8 : 0, 0);
      d.adv = adv;
      if (t > 2.95 && t < 3.6) fx.zoom = 1.18;
      if (t >= 3.3 && !d.wheelUp) { d.wheelUp = 1; fx.sfx('super'); fx.flash('#ff9a3c', .2, .35); }
      if (t > 3.6 && t < 4.3) { fx.shake(3 + 6 * U.ramp(t, 3.6, 4.3), .05); fx.zoom = 1.24; }
      // fire motes rising to the wheel
      if (t > 3.3 && t < 4.35 && d.wheelPos && Math.random() < .85) {
        const [wx, wy] = d.wheelPos;
        fx.emit({ x: wx + U.rand(-90, 90), y: wy + U.rand(-90, 90), vx: U.rand(-40, 40), vy: -U.rand(100, 260), life: .6, size: U.rand(3, 6), color: U.pick(['#ffcf4a', '#ff7a1c', '#fff1c9']) });
      }
      // --- hurl ---
      if (t >= 4.3 && !d.thrown) { d.thrown = 1; d.p0 = d.wheelPos ? d.wheelPos.slice() : [fx.A.x, G - 330]; fx.sfx('whoosh'); fx.zoom = 1.3; }
      if (d.thrown && t < T_IMPACT) {
        const k = Math.pow(U.ramp(t, 4.3, T_IMPACT), 1.25);
        const tx = fx.D.x, ty = G - 140;
        d.wheelFly = [U.lerp(d.p0[0], tx, k), U.lerp(d.p0[1], ty, k) - Math.sin(k * Math.PI) * 60];
        d.trail.push(d.wheelFly.slice()); if (d.trail.length > 14) d.trail.shift();
        if (Math.random() < .9) fx.emit({ x: d.wheelFly[0], y: d.wheelFly[1], vx: -dir * U.rand(60, 200), vy: U.rand(-120, 40), life: .5, size: U.rand(4, 8), color: U.pick(['#ffcf4a', '#ff7a1c']) });
      }
      // --- impact ---
      if (t >= T_IMPACT && !d.impact) {
        d.impact = 1; d.broken[3] = true;
        fx.hit(.55, { x: fx.D.x, y: G - 140, color: '#ffcf4a', shake: 34 });
        fx.flash('#fff1c9', .35, .9); fx.sfx('boom'); fx.zoom = 1.36;
        fx.burst(fx.D.x, G - 140, 50, '#ff9a3c', 900, { g: 400 });
        fx.burst(fx.D.x, G - 140, 30, '#fff1c9', 600, { shape: 'streak', size: 4 });
        const R = RINGS[3], rot = t * R.sp + 3;
        for (let k = 0; k < R.n; k++) {
          const a = rot + k / R.n * TAU;
          for (let m = 0; m < 3; m++) fx.emit({ x: d.cx + Math.cos(a) * R.r, y: d.cy + Math.sin(a) * R.r * SQ - 45, vx: Math.cos(a) * U.rand(200, 500), vy: -U.rand(200, 560), g: 1100, life: 1, size: U.rand(5, 10), color: U.pick(['#ffcf7a', '#fff1c9']), shape: 'petal', rot: U.rand(0, 6), vr: U.rand(-14, 14) });
        }
        for (let k = 0; k < 24; k++) fx.emit({ x: fx.D.x + U.rand(-60, 60), y: G - 4, vx: U.rand(-420, 420), vy: -U.rand(30, 160), drag: 2.5, life: 1.3, size: U.rand(14, 26), color: 'rgba(150,100,70,.5)', glow: false });
      }
      if (d.impact) {
        const k = U.ramp(t, T_IMPACT, T_IMPACT + .6);
        fx.defOffset(dir * 120 * U.easeOut(k), -Math.sin(Math.min(1, k * 1.2) * Math.PI) * 110, -dir * 0 + (-Math.PI / 2.4) * U.easeOut(k));
        fx.D.tint = t < T_IMPACT + .25 ? 'sepia(1) saturate(4) brightness(1.6)' : null;
        if (t > 5.05) fx.zoom = 1.1;
      }
    },
    drawBack(ctx, fx) {
      const d = fx.data, t = fx.t, G = fx.GROUND, dir = fx.dir;
      const mood = U.ramp(t, 0, 1.0) * (1 - U.ramp(t, 5.2, 5.9));
      // dusk-crimson sky with emerald/saffron bands
      ctx.save();
      let g = ctx.createLinearGradient(0, -100, 0, G);
      g.addColorStop(0, `rgba(40,6,40,${.75 * mood})`); g.addColorStop(.55, `rgba(120,20,30,${.35 * mood})`); g.addColorStop(1, `rgba(255,120,40,${.18 * mood})`);
      ctx.fillStyle = g; ctx.fillRect(-200, -200, fx.W + 400, G + 200);
      ctx.restore();
      drawSpiral(ctx, fx, mood);
      // giant ghostly wheel-formation glyph in the sky (the vyuha seen from above)
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .18 * mood * (1 - U.ramp(t, T_IMPACT, T_IMPACT + .3) * .6);
      ctx.translate(d.cx, d.cy - 250); ctx.rotate(t * .25 * fx.dir); ctx.strokeStyle = '#ffb36b'; ctx.lineWidth = 2;
      for (let r = 60; r <= 300; r += 60) { ctx.beginPath(); ctx.ellipse(0, 0, r, r * .55, 0, 0, TAU); ctx.stroke(); }
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 60, Math.sin(a) * 33); ctx.lineTo(Math.cos(a) * 300, Math.sin(a) * 165); ctx.stroke(); }
      ctx.restore();
      // heroic aura behind Abhimanyu
      const ax = fx.A.x + dir * d.adv;
      const aur = U.ramp(t, .1, .8) * (1 - U.ramp(t, 5.4, 5.9));
      U.glow(ctx, ax, G - 150, 170 + 20 * Math.sin(t * 9), 'rgba(60,240,160,.35)', aur);
      U.glow(ctx, ax, G - 150, 110, 'rgba(255,190,70,.5)', aur);
      // the wheel rising out of the battlefield behind him (before it reaches his hands)
      if (t > 3.05 && t < 3.6) {
        const k = U.easeOut(U.ramp(t, 3.05, 3.6));
        const [hx, hy] = wheelHold(fx);
        const sx = ax - dir * 120, sy = G + 40;
        const x = U.lerp(sx, hx, k), y = U.lerp(sy, hy, k);
        U.glow(ctx, sx, G, 140 * (1 - k), 'rgba(255,140,40,.8)');
        drawWheel(ctx, x, y, 96 * (.6 + .4 * k), t * 6 * dir, .3 + .3 * k, U.ramp(t, 3.05, 3.2));
        d.wheelPos = [hx, hy];
      }
      // god-rays behind the overhead wheel
      if (t > 3.5 && t < 4.4) {
        const [hx, hy] = wheelHold(fx), k = U.win(t, 3.5, 4.45);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(hx, hy); ctx.rotate(t * .8);
        for (let i = 0; i < 16; i++) {
          ctx.rotate(TAU / 16); ctx.fillStyle = `rgba(255,${170 + (i % 2) * 60},80,${.16 * k})`;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(620, -28); ctx.lineTo(620, 28); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }
      drawRings(ctx, fx, false);
    },
    drawFront(ctx, fx) {
      const d = fx.data, t = fx.t, G = fx.GROUND, dir = fx.dir;
      drawRings(ctx, fx, true);
      // shockwave of each shattered ring
      for (let i = 0; i < 4; i++) {
        const tb = ringBreakT(i), k = U.ramp(t, tb, tb + .45);
        if (k <= 0 || k >= 1) continue;
        const r = RINGS[i].r * (1 + .35 * U.easeOut(k));
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k;
        ctx.strokeStyle = '#fff1c9'; ctx.lineWidth = 10 * (1 - k) + 2;
        ctx.beginPath(); ctx.ellipse(d.cx, d.cy, r, r * SQ, 0, 0, TAU); ctx.stroke(); ctx.restore();
      }
      // slash arcs at each ring break
      for (let i = 0; i < 3; i++) {
        const k = U.ramp(t, BREAK[i] - .05, BREAK[i] + .22);
        if (k <= 0 || k >= 1) continue;
        const R = RINGS[i], x = d.cx - dir * R.r, y = G - 110;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k;
        ctx.translate(x, y); ctx.scale(dir, 1); ctx.rotate(i % 2 ? .5 : -.6);
        ctx.strokeStyle = '#fff6dc'; ctx.lineWidth = 10 * (1 - k) + 2;
        ctx.beginPath(); ctx.arc(-30, 0, 110 + 40 * k, -1.2, 1.2); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,170,60,.7)'; ctx.lineWidth = 26 * (1 - k);
        ctx.beginPath(); ctx.arc(-40, 0, 100 + 40 * k, -1.0, 1.0); ctx.stroke();
        ctx.restore();
      }
      // wheel held overhead, igniting
      if (t >= 3.6 && t < 4.3) {
        const [hx, hy] = wheelHold(fx);
        d.wheelPos = [hx, hy];
        const heat = U.easeOut(U.ramp(t, 3.6, 4.15));
        drawWheel(ctx, hx, hy, 96, t * (4 + 18 * heat) * dir, .6 + .4 * heat);
      }
      // flying fiery disc
      if (d.thrown && t < T_IMPACT && d.wheelFly) {
        d.trail.forEach((p, i) => U.glow(ctx, p[0], p[1], 40 + i * 5, 'rgba(255,120,30,.5)', i / d.trail.length));
        drawWheel(ctx, d.wheelFly[0], d.wheelFly[1], 92, t * 34 * dir, 1);
      }
      // impact: fiery shock rings + pillar
      if (d.impact) {
        const k = U.ramp(t, T_IMPACT, T_IMPACT + .7), x = fx.D.x;
        U.ring(ctx, x, G - 140, 40 + 420 * U.easeOut(k), '#fff1c9', 12 * (1 - k) + 1, 1 - k);
        U.ring(ctx, x, G - 140, 20 + 260 * U.easeOut(k), '#ff9a3c', 20 * (1 - k) + 1, 1 - k);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - k) * .8;
        ctx.strokeStyle = '#ffcf7a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(x, G - 4, 60 + 520 * U.easeOut(k), (60 + 520 * U.easeOut(k)) * SQ, 0, 0, TAU); ctx.stroke();
        const pw = 120 * (1 - k); const pg = ctx.createLinearGradient(x - pw, 0, x + pw, 0);
        pg.addColorStop(0, 'rgba(255,150,40,0)'); pg.addColorStop(.5, 'rgba(255,235,170,.9)'); pg.addColorStop(1, 'rgba(255,150,40,0)');
        ctx.fillStyle = pg; ctx.fillRect(x - pw, -200, pw * 2, G + 200);
        ctx.restore();
        U.glow(ctx, x, G - 140, 260 * (1 - k) + 40, 'rgba(255,200,90,.9)', 1 - k * .7);
        // the spent wheel, embedded and smouldering by the fallen foe
        const wk = U.ramp(t, T_IMPACT + .1, T_IMPACT + .6);
        if (wk > 0) {
          const wx = x + dir * 40 + dir * 60 * U.easeOut(wk), wy = U.lerp(G - 140, G - 62, U.easeIn(wk));
          ctx.save(); ctx.translate(wx, wy); ctx.scale(.35, 1); drawWheel(ctx, 0, 0, 70, .2, .45 * (1 - U.ramp(t, 5.3, 5.9))); ctx.restore();
        }
      }
      // closing gleam on the hero
      if (t > 5.1) {
        const [hx, hy] = fx.at('A', 'handF');
        U.glow(ctx, hx, hy - 20, 90, 'rgba(255,230,150,.7)', U.win(t, 5.1, 5.9));
      }
    },
    end(fx) { fx.A.hideWeapon = false; }
  }
});

// wheel centre while held overhead: above the midpoint of both hands
function wheelHold(fx) {
  const a = fx.at('A', 'handF'), b = fx.at('A', 'handB');
  return [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 52];
}
})();
