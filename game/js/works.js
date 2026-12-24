/* What the buildings do, beyond the numbers they change in sim.js: the ones that act by themselves, or once a day. Rules only. */
const Works = (() => {
  const M = typeof Sim !== 'undefined' ? Sim : require('./sim.js'), L = typeof Land !== 'undefined' ? Land : require('./land.js'), K = typeof Keep !== 'undefined' ? Keep : require('./keep.js'), Gd = typeof Gods !== 'undefined' ? Gods : require('./gods.js'), { WORKS } = typeof Gear !== 'undefined' ? Gear : require('./gear.js');
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), ghost = (h, name, x) => ({ id: name, house: h, name, might: 3, swift: 4, ghost: 1, x: x.x, z: x.z });
  let tk = 0;
  function tick(S, dt) {
    if (M.ended(S) || !S.e) return; if ((tk -= dt) > 0) return; tk = .5; dt = .5; const e = S.e;
    for (const h of M.IDS) { const H = S.house[h], W = H.works, on = k => W[k] >= 1, P = K.plan(h), g = P.gatePos, own = M.human(S, h); if (!M.count(S, h)) continue; M.as(S, own ? h : S.me, () => { const folk = S.units.filter(u => u.house === h && !u.down), foes = S.units.filter(u => !u.down && M.hostile(S, h, u.house));
      if (on('stakes')) for (const u of foes) if (!K.at(u) && dist(u, g) < 6.5) { u.b = { ...u.b, slow: S.t + 1.2 }; if (Math.hypot(u.vx || 0, u.vz || 0) > 1.4) M.__hurt(S, u, 1.6, ghost(h, 'The stakes', g), Math.atan2(u.z - g.z, u.x - g.x), { push: .1 }); }
      if (on('cauldron') && S.t > (H.boil || 0) && H.water >= 3) { const at = foes.filter(u => dist(u, g) < 3.6 && !(K.at(u) === h && dist(u, H) < 12)); if (at.length && H.gate.hp < M.GATE) { H.boil = S.t + 10; H.water -= 3; M.fx(S, 'scald', g, h); for (const u of at) M.__hurt(S, u, 15, ghost(h, 'Boiling water', g), Math.random() * 6.3, { push: 1.2 }); if (own) M.say(S, 'The cauldron goes over', g, 'good'); } }
      if (on('bolt') && S.t > (H.bolt || 0) && WORKS.bolt.h === h) { const p = M.site(h, 'bolt'), t = foes.filter(u => dist(u, p) < 45 * Math.max(.7, e.see) && !K.at(u)).sort((a, b) => dist(a, p) - dist(b, p))[0]; if (t) { H.bolt = S.t + 8; const y0 = L.y(p.x, p.z) + 3.4, V = 58, T = dist(t, p) / V, x = t.x + (t.vx || 0) * T, z = t.z + (t.vz || 0) * T, q = Math.atan2(z - p.z, x - p.x), d = Math.hypot(x - p.x, z - p.z), vy = (L.y(x, z) + 1.1 - y0) / (d / V) + 4.905 * d / V; S.arrows.push({ id: S.an = (S.an || 0) + 1, x: p.x, y: y0, z: p.z, vx: Math.cos(q) * V, vy, vz: Math.sin(q) * V, by: 'bolt' + h, h, m: 15, t: 0, stuck: 0 }); M.fx(S, 'loose', p); } }
      if (on('drill')) for (const u of folk) if (M.sworn(u) && K.at(u) === h && ['idle', 'rest'].includes(u.o.k)) M.xp(S, u, .035 * dt);
      if (on('table') && e.dark > .85 && e.night && H.supper !== e.n) { H.supper = e.n; const in_ = folk.filter(u => K.at(u) === h); if (in_.length > 2) { for (const u of in_) { M.trust(S, u, 1.6); u.hp = Math.min(u.max, u.hp + 12); } if (own) M.say(S, `${in_.length} at the long table tonight`, H, 'good'); } }
      if (H.dawn !== e.n) { const was = H.dawn; H.dawn = e.n; if (was == null) return;
        if (on('trophy') && H.hunted) M.renown(S, h, Math.min(3, Object.keys(H.hunted).filter(k => k !== 'hare' && k !== 'stoat').length * .5));
        if (own && on('shrine') && S.saga) { S.saga.grace = Math.min(10, S.saga.grace + .4); for (const i of Gd.ALL) if (Gd.WHO[i].h === h) Gd.joy(S, i, 5); }
        if (own && on('ravens') && S.wild) { const D = S.wild.herd, R = L.REGIONS.filter(r => !S.found[r.id]), X = [...R, ...M.SECRETS.filter(s => !S.places[s.id])].filter(p => !M.Fog.at(p.x, p.z)), p = X[Math.random() * X.length | 0]; S.wide = S.t + 7; S.wideAt = { x: D.x, z: D.z, r: 13 }; H.raven = p ? { x: p.x, z: p.z, at: S.t + 8 } : null; M.say(S, 'A raven is back. It has seen the herd', D, 'good'); } }
      if (own && H.raven && S.t > H.raven.at) { S.wide = S.t + 7; S.wideAt = { x: H.raven.x, z: H.raven.z, r: 11 }; M.say(S, 'A second raven has seen something under the snow', H.raven, 'good'); H.raven = null; } }); }
  }
  // What a rival would put up next: the plain useful things first, then whatever suits the house.
  const FIRST = ['forge', 'smoke', 'stores', 'gate', 'healer', 'well', 'tower', 'tannery', 'shed', 'cellar'];
  const next = (S, h) => { const W = S.house[h].works, ok = k => (!WORKS[k].h || WORKS[k].h === h) && W[k] == null; return FIRST.find(k => ok(k) && Math.random() < .7) || Object.keys(WORKS).filter(ok).sort(() => Math.random() - .5)[0]; };
  M.nextWork = next; return { tick, next };
})();
if (typeof module !== 'undefined') module.exports = Works;
