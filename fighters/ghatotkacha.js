/* Ghatotkacha — The Giant of Illusions (son of Bhima and Hidimbi). Pandava side. */
(function () {
  const U = Game.util, SC = Game.SC, TAU = Math.PI * 2;

  // ---------- the spiked wooden club, drawn along +x from butt (0) to tip (L) ----------
  function clubR(x, L) { // radius profile
    const k = x / L, hw = L * .034, hr = L * .125;
    if (k < .34) return hw;
    if (k < .8) return U.lerp(hw * 1.25, hr, U.easeOut((k - .34) / .46));
    return U.lerp(hr, hr * .55, Math.pow((k - .8) / .2, 1.6));
  }
  function drawClub(ctx, L, o = {}) {
    const dark = o.dark, hw = L * .034;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (o.glow) U.glow(ctx, L * .68, 0, L * .42, o.glow, o.glowA || .8);
    // spikes (under the outline so bases tuck in)
    const ironC = dark ? '#1c3326' : '#d9d2b8', ironD = dark ? '#09140e' : '#5d5646';
    ctx.fillStyle = ironC; ctx.strokeStyle = ironD; ctx.lineWidth = Math.max(1, L * .006);
    const spikeAt = [.44, .53, .62, .71, .8, .89];
    spikeAt.forEach((k, i) => {
      const x = k * L, r = clubR(x, L), sl = L * (.06 + .02 * (i % 2));
      [-1, 1].forEach(sg => {
        const off = (i % 2 ? .015 : 0) * L;
        ctx.beginPath(); ctx.moveTo(x - L * .022 + off, sg * r * .8); ctx.lineTo(x + off + L * .008, sg * (r + sl)); ctx.lineTo(x + L * .022 + off, sg * r * .8); ctx.closePath(); ctx.fill(); ctx.stroke();
      });
    });
    // tip spike
    ctx.beginPath(); ctx.moveTo(L * .97, -L * .03); ctx.lineTo(L * 1.08, 0); ctx.lineTo(L * .97, L * .03); ctx.closePath(); ctx.fill(); ctx.stroke();
    // body (handle + head) as a sampled silhouette
    const g = ctx.createLinearGradient(0, -L * .14, 0, L * .14);
    if (dark) { g.addColorStop(0, '#2a4a36'); g.addColorStop(.45, '#0f2117'); g.addColorStop(1, '#050b07'); }
    else { g.addColorStop(0, '#a3713e'); g.addColorStop(.4, '#7a4c24'); g.addColorStop(1, '#3b220e'); }
    ctx.fillStyle = g; ctx.strokeStyle = dark ? '#030805' : '#2a1608'; ctx.lineWidth = Math.max(1.5, L * .012);
    ctx.beginPath(); ctx.moveTo(0, -hw);
    for (let i = 1; i <= 24; i++) { const x = L * i / 24; ctx.lineTo(x, -clubR(x, L)); }
    ctx.quadraticCurveTo(L * 1.01, 0, L, clubR(L, L));
    for (let i = 24; i >= 0; i--) { const x = L * i / 24; ctx.lineTo(x, clubR(x, L)); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // wood grain
    ctx.strokeStyle = dark ? 'rgba(80,200,130,.18)' : 'rgba(40,20,6,.45)'; ctx.lineWidth = Math.max(.8, L * .005);
    for (let j = -1; j <= 1; j++) { ctx.beginPath(); ctx.moveTo(L * .38, j * hw * .6); ctx.quadraticCurveTo(L * .65, j * L * .07, L * .95, j * L * .04); ctx.stroke(); }
    // iron bands
    ctx.strokeStyle = dark ? '#2f6b4a' : '#b9a66a'; ctx.lineWidth = Math.max(2, L * .022);
    [.4, .58, .76, .92].forEach(k => { const x = k * L, r = clubR(x, L); ctx.beginPath(); ctx.moveTo(x, -r * .96); ctx.quadraticCurveTo(x + L * .015, 0, x, r * .96); ctx.stroke(); });
    // grip wrap
    ctx.strokeStyle = dark ? '#1f3a2a' : '#c9a25c'; ctx.lineWidth = Math.max(1, L * .01);
    for (let x = L * .05; x < L * .3; x += L * .035) { ctx.beginPath(); ctx.moveTo(x, -hw); ctx.lineTo(x + L * .02, hw); ctx.stroke(); }
    // pommel with a bone tusk tassel
    ctx.fillStyle = dark ? '#2a5a40' : '#c08a3a'; ctx.beginPath(); ctx.arc(0, 0, hw * 1.5, 0, TAU); ctx.fill();
    if (!dark) {
      ctx.fillStyle = '#efe6cc'; ctx.strokeStyle = '#8c7f5c'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-hw, hw * .5); ctx.quadraticCurveTo(-hw * 3, hw * 3, -hw * 1.2, hw * 5.5); ctx.quadraticCurveTo(-hw * 1.5, hw * 3, -hw * .2, hw * 1.2); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if (o.rim) { // magical rim light
      ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = o.rim; ctx.lineWidth = Math.max(2, L * .012);
      ctx.beginPath(); for (let i = 6; i <= 24; i++) { const x = L * i / 24; i === 6 ? ctx.moveTo(x, -clubR(x, L)) : ctx.lineTo(x, -clubR(x, L)); } ctx.stroke();
    }
    ctx.restore();
  }

  const SKIN = { skin: '#5a3722', hair: '#140c07', cloth: '#9aa557', armour: '#8a5c26', trim: '#c4913f', accent: '#2f6a3a', jewel: '#7dffa0' };
  const SHADOW = { skin: '#1d1233', hair: '#08050f', cloth: '#4a3a72', armour: '#352458', trim: '#3f8f62', accent: '#2c6b4a', jewel: '#b6ff9a' };

  function headLocal(J, x, y) { // head-local point -> fighter-local
    const a = J.headAng, c = Math.cos(a), s = Math.sin(a);
    return [J.head[0] + x * c - y * s, J.head[1] + x * s + y * c];
  }

  const rig = {
    build: { height: 1.15, bulk: 1.4 }, head: 'jata',
    colors: SKIN, moustache: true, beard: true, angryBrow: true, hairLong: true, tilak: false, eyeColor: '#3a1200',
    drawWeapon(ctx, f) {
      ctx.save(); ctx.translate(-20, 0); ctx.rotate(-.08);
      drawClub(ctx, 132, f.shadow ? { dark: true, rim: 'rgba(140,255,170,.5)' } : (f.state === 'super' ? { rim: 'rgba(140,255,170,.55)', glow: 'rgba(110,255,150,.35)', glowA: .7 } : {}));
      ctx.restore();
    },
    drawWeaponBack(ctx, f) { // bone bracelet on the back wrist
      ctx.fillStyle = f.shadow ? '#2f6b4a' : '#e8dfc4'; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.ellipse(-4, i * 5, 3, 2.2, 0, 0, TAU); ctx.fill(); }
    },
    decorate(ctx, J, f, layer) {
      const s = J.scale, r = J.L.head, dark = !!f.shadow;
      if (layer === 'back') {
        if (f.state === 'super' && !dark) U.glow(ctx, J.chest[0], J.chest[1], 150, 'rgba(90,255,140,.35)');
        // wild jata: a mane of thick matted locks flowing back from the crown
        ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate(J.headAng);
        ctx.fillStyle = dark ? SHADOW.hair : SKIN.hair; ctx.strokeStyle = dark ? '#2c6b4a' : '#3a2416'; ctx.lineWidth = 1.2;
        const locks = [[-1.7, -.9, 2.1], [-1.2, -1.9, 1.9], [-2.1, .1, 2.0], [-1.9, 1.2, 1.7], [-.4, -2.2, 1.4], [-1.4, 2.0, 1.4]];
        locks.forEach(([ex, ey, w], i) => {
          const sway = Math.sin((f.st || 0) * 3 + i) * 1.5;
          ctx.beginPath(); ctx.moveTo(-r * .2, -r * .6); ctx.quadraticCurveTo(r * (ex * .5), r * (ey * .5 - .4) + sway, r * ex + sway, r * ey);
          ctx.quadraticCurveTo(r * (ex * .5) - 1, r * (ey * .5 + .1), -r * .4, r * .2 + w * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
        });
        // big top bun of the jata, bound with bone
        ctx.beginPath(); ctx.ellipse(-4 * s, -r * 1.15, r * .75, r * .62, -.3, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.restore();
        // hide cape over the back shoulder
        ctx.fillStyle = dark ? '#1a1030' : '#5b4524'; ctx.strokeStyle = dark ? '#2c6b4a' : '#2f2210'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(J.neck[0] - 4, J.neck[1] + 4); ctx.quadraticCurveTo(J.shB[0] - 30 * s, J.chest[1], J.hip[0] - 26 * s, J.hip[1] + 10 * s);
        ctx.lineTo(J.hip[0] - 10 * s, J.hip[1] - 4); ctx.closePath(); ctx.fill(); ctx.stroke();
        return;
      }
      // front: bone headband + tusk fangs on the face
      const band = headLocal(J, -2 * s, -r * .82);
      ctx.save(); ctx.translate(band[0], band[1]); ctx.rotate(J.headAng);
      ctx.fillStyle = dark ? '#2f6b4a' : '#eee5c8';
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(i * 4.2 * s, 0, 2.2 * s, 3 * s, 0, 0, TAU); ctx.fill(); }
      ctx.restore();
      const fang = headLocal(J, r * .62, 6.5 * s);
      ctx.save(); ctx.translate(fang[0], fang[1]); ctx.rotate(J.headAng);
      ctx.fillStyle = dark ? '#b6ff9a' : '#f6efd8'; ctx.beginPath(); ctx.moveTo(-1.5 * s, 0); ctx.quadraticCurveTo(0, -6 * s, 2.5 * s, -7 * s); ctx.lineTo(1.5 * s, 0); ctx.fill();
      ctx.restore();
      if (dark) { // glowing eyes on shadow forms
        const e = headLocal(J, r * .5, -2 * s);
        U.glow(ctx, e[0], e[1], 14 * s, 'rgba(190,255,120,.95)'); ctx.fillStyle = '#eaffd0'; ctx.beginPath(); ctx.ellipse(e[0], e[1], 3.2 * s, 1.8 * s, J.headAng, 0, TAU); ctx.fill();
      }
      // tusk necklace (torso frame)
      ctx.save(); ctx.translate(J.hip[0], J.hip[1]); ctx.rotate(J.lean);
      const T = J.L.torso;
      ctx.strokeStyle = dark ? '#2f6b4a' : '#6b4a22'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(2 * s, -T + 4 * s, 15 * s, .35, Math.PI - .35); ctx.stroke();
      ctx.fillStyle = dark ? '#2f6b4a' : '#f1e8cc'; ctx.strokeStyle = dark ? '#0b1a12' : '#8c7f5c'; ctx.lineWidth = 1;
      for (let i = 0; i < 7; i++) {
        const a = .5 + i * (Math.PI - 1) / 6, x = 2 * s + Math.cos(a) * 15 * s, y = -T + 4 * s + Math.sin(a) * 15 * s, l = (i === 3 ? 13 : 9) * s;
        ctx.save(); ctx.translate(x, y); ctx.rotate(a - Math.PI / 2);
        ctx.beginPath(); ctx.moveTo(-2.4 * s, 0); ctx.quadraticCurveTo(-2 * s, l * .7, 2 * s, l); ctx.quadraticCurveTo(1 * s, l * .5, 2.4 * s, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      }
      ctx.restore();
      // bone armlet on the front upper arm
      ctx.fillStyle = dark ? '#2f6b4a' : '#eee5c8';
      const m = [U.lerp(J.shF[0], J.elF[0], .45), U.lerp(J.shF[1], J.elF[1], .45)];
      ctx.beginPath(); ctx.ellipse(m[0], m[1], 9 * s, 4 * s, Math.atan2(J.elF[1] - J.shF[1], J.elF[0] - J.shF[0]) + Math.PI / 2, 0, TAU); ctx.fill();
    }
  };

  const shadowDef = { rig: Object.assign({}, rig, { colors: SHADOW, eyeColor: '#d8ff9a', moustache: '#08050f', beard: '#08050f' }) };
  const P = (lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF) => ({ lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF });
  const POSE = {
    raise: P(-.1, -.3, -.4, .25, .45, .3, 2.6, .3, 2.9, .2),      // both arms raised to the sky
    hold: P(-.05, -.15, -.35, .25, .4, .3, .2, 1.2, 2.75, .35),     // club held overhead
    wind: P(-.22, -.1, -.4, .25, .5, .4, 2.5, .6, 3.5, .3),         // giant: club far back over head
    smash: P(.5, .25, -.55, .2, .75, .55, 1.1, .35, 1.25, .1),      // giant: crashing down
    lunge: P(.35, .1, -.6, .15, .8, .5, .3, 1.4, 1.5, .1),
    vict: P(-.05, -.2, -.35, .25, .4, .3, .6, 1.7, 3.0, .15)
  };

  // a shadow form drawn at world (x, ground) with a given world scale
  function drawForm(ctx, fx, x, y, scale, facing, pose, alpha, t, hideWeapon) {
    const J = Game.solveRig(pose, rig.build);
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.scale(facing * scale, scale);
    U.glow(ctx, J.chest[0], J.chest[1], 110, 'rgba(110,60,200,.45)');
    U.glow(ctx, J.head[0], J.head[1], 50, 'rgba(120,255,150,.25)');
    Game.drawHumanoid(ctx, { state: 'idle', st: t, shadow: true, hideWeapon: !!hideWeapon }, shadowDef, J);
    ctx.restore();
    return J;
  }

  const T_LAND = 1.25, T_FADE = 1.45, HITS = [2.15, 2.5, 2.85], T_RISE = 3.0, T_WIND = 3.85, T_SMASH = 4.4, DUR = 6.0;
  const G = 1.85; // giant world scale (normal = 1.3)

  Game.register({
    id: 'ghatotkacha', name: 'Ghatotkacha', title: 'The Giant of Illusions', side: 'pandava',
    weapon: 'Spiked club & maya', blurb: 'Son of Bhima and Hidimbi — a rakshasa prince whose illusions darken the sky.',
    stats: { speed: .85, jump: .9, health: 1.2 },
    rig,
    poses: {
      windup: P(-.2, -.1, -.35, .25, .4, .35, .4, 1.2, 3.3, .3),
      special: P(.4, .15, -.5, .15, .7, .45, .2, 1.5, 1.45, .1),
      victory: POSE.vict,
      super: POSE.raise
    },
    finisher: {
      name: 'Maya Vistar', weapon: 'Spiked club & maya (illusion)', duration: DUR,
      start(fx) {
        const d = fx.data;
        fx.dim = .62; fx.zoom = 1.04; fx.pose('A', POSE.raise); fx.A.hideWeapon = true;
        d.ax = fx.A.x; d.acc = 0;
        d.stars = []; for (let i = 0; i < 70; i++) d.stars.push([Math.random() * 1400 - 60, 40 + Math.random() * 360, Math.random() * 1.8 + .5, Math.random() * TAU]);
        d.fog = []; for (let i = 0; i < 9; i++) d.fog.push([Math.random() * 1400 - 60, 300 + Math.random() * 320, 160 + Math.random() * 180, Math.random() * TAU, i % 2]);
        d.copies = []; for (let i = 0; i < 5; i++) d.copies.push({ a: i / 5 * TAU });
        d.hitDone = [0, 0, 0];
        fx.sfx('super');
      },
      update(fx, dt) {
        const d = fx.data, t = fx.t, dir = fx.dir, A = fx.A, D = fx.D;
        // ---- beat 1: night falls, the club rises from maya runes and drops into his hand
        d.acc += dt;
        if (t < T_FADE && d.acc > .03) {
          d.acc = 0;
          fx.emit({ x: A.x + U.rand(-110, 110), y: fx.GROUND - U.rand(0, 20), vx: U.rand(-20, 20), vy: U.rand(-260, -120), life: U.rand(.6, 1.1), size: U.rand(2, 5), color: Math.random() < .5 ? '#8dffb0' : '#c69cff', drag: .5 });
        }
        if (t > .25 && !d.s1) { d.s1 = 1; fx.sfx('whoosh'); fx.shake(4, .8); }
        if (t > T_LAND && !d.land) {
          d.land = 1; A.hideWeapon = false; fx.pose('A', POSE.hold); fx.flash('#b8ffcf', .15, .18); fx.shake(12, .25); fx.sfx('boom');
          const h = fx.at('A', 'handF'); fx.burst(h[0], h[1], 24, '#9dffb8', 420);
        }
        // ---- beat 2: he dissolves into shadow
        if (t > T_LAND + .05 && t < T_FADE + .2) { const k = U.ramp(t, T_LAND + .05, T_FADE + .15); A.tint = `brightness(${(1 - k * .85).toFixed(2)}) saturate(${(1 - k).toFixed(2)})`; }
        if (t > T_FADE + .15 && !d.gone) {
          d.gone = 1; A.hidden = true; fx.zoom = 1.06; fx.sfx('whoosh');
          for (let i = 0; i < 40; i++) fx.emit({ x: A.x + U.rand(-50, 50), y: fx.GROUND - U.rand(10, 280), vx: U.rand(-160, 160), vy: U.rand(-160, 40), life: U.rand(.6, 1.2), size: U.rand(8, 18), color: Math.random() < .5 ? 'rgba(60,30,110,.8)' : 'rgba(30,80,60,.8)', glow: false, drag: 2 });
        }
        // ---- beat 3: illusory copies circle and strike
        HITS.forEach((th, i) => {
          if (t > th && !d.hitDone[i]) {
            d.hitDone[i] = 1; d.lastHit = t;
            fx.hit(.12, { x: D.x, y: fx.GROUND - 150, color: '#b6ff9a', shake: 12 }); fx.flash('#c9a6ff', .1, .25);
            fx.emit({ x: D.x, y: fx.GROUND - 150, shape: 'ring', size: 16, life: .35, color: '#b6ff9a' });
          }
        });
        if (t > 1.7 && t < T_RISE + .4) { fx.pose('D', 'hit'); const k = d.lastHit ? Math.max(0, 1 - (t - d.lastHit) * 5) : 0; fx.defOffset(-D.facing * 18 * k * (d.hitDone.reduce((a, b) => a + b, 0) % 2 ? 1 : -1), 0, -D.facing * .12 * k); }
        // ---- beat 4: the giant rises over the battlefield
        if (t > T_RISE && !d.rise) { d.rise = 1; fx.zoom = 1.0; fx.dim = .78; fx.sfx('super'); fx.shake(6, 1.0); }
        if (t > T_WIND && !d.wind) { d.wind = 1; fx.sfx('whoosh'); }
        if (t > T_WIND && t < T_SMASH) fx.pose('D', 'block');
        // ---- beat 5: the colossal club crashes down
        if (t > T_SMASH && !d.smash) {
          d.smash = 1; d.smashT = t; fx.zoom = 1.28;
          fx.hit(1, { x: D.x, y: fx.GROUND - 60, color: '#d9ffc0', shake: 42 }); fx.shake(42, .6); fx.flash('#eaffd8', .3, .6); fx.sfx('boom');
          fx.pose('D', 'crouch');
          fx.burst(D.x, fx.GROUND - 10, 50, '#9dffb8', 900, { g: 1200, size: 4 });
          for (let i = 0; i < 26; i++) fx.emit({ x: D.x + U.rand(-120, 120), y: fx.GROUND - U.rand(0, 20), vx: U.rand(-500, 500), vy: U.rand(-500, -100), life: U.rand(.6, 1.1), size: U.rand(10, 22), color: 'rgba(120,90,60,.55)', glow: false, drag: 2.5 });
          for (let i = 0; i < 14; i++) fx.emit({ x: D.x + U.rand(-40, 40), y: fx.GROUND - 5, vx: U.rand(-700, 700), vy: U.rand(-900, -400), life: 1, size: U.rand(3, 7), color: '#6b4a2a', glow: false, g: 2000, shape: 'petal', vr: U.rand(-10, 10) });
        }
        if (d.smash) { const k = U.ramp(t, T_SMASH, T_SMASH + .25); fx.defOffset(-D.facing * 30 * k, 18 * U.win(t, T_SMASH, T_SMASH + .5), -D.facing * .3 * k); }
        if (d.smash && t > T_SMASH + .45 && fx.zoom > 1.1) fx.zoom = 1.12;
        // ---- beat 6: he steps back out of the shadows, hero pose
        if (t > T_SMASH + .55 && !d.back) {
          d.back = 1; A.hidden = false; A.tint = 'brightness(.15) saturate(0)'; fx.pose('A', POSE.vict); fx.sfx('whoosh');
          fx.burst(A.x, fx.GROUND - 150, 30, '#c69cff', 300, { drag: 2 });
        }
        if (d.back) { const k = U.ramp(t, T_SMASH + .55, T_SMASH + 1.1); A.tint = k >= 1 ? null : `brightness(${(.15 + k * .85).toFixed(2)}) saturate(${k.toFixed(2)})`; }
        if (t > DUR - .6) fx.dim = .5;
      },
      drawBack(ctx, fx) {
        const d = fx.data, t = fx.t, dir = fx.dir, A = fx.A, D = fx.D, GR = fx.GROUND;
        const night = U.ramp(t, 0, .9) * (1 - .45 * U.ramp(t, DUR - .8, DUR));
        // night sky
        ctx.save();
        let g = ctx.createLinearGradient(0, -100, 0, GR);
        g.addColorStop(0, `rgba(10,6,30,${.92 * night})`); g.addColorStop(.6, `rgba(28,12,48,${.75 * night})`); g.addColorStop(1, `rgba(20,40,34,${.55 * night})`);
        ctx.fillStyle = g; ctx.fillRect(-200, -200, 1680, GR + 200);
        ctx.globalCompositeOperation = 'lighter';
        d.stars.forEach(([x, y, r, p]) => { ctx.globalAlpha = night * (.5 + .5 * Math.sin(t * 4 + p)); ctx.fillStyle = '#e8f0ff'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); });
        ctx.restore();
        // pale maya moon, slowly eclipsed green as the giant rises
        const mx = d.ax - dir * 20, my = 165, ecl = U.ramp(t, T_RISE, T_WIND);
        U.glow(ctx, mx, my, 170, `rgba(190,255,200,${.35 * night})`);
        ctx.save(); ctx.globalAlpha = night; ctx.fillStyle = '#eef7e4'; ctx.beginPath(); ctx.arc(mx, my, 62, 0, TAU); ctx.fill();
        ctx.fillStyle = `rgba(40,90,60,${.75 * ecl})`; ctx.beginPath(); ctx.arc(mx + 34 * ecl * dir, my - 6, 60, 0, TAU); ctx.fill(); ctx.restore();
        // drifting purple-green fog banks
        ctx.save();
        d.fog.forEach(([x, y, r, p, c], i) => {
          const fxp = x + Math.sin(t * .6 + p) * 60, a = night * .32;
          const fg = ctx.createRadialGradient(fxp, y, 0, fxp, y, r);
          fg.addColorStop(0, c ? `rgba(120,60,170,${a})` : `rgba(50,150,100,${a})`); fg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = fg; ctx.beginPath(); ctx.ellipse(fxp, y, r, r * .45, 0, 0, TAU); ctx.fill();
        });
        ctx.restore();
        // ---- summoning circle + great club materialising above him
        const sk = U.win(t, 0, T_LAND + .35);
        if (sk > 0) {
          ctx.save(); ctx.translate(d.ax, GR); ctx.scale(1, .28); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = sk;
          ctx.strokeStyle = '#7dffa0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 170, 0, TAU); ctx.stroke();
          ctx.lineWidth = 3; ctx.strokeStyle = '#c69cff'; ctx.beginPath(); ctx.arc(0, 0, 135, 0, TAU); ctx.stroke();
          ctx.rotate(t * 1.6);
          for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); ctx.strokeStyle = i % 2 ? '#7dffa0' : '#c69cff'; ctx.beginPath(); ctx.moveTo(140, -10); ctx.lineTo(160, 0); ctx.lineTo(140, 10); ctx.moveTo(110, 0); ctx.lineTo(132, 0); ctx.stroke(); }
          ctx.restore();
          U.glow(ctx, d.ax, GR - 20, 220, 'rgba(110,255,160,.35)', sk);
        }
        if (t < T_LAND) {
          const rev = U.easeOut(U.ramp(t, .15, .8)), drop = U.easeIn(U.ramp(t, .9, T_LAND));
          const h = fx.at('A', 'handF');
          const L = U.lerp(380, 132 * SC, drop);
          const cx = U.lerp(d.ax + dir * 10, h[0], drop), cy = U.lerp(GR - 350 + Math.sin(t * 3) * 6, h[1] - L * .45, drop);
          const ang = U.lerp(dir > 0 ? -.12 : Math.PI + .12, -Math.PI / 2, drop);
          // god-rays behind the club
          ctx.save(); ctx.translate(cx, cy); ctx.globalCompositeOperation = 'lighter';
          for (let i = 0; i < 16; i++) {
            const a = i / 16 * TAU + t * .4, len = 300 + 70 * Math.sin(t * 5 + i);
            ctx.fillStyle = i % 2 ? `rgba(140,255,170,${.12 * rev * (1 - drop)})` : `rgba(190,150,255,${.1 * rev * (1 - drop)})`;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - .06) * len, Math.sin(a - .06) * len); ctx.lineTo(Math.cos(a + .06) * len, Math.sin(a + .06) * len); ctx.closePath(); ctx.fill();
          }
          ctx.restore();
          U.glow(ctx, cx, cy, 260, 'rgba(120,255,160,.45)', rev);
          // maya runes orbiting the forming club
          ctx.save(); ctx.translate(cx, cy); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = rev * (1 - drop);
          ctx.strokeStyle = '#a8ffc0'; ctx.lineWidth = 2.5;
          for (let i = 0; i < 10; i++) {
            const a = i / 10 * TAU - t * 1.2, rx = Math.cos(a) * 230, ry = Math.sin(a) * 70;
            ctx.save(); ctx.translate(rx, ry); ctx.rotate(a);
            ctx.beginPath(); ctx.moveTo(-8, 8); ctx.lineTo(0, -10); ctx.lineTo(8, 8); ctx.moveTo(-5, 2); ctx.lineTo(5, 2); ctx.stroke(); ctx.restore();
          }
          ctx.restore();
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang); ctx.translate(-L * .5, 0);
          ctx.beginPath(); ctx.rect(-L * .1, -L * .3, (L * 1.25) * rev, L * .6); ctx.clip();
          drawClub(ctx, L, { glow: 'rgba(110,255,150,.6)', rim: 'rgba(170,255,190,.9)' });
          ctx.restore();
          if (rev < 1) { // the forming edge sparkles
            ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang); ctx.translate(-L * .5, 0); U.glow(ctx, L * 1.25 * rev - L * .1, 0, 70, 'rgba(220,255,220,.95)'); ctx.restore();
          }
        }
        // ---- illusory copies behind the opponent
        drawCopies(ctx, fx, false);
        // ---- the towering giant
        drawGiant(ctx, fx, false);
        // returning aura
        if (d.back) U.glow(ctx, A.x, GR - 150, 230, 'rgba(110,255,150,.4)', U.win(t, T_SMASH + .5, DUR));
      },
      drawFront(ctx, fx) {
        const d = fx.data, t = fx.t, D = fx.D, GR = fx.GROUND;
        drawCopies(ctx, fx, true);
        drawGiant(ctx, fx, true);
        if (d.smash) {
          const k = U.ramp(t, d.smashT, d.smashT + .9);
          ctx.save(); ctx.translate(D.x, GR); ctx.scale(1, .22); ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#b6ff9a'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 0, 40 + k * 620, 0, TAU); ctx.stroke();
          ctx.strokeStyle = '#c69cff'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 20 + k * 420, 0, TAU); ctx.stroke();
          ctx.restore();
          // glowing ground cracks
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - U.ramp(t, d.smashT + .5, DUR);
          ctx.strokeStyle = '#8dffb0'; ctx.lineWidth = 4; ctx.lineCap = 'round';
          for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI + .1, len = 90 + (i * 37) % 80; ctx.beginPath(); ctx.moveTo(D.x, GR); ctx.lineTo(D.x + Math.cos(a) * len * .6, GR + 6 + Math.sin(a) * 10); ctx.lineTo(D.x + Math.cos(a) * len * 1.4, GR + 10 + Math.sin(a) * 26); ctx.stroke(); }
          ctx.restore();
          U.glow(ctx, D.x, GR - 30, 300, 'rgba(200,255,200,.8)', 1 - U.ramp(t, d.smashT, d.smashT + .5));
        }
      },
      end(fx) { fx.A.tint = null; }
    }
  });

  // ---- shadow copies orbiting the defender (front=true draws the near half)
  function drawCopies(ctx, fx, front) {
    const t = fx.t, D = fx.D, GR = fx.GROUND;
    const vis = U.ramp(t, T_FADE, T_FADE + .4) * (1 - U.ramp(t, T_RISE - .15, T_RISE + .3));
    if (vis <= 0) return;
    const rise = U.easeIn(U.ramp(t, T_RISE - .15, T_RISE + .3)); // they fly up into the giant
    fx.data.copies.forEach((c, i) => {
      const a = c.a + (t - T_FADE) * 2.4, depth = Math.sin(a);
      if ((depth >= 0) !== front) return;
      let x = D.x + Math.cos(a) * 250, y = GR + depth * 30 - rise * 420;
      let pose = POSE.hold, sc = SC * (.92 + depth * .1);
      // three of them lunge in on the hits
      const hi = [0, 2, 4].indexOf(i);
      if (hi >= 0) {
        const th = HITS[hi], w = U.win(t, th - .22, th + .16);
        if (w > 0) { x = U.lerp(x, D.x + (Math.cos(a) >= 0 ? 1 : -1) * 95, w); y = U.lerp(y, GR - 40, w * .5); pose = t < th ? POSE.wind : POSE.lunge; }
      }
      const facing = D.x > x ? 1 : -1;
      const flick = .55 + .25 * Math.sin(t * 13 + i * 2);
      drawForm(ctx, fx, x, y, sc, facing, pose, vis * flick, t, false);
    });
  }

  // ---- the giant silhouette that rises behind the battlefield and crashes its club down
  function giantGeom(fx) {
    const t = fx.t, dir = fx.dir, d = fx.data;
    const gx = d.ax - dir * 70;
    const grow = U.easeOut(U.ramp(t, T_RISE, T_WIND - .1));
    const sc = U.lerp(.6, G, grow);
    let pose;
    if (t < T_WIND) pose = Game.lerpPose(POSE.raise, POSE.hold, grow);
    else if (t < T_SMASH - .2) pose = Game.lerpPose(POSE.hold, POSE.wind, U.easeOut(U.ramp(t, T_WIND, T_SMASH - .2)));
    else pose = Game.lerpPose(POSE.wind, POSE.smash, U.easeIn(U.ramp(t, T_SMASH - .2, T_SMASH)));
    const J = Game.solveRig(pose, rig.build);
    // club angle in giant-local space
    const imp = [(fx.D.x - gx) * dir / sc + 30, 14 / sc];
    const hand = J.handF;
    const strikeAng = Math.atan2(imp[1] - hand[1], imp[0] - hand[0]);
    const holdAng = -Math.PI / 2 - .25, windAng = -Math.PI / 2 - 1.25;
    let ang;
    if (t < T_WIND) ang = holdAng;
    else if (t < T_SMASH - .2) ang = U.lerp(holdAng, windAng, U.easeOut(U.ramp(t, T_WIND, T_SMASH - .2)));
    else ang = U.lerp(windAng, strikeAng, U.easeIn(U.ramp(t, T_SMASH - .2, T_SMASH)));
    const len = Math.max(120, Math.hypot(imp[0] - hand[0], imp[1] - hand[1]) - 10);
    const alpha = U.ramp(t, T_RISE, T_RISE + .5) * (1 - U.ramp(t, T_SMASH + .35, T_SMASH + 1.0));
    return { gx, sc, pose, J, ang, len, alpha, grow };
  }
  function drawGiant(ctx, fx, front) {
    const t = fx.t;
    if (t < T_RISE || t > T_SMASH + 1.0) return;
    const g = giantGeom(fx), GR = fx.GROUND, dir = fx.dir;
    if (g.alpha <= 0) return;
    if (!front) {
      ctx.save(); ctx.globalAlpha = g.alpha * .9; ctx.translate(g.gx, GR - 20); ctx.scale(dir * g.sc, g.sc);
      // rim aura
      U.glow(ctx, g.J.chest[0], g.J.chest[1], 180, 'rgba(120,70,220,.55)');
      U.glow(ctx, g.J.head[0], g.J.head[1] - 20, 120, 'rgba(110,255,150,.3)');
      Game.drawHumanoid(ctx, { state: 'idle', st: t, shadow: true, hideWeapon: true }, shadowDef, g.J);
      ctx.restore();
      // fog swirling at the giant's feet
      ctx.save(); ctx.globalAlpha = g.alpha;
      for (let i = 0; i < 5; i++) { const x = g.gx + Math.sin(t * 1.3 + i * 1.7) * 140; U.glow(ctx, x, GR - 20, 160, i % 2 ? 'rgba(120,60,180,.5)' : 'rgba(60,170,110,.45)'); }
      ctx.restore();
      // he rises out of a bank of maya fog
      ctx.save(); ctx.globalAlpha = g.alpha;
      const fg = ctx.createLinearGradient(0, GR - 260, 0, GR);
      fg.addColorStop(0, 'rgba(30,16,50,0)'); fg.addColorStop(.55, 'rgba(34,20,60,.55)'); fg.addColorStop(1, 'rgba(24,50,40,.85)');
      ctx.fillStyle = fg; ctx.fillRect(-200, GR - 260, 1680, 290);
      ctx.restore();
    } else {
      // the colossal club, drawn over the opponent so it lands ON him
      ctx.save(); ctx.globalAlpha = g.alpha; ctx.translate(g.gx, GR - 20); ctx.scale(dir * g.sc, g.sc);
      ctx.translate(g.J.handF[0], g.J.handF[1]); ctx.rotate(g.ang); ctx.translate(-18, 0);
      const smashing = t > T_SMASH - .2 && t < T_SMASH + .1;
      if (smashing) { // motion smear
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= .35;
        for (let k = 1; k <= 3; k++) { ctx.save(); ctx.rotate(-.12 * k); drawClub(ctx, g.len, { dark: true, rim: 'rgba(170,255,190,.8)' }); ctx.restore(); }
        ctx.restore();
      }
      drawClub(ctx, g.len, { dark: true, rim: 'rgba(170,255,190,.95)', glow: 'rgba(110,255,150,.5)', glowA: .7 });
      ctx.restore();
      // giant's front hand drawn over the club grip
      ctx.save(); ctx.globalAlpha = g.alpha; ctx.translate(g.gx, GR - 20); ctx.scale(dir * g.sc, g.sc);
      ctx.fillStyle = SHADOW.skin; ctx.beginPath(); ctx.arc(g.J.handF[0], g.J.handF[1], 9, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }
})();
