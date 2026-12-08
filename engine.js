/* Kurukshetra — shared fight engine (Canvas 2D).
   Fighters register themselves with Game.register({...}); see CONTRACT.md. */
(function () {
'use strict';
const W = 1280, H = 720, GROUND = 610, SC = 1.3;
const Game = window.Game = { W, H, GROUND, SC, fighters: {}, order: [], version: '0.1' };

/* ---------------- helpers for fighters & finishers ---------------- */
const U = Game.util = {
  clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
  lerp: (a, b, k) => a + (b - a) * k,
  rand: (a, b) => a + Math.random() * (b - a),
  pick: arr => arr[(Math.random() * arr.length) | 0],
  easeOut: k => 1 - Math.pow(1 - U.clamp(k, 0, 1), 3),
  easeIn: k => Math.pow(U.clamp(k, 0, 1), 3),
  easeInOut: k => { k = U.clamp(k, 0, 1); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; },
  // 0 before a, ramps to 1 at b
  ramp: (t, a, b) => U.clamp((t - a) / (b - a), 0, 1),
  // 0..1..0 window between a and b
  win: (t, a, b) => { const k = U.ramp(t, a, b); return Math.sin(k * Math.PI); },
  glow(ctx, x, y, r, color, alpha = 1) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save(); ctx.globalAlpha *= alpha; ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  },
  lightning(ctx, x1, y1, x2, y2, o = {}) {
    const segs = o.segs || 14, jag = o.jag || 28;
    const pts = [[x1, y1]];
    for (let i = 1; i < segs; i++) {
      const k = i / segs;
      pts.push([U.lerp(x1, x2, k) + U.rand(-jag, jag), U.lerp(y1, y2, k) + U.rand(-jag * .4, jag * .4)]);
    }
    pts.push([x2, y2]);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    [[o.width || 10, o.glow || 'rgba(120,170,255,0.35)'], [(o.width || 10) * .35, o.color || '#eaf3ff']].forEach(([w, c]) => {
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath();
      pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    });
    ctx.restore();
  },
  arrow(ctx, x, y, ang, len = 70, color = '#f2d27a', glowC) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    if (glowC) U.glow(ctx, 0, 0, len * .7, glowC, .6);
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(0, 0); ctx.stroke();
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-8, -6); ctx.lineTo(-8, 6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c44'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(-len - 8, -6); ctx.moveTo(-len, 0); ctx.lineTo(-len - 8, 6); ctx.stroke();
    ctx.restore();
  },
  ring(ctx, x, y, r, color, width = 6, alpha = 1) {
    ctx.save(); ctx.globalAlpha *= alpha; ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.arc(x, y, Math.max(1, r), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  },
  text(ctx, str, x, y, size, color = '#fff', align = 'center', font = 'Cinzel, Georgia, serif') {
    ctx.save(); ctx.font = `700 ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(3, size / 9); ctx.strokeStyle = 'rgba(20,8,0,.85)'; ctx.strokeText(str, x, y);
    ctx.fillStyle = color; ctx.fillText(str, x, y); ctx.restore();
  }
};

/* ---------------- humanoid rig ---------------- */
const BASE = { thigh: 48, shin: 46, torso: 62, neck: 8, head: 15, uarm: 34, farm: 32 };
const POSE_KEYS = ['lean', 'head', 'hipB', 'kneeB', 'hipF', 'kneeF', 'shB', 'elB', 'shF', 'elF'];
const P = (lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF) => ({ lean, head, hipB, kneeB, hipF, kneeF, shB, elB, shF, elF });
const POSES = {
  idle: P(.08, 0, -.25, .3, .32, .38, .45, 1.35, .9, 1.45),
  crouch: P(.38, -.1, .55, 1.9, 1.25, 2.05, .7, 1.6, 1.0, 1.7),
  jump: P(.1, 0, .7, 1.5, 1.1, 1.7, 1.2, 1.2, 1.6, .9),
  punch: P(.22, .05, -.35, .2, .5, .3, .25, 1.7, 1.57, .05),
  kick: P(-.28, .15, -.12, .1, 1.6, .05, .6, 1.4, .7, 1.3),
  windup: P(-.12, -.05, -.3, .25, .35, .35, .2, 1.2, -2.5, .4),
  strike: P(.3, .1, -.45, .15, .6, .4, .1, 1.5, 1.35, .15),
  sweep: P(.55, .1, .95, 2.3, 1.57, .05, .4, 1.4, .9, 1.0),
  block: P(-.1, -.05, -.25, .3, .3, .35, 1.0, 2.05, 1.25, 1.95),
  cblock: P(.3, -.1, .55, 1.9, 1.25, 2.05, 1.0, 2.1, 1.25, 2.0),
  hit: P(-.35, -.3, -.15, .3, .45, .5, -.2, .5, .25, .6),
  grab: P(.28, .05, -.35, .2, .45, .35, 1.35, .35, 1.45, .25),
  throw: P(-.3, -.15, -.3, .3, .2, .2, 2.6, .3, 2.7, .2),
  victory: P(0, -.15, -.2, .2, .25, .25, .3, 1.5, 2.95, .15),
  super: P(-.12, -.25, -.35, .25, .4, .3, -2.1, -.4, 2.2, .35),
  lie: P(0, 0, 0, .1, .1, .15, 2.8, .3, 2.6, .5),
  cast: P(.05, -.1, -.3, .3, .35, .35, 1.6, .2, 1.65, .1),
  cpunch: P(.45, .05, .55, 1.9, 1.25, 2.05, .6, 1.6, 1.5, .05)
};
Game.POSES = POSES;
function lerpPose(a, b, k) { const o = {}; POSE_KEYS.forEach(n => o[n] = a[n] + (b[n] - a[n]) * k); return o; }
Game.lerpPose = lerpPose;

function solveRig(p, build) {
  const s = build.height || 1, bk = build.bulk || 1;
  const L = {}; for (const k in BASE) L[k] = BASE[k] * s;
  const leg = (h, kn) => {
    const sa = h - kn;
    return { knee: [L.thigh * Math.sin(h), L.thigh * Math.cos(h)], foot: [L.thigh * Math.sin(h) + L.shin * Math.sin(sa), L.thigh * Math.cos(h) + L.shin * Math.cos(sa)] };
  };
  const lb = leg(p.hipB, p.kneeB), lf = leg(p.hipF, p.kneeF);
  const drop = Math.max(lb.foot[1], lf.foot[1]);
  const hip = [0, -drop];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const J = { L, bulk: bk, scale: s, hip };
  J.kneeB = add(hip, lb.knee); J.footB = add(hip, lb.foot);
  J.kneeF = add(hip, lf.knee); J.footF = add(hip, lf.foot);
  const dir = a => [Math.sin(a), -Math.cos(a)];
  const td = dir(p.lean);
  J.neck = [hip[0] + td[0] * L.torso, hip[1] + td[1] * L.torso];
  J.chest = [hip[0] + td[0] * L.torso * .62, hip[1] + td[1] * L.torso * .62];
  const sh = [hip[0] + td[0] * (L.torso - 6 * s), hip[1] + td[1] * (L.torso - 6 * s)];
  const hd = dir(p.lean + p.head);
  J.head = [J.neck[0] + hd[0] * (L.neck + L.head), J.neck[1] + hd[1] * (L.neck + L.head)];
  J.headAng = p.lean + p.head;
  const arm = (base, a, e) => {
    const el = [base[0] + L.uarm * Math.sin(a), base[1] + L.uarm * Math.cos(a)];
    const fa = a + e;
    return { sh: base, el, hand: [el[0] + L.farm * Math.sin(fa), el[1] + L.farm * Math.cos(fa)], ang: Math.atan2(Math.cos(fa), Math.sin(fa)) };
  };
  const aB = arm([sh[0] - 5 * bk, sh[1]], p.shB, p.elB), aF = arm([sh[0] + 5 * bk, sh[1]], p.shF, p.elF);
  J.shB = aB.sh; J.elB = aB.el; J.handB = aB.hand; J.handBAng = aB.ang;
  J.shF = aF.sh; J.elF = aF.el; J.handF = aF.hand; J.handFAng = aF.ang;
  J.lean = p.lean; J.top = J.head[1] - L.head;
  return J;
}
Game.solveRig = solveRig;

function limb(ctx, a, b, c, w, col, dark) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = dark; ctx.lineWidth = w + 3;
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
}
function shade(hex, amt) {
  let c = hex.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join('');
  const n = parseInt(c, 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  r = U.clamp(Math.round(r + amt * 255), 0, 255); g = U.clamp(Math.round(g + amt * 255), 0, 255); b = U.clamp(Math.round(b + amt * 255), 0, 255);
  return `rgb(${r},${g},${b})`;
}
U.shade = shade;

const DEFAULT_COLORS = { skin: '#c98a5a', hair: '#1b1210', cloth: '#e8c25a', armour: '#8a5a2b', trim: '#f2c94c', accent: '#b8322a', jewel: '#ff4d4d' };

function drawHead(ctx, J, rig, f) {
  const c = rig.colors, s = J.scale, r = J.L.head;
  ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate(J.headAng);
  // hair behind
  ctx.fillStyle = c.hair;
  ctx.beginPath(); ctx.ellipse(-5 * s, 2 * s, r * 1.02, r * 1.08, 0, 0, Math.PI * 2); ctx.fill();
  if (rig.hairLong) { ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(-r * 1.6, r * 1.6, -r * .6, r * 2.4); ctx.lineTo(-r * .1, r * .6); ctx.fill(); }
  // face
  ctx.fillStyle = c.skin; ctx.strokeStyle = shade(c.skin, -.35); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(1.5 * s, 1 * s, r * .9, r, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // nose
  ctx.beginPath(); ctx.moveTo(r * .82, -1 * s); ctx.lineTo(r * 1.08, 3 * s); ctx.lineTo(r * .82, 4 * s); ctx.fill(); ctx.stroke();
  // eye & brow
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(r * .45, -2 * s, 3.2 * s, 2.1 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = rig.eyeColor || '#1a0d05'; ctx.beginPath(); ctx.arc(r * .55, -2 * s, 1.6 * s, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = c.hair; ctx.lineWidth = 2.4 * s; ctx.beginPath(); ctx.moveTo(r * .2, -6.5 * s); ctx.lineTo(r * .8, (rig.angryBrow ? -4.5 : -6.5) * s); ctx.stroke();
  // tilak
  if (rig.tilak) { ctx.strokeStyle = rig.tilak; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.moveTo(r * .72, -12 * s); ctx.lineTo(r * .72, -6 * s); ctx.stroke(); }
  // moustache / beard
  if (rig.moustache) { ctx.strokeStyle = rig.moustache === true ? c.hair : rig.moustache; ctx.lineWidth = 2.6 * s; ctx.beginPath(); ctx.moveTo(r * .95, 6 * s); ctx.quadraticCurveTo(r * .6, 5 * s, r * .3, 8 * s); ctx.stroke(); }
  if (rig.beard) {
    ctx.fillStyle = rig.beard === true ? c.hair : rig.beard;
    ctx.beginPath(); ctx.moveTo(-r * .3, 4 * s); ctx.quadraticCurveTo(r * .2, r * (rig.beardLong ? 2.6 : 1.7), r * .95, 8 * s); ctx.quadraticCurveTo(r * .5, r * .9, -r * .3, 4 * s); ctx.fill();
  }
  // ear + earring
  ctx.fillStyle = c.skin; ctx.beginPath(); ctx.ellipse(-2 * s, 1 * s, 3 * s, 4.5 * s, 0, 0, Math.PI * 2); ctx.fill();
  if (rig.earring !== false) { ctx.fillStyle = c.trim; ctx.beginPath(); ctx.arc(-2 * s, 7 * s, 2.6 * s, 0, Math.PI * 2); ctx.fill(); }
  // headgear
  const hg = rig.head || 'crown';
  ctx.fillStyle = c.trim; ctx.strokeStyle = shade(c.trim, -.35); ctx.lineWidth = 1.5;
  if (hg === 'crown' || hg === 'tallcrown') {
    const h = (hg === 'tallcrown' ? 26 : 16) * s;
    ctx.beginPath(); ctx.moveTo(-r * .95, -r * .45); ctx.lineTo(-r * .8, -r * .45 - h * .6); ctx.lineTo(-r * .3, -r * .45 - h * .35);
    ctx.lineTo(r * .05, -r * .45 - h); ctx.lineTo(r * .4, -r * .45 - h * .35); ctx.lineTo(r * .85, -r * .45 - h * .6); ctx.lineTo(r * .95, -r * .45); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c.jewel; ctx.beginPath(); ctx.arc(r * .05, -r * .45 - h * .45, 3 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c.trim; ctx.fillRect(-r * .98, -r * .62, r * 1.96, 5 * s);
  } else if (hg === 'turban') {
    ctx.fillStyle = rig.turbanColor || c.accent;
    ctx.beginPath(); ctx.ellipse(0, -r * .5, r * 1.15, r * .75, 0, Math.PI, 0); ctx.fill();
    ctx.fillRect(-r * 1.15, -r * .55, r * 2.3, 6 * s);
    ctx.fillStyle = c.jewel; ctx.beginPath(); ctx.arc(r * .7, -r * .7, 3 * s, 0, Math.PI * 2); ctx.fill();
  } else if (hg === 'helmet') {
    ctx.fillStyle = rig.helmetColor || c.armour;
    ctx.beginPath(); ctx.arc(0, -r * .1, r * 1.08, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
    ctx.fillStyle = c.trim; ctx.beginPath(); ctx.moveTo(-2 * s, -r * 1.15); ctx.lineTo(2 * s, -r * 1.9); ctx.lineTo(6 * s, -r * 1.15); ctx.fill();
  } else if (hg === 'topknot' || hg === 'jata') {
    ctx.fillStyle = c.hair;
    ctx.beginPath(); ctx.ellipse(-3 * s, -r * 1.05, r * .5, r * (hg === 'jata' ? .75 : .45), 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c.trim; ctx.fillRect(-7 * s, -r * .85, 9 * s, 3 * s);
  }
  ctx.restore();
}

function drawHumanoid(ctx, f, def, J) {
  const rig = def.rig, c = rig.colors, s = J.scale, bk = J.bulk;
  const skinD = shade(c.skin, -.38), clothD = shade(c.cloth, -.3);
  const legW = 15 * s * bk, armW = 12 * s * bk;
  if (rig.decorate) rig.decorate(ctx, J, f, 'back');
  // back arm
  limb(ctx, J.shB, J.elB, J.handB, armW, shade(c.skin, -.12), skinD);
  if (rig.drawWeaponBack) { ctx.save(); ctx.translate(J.handB[0], J.handB[1]); ctx.rotate(J.handBAng); rig.drawWeaponBack(ctx, f); ctx.restore(); }
  // back leg
  limb(ctx, J.hip, J.kneeB, J.footB, legW, shade(c.skin, -.12), skinD);
  // torso
  ctx.save(); ctx.translate(J.hip[0], J.hip[1]); ctx.rotate(J.lean);
  const tw = 17 * s * bk, sw = 21 * s * bk, T = J.L.torso;
  ctx.fillStyle = c.skin; ctx.strokeStyle = skinD; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-tw, 0); ctx.lineTo(-sw, -T + 6 * s); ctx.quadraticCurveTo(0, -T - 6 * s, sw, -T + 6 * s); ctx.lineTo(tw, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (rig.armour !== false) {
    ctx.fillStyle = c.armour; ctx.strokeStyle = shade(c.armour, -.35);
    ctx.beginPath(); ctx.moveTo(-tw + 1, -4 * s); ctx.lineTo(-sw + 2, -T * .82); ctx.quadraticCurveTo(0, -T * .95, sw - 1, -T * .82); ctx.lineTo(tw - 1, -4 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = c.trim; ctx.lineWidth = 2.5 * s;
    ctx.beginPath(); ctx.moveTo(-sw + 3, -T * .8); ctx.quadraticCurveTo(0, -T * .93, sw - 3, -T * .8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -T * .86); ctx.lineTo(0, -6 * s); ctx.stroke();
  }
  // necklace
  ctx.strokeStyle = c.trim; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.arc(2 * s, -T + 2 * s, 9 * s, .3, Math.PI - .3); ctx.stroke();
  if (rig.sash !== false) {
    ctx.strokeStyle = rig.sashColor || c.accent; ctx.lineWidth = 5 * s;
    ctx.beginPath(); ctx.moveTo(-sw + 2, -T + 8 * s); ctx.lineTo(tw - 2, -10 * s); ctx.stroke();
  }
  // belt
  ctx.fillStyle = c.trim; ctx.fillRect(-tw - 2, -8 * s, tw * 2 + 4, 8 * s);
  ctx.fillStyle = c.jewel; ctx.beginPath(); ctx.arc(tw * .4, -4 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // dhoti / lower garment (over hips + thighs)
  const dh = J.hip, kb = J.kneeB, kf = J.kneeF;
  ctx.fillStyle = c.cloth; ctx.strokeStyle = clothD; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(dh[0] - 19 * s * bk, dh[1] - 2);
  ctx.lineTo(U.lerp(dh[0], kb[0], 1.08) - 9 * s, U.lerp(dh[1], kb[1], 1.08));
  ctx.lineTo(U.lerp(dh[0], kf[0], 1.08) + 9 * s, U.lerp(dh[1], kf[1], 1.08));
  ctx.lineTo(dh[0] + 19 * s * bk, dh[1] - 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  // front leg
  limb(ctx, J.hip, J.kneeF, J.footF, legW, c.skin, skinD);
  ctx.fillStyle = c.cloth; ctx.strokeStyle = clothD; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(dh[0] - 4 * s, dh[1]); ctx.lineTo(U.lerp(dh[0], kf[0], 1.05) - 9 * s, U.lerp(dh[1], kf[1], 1.05) - 2);
  ctx.lineTo(U.lerp(dh[0], kf[0], 1.05) + 9 * s, U.lerp(dh[1], kf[1], 1.05) + 2); ctx.lineTo(dh[0] + 19 * s * bk, dh[1] - 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  // anklets
  ctx.fillStyle = c.trim;[J.footB, J.footF].forEach(p => { ctx.beginPath(); ctx.ellipse(p[0] + 4 * s, p[1] - 3 * s, 9 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill(); });
  drawHead(ctx, J, rig, f);
  // front arm
  limb(ctx, J.shF, J.elF, J.handF, armW, c.skin, skinD);
  ctx.fillStyle = c.trim;[[J.elF, 6], [J.shF, 7]].forEach(([p, r]) => { ctx.beginPath(); ctx.arc(p[0], p[1], r * s * bk, 0, Math.PI * 2); ctx.fill(); });
  if (rig.drawWeapon && !f.hideWeapon) { ctx.save(); ctx.translate(J.handF[0], J.handF[1]); ctx.rotate(J.handFAng); rig.drawWeapon(ctx, f); ctx.restore(); }
  if (rig.decorate) rig.decorate(ctx, J, f, 'front');
}
Game.drawHumanoid = drawHumanoid;

/* ---------------- registry ---------------- */
Game.register = function (def) {
  def.rig = def.rig || {};
  def.rig.colors = Object.assign({}, DEFAULT_COLORS, def.rig.colors || {});
  def.rig.build = Object.assign({ height: 1, bulk: 1 }, def.rig.build || {});
  def.stats = Object.assign({ speed: 1, jump: 1, health: 1 }, def.stats || {});
  ['speed', 'jump', 'health'].forEach(k => def.stats[k] = U.clamp(def.stats[k], .8, 1.2));
  def.side = def.side || 'pandava';
  Game.fighters[def.id] = def;
  if (!def.hidden && Game.order.indexOf(def.id) < 0) Game.order.push(def.id);
};

/* ---------------- fighter state ---------------- */
const MOVES = {
  punch: { dur: .24, a: .05, b: .13, range: 120, dmg: 40, lvl: 'mid', pose: 'punch', peak: .35, push: 60 },
  kick: { dur: .3, a: .06, b: .16, range: 150, dmg: 55, lvl: 'mid', pose: 'kick', peak: .25, push: 90 },
  special: { dur: .44, a: .14, b: .24, range: 175, dmg: 75, lvl: 'mid', pose: 'strike', wind: 'windup', peak: .45, push: 220 },
  fkick: { dur: .36, a: .08, b: .19, range: 165, dmg: 65, lvl: 'mid', pose: 'kick', peak: .28, push: 200, lunge: 220 },
  sweep: { dur: .4, a: .08, b: .2, range: 165, dmg: 50, lvl: 'low', pose: 'sweep', peak: .4, push: 40, down: true },
  grab: { dur: .36, a: .06, b: .14, range: 100, dmg: 90, lvl: 'grab', pose: 'grab', peak: .3, push: 0 },
  cpunch: { dur: .22, a: .04, b: .12, range: 115, dmg: 35, lvl: 'low', pose: 'cpunch', peak: .3, push: 40, crouch: true },
  apunch: { dur: .3, a: .04, b: .18, range: 125, dmg: 45, lvl: 'high', pose: 'punch', peak: .3, push: 60 },
  akick: { dur: .34, a: .05, b: .22, range: 150, dmg: 55, lvl: 'high', pose: 'kick', peak: .3, push: 80 }
};
Game.MOVES = MOVES;
const SUPER_DMG = 300;

function newFighter(id, x, facing, isCpu) {
  const def = Game.fighters[id] || Game.fighters.sainik;
  const hp = Math.round(1000 * def.stats.health);
  return { id: def.id, def, x, y: 0, vx: 0, vy: 0, facing, hp, maxHp: hp, shakti: 0, state: 'idle', st: 0, move: null, hitDone: false,
    walkPhase: 0, pose: Object.assign({}, POSES.idle), isCpu, hitstun: 0, combo: 0, comboT: 0, flashT: 0, wins: 0, ai: { t: 0, act: null, hold: 0 },
    poseOverride: null, offset: { x: 0, y: 0, rot: 0 }, hidden: false, tint: null, hideWeapon: false, input: {} };
}
Game.newFighter = newFighter;

function targetPose(f, t) {
  if (f.poseOverride) return typeof f.poseOverride === 'string' ? POSES[f.poseOverride] : f.poseOverride;
  const st = f.state;
  const breathe = Math.sin(t * 3.2 + f.x) * .04;
  const idle = Object.assign({}, POSES.idle, { lean: POSES.idle.lean + breathe, shF: POSES.idle.shF + breathe });
  if (st === 'walk') {
    const s = Math.sin(f.walkPhase), c = Math.cos(f.walkPhase);
    return Object.assign({}, idle, { hipF: .12 + .5 * s, hipB: .02 - .5 * s, kneeF: .3 + .35 * Math.max(0, c), kneeB: .3 + .35 * Math.max(0, -c), lean: .12 });
  }
  if (st === 'move' && f.move) {
    const m = MOVES[f.move]; const k = f.st / m.dur;
    let peak = POSES[m.pose];
    if (f.def.poses && f.def.poses[f.move]) peak = f.def.poses[f.move];
    if (m.wind) {
      const wind = (f.def.poses && f.def.poses.windup) || POSES.windup;
      if (k < m.peak * .7) return lerpPose(idle, wind, U.easeOut(k / (m.peak * .7)));
      if (k < m.peak + .15) return lerpPose(wind, peak, U.easeOut((k - m.peak * .7) / (m.peak * .3 + .15)));
      return lerpPose(peak, idle, U.easeInOut((k - m.peak - .15) / (1 - m.peak - .15)));
    }
    const base = f.y < 0 ? POSES.jump : (m.crouch ? POSES.crouch : idle);
    if (k < m.peak) return lerpPose(base, peak, U.easeOut(k / m.peak));
    if (k < m.peak + .2) return peak;
    return lerpPose(peak, base, U.easeInOut((k - m.peak - .2) / (1 - m.peak - .2)));
  }
  if (st === 'jump') return POSES.jump;
  if (st === 'crouch') return POSES.crouch;
  if (st === 'block') return f.crouchBlock ? POSES.cblock : POSES.block;
  if (st === 'hit') return POSES.hit;
  if (st === 'throw') return lerpPose(POSES.grab, POSES.throw, U.easeOut(f.st / .5));
  if (st === 'down' || st === 'ko') return POSES.lie;
  if (st === 'getup') return lerpPose(POSES.crouch, idle, U.easeOut(f.st / .45));
  if (st === 'victory') return POSES.victory;
  if (st === 'super') return (f.def.poses && f.def.poses.super) || POSES.super;
  return idle;
}

/* ---- cheap tint: CSS filter strings are converted once into colour washes (no per-frame filters) ---- */
const tintCache = {}; let tintProbe = null, tintLayer = null;
function tintFor(str) {
  if (tintCache[str]) return tintCache[str];
  let T = { color: '#fff', alpha: 0, light: 0, dark: 0 };
  try {
    if (!tintProbe) { tintProbe = document.createElement('canvas'); tintProbe.width = 2; tintProbe.height = 1; }
    const pc = tintProbe.getContext('2d', { willReadFrequently: true });
    pc.filter = 'none'; pc.clearRect(0, 0, 2, 1); pc.filter = str;
    pc.fillStyle = 'rgb(128,128,128)'; pc.fillRect(0, 0, 1, 1); pc.fillStyle = 'rgb(200,120,70)'; pc.fillRect(1, 0, 1, 1); pc.filter = 'none';
    const d = pc.getImageData(0, 0, 2, 1).data, g = [d[0], d[1], d[2]], sk = [d[4], d[5], d[6]];
    const lum = c => .299 * c[0] + .587 * c[1] + .114 * c[2];
    const sat = c => { const mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]); return mx ? (mx - mn) / mx : 0; };
    const k = lum(g) / 128, desat = U.clamp(1 - sat(sk) / sat([200, 120, 70]), 0, 1);
    const gl = Math.max(1, lum(g)), col = g.map(v => U.clamp(Math.round(v * 128 / gl), 0, 255));
    T = { color: `rgb(${col.join(',')})`, alpha: Math.max(desat * .85, U.clamp(sat(g) * 2.2, 0, .7)), light: k > 1 ? U.clamp((k - 1) * .55, 0, .85) : 0, dark: k < 1 ? U.clamp((1 - k) * .9, 0, .92) : 0 };
  } catch (e) { /* keep neutral */ }
  return (tintCache[str] = T);
}
// draw `paint(c)` recoloured by a CSS-filter-style tint string; rect = [x,y,w,h] in current local coords bounding the drawing
Game.tintedDraw = function (c, tint, paint, alpha = 1, rect = [-400, -760, 800, 860]) {
  const T = tintFor(tint), cv = c.canvas;
  if (!tintLayer) tintLayer = document.createElement('canvas');
  if (tintLayer.width !== cv.width || tintLayer.height !== cv.height) { tintLayer.width = cv.width; tintLayer.height = cv.height; }
  const m = c.getTransform(), pts = [[rect[0], rect[1]], [rect[0] + rect[2], rect[1]], [rect[0], rect[1] + rect[3]], [rect[0] + rect[2], rect[1] + rect[3]]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
  let x0 = Math.max(0, Math.floor(Math.min(...pts.map(q => q[0])))), y0 = Math.max(0, Math.floor(Math.min(...pts.map(q => q[1]))));
  const x1 = Math.min(cv.width, Math.ceil(Math.max(...pts.map(q => q[0])))), y1 = Math.min(cv.height, Math.ceil(Math.max(...pts.map(q => q[1]))));
  const w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return;
  const lc = tintLayer.getContext('2d');
  lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalCompositeOperation = 'source-over'; lc.globalAlpha = 1; lc.filter = 'none'; lc.clearRect(x0, y0, w, h);
  lc.setTransform(m); lc.save(); paint(lc); lc.restore();
  lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalCompositeOperation = 'source-atop';
  if (T.alpha > 0) { lc.globalAlpha = T.alpha; lc.fillStyle = T.color; lc.fillRect(x0, y0, w, h); }
  if (T.light > 0) { lc.globalAlpha = T.light; lc.fillStyle = '#fff'; lc.fillRect(x0, y0, w, h); }
  if (T.dark > 0) { lc.globalAlpha = T.dark; lc.fillStyle = '#000'; lc.fillRect(x0, y0, w, h); }
  lc.globalAlpha = 1; lc.globalCompositeOperation = 'source-over';
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= alpha; c.drawImage(tintLayer, x0, y0, w, h, x0, y0, w, h); c.restore();
};

function drawFighter(ctx, f, t) {
  if (f.hidden) return;
  const J = solveRig(f.pose, f.def.rig.build);
  f.J = J;
  ctx.save();
  ctx.translate(f.x + f.offset.x, GROUND + f.y + f.offset.y);
  // shadow
  ctx.save(); ctx.globalAlpha = .35 * U.clamp(1 + f.y / 300, .2, 1); ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.ellipse(0, 4 - f.y - f.offset.y, 58 * f.def.rig.build.bulk, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  let rot = f.offset.rot;
  if (f.state === 'down' || f.state === 'ko') rot += -Math.PI / 2 * U.easeOut(Math.min(1, f.st / .35));
  const paint = c => {
    c.scale(f.facing * SC, SC);
    if (rot) { c.translate(-20, -6); c.rotate(rot); c.translate(20, 6); }
    if (f.def.draw) f.def.draw(c, f, J, t); else drawHumanoid(c, f, f.def, J);
  };
  const tint = f.flashT > 0 ? 'brightness(2.2)' : f.tint;
  if (tint) Game.tintedDraw(ctx, tint, paint); else paint(ctx);
  ctx.restore();
}
Game.drawFighter = drawFighter;
// world position of a rig joint ('hip','chest','neck','head','handF','handB','elF','shF','footF','footB', ...)
Game.world = function (f, joint) {
  const J = f.J || solveRig(f.pose, f.def.rig.build); const p = J[joint] || J.chest;
  return [f.x + f.offset.x + f.facing * p[0] * SC, GROUND + f.y + f.offset.y + p[1] * SC];
};

/* ---------------- stages ---------------- */
const STAGES = Game.STAGES = [
  { id: 'kurukshetra', name: 'Kurukshetra' },
  { id: 'sabha', name: 'Hastinapur Sabha' },
  { id: 'vana', name: 'Forest of Exile' }
];
const stageCache = {};
function paintStage(id) {
  if (stageCache[id]) return stageCache[id];
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  if (id === 'kurukshetra') {
    let gr = g.createLinearGradient(0, 0, 0, GROUND);
    gr.addColorStop(0, '#2a0f2e'); gr.addColorStop(.45, '#9b2c1f'); gr.addColorStop(.8, '#f08a2c'); gr.addColorStop(1, '#ffd27a');
    g.fillStyle = gr; g.fillRect(0, 0, W, GROUND);
    U.glow(g, 840, 430, 260, 'rgba(255,200,90,.55)'); g.fillStyle = '#ffe3a1'; g.beginPath(); g.arc(840, 430, 70, 0, Math.PI * 2); g.fill();
    // clouds of dust
    for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(120,40,30,${.12 + rnd() * .12})`; g.beginPath(); g.ellipse(rnd() * W, 120 + rnd() * 200, 160 + rnd() * 200, 18 + rnd() * 20, 0, 0, Math.PI * 2); g.fill(); }
    // far army silhouettes
    [[470, '#5a1a1a', 0.6], [520, '#3a0f12', 1]].forEach(([y, col, sc]) => {
      g.fillStyle = col;
      for (let x = -20; x < W + 20; x += 9 * sc) { const h = (18 + rnd() * 14) * sc; g.fillRect(x, y - h, 6 * sc, h + 100); if (rnd() < .18) { g.fillRect(x + 2, y - h - 40 * sc, 2, 40 * sc); } }
      for (let i = 0; i < 9; i++) { const x = rnd() * W; g.fillRect(x, y - 110 * sc, 3, 110 * sc); g.beginPath(); g.moveTo(x + 3, y - 110 * sc); g.lineTo(x + 40 * sc, y - 98 * sc); g.lineTo(x + 3, y - 86 * sc); g.fill(); }
      g.fillRect(0, y, W, 200);
    });
    gr = g.createLinearGradient(0, GROUND - 90, 0, H); gr.addColorStop(0, '#6b3218'); gr.addColorStop(1, '#2a1209');
    g.fillStyle = gr; g.fillRect(0, GROUND - 90, W, H);
    // broken chariot wheel + arrows in ground
    g.strokeStyle = '#2a1408'; g.lineWidth = 7; g.beginPath(); g.arc(150, GROUND - 30, 52, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(150, GROUND - 30); g.lineTo(150 + Math.cos(a) * 52, GROUND - 30 + Math.sin(a) * 52); g.lineWidth = 4; g.stroke(); }
    g.strokeStyle = '#1c0d05'; g.lineWidth = 2;
    for (let i = 0; i < 40; i++) { const x = rnd() * W, y = GROUND - 60 + rnd() * 120, a = -1.2 - rnd() * .7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30); g.stroke(); }
  } else if (id === 'sabha') {
    let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2b0a12'); gr.addColorStop(1, '#5c1a1a');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 7; i++) {
      const x = 40 + i * 205;
      g.fillStyle = '#3a1016'; g.beginPath(); g.moveTo(x, GROUND - 60); g.lineTo(x, 200); g.quadraticCurveTo(x + 100, 40, x + 200, 200); g.lineTo(x + 200, GROUND - 60); g.fill();
      gr = g.createLinearGradient(x - 20, 0, x + 20, 0); gr.addColorStop(0, '#8a6a2a'); gr.addColorStop(.5, '#f2d27a'); gr.addColorStop(1, '#7a5520');
      g.fillStyle = gr; g.fillRect(x - 18, 120, 36, GROUND - 160);
      g.fillRect(x - 28, 110, 56, 18); g.fillRect(x - 28, GROUND - 60, 56, 18);
      U.glow(g, x + 100, 260, 70, 'rgba(255,170,60,.35)');
      g.fillStyle = '#ffcf6a'; g.beginPath(); g.moveTo(x + 100, 240); g.quadraticCurveTo(x + 112, 262, x + 100, 274); g.quadraticCurveTo(x + 88, 262, x + 100, 240); g.fill();
    }
    g.fillStyle = '#d8b25a'; g.fillRect(0, 90, W, 14);
    gr = g.createLinearGradient(0, GROUND - 60, 0, H); gr.addColorStop(0, '#6e1b1b'); gr.addColorStop(1, '#2a0808');
    g.fillStyle = gr; g.fillRect(0, GROUND - 60, W, H);
    g.fillStyle = '#9a2626'; g.fillRect(0, GROUND - 6, W, 120);
    g.strokeStyle = '#e3b85c'; g.lineWidth = 4; g.strokeRect(-10, GROUND - 6, W + 20, 120);
    // dice board
    g.fillStyle = '#3b1a08'; g.fillRect(560, GROUND - 52, 160, 24); g.fillStyle = '#f2e6c8';
    [[590, -46], [640, -44], [680, -47]].forEach(([x, y]) => g.fillRect(x, GROUND + y, 12, 12));
  } else {
    let gr = g.createLinearGradient(0, 0, 0, GROUND); gr.addColorStop(0, '#0d2a2a'); gr.addColorStop(.6, '#2f5d3a'); gr.addColorStop(1, '#b9c77a');
    g.fillStyle = gr; g.fillRect(0, 0, W, GROUND);
    for (let i = 0; i < 26; i++) { const x = rnd() * W; g.fillStyle = 'rgba(255,255,220,.08)'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 60, 0); g.lineTo(x + 220, GROUND); g.lineTo(x + 140, GROUND); g.fill(); }
    [['#17351f', 380, .7], ['#0f2616', 470, 1]].forEach(([col, y, sc]) => {
      g.fillStyle = col;
      for (let i = 0; i < 16; i++) { const x = rnd() * W, w = (24 + rnd() * 20) * sc; g.fillRect(x, y - 400, w, 600); g.beginPath(); g.ellipse(x + w / 2, y - 380, 120 * sc, 90 * sc, 0, 0, Math.PI * 2); g.fill(); }
    });
    gr = g.createLinearGradient(0, GROUND - 70, 0, H); gr.addColorStop(0, '#3d5a26'); gr.addColorStop(1, '#16240d');
    g.fillStyle = gr; g.fillRect(0, GROUND - 70, W, H);
    for (let i = 0; i < 160; i++) { g.strokeStyle = `rgba(${120 + rnd() * 60},${160 + rnd() * 60},70,.6)`; g.lineWidth = 2; const x = rnd() * W, y = GROUND - 50 + rnd() * 140; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 8 - 4, y - 14 - rnd() * 14); g.stroke(); }
  }
  // ground line vignette
  const v = g.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .95); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
  stageCache[id] = c; return c;
}
Game.paintStage = paintStage;

/* ---------------- audio ---------------- */
let AC = null;
function sfx(type) {
  try {
    if (!AC) { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; AC = new (window.AudioContext || window.webkitAudioContext)(); }
    if (Game.muted) return;
    const t = AC.currentTime, o = AC.createOscillator(), gn = AC.createGain();
    const cfg = { hit: [140, 60, .18, 'square', .25], block: [420, 300, .08, 'triangle', .15], whoosh: [800, 200, .12, 'sawtooth', .05], super: [80, 400, .8, 'sawtooth', .2], ko: [200, 40, .9, 'square', .3], boom: [60, 30, .6, 'sine', .5] }[type] || [300, 200, .1, 'sine', .1];
    o.type = cfg[3]; o.frequency.setValueAtTime(cfg[0], t); o.frequency.exponentialRampToValueAtTime(cfg[1], t + cfg[2]);
    gn.gain.setValueAtTime(cfg[4], t); gn.gain.exponentialRampToValueAtTime(.001, t + cfg[2]);
    o.connect(gn); gn.connect(AC.destination); o.start(t); o.stop(t + cfg[2] + .02);
  } catch (e) { /* audio optional */ }
}
Game.sfx = sfx;

/* ---------------- match ---------------- */
const M = Game.match = { active: false };
let ctx, canvas;
const particles = [];
const cam = { shake: 0, shakeT: 0, zoom: 1, zx: W / 2, zy: GROUND - 150 };
let flash = null, slowmo = 1, slowT = 0, banner = null;

function emit(p) {
  particles.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, life: .6, size: 4, color: '#ffd27a', g: 0, drag: 0, glow: true, shape: 'dot', rot: 0, vr: 0, t: 0 }, p));
}
Game.emit = emit;
function burst(x, y, n, color, speed = 380, o = {}) {
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = speed * (.3 + Math.random() * .7); emit(Object.assign({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .3 + Math.random() * .4, size: 2 + Math.random() * 4, color, drag: 3 }, o)); }
}
Game.burst = burst;
const popups = [];
function popup(x, y, text, color) { popups.push({ x, y, text, color, t: 0 }); }
Game.popup = popup;
const MOVE_SHOUT = { special: w => (w || 'Shastra').split(/[ (&,]/)[0] + ' Prahar!', fkick: () => 'Vega Laat!', sweep: () => 'Dharti Ghaav!', grab: () => 'Pakad!' };
const CRIES = { arjuna: 'Gandiva taiyaar hai!', bhima: 'Aaj gada bolegi!', yudhishthira: 'Satya ki vijay ho.', nakula: 'Vega hi shakti hai!', sahadeva: 'Bhavishya dekh chuka hoon.', abhimanyu: 'Chakravyuh todunga!', ghatotkacha: 'Maya dekho!', duryodhana: 'Main Hastinapur ka yuvraj!', karna: 'Surya putra Karna!', bhishma: 'Pratigya atal hai.', drona: 'Shiksha ki pariksha!', ashwatthama: 'Krodh hi mera astra hai!', shakuni: 'Paasa palat gaya!', dushasana: 'Ab bachke dikha!' };
function shout(f, mv) { const fn = MOVE_SHOUT[mv]; if (fn && (!f.say || f.say.t > .6)) f.say = { text: (f.def.shouts && f.def.shouts[mv]) || fn(f.def.weapon), t: 0 }; }
function cry(f) { f.say = { text: f.def.cry || CRIES[f.id] || (f.def.side === 'kaurava' ? 'Hastinapur ke liye!' : 'Dharma ki jai!'), t: 0, long: true }; }
function drawSay(ctx, f, dt) {
  const s = f.say; if (!s || f.hidden) return; s.t += dt; const life = s.long ? 1.8 : 1.1; if (s.t > life) { f.say = null; return; }
  const a = Math.min(1, s.t / .12, (life - s.t) / .2), x = f.x + f.offset.x, y = GROUND + f.y + f.offset.y - 300;
  ctx.save(); ctx.globalAlpha = a; ctx.font = '700 17px Inter, sans-serif'; const w = ctx.measureText(s.text).width + 22;
  ctx.fillStyle = 'rgba(255,248,230,.95)'; ctx.strokeStyle = '#6b4a1e'; ctx.lineWidth = 2;
  const bx = U.clamp(x - w / 2, 8, W - w - 8);
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, y - 18, w, 34, 17) : ctx.rect(bx, y - 18, w, 34); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 7, y + 15); ctx.lineTo(x, y + 26); ctx.lineTo(x + 7, y + 15); ctx.fill();
  ctx.fillStyle = '#2a0c06'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s.text, bx + 11, y);
  ctx.restore();
}
function drawPopups(ctx, dt) {
  for (let i = popups.length - 1; i >= 0; i--) { const p = popups[i]; p.t += dt; if (p.t > .9) { popups.splice(i, 1); continue; }
    ctx.save(); ctx.globalAlpha = Math.min(1, (.9 - p.t) / .25); U.text(ctx, p.text, p.x, p.y - p.t * 40, 30 + 10 * U.easeOut(p.t / .15), p.color); ctx.restore(); }
}
function shake(mag, time = .3) { cam.shake = Math.max(cam.shake, mag); cam.shakeT = Math.max(cam.shakeT, time); }
Game.shake = shake;
function doFlash(color = '#fff', time = .2, alpha = .8) { flash = { color, time, t: 0, alpha }; }
Game.flash = doFlash;

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]; p.t += dt;
    if (p.t >= p.life) { particles.splice(i, 1); continue; }
    p.vy += p.g * dt; p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
  }
}
function drawParticles(ctx) {
  for (const p of particles) {
    const k = 1 - p.t / p.life;
    ctx.save(); ctx.globalAlpha = k; if (p.glow) ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = p.color; ctx.strokeStyle = p.color;
    if (p.shape === 'streak') { ctx.lineWidth = p.size; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .04, p.y - p.vy * .04); ctx.stroke(); }
    else if (p.shape === 'ring') { ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 + (1 - k) * 4), 0, Math.PI * 2); ctx.stroke(); }
    else if (p.shape === 'petal') { ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * .45, 0, 0, Math.PI * 2); ctx.fill(); }
    else if (p.draw) { p.draw(ctx, p, k); }
    else { ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (.5 + k * .5), 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
}

Game.startMatch = function (opts) {
  Object.assign(M, { active: true, p1id: opts.p1, p2id: opts.p2, diff: opts.diff || 'normal', stage: opts.stage || 'kurukshetra', round: 1, phase: 'intro', phaseT: 0, timer: 60, fx: null, demo: !!opts.demo, gallery: !!opts.gallery, result: null, projectiles: [], hideHud: false });
  M.p1 = newFighter(opts.p1, 420, 1, !!opts.demo); M.p2 = newFighter(opts.p2, 860, -1, true);
  M.p1.wins = 0; M.p2.wins = 0; particles.length = 0;
  resetRound();
  if (opts.gallery) { M.phase = 'fight'; M.timer = 99; M.p1.shakti = 100; M.p2.isCpu = false; M.p2.dummy = true; }
};
function resetRound() {
  const f1 = M.p1, f2 = M.p2;
  [[f1, 420, 1], [f2, 860, -1]].forEach(([f, x, fa]) => { const w = f.wins, sh = f.shakti; Object.assign(f, newFighter(f.id, x, fa, f.isCpu)); f.wins = w; f.shakti = M.round === 1 ? 0 : sh; });
  M.p1.isCpu = M.demo; M.timer = 60; M.phase = 'intro'; M.phaseT = 0; M.fx = null; M.projectiles = []; cam.zoom = 1; popups.length = 0;
  if (!M.demo) { cry(M.p1); setTimeout(() => { if (M.p2 && M.phase === 'intro') cry(M.p2); }, 700); }
}

/* ---------------- input ---------------- */
const keys = {}; const pressed = {};
Game.keys = keys;
const KEYMAP = { KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyJ: 'punch', KeyK: 'kick', KeyI: 'grab', KeyL: 'super', Space: 'super', Escape: 'pause' };
window.addEventListener('keydown', e => {
  const a = KEYMAP[e.code]; if (!a) return;
  if (M.active) e.preventDefault();
  if (!keys[a]) pressed[a] = true; keys[a] = true;
});
window.addEventListener('keyup', e => { const a = KEYMAP[e.code]; if (a) keys[a] = false; });
Game.press = a => { if (!keys[a]) pressed[a] = true; keys[a] = true; };
Game.release = a => { keys[a] = false; };

function humanInput(f) {
  const back = f.facing > 0 ? 'left' : 'right', fwd = f.facing > 0 ? 'right' : 'left';
  ['punch', 'kick', 'grab', 'super'].forEach(a => { if (pressed[a]) bufPush(f, a); });
  if (pressed.up) bufPush(f, 'up');
  return { fwd: keys[fwd], back: keys[back], up: keys.up, down: keys.down, human: true };
}

/* ---------------- CPU AI ---------------- */
const DIFF = { easy: { react: .55, block: .15, aggr: .45, sup: .25 }, normal: { react: .32, block: .4, aggr: .65, sup: .55 }, hard: { react: .16, block: .7, aggr: .85, sup: .85 } };
function cpuInput(f, o, dt) {
  const d = DIFF[M.diff] || DIFF.normal, ai = f.ai; ai.t -= dt;
  const dist = Math.abs(o.x - f.x);
  const i = { fwd: false, back: false, up: false, down: false, punch: false, kick: false, grab: false, super: false };
  const threat = o.state === 'move' && dist < 190;
  if (threat && !ai.blockDecided) { ai.blockDecided = true; ai.blocking = Math.random() < d.block; ai.lowBlock = o.move === 'sweep'; }
  if (!threat) ai.blockDecided = false;
  if (M.fx && M.fx.owner === o) return i;
  if (ai.blocking && threat) { i.back = true; i.down = ai.lowBlock; return i; }
  if (ai.t <= 0) {
    ai.t = d.react * (.6 + Math.random() * .8);
    const r = Math.random();
    if (f.shakti >= 100 && dist < 700 && Math.random() < d.sup && o.state !== 'block') ai.act = 'super';
    else if (f.def.projectile && dist > 320 && r < .5) ai.act = 'special';
    else if (dist > 150) ai.act = r < .12 ? 'jumpin' : r < .2 && M.diff !== 'easy' ? 'back' : 'approach';
    else if (r < d.aggr) ai.act = U.pick(['punch', 'punch', 'kick', 'special', 'sweep', 'grab', 'fkick', 'combo']);
    else ai.act = U.pick(['back', 'block', 'wait']);
    ai.hold = 0;
  }
  ai.hold += dt;
  switch (ai.act) {
    case 'approach': i.fwd = dist > 115; break;
    case 'back': i.back = true; break;
    case 'block': i.back = true; break;
    case 'jumpin': i.fwd = true; i.up = ai.hold < .05; if (f.y < -60 && dist < 160) { i.kick = true; ai.act = null; } break;
    case 'super': i.super = true; ai.act = null; break;
    case 'special': i.fwd = true; i.punch = true; ai.act = null; break;
    case 'fkick': i.fwd = true; i.kick = true; ai.act = null; break;
    case 'sweep': i.down = true; i.kick = true; ai.act = null; break;
    case 'grab': if (dist < 95) { i.grab = true; ai.act = null; } else i.fwd = true; break;
    case 'combo': if (f.state !== 'move' || f.hitDone) { i.punch = Math.random() < .6; i.kick = !i.punch; } if (ai.hold > .9) ai.act = null; break;
    case 'punch': i.punch = true; ai.act = null; break;
    case 'kick': i.kick = true; ai.act = null; break;
  }
  return i;
}

/* ---------------- fighter update ---------------- */
function canAct(f) { return ['idle', 'walk', 'crouch', 'block'].includes(f.state) || (f.state === 'jump'); }
function setState(f, s) { f.state = s; f.st = 0; }
let moveSeq = 0;
function startMove(f, m) { f.state = 'move'; f.move = m; f.st = 0; f.hitDone = false; f.moveId = ++moveSeq; sfx('whoosh'); }

/* ---- input buffer: presses are kept ~0.3 s so moves pressed during recovery/hitstun still come out ---- */
const BUF = .3, LENIENT = .075, MAX_CHAIN = 3;
function bufPush(f, a) { (f.buf || (f.buf = [])).push({ a, t: M.clock || 0 }); }
function bufKeepAlive(f) { if (f.buf && f.buf.length) { const now = M.clock || 0; f.buf.forEach(b => { b.t = now; }); if (f.buf.length > 3) f.buf.splice(0, f.buf.length - 3); } }
function bufTake(f, kinds) {
  if (!f.buf) return null;
  const now = M.clock || 0; f.buf = f.buf.filter(b => now - b.t <= BUF);
  const i = f.buf.findIndex(b => kinds.includes(b.a)); if (i < 0) return null;
  return f.buf.splice(i, 1)[0];
}
function groundMove(a, inp) {
  if (a === 'grab') return 'grab';
  if (a === 'punch') return inp.down ? 'cpunch' : inp.fwd ? 'special' : 'punch';
  return inp.down ? 'sweep' : inp.fwd ? 'fkick' : 'kick';
}
function beginAttack(f, mv) { startMove(f, mv); f.leniency = true; if (mv === 'special' && f.def.projectile) f.shooting = true; shout(f, mv); }
const CHAINABLE = { punch: 1, kick: 1, cpunch: 1, special: 1, fkick: 1, sweep: 1 };

function updateFighter(f, o, dt, inp) {
  f.st += dt; if (f.flashT > 0) f.flashT -= dt; if (f.comboT > 0) { f.comboT -= dt; if (f.comboT <= 0) f.combo = 0; }
  const spd = 290 * f.def.stats.speed;
  const onGround = f.y >= 0;
  ['punch', 'kick', 'grab', 'super'].forEach(a => { if (inp[a]) bufPush(f, a); }); // CPU presses use the same path
  if (f.state !== 'move' && f.state !== 'hit' && f.state !== 'down' && f.state !== 'ko' && f.state !== 'super' && f.state !== 'throw' && f.state !== 'victory') f.facing = o.x > f.x ? 1 : -1;
  // supers (buffered)
  const superReady = (canAct(f) || f.state === 'move') && !M.fx && M.phase === 'fight' && f.shakti >= 100;
  if (superReady && bufTake(f, ['super'])) { f.vx = 0; f.vy = 0; f.y = 0; startSuper(f, o); return; } // in the air: drop straight into the finisher
  // busy (attacking, airborne, hit, knocked down): keep every press alive so it fires the moment the fighter is free
  if (f.state === 'move' || f.state === 'hit' || f.state === 'down' || f.state === 'getup' || f.state === 'throw' || !onGround) bufKeepAlive(f);
  switch (f.state) {
    case 'idle': case 'walk': case 'crouch': case 'block': {
      const b = bufTake(f, ['punch', 'kick', 'grab']);
      if (b) { f.chain = 0; beginAttack(f, groundMove(b.a, inp)); break; }
      const wantJump = inp.up || bufTake(f, ['up']);
      if (wantJump && onGround) { f.vy = -820 * f.def.stats.jump; f.vx = inp.fwd ? spd * f.facing * 1.1 : inp.back ? -spd * f.facing : 0; setState(f, 'jump'); if (f.buf) f.buf = f.buf.filter(x => x.a !== 'up'); break; }
      const blockingNow = inp.back && (o.state === 'move' || o.state === 'super' || M.projectiles.some(p => p.owner === o));
      if (inp.back && (blockingNow || f.state === 'block')) { if (f.state !== 'block') setState(f, 'block'); f.crouchBlock = !!inp.down; f.vx = 0; if (!blockingNow && f.st > .25) setState(f, 'idle'); break; }
      if (inp.down) { if (f.state !== 'crouch') setState(f, 'crouch'); f.vx = 0; break; }
      if (inp.fwd) { f.vx = spd * f.facing; if (f.state !== 'walk') setState(f, 'walk'); f.walkPhase += dt * 11; }
      else if (inp.back) { f.vx = -spd * .75 * f.facing; if (f.state !== 'walk') setState(f, 'walk'); f.walkPhase -= dt * 9; }
      else { f.vx = 0; if (f.state !== 'idle') setState(f, 'idle'); }
      break;
    }
    case 'jump': {
      const b = bufTake(f, ['punch', 'kick']);
      if (b) startMove(f, b.a === 'punch' ? 'apunch' : 'akick');
      break;
    }
    case 'move': {
      const m = MOVES[f.move];
      // leniency: direction or 2nd button arriving just after the press upgrades the move (fwd+P, down+K, J+K grab)
      if (f.leniency && f.st <= LENIENT && onGround) {
        const pair = f.buf && f.buf.find(b => (f.move === 'punch' || f.move === 'cpunch' || f.move === 'special') ? b.a === 'kick' : (f.move === 'kick' || f.move === 'sweep' || f.move === 'fkick') ? b.a === 'punch' : false);
        let up = null;
        if (pair) { f.buf.splice(f.buf.indexOf(pair), 1); up = 'grab'; }
        else if (f.move === 'punch' && inp.fwd) up = 'special';
        else if (f.move === 'punch' && inp.down) up = 'cpunch';
        else if (f.move === 'kick' && inp.down) up = 'sweep';
        else if (f.move === 'kick' && inp.fwd) up = 'fkick';
        if (up) { const st = f.st; beginAttack(f, up); f.st = Math.min(st, MOVES[up].a * .8); f.leniency = false; break; }
      } else f.leniency = false;
      if (onGround) f.vx = 0;
      if (m.lunge && f.st < m.a + .05) f.vx = m.lunge * f.facing;
      if (f.st >= m.a && f.st <= m.b && !f.hitDone) {
        if (f.shooting) { f.hitDone = true; f.shooting = false; spawnProjectile(f); }
        else tryHit(f, o, m);
      }
      // chains: P-P-P, P-P-K, P-K-K, K-K, down+P into P/K — after the active frames, hit or miss
      if (onGround && CHAINABLE[f.move] && f.st > m.b && (f.chain || 0) < MAX_CHAIN) {
        const b = bufTake(f, ['punch', 'kick']);
        if (b) { const c = (f.chain || 0) + 1; beginAttack(f, groundMove(b.a, inp)); f.chain = c; break; }
      }
      if (f.st >= m.dur) { f.connected = false; f.chain = 0; setState(f, onGround ? 'idle' : 'jump'); }
      break;
    }
    case 'hit': f.vx *= 1 - 8 * dt; if (f.st >= f.hitstun) setState(f, onGround ? 'idle' : 'jump'); break;
    case 'throw': if (f.st > .55) setState(f, 'idle'); break;
    case 'down': f.vx *= 1 - 6 * dt; if (f.st > .9 && f.hp > 0) setState(f, 'getup'); break;
    case 'getup': if (f.st > .45) setState(f, 'idle'); break;
  }
  // physics
  if (f.state !== 'super') {
    f.vy += 2300 * dt; f.y += f.vy * dt; f.x += f.vx * dt;
    if (f.y >= 0) { f.y = 0; f.vy = 0; if (f.state === 'jump') setState(f, 'idle'); if (f.state === 'move' && (f.move === 'apunch' || f.move === 'akick')) setState(f, 'idle'); }
  }
  f.x = U.clamp(f.x, 60, W - 60);
  // pushbox
  const minD = 86;
  if (Math.abs(f.x - o.x) < minD && Math.abs(f.y - o.y) < 120 && o.state !== 'down' && f.state !== 'down') {
    const push = (minD - Math.abs(f.x - o.x)) / 2 * (f.x < o.x ? -1 : 1); f.x += push; o.x -= push;
  }
  // pose smoothing
  const tp = targetPose(f, M.clock || 0); const k = f.state === 'move' ? 1 - Math.exp(-dt * 40) : 1 - Math.exp(-dt * 16);
  f.pose = lerpPose(f.pose, tp, k);
}

function spawnProjectile(f) {
  const pr = f.def.projectile;
  M.projectiles.push({ owner: f, x: f.x + f.facing * 70, y: GROUND - 160, vx: (pr.speed || 950) * f.facing, dmg: pr.dmg || 60, t: 0, def: pr });
  sfx('whoosh');
}
function updateProjectiles(dt) {
  for (let i = M.projectiles.length - 1; i >= 0; i--) {
    const p = M.projectiles[i]; p.t += dt; p.x += p.vx * dt;
    const o = p.owner === M.p1 ? M.p2 : M.p1;
    if (Math.abs(p.x - o.x) < 40 && o.state !== 'down' && o.state !== 'ko' && o.y > -150 && !(o.state === 'crouch' && p.def.high !== false)) {
      applyHit(p.owner, o, { dmg: p.dmg, lvl: 'mid', push: 120 }, p.x, p.y);
      M.projectiles.splice(i, 1); continue;
    }
    if (p.x < -100 || p.x > W + 100) M.projectiles.splice(i, 1);
  }
}

function tryHit(f, o, m) {
  const dx = (o.x - f.x) * f.facing;
  if (dx < 0 || dx > m.range) return;
  if (Math.abs(o.y - f.y) > 150) return;
  if (o.state === 'down' || o.state === 'ko' || o.state === 'super' || o.state === 'getup') return;
  if (m.lvl === 'grab' && (o.y < 0)) return;
  f.hitDone = true;
  applyHit(f, o, m, f.x + f.facing * m.range * .7, GROUND + f.y - (m.lvl === 'low' ? 40 : 170));
}
function applyHit(f, o, m, hx, hy) {
  const blocking = o.state === 'block' && m.lvl !== 'grab' && !(m.lvl === 'low' && !o.crouchBlock);
  if (blocking) {
    o.vx = -o.facing * 140; f.shakti = Math.min(100, f.shakti + 2); o.shakti = Math.min(100, o.shakti + 3);
    burst(hx, hy, 8, '#bfe3ff', 250); sfx('block'); o.st = 0; return;
  }
  f.connected = true;
  f.combo = (f.comboT > 0 ? f.combo : 0) + 1; f.comboT = 1.1;
  const counter = o.state === 'move' && MOVES[o.move] && o.st <= MOVES[o.move].b;
  if (counter) popup(o.x, GROUND + o.y - 360, 'COUNTER!', '#ffd36b');
  const scale = (f.combo > 2 ? Math.max(.5, 1 - (f.combo - 2) * .12) : 1) * (counter ? 1.25 : 1);
  const dmg = Math.round(m.dmg * scale);
  o.hp = Math.max(0, o.hp - dmg); o.flashT = .08;
  f.shakti = Math.min(100, f.shakti + 9); o.shakti = Math.min(100, o.shakti + 5);
  burst(hx, hy, m.lvl === 'grab' ? 6 : 14, U.pick(['#ffd27a', '#ff9a3c', '#fff1c9']), 420);
  emit({ x: hx, y: hy, shape: 'ring', size: 10, life: .25, color: '#fff3c4' });
  sfx('hit'); shake(m.dmg > 60 ? 10 : 5, .15);
  if (m.lvl === 'grab') { setState(f, 'throw'); o.vx = o.facing * -380; o.vy = -500; o.y = -1; setState(o, 'down'); shake(14, .25); }
  else if (m.down || o.hp <= 0 || o.y < 0) { setState(o, 'down'); o.vx = -o.facing * 260; o.vy = o.y < 0 ? 0 : -300; o.y = Math.min(o.y, -1); }
  else { setState(o, 'hit'); o.hitstun = .2; o.vx = -o.facing * (m.push || 60) * 1.8; }
  if (o.hp <= 0) koFighter(o, f);
}

/* ---------------- finishers ---------------- */
function startSuper(f, o) {
  const fin = f.def.finisher || Game.fighters.sainik.finisher;
  f.shakti = 0; setState(f, 'super'); f.vx = 0;
  const blocked = o.state === 'block' && o.y >= 0;
  const fx = {
    t: 0, dur: fin.duration || 4, owner: f, A: f, D: o, dir: f.facing, W, H, GROUND, data: {}, dealt: 0, blocked, dim: .55, zoom: 1,
    hit(frac, opts = {}) {
      if (fx.dealt >= 1) return; frac = Math.min(frac, 1 - fx.dealt); fx.dealt += frac;
      const dmg = Math.round(SUPER_DMG * frac * (fx.blocked ? 0 : 1));
      o.hp = Math.max(0, o.hp - dmg); o.flashT = .1; sfx('hit');
      if (!fx.blocked) { const x = opts.x != null ? opts.x : o.x, y = opts.y != null ? opts.y : GROUND + o.y - 160; burst(x, y, 18, opts.color || '#ffe08a', 520); }
      else burst(o.x, GROUND - 160, 10, '#bfe3ff', 260);
      shake(opts.shake != null ? opts.shake : 14, .2);
    },
    shake, flash: doFlash, emit, burst, sfx, util: U,
    at(who, joint) { return Game.world(who === 'A' ? f : o, joint); },
    pose(who, p) { (who === 'A' ? f : o).poseOverride = p; },
    defOffset(x, y, rot = 0) { o.offset.x = x; o.offset.y = y; o.offset.rot = rot; },
    atkOffset(x, y, rot = 0) { f.offset.x = x; f.offset.y = y; f.offset.rot = rot; }
  };
  M.fx = fx; o.state === 'move' && setState(o, 'idle');
  if (!blocked) { setState(o, 'hit'); o.hitstun = 99; } else { o.poseOverride = 'block'; }
  sfx('super'); doFlash('#fff3c4', .25, .7);
  banner = { text: fin.name || 'Finisher', sub: fin.weapon || f.def.weapon || '', t: 0, color: f.def.side === 'kaurava' ? '#ff6a4d' : '#ffd36b' };
  try { fin.start && fin.start(fx); } catch (e) { console.error('finisher start', f.id, e); }
}
function updateFx(dt) {
  const fx = M.fx; if (!fx) return;
  fx.t += dt;
  const fin = fx.owner.def.finisher || Game.fighters.sainik.finisher;
  try { fin.update && fin.update(fx, dt); } catch (e) { console.error('finisher update', fx.owner.id, e); fx.t = fx.dur; }
  cam.zoom = U.lerp(cam.zoom, fx.zoom || 1, 1 - Math.exp(-dt * 4));
  if (fx.t >= fx.dur) endFx();
}
function endFx() {
  const fx = M.fx; if (!fx) return;
  const f = fx.owner, o = fx.D;
  if (fx.dealt < 1) { const rem = 1 - fx.dealt; fx.dealt = 1; o.hp = Math.max(0, o.hp - Math.round(SUPER_DMG * rem * (fx.blocked ? 0 : 1))); }
  try { const fin = f.def.finisher; fin && fin.end && fin.end(fx); } catch (e) { console.error(e); }
  [f, o].forEach(x => { x.poseOverride = null; x.offset = { x: 0, y: 0, rot: 0 }; x.hidden = false; x.tint = null; x.hideWeapon = false; });
  setState(f, 'idle');
  if (fx.blocked) { setState(o, 'idle'); banner = { text: 'BLOCKED!', sub: '', t: 0, color: '#bfe3ff', small: true }; }
  else { setState(o, 'down'); o.vx = -o.facing * 200; o.y = -1; o.vy = -200; }
  M.fx = null; cam.zoom = 1;
  if (o.hp <= 0) koFighter(o, f);
  if (M.gallery) { M.galleryWait = 1.6; }
}

function koFighter(o, f) {
  if (M.phase !== 'fight') return;
  M.phase = 'ko'; M.phaseT = 0; o.hp = 0; setState(o, 'ko'); slowmo = .35; slowT = 1.2; sfx('ko');
  M.roundWinner = f; doFlash('#fff', .3, .6);
}

/* ---------------- main update ---------------- */
Game.step = function (rdt) {
  if (!M.active) return;
  if (Game.paused) return;
  let dt = Math.min(rdt, 1 / 30);
  if (slowT > 0) { slowT -= rdt; dt *= slowmo; if (slowT <= 0) slowmo = 1; }
  M.clock = (M.clock || 0) + dt;
  M.phaseT += dt;
  const f1 = M.p1, f2 = M.p2;
  if (banner) { banner.t += rdt; if (banner.t > (banner.small ? 1.2 : 2.2)) banner = null; }
  if (flash) { flash.t += rdt; if (flash.t > flash.time) flash = null; }
  if (cam.shakeT > 0) { cam.shakeT -= rdt; if (cam.shakeT <= 0) cam.shake = 0; }
  updateParticles(dt);
  if (M.phase === 'intro') { idleUpdate(f1, f2, dt); idleUpdate(f2, f1, dt); if (M.phaseT > 1.6) { M.phase = 'fight'; M.phaseT = 0; } }
  else if (M.phase === 'fight') {
    if (M.fx) { updateFx(dt); poseOnly(f1, dt); poseOnly(f2, dt); }
    else {
      const i1 = f1.isCpu ? cpuInput(f1, f2, dt) : humanInput(f1);
      const i2 = f2.dummy ? {} : f2.isCpu ? cpuInput(f2, f1, dt) : {};
      updateFighter(f1, f2, dt, i1); updateFighter(f2, f1, dt, i2); updateProjectiles(dt);
      if (!M.gallery) { M.timer -= dt; if (M.timer <= 0) { M.timer = 0; const w = f1.hp / f1.maxHp >= f2.hp / f2.maxHp ? f1 : f2; koFighter(w === f1 ? f2 : f1, w); } }
      else {
        f2.hp = Math.max(f2.hp, f2.maxHp * .3); if (f2.state === 'ko') setState(f2, 'down');
        if (M.galleryWait > 0) { M.galleryWait -= dt; if (M.galleryWait <= 0) { f1.shakti = 100; if (Game.onGalleryDone) Game.onGalleryDone(); } }
      }
    }
  } else if (M.phase === 'ko') {
    const w = M.roundWinner, l = w === f1 ? f2 : f1;
    if (M.fx) { updateFx(dt); }
    poseOnly(l, dt); l.vy += 2300 * dt; l.y = Math.min(0, l.y + l.vy * dt); l.x = U.clamp(l.x + l.vx * dt, 60, W - 60); l.vx *= 1 - 3 * dt;
    if (M.phaseT > 1.2 && w.state !== 'victory') { setState(w, 'victory'); }
    poseOnly(w, dt);
    if (M.phaseT > 3.2) {
      w.wins++;
      if (w.wins >= 2) { M.phase = 'end'; M.phaseT = 0; M.result = w === f1 ? 'win' : 'lose'; if (Game.onMatchEnd) Game.onMatchEnd(M.result, w); }
      else { M.round++; resetRound(); }
    }
  } else if (M.phase === 'end') { poseOnly(f1, dt); poseOnly(f2, dt); }
  for (const k in pressed) pressed[k] = false;
};
function idleUpdate(f, o, dt) { f.facing = o.x > f.x ? 1 : -1; f.st += dt; poseOnly(f, dt); }
function poseOnly(f, dt) { f.st += dt; if (f.flashT > 0) f.flashT -= dt; const tp = targetPose(f, M.clock || 0); f.pose = lerpPose(f.pose, tp, 1 - Math.exp(-dt * 14)); }

/* ---------------- render ---------------- */
Game.render = function () {
  if (!ctx || !M.active) return;
  const f1 = M.p1, f2 = M.p2, fx = M.fx;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  const sx = cam.shake ? U.rand(-cam.shake, cam.shake) : 0, sy = cam.shake ? U.rand(-cam.shake, cam.shake) : 0;
  const z = cam.zoom;
  if (fx) { cam.zx = U.lerp(cam.zx, (f1.x + f2.x) / 2, .08); }
  else cam.zx = U.lerp(cam.zx, W / 2, .1);
  const zk = U.clamp((z - 1) * 4, 0, 1);
  const cx = U.lerp(W / 2, U.clamp(cam.zx, W / (2 * z), W - W / (2 * z)), zk), cy = U.lerp(H / 2, GROUND - 190, zk);
  ctx.translate(W / 2 + sx, H / 2 + sy); ctx.scale(z, z); ctx.translate(-cx, -cy);
  ctx.drawImage(paintStage(M.stage), -40, -40, W + 80, H + 80);
  if (fx) {
    const fin = fx.owner.def.finisher || Game.fighters.sainik.finisher;
    ctx.save(); ctx.fillStyle = `rgba(5,2,10,${fx.dim * U.ramp(fx.t, 0, .35)})`; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.restore();
    try { fin.drawBack && fin.drawBack(ctx, fx); } catch (e) { console.error('drawBack', e); }
  }
  // projectiles
  for (const p of M.projectiles) { if (p.def.draw) { ctx.save(); p.def.draw(ctx, p); ctx.restore(); } else U.arrow(ctx, p.x, p.y, p.vx > 0 ? 0 : Math.PI, 60, '#f2d27a', 'rgba(255,200,80,.5)'); }
  const order = fx ? [fx.D, fx.A] : (f1.state === 'move' ? [f2, f1] : [f1, f2]);
  order.forEach(f => drawFighter(ctx, f, M.clock || 0));
  drawParticles(ctx);
  const rdt = Math.min(.05, (performance.now() - (Game._lastR || performance.now())) / 1000); Game._lastR = performance.now();
  if (!fx) { drawSay(ctx, f1, rdt); drawSay(ctx, f2, rdt); }
  drawPopups(ctx, rdt);
  if (fx) { const fin = fx.owner.def.finisher || Game.fighters.sainik.finisher; try { fin.drawFront && fin.drawFront(ctx, fx); } catch (e) { console.error('drawFront', e); } }
  ctx.restore();
  if (flash) { ctx.save(); ctx.globalAlpha = flash.alpha * (1 - flash.t / flash.time); ctx.fillStyle = flash.color; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (fx) { // cinematic letterbox
    const k = U.easeOut(U.ramp(fx.t, 0, .3)) * (1 - U.ramp(fx.t, fx.dur - .3, fx.dur));
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, 70 * k); ctx.fillRect(0, H - 70 * k, W, 70 * k);
  }
  if (!M.hideHud) drawHud();
  drawBrand(fx);
};
// creator mark — "Uv™ · Utsav Patel"
Game.brand = { text: 'Uv', by: 'Utsav Patel', img: null };
function drawBrand(fx) {
  const b = Game.brand; if (!b || M.demo) return;
  const top = b.pos === 'top' && !fx, x = W - 20, y = top ? 132 : H - 30;
  ctx.save(); ctx.globalAlpha = fx ? .95 : .72;
  const hasImg = b.img && b.img.complete && b.img.naturalWidth;
  if (hasImg) ctx.drawImage(b.img, x - 78, y - 26, 64, 45);
  else { ctx.font = 'italic 700 26px Georgia, serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffd36b'; ctx.fillText(b.text, x - 16, y - 4); }
  ctx.fillStyle = '#ffd36b'; ctx.font = '700 11px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('\u2122', x - 14, y - 16);
  ctx.font = '600 10px Inter, sans-serif'; ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(255,242,207,.75)';
  ctx.fillText('by ' + b.by, x, y + 22);
  ctx.restore();
}

function drawBar(x, y, w, h, k, col, flip) {
  ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.fillStyle = '#3a0d0d'; ctx.fillRect(x, y, w, h);
  const ww = w * U.clamp(k, 0, 1);
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, shade(col, .2)); g.addColorStop(1, shade(col, -.15));
  ctx.fillStyle = g; ctx.fillRect(flip ? x + w - ww : x, y, ww, h);
}
function drawHud() {
  const f1 = M.p1, f2 = M.p2;
  if (M.fx) {
    if (banner && !banner.small) drawBanner();
    return;
  }
  [[f1, 60, false], [f2, W - 60 - 480, true]].forEach(([f, x, flip]) => {
    f.hpShow = f.hpShow == null ? f.hp : U.lerp(f.hpShow, f.hp, .06);
    ctx.fillStyle = 'rgba(255,240,200,.6)'; const ww = 480 * U.clamp(f.hpShow / f.maxHp, 0, 1);
    drawBar(x, 34, 480, 26, 0, '#ffe08a', flip); ctx.fillStyle = 'rgba(255,240,200,.75)'; ctx.fillRect(flip ? x + 480 - ww : x, 34, ww, 26);
    drawBar(x, 34, 480, 26, f.hp / f.maxHp, f.def.side === 'kaurava' ? '#e2452f' : '#f0a81e', flip);
    const sk = f.shakti / 100, full = sk >= 1;
    drawBar(flip ? x + 480 - 300 : x, 70, 300, 12, sk, full ? '#7fe3ff' : '#4a7cff', flip);
    if (full) { const p = .5 + .5 * Math.sin(Date.now() / 120); U.glow(ctx, flip ? x + 480 - 150 : x + 150, 76, 170, `rgba(120,220,255,${.25 * p})`); }
    U.text(ctx, (full ? 'SHAKTI FULL — L' : 'SHAKTI'), flip ? x + 480 - 310 : x + 310, 77, 12, full ? '#bff4ff' : '#cfd8ff', flip ? 'right' : 'left', 'Inter, sans-serif');
    U.text(ctx, f.def.name.toUpperCase(), flip ? x + 480 : x, 18, 20, '#fff2cf', flip ? 'right' : 'left');
    for (let i = 0; i < 2; i++) { ctx.fillStyle = i < f.wins ? '#ffd36b' : 'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.arc(flip ? x + 20 + i * 22 : x + 460 - i * 22, 100, 7, 0, Math.PI * 2); ctx.fill(); }
    if (f.combo > 1 && f.comboT > 0) U.text(ctx, `${f.combo} HIT COMBO`, flip ? W - 120 : 120, 190, 26, '#ffd36b');
  });
  ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(W / 2 - 38, 24, 76, 52);
  U.text(ctx, M.gallery ? '∞' : String(Math.ceil(M.timer)), W / 2, 51, 34, '#fff2cf');
  if (M.phase === 'intro') { const k = U.easeOut(M.phaseT / .4); U.text(ctx, M.phaseT < 1 ? `ROUND ${M.round}` : 'YUDDH!', W / 2, H / 2 - 40, 72 * k, '#ffd36b'); }
  if (M.phase === 'ko') U.text(ctx, M.timer <= 0 ? 'TIME' : 'K.O.', W / 2, H / 2 - 40, 110, '#ff6a4d');
  if (banner) drawBanner();
}
function drawBanner() {
  const b = banner, k = U.easeOut(b.t / .3), out = U.ramp(b.t, b.small ? 1 : 1.8, b.small ? 1.2 : 2.2);
  ctx.save(); ctx.globalAlpha = 1 - out;
  if (!b.small) {
    const y = H * .2; const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, 'rgba(0,0,0,.65)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, y - 50, W, 100);
    U.text(ctx, b.text.toUpperCase(), W / 2 + (1 - k) * 300, y - 8, 54, b.color);
    if (b.sub) U.text(ctx, b.sub, W / 2 - (1 - k) * 300, y + 34, 18, '#fff2cf', 'center', 'Inter, sans-serif');
  } else U.text(ctx, b.text, W / 2, H / 2 - 100, 56 * k, b.color);
  ctx.restore();
}

/* ---------------- loop ---------------- */
Game.attach = function (cv, opts = {}) {
  canvas = cv; ctx = cv.getContext('2d'); cv.width = W; cv.height = H;
  if (opts.manual) {
    window.__step = (sec, fps = 60) => { const n = Math.round(sec * fps); for (let i = 0; i < n; i++) Game.step(1 / fps); Game.render(); };
    return;
  }
  let last = performance.now();
  const loop = now => { const dt = (now - last) / 1000; last = now; Game.step(dt); Game.render(); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
};
Game.triggerSuper = function () { const f = M.p1; if (!M.fx && M.phase === 'fight') { f.shakti = 100; f.state = 'idle'; startSuper(f, M.p2); } };

/* ---------------- default soldier (dummy + fallback finisher) ---------------- */
Game.register({
  id: 'sainik', name: 'Sainik', title: 'Foot soldier', side: 'kaurava', hidden: true, weapon: 'Spear',
  rig: { head: 'helmet', colors: { cloth: '#8c7b62', armour: '#5b4a3a', trim: '#b89b5e' }, beard: true,
    drawWeapon(ctx) { ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(70, 0); ctx.stroke(); ctx.fillStyle = '#ccc'; ctx.beginPath(); ctx.moveTo(70, -6); ctx.lineTo(92, 0); ctx.lineTo(70, 6); ctx.fill(); } },
  finisher: {
    name: 'Bhala Prahar', weapon: 'Spear', duration: 2.4,
    update(fx) { if (!fx.data.h && fx.t > 1) { fx.data.h = 1; fx.hit(1); } },
    drawFront(ctx, fx) { const k = fx.util.ramp(fx.t, .6, 1); fx.util.glow(ctx, fx.util.lerp(fx.A.x, fx.D.x, k), fx.GROUND - 160, 80, 'rgba(255,220,120,.8)'); }
  }
});
})();
