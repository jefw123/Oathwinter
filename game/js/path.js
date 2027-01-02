/* Finding the way across open country. The valley is held as a grid of one-metre squares, each with a cost to cross:
   trees, rocks, crags, walls and deep water are shut; wading, steep ground, thickets and a stranger's walls cost extra.
   A* finds the cheapest way, then the route is pulled tight so people walk in long natural lines, not along the grid. */
const Path = (() => {
  const L = typeof Land !== 'undefined' ? Land : require('./land.js'), K = typeof Keep !== 'undefined' ? Keep : require('./keep.js');
  const O = L.E, N = O * 2, BODY = .42, shut = new Uint8Array(N * N), base = new Float32Array(N * N), soft = new Uint8Array(N * N), wall = new Int8Array(N * N).fill(-1);
  let ready = false, blocks = null, trees = new Map(), seen = null, plans = 0; const cell = v => Math.min(N - 1, Math.max(0, Math.floor(v + O))), id = (x, z) => cell(z) * N + cell(x), mid = i => i + .5 - O;

  // Add or take away one round obstacle.
  function stamp(b, k) {
    const R = b.r + 1.5; for (let j = cell(b.z - R); j <= cell(b.z + R); j++) for (let i = cell(b.x - R); i <= cell(b.x + R); i++) { const d = hyp(mid(i) - b.x, mid(j) - b.z) - b.r, c = j * N + i; if (d < BODY + .12) shut[c] += k; else if (d < 1.5) soft[c] += k; }
  }
  function survey() {
    ready = true; blocks = new Map(); const lay = L.layout(), deep = 200;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = mid(i), z = mid(j), c = j * N + i; if (hyp(x, z) > L.R - 3) { shut[c] = deep; continue; }
      const d = L.WL - L.y(x, z), gx = (L.y(x + .7, z) - L.y(x - .7, z)) / 1.4, gz = (L.y(x, z + .7) - L.y(x, z - .7)) / 1.4, s = hyp(gx, gz), h = K.at({ x, z, l: 0 });
      let wet = false; for (const [a, b] of (hyp(x, z) < 13 ? [[0, 0], [.3, .3], [-.3, .3], [.3, -.3], [-.3, -.3]] : [[0, 0], [.55, .55], [-.55, .55], [.55, -.55], [-.55, -.55]])) { const q = L.bank({ x: x + a, z: z + b }); if (Math.abs(q.x - x - a) + Math.abs(q.z - z - b) > .02) { wet = true; break; } } if (wet || s > .82 || h || L.crag(x, z) > .16 && (s > .30 || L.crag(x, z) > .55) /* nobody goes up the side of the crag */) { shut[c] = deep; continue; } base[c] = 1 + (d > 0 ? .7 + d * 2.6 : 0) + (s > .16 ? (s - .16) * 3.4 : 0);
      for (let q = 0; q < 3; q++) { const o = q === 1 ? L.local(1, 0, -6) : L.CAMPS[q]; const r = hyp(o.x - x, o.z - z); if (r < (q === 1 ? 33 : 26)) wall[c] = q; const w = hyp(L.CAMPS[q].x - x, L.CAMPS[q].z - z); if (w < 17) base[c] += (17 - w) * .16; } } // nobody walks with a shoulder against the wall
    // The brink of deep water and crags: leave a little room there.
    const near = new Uint8Array(N * N); for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const c = j * N + i; if (shut[c]) continue; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (shut[c + a * N + b]) near[c]++; } for (let c = 0; c < N * N; c++) if (near[c]) base[c] += near[c] * .16;
    for (const b of lay.block) { stamp(b, 1); const k = (b.x + 200 >> 2) * 1000 + (b.z + 200 >> 2); blocks.has(k) ? blocks.get(k).push(b) : blocks.set(k, [b]); if (b.tree && b.tree.node != null) trees.set(b.tree.node + ':' + b.tree.i, b); }
    seen = new Map();
  }
  // Felled trees open the way; a fresh game puts them back.
  function sync(S) { for (const n of S.nodes) { const old = seen.get(n.id), now = n.gone; if (old ? old.length === now.length : !now.length) continue; const was = old || []; for (const i of now) if (!was.includes(i)) flip(n.id, i, -1); for (const i of was) if (!now.includes(i)) flip(n.id, i, 1); seen.set(n.id, now.slice()); } }
  function flip(n, i, k) { const b = trees.get(n + ':' + i); if (!b) return; stamp(b, k); felled++; const c = blocks.get((b.x + 200 >> 2) * 1000 + (b.z + 200 >> 2)); if (k < 0) { const j = c.indexOf(b); if (j >= 0) c.splice(j, 1); } else c.push(b); }

  let foe = null; // which strongholds this walker should keep clear of
  // One finished cost sheet for each set of strongholds to avoid, rebuilt when a tree falls.
  const sheets = new Map(); let felled = 0;
  function blend() { const k = foe ? foe.reduce((a, f, i) => a + (f ? 1 << i : 0), 0) : 0; let q = sheets.get(k); if (!q || q.n !== felled) { q = q ? q.a : new Float32Array(N * N); for (let c = 0; c < N * N; c++) q[c] = base[c] + (soft[c] ? .55 : 0) + (wall[c] >= 0 && k >> wall[c] & 1 ? 2.2 : 0); q = { a: q, n: felled }; sheets.set(k, q); } return q.a; }
  /* Worn ways. Everybody who walks over snow packs it down a little, packed snow is easier going, and so the next person goes the same way: before long there are paths. New snow and wind fill them in again.
     S.worn holds them, square by square, so they're saved with the game. ez: how much easier each square has become. pack: the same, for the picture of the snow */
  const ez = new Float32Array(N * N).fill(1), pack = new Uint8Array(N * N); let wornOf = null, wornAt = 0, fresh_ = 0;
  /* Roads. Where the same ground has been walked for days it's more than trodden snow: it's packed hard, and it lasts. S.road holds that, square by square, and it grows by a sliver with every pair of boots. A blizzard fills a road in like anything
     else, but what's underneath is still there, and a few people walking over it have it open again in no time. rd: how much of a road each square is. Left alone it goes back to the valley, slowly */
  const rd = new Float32Array(N * N), GROW = .050, FADE = .085 / 490; let lanes = 0;
  const setW = (c, v) => { const r = rd[c]; ez[c] = Math.max(.40, 1 - (.34 + .28 * r) * v - .10 * r); const q = v * 255 | 0; if (pack[c] !== q) { pack[c] = q; fresh_++; } };
  const road = (x, z) => ready ? rd[id(x, z)] : 0;
  /* What it's worth to whoever's walking: nothing on a fresh track, a fifth faster on an old road. Only as much as the snow's been cleared off it */
  const easy = (x, z) => { if (!ready) return 1; const c = id(x, z), r = rd[c]; return r < .12 ? 1 : 1 + .24 * Math.min(1, (r - .12) / .66) * pack[c] / 255; };
  function wearing(S) { if (wornOf !== S.worn || !S.worn) { ez.fill(1); pack.fill(0); rd.fill(0); lanes = 0; fresh_++; if (!S.road) S.road = {}; for (const c in S.road) { rd[c] = S.road[c]; lanes++; setW(+c, 0); } wornOf = S.worn || (S.worn = {}); for (const c in wornOf) setW(+c, wornOf[c]); wornAt = S.t; } const dt = S.t - wornAt; if (dt >= 0 && dt < 3) return; wornAt = S.t; if (dt < 0) return; const k = Math.min(dt, 60), blow = Math.max(0, (S.e ? S.e.wind : 0) - 7) * .0004, f = k * (.00035 + (S.wx ? S.wx.fall : 0) * .0022 + blow), W = wornOf, R = S.road, hold = blow > .0016 ? -.35 : .72; /* a hard road sheds a snowfall, and drifts over in a blizzard */
    for (const c in R) { const v = R[c] - k * FADE; if (v < .03) { delete R[c]; rd[c] = 0; lanes--; } else R[c] = rd[c] = Math.round(v * 1e5) / 1e5; }
    for (const c in W) { const v = W[c] - f * (1 - hold * Math.min(1, rd[c] * 1.3)); if (v < .02) { delete W[c]; setW(+c, 0); } else { W[c] = Math.round(v * 1e4) / 1e4; setW(+c, v); } } }
  function tread(S, x, z, m, dig = 1) { if (!ready || S.worn !== wornOf || !wornOf) return; const c = id(x, z), W = wornOf, add = (c, k) => { if (shut[c] || c < 0 || c >= N * N) return; const v = W[c] || 0, n = Math.min(1, v + (1 - v) * Math.min(.8, k * (1 + 3.5 * rd[c]) * dig)); W[c] = n; if (n > .22) { const r = rd[c]; if (!r) lanes++; S.road[c] = rd[c] = r + (1 - r) * Math.min(.05, k * GROW / .09); } setW(c, n); }; add(c, m * .09); const fx = x + O - Math.floor(x + O) - .5, fz = z + O - Math.floor(z + O) - .5; add(c + (fx > 0 ? 1 : -1), m * .09 * Math.abs(fx)); add(c + (fz > 0 ? N : -N), m * .09 * Math.abs(fz)); }
  const worn = (x, z) => ready ? pack[id(x, z)] / 255 : 0;
  // Is the straight line open, and what does it cost? Trees are tested exactly, ground by the square. Returns -1 when shut.
  function line(ax, az, bx, bz, pad = BODY) {
    const dx = bx - ax, dz = bz - az, d = hyp(dx, dz); if (d < .01) return 0; const n = Math.ceil(d / .5), st = d / n; let sum = 0;
    for (let i = 1; i <= n; i++) { const t = (i - .5) / n, x = ax + dx * t, z = az + dz * t, c = id(x, z); if (shut[c] >= 150) return -1; sum += (base[c] + (foe && wall[c] >= 0 && foe[wall[c]] ? 2.2 : 0)) * ez[c] * st; }
    const ux = dx / d, uz = dz / d, x0 = Math.min(ax, bx) - 3 + 200 >> 2, x1 = Math.max(ax, bx) + 3 + 200 >> 2, z0 = Math.min(az, bz) - 3 + 200 >> 2, z1 = Math.max(az, bz) + 3 + 200 >> 2;
    for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const q = blocks.get(i * 1000 + j); if (q) for (const b of q) { const rx = b.x - ax, rz = b.z - az, f = Math.min(d, Math.max(0, rx * ux + rz * uz)), g = hyp(rx - ux * f, rz - uz * f) - b.r - pad; if (g < 0 && f > .05 && (f < d - .05 || g < -.3)) return -1; if (g < .5) sum += .3; } }
    return sum;
  }
  const open = (x, z) => { const c = id(x, z); return !shut[c]; };
  // The one great piece of ground everybody can walk to. Pockets walled in by rock are not worth searching for.
  const main = new Uint8Array(N * N); let mainAt = -1;
  function flood() { if (mainAt === felled) return; mainAt = felled; main.fill(0); const o = L.CAUSE[0], q = [id(o.x * 8, o.z * 8)]; main[q[0]] = 1; while (q.length) { const c = q.pop(); for (const n of [c + 1, c - 1, c + N, c - N]) if (n >= 0 && n < N * N && !main[n] && !shut[n]) { main[n] = 1; q.push(n); } } }
  // Nearest open square, for a start or a goal hard against a trunk or a wall.
  function free(x, z) { flood(); const i = cell(x), j = cell(z); if (main[j * N + i]) return j * N + i; let b = -1, bd = 1e9; for (let r = 1; r < 24 && b < 0; r++) for (let a = -r; a <= r; a++) for (let e = -r; e <= r; e++) { if (Math.max(Math.abs(a), Math.abs(e)) !== r) continue; const q = j + a, p = i + e; if (q < 0 || p < 0 || q >= N || p >= N || !main[q * N + p]) continue; const d = (mid(p) - x) ** 2 + (mid(q) - z) ** 2; if (d < bd) { bd = d; b = q * N + p; } } return b; }

  // From an awkward place (a bank, a ledge, hard against a trunk): the nearest square that can be stepped to without getting wet.
  const dry = (ax, az, bx, bz) => { const d = hyp(bx - ax, bz - az), n = Math.ceil(d / .2); for (let i = 1; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n, w = L.bank({ x, z }); if (Math.abs(w.x - x) + Math.abs(w.z - z) > .03) return false; } return true; };
  function footing(x, z) { flood(); const i = cell(x), j = cell(z); if (main[j * N + i] && !shut[j * N + i]) return j * N + i; let b = -1, bd = 1e9; for (let a = -4; a <= 4; a++) for (let e = -4; e <= 4; e++) { const c = (j + a) * N + i + e; if (!main[c]) continue; const d = hyp(mid(i + e) - x, mid(j + a) - z); if (d < bd && dry(x, z, mid(i + e), mid(j + a))) { bd = d; b = c; } } return b < 0 ? free(x, z) : b; }

  // The square to finish on: one from which the last step to the goal is clear.
  function landing(x, z) { flood(); const i = cell(x), j = cell(z), h = j * N + i; if (main[h]) return h; let b = -1, bd = 1e9; for (let a = -3; a <= 3; a++) for (let e = -3; e <= 3; e++) { const c = (j + a) * N + i + e; if (!main[c]) continue; const X = mid(i + e), Z = mid(j + a), d = hyp(X - x, Z - z); if (d < bd && line(X, Z, x, z, .33) >= 0) { bd = d; b = c; } } return b < 0 ? free(x, z) : b; }

  const g = new Float32Array(N * N), from = new Int32Array(N * N), mark = new Uint32Array(N * N), done = new Uint32Array(N * N), hc = new Int32Array(N * N * 4), hf = new Float32Array(N * N * 4); let turn = 0, hn = 0;
  const push = (c, f) => { let i = hn++; while (i) { const p = i - 1 >> 1; if (hf[p] <= f) break; hf[i] = hf[p]; hc[i] = hc[p]; i = p; } hf[i] = f; hc[i] = c; };
  const pop = () => { const r = hc[0], f = hf[--hn], c = hc[hn]; let i = 0; for (;;) { let k = 2 * i + 1; if (k >= hn) break; if (k + 1 < hn && hf[k + 1] < hf[k]) k++; if (hf[k] >= f) break; hf[i] = hf[k]; hc[i] = hc[k]; i = k; } hf[i] = f; hc[i] = c; return r; };
  const STEP = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];
  /* A rough map first: the valley in squares of four metres, each as hard to cross as the ground in it, and from that how far everywhere is from where they're going. With that to go by, the close search only looks along the way that matters. Kept for
     each place people go to, and a house goes to the same few places all day */
  const SX = Int8Array.from(STEP, q => q[0]), SY = Int8Array.from(STEP, q => q[1]), BK = 4, CM = Math.ceil(N / BK), far_ = new Map(), rough = new Map(); let farAt = 0; const cq = new Int32Array(CM * CM * 9), cf = new Float32Array(CM * CM * 9);
  function coarse(field) { const k = foe ? foe.reduce((a, f, i) => a + (f ? 1 << i : 0), 0) : 0; let R = rough.get(k); const now = bt < 0 ? 0 : bt; if (R && R.n === felled && now >= R.t && now - R.t < 60) return R; R = { n: felled, t: now, a: R ? R.a : new Float32Array(CM * CM), k, id: ++farAt }; rough.set(k, R); for (const q of far_.keys()) if (q.startsWith(k + '/')) far_.delete(q);
    for (let J = 0; J < CM; J++) for (let I = 0; I < CM; I++) { let s = 0, n = 0, lo = 1e9; for (let j = J * BK; j < Math.min(N, J * BK + BK); j++) for (let i = I * BK; i < Math.min(N, I * BK + BK); i++) { const c = j * N + i; if (shut[c]) continue; const v = field[c] * ez[c]; s += v; n++; if (v < lo) lo = v; } R.a[J * CM + I] = n ? (s / n * .5 + lo * .5) * (n < 4 ? 2.2 : n < 8 ? 1.25 : 1) : 14; } return R; }
  function ahead(field, t) { const R = coarse(field), T = (t / N / BK | 0) * CM + (t % N / BK | 0), key = R.k + '/' + T; let D = far_.get(key); if (D) return D; if (far_.size > 72) far_.delete(far_.keys().next().value); D = new Float32Array(CM * CM).fill(1e9); D[T] = 0; let m = 0; const A = R.a, put = (c, f) => { let i = m++; while (i) { const p = i - 1 >> 1; if (cf[p] <= f) break; cf[i] = cf[p]; cq[i] = cq[p]; i = p; } cf[i] = f; cq[i] = c; };
    put(T, 0); while (m) { const c = cq[0], g0 = cf[0]; { const f = cf[--m], z = cq[m]; let i = 0; for (;;) { let k = 2 * i + 1; if (k >= m) break; if (k + 1 < m && cf[k + 1] < cf[k]) k++; if (cf[k] >= f) break; cf[i] = cf[k]; cq[i] = cq[k]; i = k; } cf[i] = f; cq[i] = z; } if (g0 > D[c]) continue; const I = c % CM, J = c / CM | 0, here = A[c]; for (let z = 0; z < 8; z++) { const p = I + SX[z], q = J + SY[z]; if (p < 0 || q < 0 || p >= CM || q >= CM) continue; const n = q * CM + p, v = g0 + (z > 3 ? 1.4142136 : 1) * BK * .5 * (here + A[n]); if (v < D[n]) { D[n] = v; put(n, v); } } }
    far_.set(key, D); return D; }
  const hh = new Float32Array(N * N);
  function search(s, t) {
    if (++turn > 4e9) { mark.fill(0); done.fill(0); turn = 1; } hn = 0; const ti = t % N, tj = t / N | 0, near_ = c => { const a = Math.abs(c % N - ti), b = Math.abs((c / N | 0) - tj); return (Math.max(a, b) + .4142 * Math.min(a, b)) * (lanes > 20 ? .80 : 1.02); }; /* with roads about, a longer way round may be the quicker */
    const field = blend(), ti_ = Math.abs(s % N - ti), tj_ = Math.abs((s / N | 0) - tj), D = ti_ + tj_ > 14 ? ahead(field, t) : null; const est = !D ? near_ : c => { const x = (c % N + .5) / BK - .5, y = ((c / N | 0) + .5) / BK - .5, i = Math.max(0, Math.min(CM - 2, Math.floor(x))), j = Math.max(0, Math.min(CM - 2, Math.floor(y))), u = Math.min(1, Math.max(0, x - i)), v = Math.min(1, Math.max(0, y - j)), o = j * CM + i, h = (D[o] * (1 - u) + D[o + 1] * u) * (1 - v) + (D[o + CM] * (1 - u) + D[o + CM + 1] * u) * v; return Math.max(near_(c), h * .96 - 3); }; g[s] = 0; mark[s] = turn; from[s] = -1; push(s, est(s)); let best = s, bh = est(s), ex = 0;
    hh[s] = bh; while (hn) { const c = pop(); if (done[c] === turn) continue; const e = hh[c]; done[c] = turn; ex++; if (e < bh) { bh = e; best = c; } if (c === t) { best = c; break; } const i = c % N, j = c / N | 0, here = field[c] * ez[c];
      const g0 = g[c]; for (let z = 0; z < 8; z++) { const a = SX[z], b = SY[z], p = i + a, q = j + b; if (p < 0 || q < 0 || p >= N || q >= N) continue; const n = q * N + p; if (done[n] === turn || shut[n]) continue; const dg = z > 3; if (dg && (shut[j * N + p] || shut[q * N + i])) continue; const k = g0 + (dg ? .7071068 : .5) * (field[n] * ez[n] + here); if (mark[n] === turn && g[n] <= k) continue; if (mark[n] !== turn) { mark[n] = turn; hh[n] = est(n); } g[n] = k; from[n] = c; push(n, k + hh[n]); } }
    const out = []; for (let c = best; c >= 0; c = from[c]) out.push(c); expanded = ex; return out.reverse();
  }
  let expanded = 0;
  // A full route as points to walk through. `lane` sets a person a little to one side, so a group walks abreast.
  function plan(ax, az, bx, bz, lane = 0) {
    plans++; const s = footing(ax, az), t = landing(bx, bz); if (s < 0 || t < 0) return [{ x: bx, z: bz }]; const raw = search(s, t), P = raw.map(c => ({ x: mid(c % N), z: mid(c / N | 0), g: g[c] })), whole = raw[raw.length - 1] === t; const step = shut[id(ax, az)] || !main[id(ax, az)] ? { x: P[0].x, z: P[0].z } : null; if (!step) { P[0].x = ax; P[0].z = az; } if (whole && !shut[id(bx, bz)]) { const e = P[P.length - 1]; if (P.length > 1) { e.x = bx; e.z = bz; } }
    const out = step ? [step] : []; let i = 0; while (i < P.length - 1) { let j = i + 1, hop = 32; while (hop >= 1) { const k = Math.min(P.length - 1, j + hop); if (k > j) { const c = line(P[i].x, P[i].z, P[k].x, P[k].z); if (c >= 0 && c <= (P[k].g - P[i].g) * 1.03 + .6) { j = k; if (hop < 32) hop <<= 1; continue; } } hop >>= 1; } out.push(P[j]); i = j; }
    if (lane) for (let k = 0; k < out.length - 1; k++) { if (step && !k) continue; const a = k ? out[k - 1] : P[0], b = out[k + 1], dx = b.x - a.x, dz = b.z - a.z, d = hyp(dx, dz) || 1; for (const m of [lane, lane * .5]) { const x = out[k].x - dz / d * m, z = out[k].z + dx / d * m; if (open(x, z) && line(a.x, a.z, x, z) >= 0 && line(x, z, b.x, b.z) >= 0) { out[k] = { x, z }; break; } } }
    const e = out[out.length - 1] || { x: ax, z: az }; if (hyp(e.x - bx, e.z - bz) > .05 && line(e.x, e.z, bx, bz, .33) >= 0) out.push({ x: bx, z: bz }); /* or as near as anybody can get */ if (!out.length) out.push({ x: mid(t % N), z: mid(t / N | 0) }); return out;
  }

  const ways = new WeakMap(); let budget = 2, bt = -1;
  // The next point for this walker to head for. Routes are kept until the goal moves, the walker strays or time passes.
  function next(S, u, x, z, foes) {
    if (!ready) survey(); if (S.t !== bt) { if (S.t < bt || bt < 0) seen && sync(S); if (Math.floor(S.t) !== Math.floor(bt)) sync(S); wearing(S); bt = S.t; budget = 2; }
    const far = hyp(x - u.x, z - u.z), stuckIn = shut[id(u.x, u.z)] >= 150; let w = ways.get(u); foe = foes; if (far < 1.2 && line(u.x, u.z, x, z, .33) >= 0) return { x, z, near: 1 };
    const moved = w ? hyp(x - w.gx, z - w.gz) : 1e9;
    if (w && (moved > Math.max(.4, Math.min(12, far * .2)) || Math.abs(u.x - w.px) + Math.abs(u.z - w.pz) > 4)) w = null;
    if (!w || S.t > w.look) { // open ground all the way: just go
      if (far < 26 && !stuckIn && line(u.x, u.z, x, z) >= 0 && line(u.x, u.z, x, z) < far * 1.35 + .8) { ways.set(u, { gx: x, gz: z, px: u.x, pz: u.z, pts: [{ x, z }], i: 0, look: S.t + .5 + Math.random() * .3, t: S.t, near: 1e9, nt: S.t }); return { x, z, near: 1 }; }
      if (!w) { if (budget <= 0 && !(w = null)) { const o = ways.get(u); return o && moved < 14 && o.pts[o.i] ? o.pts[o.i] : { x: u.x + (x - u.x) / far * .8, z: u.z + (z - u.z) / far * .8 }; } budget -= far > 40 ? 2 : 1; const lane = far > 14 ? ((u.look || 0) * 7 % 5 - 2) * .40 : 0; w = { gx: x, gz: z, pts: plan(u.x, u.z, x, z, lane), i: 0, look: S.t + .4, t: S.t, near: 1e9, nt: S.t }; ways.set(u, w); }
      else { w.look = S.t + .35 + Math.random() * .2; for (let k = Math.min(w.pts.length - 1, w.i + 2); k > w.i; k--) { const p = w.pts[k], d = hyp(p.x - u.x, p.z - u.z), c = d < 30 ? line(u.x, u.z, p.x, p.z) : -1; if (c >= 0 && c < d * 1.6 + 1) { w.i = k; w.near = 1e9; w.nt = S.t; break; } } } }
    w.px = u.x; w.pz = u.z; let p = w.pts[w.i], d = hyp(p.x - u.x, p.z - u.z);
    while (w.i < w.pts.length - 1) { const q = w.pts[w.i + 1], past = (u.x - p.x) * (q.x - p.x) + (u.z - p.z) * (q.z - p.z) > 0; if (d < .55 || past && d < 1.6) { w.i++; p = q; d = hyp(p.x - u.x, p.z - u.z); w.near = 1e9; w.nt = S.t; } else break; }
    if (d < w.near - .5) { w.near = d; w.nt = S.t; } else if (S.t - w.nt > 2.5) { ways.delete(u); } // no closer for a while: think again from here
    const last = w.i === w.pts.length - 1, R = 1.5 + Math.min(1.5, Math.hypot(u.vx || 0, u.vz || 0) * .5); if (!last && d < R) { const q = w.pts[w.i + 1], e = hyp(q.x - p.x, q.z - p.z) || 1, k = Math.min(e, R - d); const m = { x: p.x + (q.x - p.x) / e * k, z: p.z + (q.z - p.z) / e * k }; if (line(u.x, u.z, m.x, m.z) >= 0) return m; } // round the corner early
    return { x: p.x, z: p.z, near: last ? 1 : 0 };
  }
  // Can a person stand here: clear of every trunk and rock, on ground they can walk to?
  function fits(x, z) { if (!ready) survey(); flood(); const c = id(x, z); if (shut[c] >= 150) return false; for (let i = x - 2 + 200 >> 2; i <= x + 2 + 200 >> 2; i++) for (let j = z - 2 + 200 >> 2; j <= z + 2 + 200 >> 2; j++) for (const b of blocks.get(i * 1000 + j) || []) if (hyp(b.x - x, b.z - z) < b.r + .36) return false; return true; }
  // Something put down or taken away while the game runs: a tent, a cart
  function block(b, k) { if (!ready) survey(); stamp(b, k); felled++; const q = (b.x + 200 >> 2) * 1000 + (b.z + 200 >> 2), c = blocks.get(q); if (k > 0) c ? c.push(b) : blocks.set(q, [b]); else if (c) { const j = c.indexOf(b); if (j >= 0) c.splice(j, 1); } }
  return { block, __grid: () => { if (!ready) survey(); return shut; }, fits, next, tread, worn, road, easy, rd, id, mid, get lanes() { return lanes; }, get expanded() { return expanded; }, pack, get packed() { return fresh_; }, plan: (S, ax, az, bx, bz, lane, foes) => { if (!ready) survey(); sync(S); foe = foes; return plan(ax, az, bx, bz, lane); }, line: (ax, az, bx, bz) => { if (!ready) survey(); foe = null; return line(ax, az, bx, bz); }, open: (x, z) => { if (!ready) survey(); return open(x, z); }, free: (x, z) => { if (!ready) survey(); const c = free(x, z); return c < 0 ? { x, z } : { x: mid(c % N), z: mid(c / N | 0) }; }, survey: () => ready || survey(), get plans() { return plans; }, way: u => ways.get(u), N, shut, base, soft };
})();
if (typeof module !== 'undefined') module.exports = Path;
