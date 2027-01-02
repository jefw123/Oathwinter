/* Roads nobody planned. Everybody who walks leaves the ground a little easier for the next person, so the next person goes the same way (path.js keeps the count, in S.worn and S.road). Over days a line of footprints becomes a path, and a path a road.
   This is what people do about it: which of their ways has become a road, the torches the Hands plant along one, going round to light them at dusk, and digging it out after a blizzard. The player never places any of it. waylight.js draws the torches. */
const Road = (() => {
  const L = typeof Land !== 'undefined' ? Land : require('./land.js'), K = typeof Keep !== 'undefined' ? Keep : require('./keep.js'), W = typeof Path !== 'undefined' ? Path : require('./path.js'), hyp = Math.hypot;
  const PATH = .20, HARD = .44, RIPE = .64, GAP = 8.6, MOST = 56, STAGE = ['', 'A path', 'A road', 'A torchlit road'];
  const posts = S => S.posts || (S.posts = []), ways = S => S.ways || (S.ways = {}), called = S => n => L.SRC[S.nodes[n].look].at.replace(/^(The|A) /, '').toLowerCase();
  const near = (S, x, z, r) => { let b = null, bd = r; for (const p of S.posts || []) { const d = hyp(p.x - x, p.z - z); if (d < bd) { bd = d; b = p; } } return b; };
  const wild = S => S.wx && (S.wx.kind === 'blizzard' || S.e.wind > 12.5), M = () => Sim, tell = (S, t, at, k = '') => Sim.tell(S, S.me, t, at, k);

  /* ---- Which ways have become roads ---- once a second, everybody out of doors notes what's under their feet, and when they get where they were going, that's how good the way there is */
  function note(S, p, n, there) { if (p.rw !== n) { p.rw = n; p.rs = p.rn = 0; } if (there) { if (p.rn >= 5) arrive(S, n, p.rs / p.rn, p); p.rs = p.rn = 0; return; } const N = S.nodes[n]; if (!K.at(p) && hyp(p.vx || 0, p.vz || 0) > .5 && hyp(p.x - N.x, p.z - N.z) > 7) { p.rs += W.road(p.x, p.z); p.rn++; } }
  function arrive(S, n, v, p) { const A = ways(S), w = A[n] || (A[n] = { v: 0, k: 0, top: 0 }); w.v += (v - w.v) * .25; const k = w.v > HARD ? 2 : w.v > PATH ? 1 : 0; if (k > w.k || w.v < PATH * .6) w.k = k; else if (w.k === 2 && w.v < HARD * .8) w.k = 1; if (w.k > w.top) { w.top = w.k; const c = called(S)(n); tell(S, w.k === 1 ? `A path has worn itself to the ${c}. It\u2019s quicker walking` : `The path to the ${c} has become a road, packed hard. People are soon there and back`, p, 'good'); } }

  /* ---- Torches ---- */
  const side = (S, p) => { const v = hyp(p.vx || 0, p.vz || 0); if (v < .4) return null; const ux = p.vx / v, uz = p.vz / v, last = near(S, p.x, p.z, 22), want = last ? Math.sign((last.x - p.x) * -uz + (last.z - p.z) * ux) || 1 : 1;
    for (const s of [want, -want]) for (const r of [1.5, 1.9, 2.3]) { const x = p.x - uz * r * s, z = p.z + ux * r * s; if (!W.open(x, z) || W.road(x, z) > .34 || K.at({ x, z, l: 0 }) || L.y(x, z) < L.WL + .2 || Math.abs(L.y(x, z) - L.y(p.x, p.z)) > .7) continue; const g = L.y(x + .5, z) - L.y(x - .5, z), h = L.y(x, z + .5) - L.y(x, z - .5); if (hyp(g, h) > .55) continue; return { x, z, sx: p.x - uz * (r - .75) * s, sz: p.z + ux * (r - .75) * s }; } return null; };
  function plant(S, p) { // somebody walking a good road, and no light for a while
    const H = S.house[p.house], A = posts(S); if (A.length >= MOST || H.wood < 14 || S.e.dark > .5 || wild(S) || p.home && p.n > 4.5 && Math.random() < .5) return false; if (W.road(p.x, p.z) < RIPE || W.worn(p.x, p.z) < .35 || K.at(p)) return false; const g = K.plan(p.house).gatePos; if (hyp(g.x - p.x, g.z - p.z) < 6 || near(S, p.x, p.z, GAP)) return false;
    if (S.court[p.house].P.some(q => q !== p && q.way && q.way.k === 'torch' && hyp(q.x - p.x, q.z - p.z) < GAP + 2)) return false; const q = side(S, p); if (!q) return false; H.wood -= 1; p.way = { k: 'torch', ...q, t: 3.4 }; return true; }
  function raise(S, p, w) { const A = posts(S); A.push({ x: w.x, z: w.z, on: S.e.dark > .12 ? 1 : 0, t: S.t }); S.fx.push({ k: 'plank', x: w.x, z: w.z, l: 0, t: 0 }); const n = p.node, R = n != null && ways(S)[n]; if (R) { R.lit = (R.lit || 0) + 1; if (R.lit === 2) { R.top = Math.max(R.top, 3); tell(S, `The Hands are putting torches up along the road to the ${called(S)(n)}. Nobody told them to`, w, 'good'); } } }

  /* ---- After a blizzard ---- what's drifted over, nearest first */
  let bur = [], burT = -99, burS = null; function buried(S) { if (burS === S && S.t >= burT && S.t - burT < 4) return bur; burS = S; burT = S.t; bur = []; for (const c in S.road) if (S.road[c] > .34 && W.pack[c] < 90) bur.push(+c); return bur; }
  const pos = c => [W.mid(c % W.N), W.mid(c / W.N | 0)];
  function drift(S, p) { const B = buried(S); let b = null, bd = 60; for (const c of B) { if (W.pack[c] >= 90) continue; const [x, z] = pos(c), d = hyp(x - p.x, z - p.z); if (d < bd) { bd = d; b = [x, z]; } } return b; }

  /* One of the Hands, before anything else they might do. walk: how the household gets about. True while it's keeping them */
  function tend(S, p, dt, walk) {
    if (S.seats || S.trial || p.house !== S.me || !S.road) return false; const w = p.way; if (p.ex === 'torch') p.ex = null; p.free = 0;
    if (w) { if (w.k !== 'light' && (wild(S) || S.e.dark > .6) || S.t - (w.at_ ?? (w.at_ = S.t)) > 70) { p.way = null; return false; }
      if (w.k === 'torch') { if (walk(S, p, w.sx, w.sz, .4, dt)) { p.act = 'peg'; p.stone = 0; p.at = Math.atan2(w.z - p.z, w.x - p.x); if ((w.t -= dt) <= 0) { raise(S, p, w); p.way = null; } } else p.act = ''; return true; }
      if (w.k === 'dig') { p.free = 1; if (w.t > 0 && walk(S, p, w.x, w.z, .9, dt)) { p.act = 'shovel'; p.at = w.a ?? (w.a = Math.atan2(w.z - p.z, w.x - p.x)); if ((w.t -= dt) <= 0) { for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (i * i + j * j < 6 && W.road(w.x + i, w.z + j) > .2) W.tread(S, w.x + i, w.z + j, 1, 5); const q = drift(S, p); if (q) { w.x = q[0]; w.z = q[1]; w.t = 1.7; w.a = null; w.at_ = S.t; } else p.way = null; } } else p.act = ''; return true; }
      if (w.k === 'light') { const q = posts(S).filter(o => !o.on).sort((a, b) => hyp(a.x - p.x, a.z - p.z) - hyp(b.x - p.x, b.z - p.z))[0]; if (!q || wild(S) || S.e.dark > .92) { p.way = null; return false; } p.ex = 'torch'; if (walk(S, p, q.x, q.z, 1.1, dt)) { p.act = 'watch'; p.at = Math.atan2(q.z - p.z, q.x - p.x); w.t += dt; if (w.t > .9) { q.on = 1; w.t = 0; w.at_ = S.t; } } else { p.act = ''; w.t = 0; } return true; } return false; }
    if (S.t < (p.wy || 0)) return false; p.wy = S.t + .5 + Math.random() * .2; const C = S.court[p.house], hands = C.P.filter(q => q.hp > 0 && !q.learn && !q.way).length; if (p.learn) return false;
    /* a light as they go by */ if (S.e.dark > .08 && !wild(S)) { const q = near(S, p.x, p.z, 2.6); if (q && !q.on) q.on = 1; }
    const doing = k => C.P.reduce((n, q) => n + (q.way && q.way.k === k ? 1 : 0), 0), A = posts(S);
    if (A.length && S.e.dark > .10 && S.e.dark < .8 && S.e.tc > Sim.DAY - 80 && !wild(S) && !p.home && !doing('light') && A.some(q => !q.on)) { p.way = { k: 'light', t: 0 }; return true; }
    if (!wild(S) && S.e.dark < .4 && !p.home && hands > 1 && S.wx.kind !== 'blizzard' && doing('dig') < (hands > 5 ? 2 : 1)) { const B = buried(S); if (B.length > 10) { const q = drift(S, p); if (q) { p.way = { k: 'dig', x: q[0], z: q[1], t: 1.7 }; return true; } } }
    return plant(S, p); }

  let acc = 0; function tick(S, dt) {
    if (S.seats || S.trial || !S.road || !S.court) return; if ((acc += dt) < 1) return; const st = acc; acc = 0; const A = posts(S), e = S.e;
    for (const p of (S.court[S.me] || { P: [] }).P) if (p.node != null && ['picker', 'feller', 'drawer'].includes(p.r) && !p.way && !p.home) note(S, p, p.node, p.act === 'chop' || p.act === 'pick');
    for (const u of S.units) if (u.house === S.me && !u.down && u.o.k === 'gather' && u.o.node >= 0 && !u.pack) { const N = S.nodes[u.o.node]; if (N) note(S, u, u.o.node, hyp(u.x - N.x, u.z - N.z) < 6 && hyp(u.vx, u.vz) < .3); }
    for (let i = A.length - 1; i >= 0; i--) { const q = A[i]; if (q.on && (e.dark < .04 && !(S.wx.fog > .5) || wild(S) && Math.random() < .10 * st)) q.on = 0; /* out at sunrise, or blown out */ if (!q.on && e.dark > .88 && !wild(S) && Math.random() < .08 * st) q.on = 1; /* somebody went out with a brand */
      if (Math.random() < .05 * st) { let r = 0; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) r = Math.max(r, W.road(q.x + a, q.z + b)); if (r < .24) A.splice(i, 1); } } }

  /* A lit torch is as good as somebody standing there, and whoever's near one sees further */
  const lights = S => (S.posts || []).filter(q => q.on), glow = (S, u) => { const q = S.posts && S.posts.length && near(S, u.x, u.z, 9); return q && q.on ? 1 : 0; };
  const at = (S, x, z) => { const r = W.road(x, z), o = W.worn(x, z); return { v: r, clear: o, k: r < PATH ? 0 : near(S, x, z, 10) ? 3 : r > HARD ? 2 : 1, name: STAGE[r < PATH ? 0 : near(S, x, z, 10) ? 3 : r > HARD ? 2 : 1] }; };
  return { tick, tend, near, lights, glow, at, buried, posts, ways, PATH, HARD, RIPE, STAGE };
})();
if (typeof module !== 'undefined') module.exports = Road;
