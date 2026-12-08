/* Example fighter — shows the full contract. Not in the roster (hidden:true). */
Game.register({
  id: '_example', name: 'Example Yoddha', title: 'Template warrior', side: 'pandava', hidden: true,
  weapon: 'Gada (mace)', blurb: 'One-line lore shown on the select screen.',
  stats: { speed: 1, jump: 1, health: 1 },          // each clamped to 0.8–1.2
  rig: {
    build: { height: 1.0, bulk: 1.15 },              // height 0.9–1.15, bulk 0.85–1.4
    head: 'crown',                                    // crown | tallcrown | turban | helmet | topknot | jata
    colors: { skin: '#b97a4a', hair: '#1a1210', cloth: '#f0c14b', armour: '#7a2a1a', trim: '#ffd36b', accent: '#2a6fdb', jewel: '#ff3355' },
    moustache: true, beard: false, tilak: '#ff5a1f', angryBrow: false, hairLong: true,
    // weapon in FRONT hand. Origin = hand, +x points out along the forearm direction.
    drawWeapon(ctx, f) {
      ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(55, 0); ctx.stroke();
      ctx.fillStyle = '#d9a93a'; ctx.beginPath(); ctx.arc(70, 0, 20, 0, Math.PI * 2); ctx.fill();
    },
    // optional: extra layers (cape, aura). J = joint positions in local fighter space (facing right, feet at 0,0)
    decorate(ctx, J, f, layer) { if (layer === 'back' && f.state === 'super') Game.util.glow(ctx, J.chest[0], J.chest[1], 120, 'rgba(255,200,80,.5)'); }
  },
  // optional pose overrides (same keys as Game.POSES): special (forward+punch peak), windup, super, victory ...
  poses: {},
  // optional ranged special (forward+punch shoots instead of melee)
  // projectile: { speed: 1000, dmg: 60, draw(ctx, p) { Game.util.arrow(ctx, p.x, p.y, p.vx > 0 ? 0 : Math.PI, 60); } },
  finisher: {
    name: 'Gada Prahar', weapon: 'Gada (mace)', duration: 3.5,
    start(fx) { fx.zoom = 1.15; fx.pose('A', 'super'); },
    update(fx, dt) {
      const d = fx.data;
      if (fx.t > 1.2 && !d.slam) { d.slam = 1; fx.hit(1, { shake: 26 }); fx.flash('#ffd36b', .25, .7); fx.sfx('boom'); fx.burst(fx.D.x, fx.GROUND - 10, 40, '#ffb347', 700, { g: 900 }); fx.pose('A', 'strike'); }
      if (d.slam) fx.defOffset(0, -Math.sin(Math.min(1, (fx.t - 1.2) / .8) * Math.PI) * 120, 0);
    },
    drawBack(ctx, fx) { fx.util.glow(ctx, fx.A.x, fx.GROUND - 160, 220 * fx.util.ramp(fx.t, 0, 1), 'rgba(255,160,60,.6)'); },
    drawFront(ctx, fx) { if (fx.data.slam) fx.util.ring(ctx, fx.D.x, fx.GROUND, (fx.t - 1.2) * 600, '#ffd36b', 8, 1 - fx.util.ramp(fx.t, 1.2, 2.2)); }
  }
});
