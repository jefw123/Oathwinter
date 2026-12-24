/* The valley as pure maths, in metres. x is east, z is south, y is up. Shared by the rules, the physics and the drawing.
   Three river arms meet at 0,0 and split the valley into three wedges, one camp in each. */
const Land = (() => {
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * u * (u * (u * 6 - 15) + 10), b = v * v * v * (v * (v * 6 - 15) + 10); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b) * 2 - 1; };
  const fbm = (x, y, o) => { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += a * noise(x * f + i * 17.3, y * f - i * 9.1); a *= .5; f *= 2.03; } return s; };
  const ridge = (x, y, o) => { let s = 0, a = .55, f = 1; for (let i = 0; i < o; i++) { const n = 1 - Math.abs(noise(x * f + i * 31, y * f + i * 7)); s += a * n * n; a *= .48; f *= 2.1; } return s; };

  // One thing going wrong must never stop everything else. Whatever fails is skipped for that moment, counted, and remembered so the menu can show it.
  function safe(name, f) { if (safe.strict) return f(); try { return f(); } catch (e) { safe.note(name, e); } }
  safe.strict = false; safe.list = new Map(); safe.note = (name, e) => { const k = `${name}: ${e && e.message || e}`, o = safe.list.get(k); if (o) return void o.n++; safe.list.set(k, { n: 1, at: String(e && e.stack || '').split('\n').slice(1, 4).map(l => l.trim().replace(/^at /, '').replace(/\(?https?:\/\/[^/]+\/(js\/)?/, '').replace(/\)$/, '')).join(' < ') }); if (typeof console !== 'undefined') console.error(name, e); };

  const R = 122, WL = -.6;                       // playable radius, water level
  const ARMS = [30, 150, 270].map(d => d * Math.PI / 180), FLOW = [1, -1, -1]; // two tributaries in, one river out
  const wig = (r, a) => (3 * Math.sin(r / 10 + a * 1.7) + 1.3 * Math.sin(r / 4.3 + a)) * smooth(8, 22, r);
  const phi = (a, r) => ARMS[a] + wig(r, a) / Math.max(r, 1);
  const arm = (a, r) => { const p = phi(a, r); return { x: Math.cos(p) * r, z: Math.sin(p) * r }; };
  // Nearest arm: d metres from its centreline, side of it, distance r from the confluence.
  function river(x, z) {
    const r = Math.hypot(x, z), t = Math.atan2(z, x); let best = null;
    for (let a = 0; a < 3; a++) { let q = t - phi(a, r); q = Math.atan2(Math.sin(q), Math.cos(q)); const d = Math.abs(q) * r; if (!best || d < best.d) best = { d, a, r, side: q >= 0 ? 1 : -1 }; }
    return best;
  }
  const sector = (x, z) => { const q = river(x, z); return q.side > 0 ? q.a : (q.a + 2) % 3; };
  const FORDS = []; for (let a = 0; a < 3; a++) for (const r of [25, 58, 98]) { const p = arm(a, r), t = phi(a, r); FORDS.push({ a, r, x: p.x, z: p.z, nx: -Math.sin(t), nz: Math.cos(t), tx: Math.cos(t), tz: Math.sin(t) }); }
  const fordAt = (x, z, w = 4.6) => FORDS.find(f => Math.abs((x - f.x) * f.tx + (z - f.z) * f.tz) < w && Math.abs((x - f.x) * f.nx + (z - f.z) * f.nz) < 9);

  const CAMPS = [90, 210, 330].map(d => { const a = d * Math.PI / 180, o = { x: Math.cos(a), z: Math.sin(a) }, r = { x: Math.sin(a), z: -Math.cos(a) }; return { x: o.x * 54, z: o.z * 54, o, r }; });
  const local = (s, a, b) => { const c = CAMPS[s]; return { x: c.x + a * c.r.x + b * c.o.x, z: c.z + a * c.r.z + b * c.o.z }; };
  const toLocal = (s, x, z) => { const c = CAMPS[s], dx = x - c.x, dz = z - c.z; return { a: dx * c.r.x + dz * c.r.z, b: dx * c.o.x + dz * c.o.z }; };
  // Each wedge has its own ground: 0 is Hestia's farm terrace, 1 is Boreas's crag, 2 is Pan's grove.
  // look, kind, sideways, outward, amount, regrowth
  const NODES = []; [[['pine', 'wood', -28, -4, 160, .3], ['spruce', 'wood', 31, -19, 160, .3], ['tarn', 'water', 25, 4, 200, 2], ['berries', 'food', -17, -23, 75, .62], ['hares', 'food', 13, -29, 95, .8]],
    [['spruce', 'wood', -25, -19, 160, .3], ['pine', 'wood', 31, -14, 160, .3], ['tarn', 'water', 20, -25, 200, 2], ['berries', 'food', -13, -31, 75, .66], ['grouse', 'food', 9, -36, 95, .84]],
    [['pine', 'wood', -27, -9, 160, .3], ['spruce', 'wood', 28, -12, 160, .3], ['tarn', 'water', 26, 7, 200, 2], ['berries', 'food', -15, -25, 75, .62], ['hares', 'food', 14, -29, 95, .8]]].forEach((l, s) => l.forEach(([look, kind, a, b, max, grow]) => NODES.push({ ...local(s, a, b), s, look, kind, max, grow })));
  const stand = n => Array.from({ length: 9 }, (_, i) => { const a = i * 2.4 + n.s, r = 1.7 + i * .74; return { x: n.x + Math.cos(a) * r, z: n.z + Math.sin(a) * r }; });

  /* Nine regions ring the settled ground, each with its own landform and something to find. ang is a compass-style bearing. */
  const REGIONS = [['cinder', 'Cinderwood', 90], ['pools', 'The Steaming Pools', 125], ['fen', 'The Drowned Fen', 55], ['abbey', 'The Broken Abbey', 175], ['glacier', 'The Hollow Ice', 210], ['stair', 'The Black Stair', 245], ['barrows', 'The Barrows', 295], ['oldwood', 'The Old Wood', 330], ['mirror', 'The Mirror', 5]].map(([id, name, deg]) => { const a = deg * Math.PI / 180, r = 101; return { id, name, x: Math.cos(a) * r, z: Math.sin(a) * r, ox: Math.cos(a), oz: Math.sin(a), s: sectorOf(deg) }; });
  function sectorOf(d) { d = (d + 360) % 360; return d >= 30 && d < 150 ? 0 : d >= 150 && d < 270 ? 1 : 2; }
  const REG = Object.fromEntries(REGIONS.map(r => [r.id, r]));
  // Where a searcher stands to look into each region's secret.
  const at = (id, fwd, side = 0) => { const r = REG[id]; return { x: r.x + r.ox * fwd - r.oz * side, z: r.z + r.oz * fwd + r.ox * side }; };
  const SPOT = { cinder: at('cinder', 1, 1), pools: at('pools', -1.5, 3), fen: at('fen', 2, -3), abbey: at('abbey', 3, 0), glacier: at('glacier', -7.5, 0), stair: at('stair', 9, 0), barrows: at('barrows', -2.5, 0), oldwood: at('oldwood', 0, 2.5), mirror: at('mirror', 3, 4.5) };
  const MOUNDS = [[2, 0, 5.4, 3], [-5, 9, 3.8, 1.9], [-6, -8.5, 4, 2], [9, 9, 3.6, 1.7], [9.5, -8, 3.4, 1.6]].map(([f, s, r, h]) => ({ ...at('barrows', f, s), r, h })), BASINS = [[-4, -2, 3.4, 3.4], [2, 4.5, 2.9, 4.3], [5, -4, 2.5, 5.1]].map(([f, s, r, h]) => ({ ...at('pools', f, s), r, h })), MERES = [[-5, -5, 3.6], [4, 3.5, 4.4], [-2, 8, 2.8], [8, -7, 3.2], [1, -11, 2.6]].map(([f, s, r]) => ({ ...at('fen', f, s), r }));
  const COLS = []; { let k = 91; const rr = () => (k = k * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) for (let j = -9; j <= 9; j++) { const f = -9.5 + i * .98 + rr() * .1, s = (j + (i % 2) * .5) * 1.13; if (Math.abs(s) < 2.7 && f < 11.2 || rr() < .06) continue; const e = Math.abs(s); if (e > 9.4 - Math.max(0, -f) * .4) continue; COLS.push({ ...at('stair', f, s), f, sd: s, h: f > 11 ? 2.2 + rr() * 3.4 : .3 + rr() * 1.1 + Math.max(0, e - 3.4) * .34 + (f + 9) * .045 }); } } // six-sided basalt
  const PILLARS = [-7.4, -3.4, .6, 4.6].flatMap(f => [-3.6, 3.6].map(s => ({ f, s }))), SHIP = { f: 7.4, s: 2.6, yaw: .5, len: 7 }, ELDER = [[3.4, 3.2, 1.5], [-7, -6, 1.15], [8, -8, 1.3], [-5, 10, 1.1]].map(([f, s, k]) => ({ ...at('oldwood', f, s), f, s, k }));
  const CAUSE = CAMPS.map(c => c.o); // three stone causeways reach the island where the rivers meet
  function moot(x, z) { const r = Math.hypot(x, z); let lat = 9, s = 0; CAUSE.forEach((o, i) => { const f = x * o.x + z * o.z, l = Math.abs(x * o.z - z * o.x); if (f > 0 && l < lat) { lat = l; s = i; } }); return { r, lat, s }; }

  function H(x, z) {
    const q = river(x, z), r = q.r, f = FORDS.reduce((m, f) => Math.max(m, f.a === q.a ? 1 - smooth(4.4, 7.5, Math.abs(r - f.r)) : 0), 0);
    let h = 1.1 + fbm(x * .024 + 7, z * .024, 4) * 3.4 + fbm(x * .1, z * .1 + 40, 2) * .4;
    const m = smooth(114, 214, r);
    if (m > 0) h += Math.pow(m, 1.15) * (24 + 58 * ridge(x * .0105 + 3, z * .0105, 5)) * lerp(smooth(7, 60, q.d), 1, smooth(200, 290, r) * .5) + m * fbm(x * .05, z * .05, 3) * 5;
    for (let s = 0; s < 3; s++) { const { a, b } = toLocal(s, x, z), d = Math.hypot(a, b); if (d > 38) continue;
      if (s === 0) h = lerp(2.3, h, smooth(15, 24, d));
      if (s === 2) h = lerp(1.5, h, smooth(15, 23, d));
      if (s === 1) { h = lerp(5.2 + (d > 14.4 ? noise(x * .5, z * .5) * .5 : 0), h, smooth(14.5 + noise(x * .22, z * .22) * .7, 18.6 + noise(x * .3, z * .3) * 1.2, d)); // crag with a causeway up its front
        if (b < -12 && b > -36) h = lerp(lerp(5.2, .95, clamp((-b - 13.8) / 17.2, 0, 1)), h, Math.max(smooth(2.6, 5.2, Math.abs(a)), smooth(31.5, 36, -b))); } }
    for (const n of NODES) if (n.look === 'tarn') { const d = Math.hypot(x - n.x, z - n.z); if (d < 13) h = lerp([1.5, .8, 1.1][n.s], h, smooth(4.9, 13, d)); }
    if (r > 70 && r < 150) for (const g of REGIONS) { const dx = x - g.x, dz = z - g.z, d = Math.hypot(dx, dz); if (d > 34) continue; const f = dx * g.ox + dz * g.oz, sd = -dx * g.oz + dz * g.ox, k = 1 - smooth(13, 27, d);
      if (g.id === 'cinder') h = lerp(h, 2.6 + fbm(x * .11, z * .11 + 9, 3) * 2.2, k);
      if (g.id === 'fen') h = lerp(h, .5 + noise(x * .3, z * .3) * .16, 1 - smooth(16, 30, d));
      if (g.id === 'pools') { let y = 2.6 + clamp((f + 10) / 20, 0, 1) * 3; for (const b of BASINS) { const q2 = Math.hypot(x - b.x, z - b.z); y = lerp(b.h + (q2 < b.r ? -.55 : .1), y, smooth(b.r - .2, b.r + 2.6, q2)); } h = lerp(h, y, k); }
      if (g.id === 'abbey') h = lerp(7.2, h, smooth(12.5, 30, d));
      if (g.id === 'glacier') { const w = 1 - smooth(9, 17, Math.abs(sd)); h = lerp(h, 3.1 + noise(x * .2, z * .2) * .25, (1 - smooth(12, 24, d)) * (1 - w * smooth(-6, -4, f))); if (f > -6) h = lerp(h, 6.4 + smooth(-6, 44, f) * 24 + ridge(x * .09, z * .09, 2) * 2.2, w * smooth(-5.6, -3.4, f)); }
      if (g.id === 'stair') { const y = 2.4 + clamp((f + 12) / 21, 0, 1) * 8.2; h = lerp(h, y, 1 - smooth(9, 22, Math.hypot(sd, Math.max(0, Math.abs(f) - 9)))); }
      if (g.id === 'barrows') { h = lerp(h, 2.2 + noise(x * .15, z * .15) * .3, k); for (const b of MOUNDS) { const q2 = Math.hypot(x - b.x, z - b.z); if (q2 < b.r) h += b.h * Math.pow(Math.cos(q2 / b.r * 1.5708), .8); } }
      if (g.id === 'mirror') h = lerp(.9, h, smooth(15.5, 26, d)); }
    h = lerp(.22, h, smooth(4, 17, q.d));
    const bed = lerp(-1.95, -.93, f), k = 1 - smooth(lerp(2.5, .9, f), lerp(4.6, 8.4, f), q.d);
    h = lerp(h, bed, Math.max(k, 1 - smooth(6.6, 9, r)));
    if (r < 14) { const c = moot(x, z); h = lerp(h, .55 + noise(x * .5, z * .5) * .1, 1 - smooth(5, 6.5, r)); if (r > 3) h = lerp(h, .2, (1 - smooth(1.35, 2.7, c.lat)) * (1 - smooth(10.5, 13, r))); }
    return h;
  }
  // Cached half-metre grid for the many lookups made each frame.
  const G = 140, S = 2, N = G * 2 * S + 1; let grid = null;
  function build() { grid = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) grid[j * N + i] = H(i / S - G, j / S - G); }
  function y(x, z) {
    if (!grid) build(); const u = (x + G) * S, v = (z + G) * S; if (u < 0 || v < 0 || u >= N - 1 || v >= N - 1) return H(x, z);
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i; return lerp(lerp(grid[k], grid[k + 1], a), lerp(grid[k + N], grid[k + N + 1], a), b);
  }
  const slope = (x, z, dx, dz) => (y(x + dx * .6, z + dz * .6) - y(x - dx * .6, z - dz * .6)) / 1.2;

  /* Plants and stones, placed where the real species grow: willow on the banks, birch and spruce on damp ground,
     pine on dry rises, juniper and heather in the open. */
  // Nearest point someone can stand: inside the valley, out of deep water, or on the island and its causeways.
  function bank(p) {
    let { x, z } = p; const r = Math.hypot(x, z); if (r > R) { x *= R / r; z *= R / r; }
    if (r < 10.6) { const m = moot(x, z), o = CAUSE[m.s]; if (r < 5 || m.lat < 1.36 && r > 3) return { x, z }; if (m.lat < 2.3 || r >= 7.4 && m.lat < 3.2) { const f = x * o.x + z * o.z, k = (x * -o.z + z * o.x > 0 ? 1 : -1) * 1.12; return { x: o.x * f - o.z * k, z: o.z * f + o.x * k }; } if (r < 7.4) return { x: x / r * 4.85, z: z / r * 4.85 }; }
    const q = river(x, z); if (q.d < 4.7 && !fordAt(x, z)) { const t = phi(q.a, q.r) + q.side * 4.72 / q.r; x = Math.cos(t) * q.r; z = Math.sin(t) * q.r; } return { x, z };
  }
  let laid = null; function layout() {
    if (laid) return laid; let seed = 4242; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + seed / 2147483647 * (b - a); };
    const out = { spruce: [], pine: [], birch: [], juniper: [], willow: [], heather: [], grass: [], sedge: [], berries: [], rock: [], far: [], block: [], snag: [], reed: [] };
    const seg = (x, z, a, b) => { const vx = b.x - a.x, vz = b.z - a.z, t = clamp(((x - a.x) * vx + (z - a.z) * vz) / (vx * vx + vz * vz), 0, 1); return Math.hypot(x - a.x - vx * t, z - a.z - vz * t); };
    const paths = []; CAMPS.forEach((c, s) => { for (const f of FORDS) if (f.a === s || f.a === (s + 1) % 3) paths.push([c, f]); for (const n of NODES) if (n.s === s) paths.push([c, n]); for (const g of REGIONS) if (g.s === s) paths.push([c, g]); });
    const free = (x, z, pad, tree) => { const q = river(x, z); return q.d > (tree ? 5.6 : 4.6) + pad * .5 && q.r > 9 && CAMPS.every((c, s) => Math.hypot(x - c.x, z - c.z) > (s === 1 ? 19 : 17.5) + pad * .5) && NODES.every(n => Math.hypot(x - n.x, z - n.z) > (n.kind === 'wood' ? 10 : 7) + pad) && (!tree || paths.every(p => seg(x, z, p[0], p[1]) > 2.6)) && !fordAt(x, z, 7); };
    const inReg = (x, z, pad = 0) => REGIONS.find(g => Math.hypot(x - g.x, z - g.z) < 17 + pad), wild = { cinder: 1.5, oldwood: 1.15, abbey: .12, fen: .16, pools: .1, barrows: .07, stair: .22, glacier: 0, mirror: 0 };
    const taken = []; const room = (x, z, r) => { for (const t of taken) if (Math.hypot(x - t[0], z - t[1]) < r) return false; taken.push([x, z]); return true; };
    for (const n of NODES) if (n.kind === 'wood') stand(n).forEach((t, i) => out[n.look].push({ ...t, s: rnd(.72, .95), r: rnd(0, TAU), node: NODES.indexOf(n), i }));
    for (let i = 0; i < 11000; i++) {
      const a = rnd(0, TAU), r = Math.sqrt(rnd()) * 128, x = Math.cos(a) * r, z = Math.sin(a) * r, g = inReg(x, z), stand2 = smooth(-.05, .4, noise(x * .024 + 3, z * .024)), edge = clamp(stand2 * smooth(40, 72, r) * .85 + smooth(112, 124, r) * .5, 0, 1), q = river(x, z);
      if (rnd() > (.035 + edge * .34) * [.8, .6, 1.5][sector(x, z)] * (g ? wild[g.id] : 1) || g && SPOT[g.id] && Math.hypot(x - SPOT[g.id].x, z - SPOT[g.id].z) < 4.5 || g && g.id === 'oldwood' && (ELDER.some(t => Math.hypot(x - t.x, z - t.z) < 5.4) || Math.hypot(x - g.x, z - g.z) < 6) || g && g.id === 'abbey' && Math.hypot(x - g.x, z - g.z) < 12.5 || g && g.id === 'stair' && Math.abs(-(x - g.x) * g.oz + (z - g.z) * g.ox) < 10.5 || !free(x, z, 0, true) || !room(x, z, g && g.id === 'oldwood' ? 3.6 : lerp(6, 3.3, edge))) continue;
      if (g && g.id === 'cinder') { out.snag.push({ x, z, s: rnd(.6, 1.2), r: rnd(0, TAU) }); continue; }
      const wet = 1 - smooth(6, 24, q.d), high = y(x, z), k = rnd();
      const sp = k < .22 + wet * .45 ? 'birch' : high > 1.9 && k < .6 ? 'pine' : 'spruce';
      out[sp].push({ x, z, s: sp === 'birch' ? rnd(.75, 1.15) : g && g.id === 'oldwood' ? rnd(1.25, 1.75) : rnd(.6, 1.2), r: rnd(0, TAU) });
    }
    const scatter = (list, n, pad, near, mk) => { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), r = Math.sqrt(rnd()) * 124, x = Math.cos(a) * r, z = Math.sin(a) * r, g = inReg(x, z, -3); if (g && !['oldwood', 'stair', 'abbey'].includes(g.id)) continue; if (free(x, z, pad) && near(x, z)) list.push({ x, z, s: rnd(.7, 1.25), r: rnd(0, TAU), ...(mk ? mk() : {}) }); } };
    scatter(out.juniper, 700, 0, (x, z) => noise(x * .06, z * .06 + 9) > .22);
    scatter(out.willow, 3600, -1, (x, z) => river(x, z).d < 8.5);
    scatter(out.heather, 2400, -2, (x, z) => noise(x * .05 + 5, z * .05) > .12);
    scatter(out.grass, 4600, -4, (x, z) => noise(x * .07, z * .07 + 77) > -.15);
    scatter(out.rock, 620, -1, (x, z) => noise(x * .04 + 31, z * .04) > .02, () => ({ s: Math.pow(rnd(), 2.2) * 1.5 + .28, k: rnd() * 3 | 0 }));
    out.rock = out.rock.filter(t => t.s < .5 || paths.every(p => seg(t.x, t.z, p[0], p[1]) > 1.6 + t.s) && out.rock.every(o => o === t || o.s < .5 || Math.hypot(o.x - t.x, o.z - t.z) > o.s + t.s + 1.1 || o.s < t.s));
    for (const n of NODES) { if (n.look === 'tarn') for (let i = 0; i < 46; i++) { const a = rnd(0, TAU), r = rnd(4.7, 6.4); out.sedge.push({ x: n.x + Math.cos(a) * r, z: n.z + Math.sin(a) * r, s: rnd(.7, 1.2), r: rnd(0, TAU) }); }
      if (n.look === 'berries') for (let i = 0; i < 64; i++) { const a = rnd(0, TAU), r = Math.sqrt(rnd()) * 4.4; out.berries.push({ x: n.x + Math.cos(a) * r, z: n.z + Math.sin(a) * r, s: rnd(.8, 1.25), r: rnd(0, TAU), node: NODES.indexOf(n) }); } }
    for (let i = 0; i < 9000 && out.far.length < 1500; i++) { const a = rnd(0, TAU), r = rnd(124, 222), x = Math.cos(a) * r, z = Math.sin(a) * r, h = H(x, z), q = river(x, z); if (q.d < 7 || h > 34 + noise(x * .03, z * .03) * 8 || rnd() < (h / 48) ** 2 || Math.hypot(x - REG.glacier.x * 1.25, z - REG.glacier.z * 1.25) < 26 || noise(x * .035, z * .035 + 3) < -.42) continue; out.far.push({ x, z, h, s: rnd(.65, 1.2) * lerp(1, .55, smooth(14, 36, h)), r: rnd(0, TAU) }); }
    for (const b of MERES) for (let i = 0; i < 26; i++) { const a = rnd(0, TAU), r = b.r + rnd(-.3, 1.3); out.sedge.push({ x: b.x + Math.cos(a) * r, z: b.z + Math.sin(a) * r, s: rnd(.7, 1.3), r: rnd(0, TAU) }); }
    for (let i = 0; i < 9; i++) { const a = (i + .5) / 9 * TAU, x = Math.cos(a) * 4.15, z = Math.sin(a) * 4.15; if (moot(x, z).lat > 1.2 || moot(x, z).r < 3) out.block.push({ x, z, r: .42, stone: 1 }); } out.block.push({ x: 0, z: 0, r: .55, stone: 2 });
    for (const p of PILLARS) out.block.push({ ...at('abbey', p.f, p.s), r: .55, stone: 1 }); for (const c of COLS) if (Math.abs(c.sd) < 4.4) out.block.push({ x: c.x, z: c.z, r: .52, stone: 1 }); for (const t of ELDER) out.block.push({ x: t.x, z: t.z, r: 1.15 * t.k, stone: 1 }); for (let i = -4; i <= 4; i++) { const u = i * SHIP.len / 4.6; out.block.push({ ...at('mirror', SHIP.f + Math.cos(SHIP.yaw) * u, SHIP.s + Math.sin(SHIP.yaw) * u), r: 1.5 - Math.abs(i) * .16, stone: 1 }); }
    for (const k of ['spruce', 'pine', 'birch', 'snag']) for (const t of out[k]) if (Math.hypot(t.x, t.z) < R + 6) out.block.push({ x: t.x, z: t.z, r: .2 * t.s + .06, tree: t });
    for (const t of out.rock) if (t.s > .55) out.block.push({ x: t.x, z: t.z, r: t.s * .8, rock: 1 });
    return laid = out;
  }
  return { safe, TAU, clamp, lerp, smooth, hash, noise, fbm, ridge, R, WL, ARMS, FLOW, phi, arm, river, sector, FORDS, fordAt, CAMPS, REGIONS, REG, SPOT, at, COLS, PILLARS, SHIP, ELDER, MOUNDS, BASINS, MERES, CAUSE, moot, local, toLocal, NODES, stand, H, y, slope, bank, layout, build };
})();
if (typeof module !== 'undefined') module.exports = Land;
