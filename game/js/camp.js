/* The people who come asking for shelter, and the camp they make outside the gate for as long as they're kept waiting: a fire and a lean-to for the first of them, then tents, more fires, a cart, washing on a line.
   How many are waiting is C.wait (court.js) and everything here follows from that, so nothing of it is saved and it changes nothing about the household. tents.js draws it. */
const Camp = (() => {
  const L = Land, K = Keep, M = Sim, TAU = Math.PI * 2, hyp = Math.hypot, { clamp } = L, MOST = 24, hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const LIKE = ['lean', 'ridge', 'ridge', 'cone', 'bell', 'ridge', 'lean', 'cone', 'bell', 'ridge', 'ridge', 'lean', 'cone', 'bell'], WIDE = { lean: 1.15, ridge: 1.2, cone: 1.25, bell: 1.45 };
  let S_ = null, W = [], T = [], lay = null, gone = [], id = 1000, fires = [], props = [], blocks = [], round = null;

  /* ---- Where it goes ---- open, level ground near the foot of the way up to the gate, clear of the road, the trees people cut and the water. Worked out once for each valley */
  const plans = {};
  function ground(S, h) {
    const P = K.plan(h), f = P.nodes[P.foot], key = h + f.x.toFixed(1) + f.z.toFixed(1); if (plans[key]) return plans[key]; Path.survey(); const s = P.s, C = L.CAMPS[s], road = [];
    for (const n of [{ x: 0, z: 0 }, ...L.NODES.map((n, i) => ({ x: S.nodes[i].x, z: S.nodes[i].z, s: n.s })).filter(n => hyp(n.x - f.x, n.z - f.z) < 46).slice(0, 7)]) { let a = f; for (const b of Path.plan(S, f.x, f.z, n.x, n.z, 0, [])) { const d = hyp(b.x - a.x, b.z - a.z), m = Math.ceil(d / 1.2); for (let i = 0; i <= m; i++) { const q = { x: a.x + (b.x - a.x) * i / m, z: a.z + (b.z - a.z) * i / m, main: !n.s }; if (hyp(q.x - f.x, q.z - f.z) < 44) road.push(q); } a = b; } }
    const off = (x, z) => road.reduce((m, q) => Math.min(m, hyp(q.x - x, q.z - z) + (q.main ? 0 : .8)), 99), far = (l, r) => l.every(q => hyp(q.x - q.px, q.z - q.pz) > r);
    const ok = (x, z, r) => { if (hyp(x, z) > L.R - 8 || K.at({ x, z, l: 0 })) return false; const y = L.y(x, z); if (y < L.WL + .3) return false; let lo = y, hi = y; for (const [q, n] of [[r * .5, 5], [r, 10]]) for (let i = 0; i < n; i++) { const a = i / n * TAU, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q, v = L.y(X, Z); if (!Path.open(X, Z) || K.at({ x: X, z: Z, l: 0 })) return false; lo = Math.min(lo, v); hi = Math.max(hi, v); } return hi - lo < .34 * r; };
    const away = (x, z) => S.nodes.every(n => hyp(n.x - x, n.z - z) > 4.6) && L.BASINS.every(b => hyp(b.x - x, b.z - z) > b.r + 4) && Object.values(L.SPOT).every(q => hyp(q.x - x, q.z - z) > 9);
    const open = []; for (let a = -36; a <= 36; a += 1.1) for (let b = -36; b <= 36; b += 1.1) { const d = hyp(a, b), x = f.x + a, z = f.z + b; if (d < 6 || d > 36 || !ok(x, z, 1.5) || !away(x, z)) continue; open.push({ x, z, d, r: off(x, z), out: hyp(x - C.x, z - C.z) }); }
    const good = open.filter(q => q.r > 2.6 && (!(h === 'boreas' && L.WARD) || q.out > 20)); if (good.length < 8) return plans[key] = null;
    /* the fires first: each in the middle of as much open ground as there is, and not far from the one before */
    const hearths = [], spots = [], room = (q, r) => good.reduce((m, o) => m + (hyp(o.x - q.x, o.z - q.z) < r ? 1 : 0), 0);
    for (let i = 0; i < 3; i++) { let b = null, bv = -1e9; for (const q of good) { const near = i ? Math.min(...hearths.map(o => hyp(o.x - q.x, o.z - q.z))) : 9; if (near < 8.6 || near > 15) continue; const v = Math.min(150, room(q, 7.2)) - (i ? near * 3 + q.d * .8 : q.d * 2.6); if (v > bv) { bv = v; b = q; } } if (!b) break; hearths.push({ x: b.x, z: b.z }); }
    const clear = (x, z, r) => spots.every(q => hyp(q.x - x, q.z - z) > r + q.r + .35) && hearths.every(q => hyp(q.x - x, q.z - z) > r + 2.5);
    hearths.forEach((o, i) => { const back = Math.atan2(o.z - f.z, o.x - f.x); let n = 0; for (const R of [4.5, 5.2, 6]) for (let k = 0; k < 13 && n < 5; k++) { const a = back + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .42, x = o.x + Math.cos(a) * R, z = o.z + Math.sin(a) * R; if (off(x, z) < 2.4 || !ok(x, z, 1.55) || !away(x, z) || !clear(x, z, 1.55)) continue; spots.push({ x, z, r: 1.55, f: i, yaw: Math.atan2(o.x - x, o.z - z) + Math.PI + (hash(i, k) - .5) * .3 }); n++; } });
    if (!spots.length) return plans[key] = null;
    /* and the odds and ends, wherever there's a gap */
    const bits = {}; for (const [k, r, i] of [['cart', 1.5, 0], ['line', 1.6, 0], ['wood', .9, 0], ['crates', .9, 1], ['cart2', 1.5, 1], ['line2', 1.6, 2]]) { const o = hearths[Math.min(i, hearths.length - 1)]; let b = null, bv = 1e9; for (const q of good) { const d = hyp(q.x - o.x, q.z - o.z); if (d < 3.6 || d > 11 || !clear(q.x, q.z, r) || Object.values(bits).some(p => hyp(p.x - q.x, p.z - q.z) < r + p.r + .3)) continue; const v = d + hash(q.x, q.z) * 2; if (v < bv) { bv = v; b = q; } } if (b) bits[k] = { x: b.x, z: b.z, r, yaw: Math.atan2(o.x - b.x, o.z - b.z) + (hash(b.x) - .5) * .8 }; }
    const far_ = road.filter(q => q.main).sort((a, b) => hyp(b.x - f.x, b.z - f.z) - hyp(a.x - f.x, a.z - f.z))[0] || f;
    return plans[key] = { hearths, spots, bits, foot: f, from: { x: far_.x, z: far_.z }, gate: P.gatePos };
  }

  /* ---- Who's there ---- */
  const NAMES = () => Court.NAMES, soul = (S, q) => { const n = id++; return { id: 'gt' + n, camp: 1, r: n % 2 ? 'waif' : 'waifw', house: S.me, born: S.me, name: NAMES()[n * 7 % NAMES().length], st: 'sworn', trait: '', look: n * 5 % 40, x: q.x, z: q.z, l: 0, vx: 0, vz: 0, nav: null, o: { k: 'idle' }, hp: 40, max: 40, might: 4, swift: 4 + n % 2, grit: 4, craft: 4, gear: {}, b: {}, food: 80, water: 80, heat: 100, down: 0, hurt: 0, act: '', n: 0 }; };
  const want = n => Math.min(lay.spots.length, Math.ceil(n / 2)), waiting = S => { const C = S.court && S.court[S.me]; return C ? Math.min(40, C.wait || 0) : 0; };
  function clearUp() { for (const b of blocks) Path.block(b, -1); blocks = []; W = []; T = []; gone = []; fires = []; props = []; lay = null; round = null; }
  const shut = (o, r) => { const b = { x: o.x, z: o.z, r }; blocks.push(b); Path.block(b, 1); return b; }, unshut = b => { const i = blocks.indexOf(b); if (i >= 0) { blocks.splice(i, 1); Path.block(b, -1); } };
  const tent = (i, up) => { const s = lay.spots[i], k = LIKE[i % LIKE.length], q = { ...s, i, k, up, old: 0, dir: { x: -Math.sin(s.yaw), z: -Math.cos(s.yaw) } }; q.y = L.y(q.x, q.z); q.mouth = { x: q.x + q.dir.x * 2.05, z: q.z + q.dir.z * 2.05 }; q.b = shut(q, WIDE[k] - .15); return q; };
  const swap = (p, q) => { if (p.lain || p.sat) { p.lain = p.sat = 0; [p.x, p.z, p.l] = p.from; } };
  function walk(S, p, x, z, stop, dt, run = 0) { if (M.__go(S, p, x, z, stop, dt, 0, run)) { p.vx = p.vz = 0; return true; } Path.tread(S, p.x, p.z, hyp(p.vx, p.vz) * dt); p.l = 0; p.x += p.vx * dt; p.z += p.vz * dt; Object.assign(p, L.bank(p)); return false; }

  /* ---- What they do with themselves ---- */
  // round the fire: two logs with room for two on each, and standing places between them
  const SEATS = [[.55, -.42], [.55, .42], [2.5, -.42], [2.5, .42]], seat = (o, k) => { const [a0, off] = SEATS[k], a = o.a + a0, c = Math.cos(a), s = Math.sin(a), x = o.x + c * 1.95 - s * off, z = o.z + s * 1.95 + c * off; return { x, z, at: Math.atan2(-s, -c), by: { x: x + c * .5, z: z + s * .5 } }; };
  const ring = (o, k, r = 1.5) => { const a = o.a + [1.5, 3.9, 5.1, 4.5, 3.4, 5.7, 2.0, 0][k % 8]; return { x: o.x + Math.cos(a) * r, z: o.z + Math.sin(a) * r, at: a + Math.PI }; };
  function lie(S, p, t, side, dt, act = 'sleep') { const m = t.mouth; if (walk(S, p, m.x, m.z, .6, dt, act === 'hide' ? 1 : 0)) { p.from = [p.x, p.z, p.l]; const o = side ? .42 : -.42, d = t.dir, w = t.k === 'lean' ? -.25 : -.1; p.lain = 1; p.act = 'sleep'; p.x = t.x - d.z * o + d.x * w; p.z = t.z + d.x * o + d.z * w; p.l = .1; p.at = Math.atan2(-d.z, -d.x); } else p.act = ''; }
  function sit(S, p, q, dt, act, ex) { if (walk(S, p, q.by.x, q.by.z, .55, dt)) { p.from = [p.x, p.z, p.l]; p.sat = 1; p.x = q.x; p.z = q.z; p.at = q.at; p.act = act; p.ex = ex || null; } else p.act = ''; }
  function live(S, p, i, dt, danger) {
    const t = T[Math.min(i >> 1, T.length - 1)], o = lay.hearths[t ? t.f : 0], e = S.e, pair = i >> 1, go = (q, act, stop = .35) => { if (walk(S, p, q.x, q.z, stop, dt)) { p.act = act; if (q.at != null) p.at = q.at; } else p.act = ''; }; swap(p); p.ex = null; if (p.wake > S.t) return go(ring(o, i), 'stand', .6);
    if (danger && t && t.up >= 1) return lie(S, p, t, i & 1, dt, 'hide'); if (danger) return go(lay.foot, 'stand', 2.5);
    const mine = T.find(q => q.i === pair && q.up < 1 && !q.down); if (mine) { const c = Math.cos(mine.yaw), s = Math.sin(mine.yaw), d = i & 1 ? 1 : -1, q = { x: mine.x + c * d * 1.75, z: mine.z - s * d * 1.75 }; q.at = Math.atan2(mine.z - q.z, mine.x - q.x); go(q, 'peg', .45); if (p.act === 'peg') mine.help = S.t; return; }
    if (S.wx.kind === 'blizzard' && t && t.up >= 1) return lie(S, p, t, i & 1, dt);
    const late = e.tc > M.DAY + 45 && e.tc < M.CYCLE - 14 - i * 1.3, dusk = e.tc > M.DAY - 25, mode = Math.floor((S.t + pair * 23) / 47), h = hash(pair + 3, mode), first = T.length < 2 ? 0 : 1;
    if (late) { if (i % 7 === 3) return go(ring(o, i), 'warm'); return t && t.up >= 1 ? lie(S, p, t, i & 1, dt) : sit(S, p, seat(o, i % 4), dt, 'sit'); }
    /* the place on the log goes round: whoever's turn it is, in this fire's share of the pairs */
    const here = T.filter(q => q.f === (t ? t.f : 0)).length || 1, mineN = t ? T.filter(q => q.f === t.f && q.i < t.i).length : 0, sits = (mineN + mode) % here < 2, k = ((mineN + mode) % here) * 2 + (i & 1);
    if (dusk) return sits ? sit(S, p, seat(o, k), dt, Math.floor(S.t / 9 + i) % 3 ? 'eat' : 'sitalk', Math.floor(S.t / 9 + i) % 3 ? 'bowl' : null) : go(ring(o, i), Math.floor(S.t / 13 + i) % 3 ? 'warm' : 'gab');
    if (sits && h < .78) return sit(S, p, seat(o, k), dt, Math.floor(S.t / 8 + i) % 2 ? 'sitalk' : 'sit');
    if (h < .30) return go(ring(o, i), i & 1 && e.cold < .7 ? 'stir' : 'warm');
    if (h < .58 && t) { const a = t.yaw + .6, m = { x: t.mouth.x + Math.cos(a) * .2, z: t.mouth.z + Math.sin(a) * .2 }, d = i & 1 ? .55 : -.55, c = Math.cos(t.yaw), s = Math.sin(t.yaw); return go({ x: m.x + c * d, z: m.z - s * d, at: Math.atan2(s * d, -c * d) }, Math.floor(S.t / 5 + (i & 1)) % 2 ? 'gab' : 'hark', .28); }
    if (h < .76) { /* down by the road, looking up at the gate */ const g = lay.gate, f = lay.foot, d = hyp(f.x - g.x, f.z - g.z) || 1, ux = (f.x - g.x) / d, uz = (f.z - g.z) / d, w = (pair % 2 ? 1 : -1) * (2.1 + (pair >> 1) % 3 * .5), q = Path.free(f.x + ux * (1.5 + (i & 1) * 1.1) - uz * w, f.z + uz * (1.5 + (i & 1) * 1.1) + ux * w); return go({ ...q, at: Math.atan2(g.z - q.z, g.x - q.x) }, 'look', .5); }
    const b = lay.bits[['wood', 'crates', 'cart'][pair % 3]]; if (b && props.length) { const q = Path.free(b.x + Math.sin(b.yaw) * (b.r + .25) + (i & 1 ? .7 : -.5), b.z + Math.cos(b.yaw) * (b.r + .25)); return go({ ...q, at: Math.atan2(b.z - q.z, b.x - q.x) }, i & 1 ? 'heave' : 'pick', .5); }
    return go(ring(o, i), 'warm'); }

  function tick(S, dt) {
    if (S_ !== S || S.menu || S.field) { if (S_) clearUp(); S_ = S.menu || S.field ? null : S; if (!S_) return; id = 1000; }
    const n = waiting(S); if (!n && !T.length && !gone.length && !W.length) { if (lay) clearUp(); return; }
    if (!lay) { lay = ground(S, S.me); if (!lay) return; lay.hearths.forEach((o, i) => { o.a = Math.atan2(lay.foot.z - o.z, lay.foot.x - o.x) - 1.5; }); const N = Math.min(MOST, n); if (S.t - (S.court[S.me].came || -99) > 3) { /* they were here before: everything's up already */ for (let i = 0; i < want(N); i++) T.push(tent(i, 1)); for (let i = 0; i < N; i++) { const t = T[Math.min(i >> 1, T.length - 1)], q = ring(lay.hearths[t ? t.f : 0], i, 1.9); W.push(soul(S, q)); } } }
    for (const o of lay.hearths) if (!o.b && T.some(t => lay.hearths[t.f] === o) | (o === lay.hearths[0])) { o.b = shut(o, .45); }
    // more of them coming up the road, and the ones who've given up
    const N = Math.min(n, lay.spots.length * 2); while (W.length < N) { const k = W.length, f = lay.from, a = hash(id) * TAU, q = Path.free(f.x + Math.cos(a) * 2.5, f.z + Math.sin(a) * 2.5), p = soul(S, q); p.wake = 0; W.push(p); if (k > 60) break; } while (W.length > N) { const p = W.pop(); swap(p); p.ex = null; gone.push(p); }
    for (const p of gone.slice()) { if (walk(S, p, lay.from.x, lay.from.z, 2, dt) || (p.off = (p.off || 0) + dt) > 90) gone.splice(gone.indexOf(p), 1); else p.act = ''; }
    // tents go up one at a time, once somebody's there to do it, and come down when nobody needs them
    const need = want(W.length); if (T.length < need && T.every(t => t.up >= 1 || t.old > 9) && W.some((p, i) => i >> 1 === T.length && hyp(p.x - lay.spots[T.length].x, p.z - lay.spots[T.length].z) < 13 + (S.wx.kind === 'blizzard' ? 99 : 0))) T.push(tent(T.length, 0));
    for (let i = T.length - 1; i >= 0; i--) { const t = T[i]; t.old += dt; if (i >= need) { t.down = 1; t.up -= dt / 7; if (t.up <= 0) { unshut(t.b); T.splice(i, 1); } } else { if (t.down) t.down = 0; if (t.up < 1) t.up = Math.min(1, t.up + dt * (S.t - (t.help ?? -9) < 1 ? 1 / 20 : t.old > 30 ? 1 / 40 : 0)); } }
    fires = []; lay.hearths.forEach((o, i) => { const on = W.length && (i === 0 && W.some(p => hyp(p.x - o.x, p.z - o.z) < 12) || T.some(t => t.f === i)); o.on = clamp((o.on || 0) + (on ? dt / 3 : -dt / 5), 0, 1); if (S.t - (S.court[S.me].came || -99) > 60 && on) o.on = 1; if (o.on > 0) fires.push({ x: o.x, z: o.z, t: 30 * o.on, h: S.me, camp: 1 }); });
    round = null; if (fires.length) { const x = fires.reduce((a, f) => a + f.x, 0) / fires.length, z = fires.reduce((a, f) => a + f.z, 0) / fires.length; round = { x, z, r: Math.max(...fires.map(f => hyp(f.x - x, f.z - z))) + 8 }; }
    const c = T.length * 2; props = [...lay.hearths.flatMap((o, i) => o.on > .5 ? [['logs', o, T.filter(t => t.f === i && t.up >= 1).length], ...(T.filter(t => t.f === i && t.up >= 1).length > 1 ? [['pot', o]] : [])] : []), ...[['wood', 3], ['cart', 5], ['line', 7], ['crates', 11], ['cart2', 15], ['line2', 19]].filter(([k, m]) => lay.bits[k] && c > m - (lay.bits[k].up ? 2 : 0)).map(([k]) => { lay.bits[k].up = 1; return [k, lay.bits[k]]; })];
    for (const k in lay.bits) { const b = lay.bits[k], on = props.some(p => p[1] === b); if (on && !b.b) b.b = shut(b, k[0] === 'l' ? .5 : b.r * .6); else if (!on) { b.up = 0; if (b.b) { unshut(b.b); b.b = null; } } }
    if (!dt) return; const bad = S.house[S.me].bell && S.t - S.house[S.me].bell < 12 || S.units.some(u => u.house !== S.me && !u.down && M.hostile(S, u.house, S.me) && hyp(u.x - lay.hearths[0].x, u.z - lay.hearths[0].z) < 20);
    for (let left = dt; left > 1e-4; left -= .05) { const q = Math.min(.05, left); W.forEach((p, i) => live(S, p, i, q, bad)); } }
  // One of them comes in: whoever's been here longest. Where they were is where the household's newest starts from
  function leave(S) { if (S !== S_ || !lay || !W.length) return null; const p = W.shift(); swap(p); return { x: p.x, z: p.z, l: 0, name: p.name }; }
  return { tick, leave, ground, MOST, get W() { return W; }, get T() { return T; }, get fires() { return fires; }, /* how far it reaches: animals keep out of this */ get round() { return round; }, get props() { return props; }, get lay() { return lay; }, folk: (S, h) => S === S_ && h === S.me && (W.length || gone.length) ? gone.length ? W.concat(gone) : W : null, seat, get middle() { return lay && W.length ? lay.hearths[0] : null; }, warm: u => fires.some(f => hyp(f.x - u.x, f.z - u.z) < 4.6), reset() { clearUp(); S_ = null; } };
})();
