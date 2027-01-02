/* Physics layer on Rapier (rigid bodies, joints, contact friction). SI units throughout: metres, kilograms, seconds, newtons.
   People are capsules pushed along the ground by their boots, so grip limits how fast they start, stop and turn. */
const Phys = (() => {
  const L = typeof Land !== 'undefined' ? Land : require('./land.js'), { clamp, lerp } = L, K = typeof Keep !== 'undefined' ? Keep : require('./keep.js'), g = 9.81; let H = 1 / 60;
  const T = 1, ST = 2, UN = 4, RG = 8, TR = 16, AN = 32, SL = 64, GATE = { hestia: 128, boreas: 256, pan: 512 }, GATES = 896, grp = (me, hits) => (me << 16) | hits;
  let R = null, W = null, men = new Map(), rags = new Map(), logs = [], sled = null, gate = {}, loose = new Map(), beasts = new Map(), cells = new Map(), fixed = new Map(), awake = new Set(), acc = 0, S0 = null, ices = [], bits = [];

  // Body segments: share of body mass after de Leva (1996), sizes for a 1.8 m adult. c is the centre, measured from the joint above.
  const SEG = {
    hips:   { mass: .142, ball: .125, c: [0, .02, 0], I: .5 },
    torso:  { mass: .353, half: .11, r: .15, c: [0, .21, 0], on: 'hips', at: [0, .086, -.02], give: .45, lo: [-.42, -.55, -.42], hi: [1.05, .55, .42] },
    head:   { mass: .070, ball: .125, c: [0, .13, 0], on: 'torso', at: [0, .454, 0], give: .94, lo: [-.62, -.95, -.50], hi: [.72, .95, .50] },
    armL:   { mass: .027, half: .1, r: .05, c: [0, -.145, 0], on: 'torso', at: [.205, .384, 0], give: .92, lo: [-2.9, -1.3, -.35], hi: [.95, 1.3, 2.5] },
    armR:   { mass: .027, half: .1, r: .05, c: [0, -.145, 0], on: 'torso', at: [-.205, .384, 0], give: .92, lo: [-2.9, -1.3, -2.5], hi: [.95, 1.3, .35] },
    foreL:  { mass: .022, half: .12, r: .045, c: [0, -.17, 0], on: 'armL', at: [0, -.29, 0], give: .78, lo: [-2.35, -.5, -.06], hi: [-.04, .5, .06], end: [0, -.19, 0, .046] },
    foreR:  { mass: .022, half: .12, r: .045, c: [0, -.17, 0], on: 'armR', at: [0, -.29, 0], give: .78, lo: [-2.35, -.5, -.06], hi: [-.04, .5, .06], end: [0, -.19, 0, .046] },
    thighL: { mass: .108, half: .14, r: .075, c: [0, -.215, 0], on: 'hips', at: [.1, 0, 0], give: .66, lo: [-1.95, -.5, -.28], hi: [.32, .5, .80] },
    thighR: { mass: .108, half: .14, r: .075, c: [0, -.215, 0], on: 'hips', at: [-.1, 0, 0], give: .66, lo: [-1.95, -.5, -.80], hi: [.32, .5, .28] },
    shinL:  { mass: .0605, half: .16, r: .055, c: [0, -.23, 0], on: 'thighL', at: [0, -.43, 0], give: .80, lo: [.03, -.12, -.05], hi: [2.3, .12, .05], end: [0, -.245, .075, .05] },
    shinR:  { mass: .0605, half: .16, r: .055, c: [0, -.23, 0], on: 'thighR', at: [0, -.43, 0], give: .80, lo: [.03, -.12, -.05], hi: [2.3, .12, .05], end: [0, -.245, .075, .05] }
  }, PARTS = Object.keys(SEG);
  const weigh = u => 56 + u.grit * 3 + u.might * 1.4 + (u.pack ? u.pack.n : 0);
  const v3 = (x, y, z) => ({ x, y, z }), sub = (a, b) => v3(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const spin = (q, v) => { const { x, y, z, w } = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return v3(v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx); };

  async function load(mod) { R = mod; await R.init(); }
  // The walls of a castle, as something to walk into. Cast again when what stands there has changed
  const walls_ = {}; function cast(h) { if (!W) return; if (walls_[h] && walls_[h].w === W) W.removeCollider(walls_[h].c, false); const P = K.plan(h), c = L.CAMPS[P.s], s = P.sol || K.solids(P, K.on0), v = new Float32Array(s.length * 3), ix = new Uint32Array(s.length); s.forEach((q, i) => { v[i * 3] = c.x + q[0] * c.r.x + q[2] * c.o.x; v[i * 3 + 1] = P.site + q[1]; v[i * 3 + 2] = c.z + q[0] * c.r.z + q[2] * c.o.z; ix[i] = i; }); walls_[h] = { w: W, c: W.createCollider(R.ColliderDesc.trimesh(v, ix, R.TriMeshFlags.FIX_INTERNAL_EDGES).setFriction(.5).setCollisionGroups(grp(ST, UN | RG | SL))) }; }
  let lay0 = null; function start(S, lay) { lay0 = lay;
    if (W) try { W.free(); } catch { /* a world that has broken can't be tidied away */ } W = new R.World(v3(0, -g, 0)); W.timestep = H; S0 = S; acc = 0; men.clear(); rags.clear(); loose.clear(); beasts.clear(); cells.clear(); fixed.clear(); awake.clear(); logs = []; sled = null; bits = [];
    const n = L.SPAN + 6, a = new Float32Array((n + 1) * (n + 1)); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) a[i + j * (n + 1)] = L.y(j - n / 2, i - n / 2); ices = [...L.NODES.filter(n => n.look === 'tarn').map(n => ({ x: n.x, z: n.z, r: 4.36 })), { x: L.REG.mirror.x, z: L.REG.mirror.z, r: 15 }, ...L.MERES];
    W.createCollider(R.ColliderDesc.heightfield(n, n, a, v3(n, 1, n)).setFriction(.55).setCollisionGroups(grp(T, 255)));
    lay.block.forEach(b => {
      if (b.tree && b.tree.node != null && S.nodes[b.tree.node].gone.includes(b.tree.i)) return;
      const o = { ...b, c: null, used: 0 }; if (b.tree && b.tree.node != null) fixed.set(b.tree.node + ':' + b.tree.i, o); const k = key(b.x, b.z); cells.has(k) ? cells.get(k).push(o) : cells.set(k, [o]);
    });
    // Strongholds: one fixed triangle mesh each (walls, floors, ramps under the steps, railings), plus a gate that only shuts out strangers.
    gate = {}; if (S.room) for (const [x, y, z, a, b, c, w] of lay.walls) W.createCollider(R.ColliderDesc.cuboid(a, b, c).setTranslation(x, y, z).setRotation({ x: 0, y: Math.sin(w / 2), z: 0, w: Math.cos(w / 2) }).setFriction(.5).setCollisionGroups(grp(ST, UN | RG | SL))); // the Choosing is held in a room of its own, without the valley
    else for (const h of K.ORDER) { const P = K.plan(h), c = L.CAMPS[P.s]; cast(h);
      const yaw = Math.atan2(-c.r.z, c.r.x); gate[h] = W.createCollider(R.ColliderDesc.cuboid(2.05, 1.5, .12).setTranslation(P.gatePos.x, P.site + 1.5, P.gatePos.z).setRotation({ x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) }).setCollisionGroups(grp(GATE[h], UN | RG))); }
    S.solid = (a, h) => { if (!K.at(a)) return false; const n = hyp(a.vx, a.vy, a.vz), hit = W.castRay(new R.Ray(v3(a.x - a.vx * h, a.y - a.vy * h, a.z - a.vz * h), v3(a.vx / n, a.vy / n, a.vz / n)), n * h, true, undefined, grp(65535, ST)); return !!hit; };
    S.block = (x, z) => cells.get(key(x, z)) || [];
    if (!S.guest) for (const u of S.units) body(u);
  }
  // The engine itself has broken down: build a new one around everyone where they stand, or do without it.
  function heal(S) { try { start(S, lay0); } catch (e) { L.safe.note('physics', e); R = null; W = null; S.solid = S.block = undefined; } }
  const key = (x, z) => ((x + 200) >> 2) * 1000 + ((z + 200) >> 2);
  function* around(x, z) { for (let i = -4; i <= 4; i += 4) for (let j = -4; j <= 4; j += 4) { const c = cells.get(key(x + i, z + j)); if (c) yield* c; } }
  // Trees, rocks and tents only get a collider while something loose is close by. People are tested against them directly in shove().
  function wake(p) { for (const b of around(p.x, p.z)) { b.used = S0.t; if (b.c) continue; const h = b.tree ? 3 : b.rock ? b.r : b.stone ? 1.4 : b.tent ? 1.2 : .35; b.c = W.createCollider((b.rock ? R.ColliderDesc.ball(b.r) : R.ColliderDesc.cylinder(h, b.r)).setTranslation(b.x, L.y(b.x, b.z) + (b.rock ? b.r * .15 : h - .3), b.z).setFriction(.3).setCollisionGroups(grp(ST, RG | SL))); awake.add(b); } }
  function doze(S) { for (const b of awake) if (S.t - b.used > 1) { W.removeCollider(b.c, false); b.c = null; awake.delete(b); } }
  function shove(m) { const p = m.b.translation(); if (K.at(p)) return; for (const b of around(p.x, p.z)) { const dx = p.x - b.x, dz = p.z - b.z, d = hyp(dx, dz) || .01, gap = d - b.r - .32; if (gap < 0) { const v = m.b.linvel(), n = (v.x * dx + v.z * dz) / d; if (n < 0) m.b.setLinvel(v3(v.x - dx / d * n, v.y, v.z - dz / d * n), true); m.b.setTranslation(v3(p.x - dx / d * gap, p.y, p.z - dz / d * gap), true); p.x -= dx / d * gap; p.z -= dz / d * gap; } } }
  const who = u => grp(UN, T | ST | UN | AN | GATES & ~GATE[u.house]);
  function body(u) {
    const b = W.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(u.x, L.y(u.x, u.z) + (u.l || 0) + .9, u.z).lockRotations().setAdditionalMass(weigh(u)));
    const c = W.createCollider(R.ColliderDesc.capsule(.56, .32).setDensity(0).setFriction(0).setFrictionCombineRule(R.CoefficientCombineRule.Min).setCollisionGroups(who(u)), b); if (u.down) b.setEnabled(false);
    const m = { b, c, h: u.house, stuck: 0, dodge: 0, side: 1, px: u.x, pz: u.z }; men.set(u.id, m); return m;
  }
  // River current: fastest mid-stream, still at the banks.
  function flow(x, z) { const q = L.river(x, z); if (q.d > 5) return null; const t = L.phi(q.a, q.r), v = 1.5 * (1 - (q.d / 5) ** 2) * L.FLOW[q.a]; return { x: Math.cos(t) * v, z: Math.sin(t) * v, q }; }

  function drive(S, u, m) {
    const p = m.b.translation(), v = m.b.linvel(), M = weigh(u); let rise = 0, x = u.vx, z = u.vz, sp = hyp(x, z); const ground = L.y(p.x, p.z), inside = K.at(p), high = inside && u.l > .4;
    if (u.brake) { m.b.setLinvel(v3(v.x * u.brake, v.y, v.z * u.brake), true); v.x *= u.brake; v.z *= u.brake; u.brake = 0; }
    if (u.kx || u.kz) { m.b.applyImpulse(v3(u.kx || 0, 0, u.kz || 0), true); u.kx = u.kz = 0; }
    if (inside ? v.y < -3.2 : p.y - ground > 1.35) return; // in the air: nothing to push against
    if (sp > .1) {
      const s = rise = inside ? (u.grade || 0) : L.slope(p.x, p.z, x / sp, z / sp); let k = !inside || u.trait === 'pathfinder' ? 1 : Math.max(u.st === 'captive' ? .68 : .88, Math.exp(-3.5 * Math.abs(s + .05)) / .839); /* stairs. Out on the hills the slowing down has been done already, in sim.js */
const dx = x / sp, dz = z / sp;
      if (!inside) { // look two metres ahead and take the smallest turn that leads through a clear gap, past trunks and people alike
        const near = [], folk = []; for (const b of around(p.x, p.z)) if (hyp(b.x - p.x, b.z - p.z) < b.r + 2.7) near.push(b);
        for (const o of S.units) { if (o === u || o.down || o.id === u.o.id && u.o.k === 'attack' || o.at === u) continue; const rx = o.x - p.x, rz = o.z - p.z, d = hyp(rx, rz); if (d < 3.2 && (d > (u.left || 9) + .6 ? 0 : 1) && rx * dx + rz * dz > -.2) { const n = men.get(o.id), w = n ? n.b.linvel() : { x: 0, z: 0 }; folk.push({ rx, rz, vx: w.x, vz: w.z }); } }
        if (near.length || folk.length) { const reach = Math.min(2.1, Math.max(.4, u.left - .2)); let best = 0, bs = 1e9;
          for (const o of m.dodge > 0 ? [1.6, 2.2, 1.1, -1.6] : [0, .25, .5, .85, 1.25, 1.7, -.25, -.5, -.85, -1.25, -1.7]) { const a = o * m.side, c = Math.cos(a), t = Math.sin(a), ex = dx * c - dz * t, ez = dx * t + dz * c; let hit = 0;
            for (const b of near) { const rx = b.x - p.x, rz = b.z - p.z, f = clamp(rx * ex + rz * ez, 0, reach), gap = hyp(rx - ex * f, rz - ez * f) - b.r - .36; if (gap < 0 && f > .02) hit += 1 - gap; }
            for (const b of folk) { const wx = ex * sp - b.vx, wz = ez * sp - b.vz, ww = wx * wx + wz * wz, f = clamp((b.rx * wx + b.rz * wz) / (ww || 1), 0, 1.3), gap = hyp(b.rx - wx * f, b.rz - wz * f) - .74; if (gap < 0) hit += (.22 - gap * .9) * (1.5 - f); }
            const cost = Math.abs(o) + (o < 0 ? .22 : 0) + hit * 6; if (cost < bs) { bs = cost; best = a; } }
          if (best && Math.sign(best) !== m.side) m.side = -m.side; if (!best && !near.length) m.side = -1; /* strangers meeting both keep right */ const e = m.veer = (m.veer || 0) + (best - (m.veer || 0)) * Math.min(1, H * (near.length ? 14 : 7)), c = Math.cos(e), t = Math.sin(e); x = (dx * c - dz * t) * sp; z = (dx * t + dz * c) * sp; }
        else m.veer = 0;
        if (m.dodge > 0) m.dodge -= H; }
      else if (m.dodge > 0) { m.dodge -= H; x += dz * m.side * sp * 1.2; z -= dx * m.side * sp * 1.2; }
      const q = hyp(x, z) || 1; x = x / q * sp * k; z = z / q * sp * k;
      m.stuck = hyp(v.x, v.z) < sp * k * .2 ? m.stuck + H : 0; if (m.stuck > .7) { m.stuck = 0; m.dodge = inside ? .7 : 1.1; m.side = Math.random() < .5 ? 1 : -1; }
      if ((m.wt = (m.wt || 0) + H) > 1.5) { const still = hyp(p.x - (m.tx ?? 1e9), p.z - (m.tz ?? 1e9)) < .4; m.wt = 0; m.tx = p.x; m.tz = p.z; m.tries = still ? (m.tries || 0) + 1 : 0; // a caught heel: step clear, back onto the route
        if (inside && m.tries > 1) { const P = K.plan(inside), n = P.nodes[K.nearest(P, u)], d = hyp(n.x - p.x, n.z - p.z), q = Math.min(1, 1 / (d || 1)); m.tries = 0; if (u.nav) { u.nav.at = n.id; u.nav.ox = u.nav.oz = 0; } m.b.setTranslation(v3(p.x + (n.x - p.x) * q, L.y(n.x, n.z) + n.l + .95, p.z + (n.z - p.z) * q), true); } }
    } else { m.stuck = 0; m.wt = 0; m.tx = null; }
    if (inside) for (const o of S.units) { if (o === u || o.down || Math.abs(o.l - u.l) > .7) continue; const ox = p.x - o.x, oz = p.z - o.z, d = hyp(ox, oz); if (d < .62 && d > .001) { const k = (.62 - d) * (sp > .1 ? 1.5 : .5), q = 1 / d; x += (ox * q + (sp > .1 ? -z / sp * .7 : 0)) * k; z += (oz * q + (sp > .1 ? x / sp * .7 : 0)) * k; } }
    const wet = !high && ground < L.WL, ice = ices.some(n => (n.x - p.x) ** 2 + (n.z - p.z) ** 2 < n.r * n.r), mu = ice ? .22 : wet ? .6 : .65; // boots on lake ice, on wet stone, on packed snow
    let fx = 0, fz = 0; const e = S.e, wv = e.wind, wx = Math.cos(S.wx.dir) * wv - v.x, wz = Math.sin(S.wx.dir) * wv - v.z, w = hyp(wx, wz), drag = .5 * 1.32 * 1.1 * .7 * w; fx += drag * wx; fz += drag * wz; // cold air is denser
    if (wet) { const c = flow(p.x, p.z); if (c) { const cx = c.x - v.x, cz = c.z - v.z, n = .5 * 1000 * 1.1 * .22 * (L.WL - ground) * hyp(cx, cz); fx += n * cx; fz += n * cz; } }
    let ax = (x - v.x) / H - fx / M, az = (z - v.z) / H - fz / M; const a = hyp(ax, az), cap = mu * g + (inside ? 0 : g * clamp(rise, 0, .7)); if (a > cap) { ax *= cap / a; az *= cap / a; } if (inside && Math.abs(u.grade || 0) > .12 && sp > .1) { const k = g * Math.max(0, u.grade) * .95; ax += u.vx / sp * k; az += u.vz / sp * k; } // stair treads carry the climb
    m.b.applyImpulse(v3((ax * M + fx) * H, 0, (az * M + fz) * H), true);
  }
  function water(b, len, r, m) { // buoyancy and drag on one floating part
    const p = b.translation(), dip = clamp((L.WL - p.y + r) / (2 * r), 0, 1); if (!dip) return; const v = b.linvel(), c = flow(p.x, p.z); if (!c) return;
    const bank = c.q.side, t = L.phi(c.q.a, c.q.r), k = .5 * 1000 * 1 * len * 2 * r * dip, rx = c.x - v.x, ry = -v.y, rz = c.z - v.z, s = Math.min(k * hyp(rx, ry, rz), m / H * .5);
    b.applyImpulse(v3((rx * s - Math.sin(t) * bank * m * .8) * H, (ry * s + m / 985 * 1000 * g * dip) * H, (rz * s + Math.cos(t) * bank * m * .8) * H), true);
  }
  /* The rules of falling run at a fixed beat, and pictures come at another, most of all when time is slowed. So each piece remembers where it was a beat ago,
     and is drawn part of the way between: soft(b) gives where it should be seen. */
  let ahead = 0; const each = f => { for (const r of rags.values()) for (const k in r.parts) f(r.parts[k]); for (const b of bits) for (const k in b.parts) f(b.parts[k]); for (const b of loose.values()) f(b); for (const l of logs) f(l.b); if (sled) f(sled); };
  const mark = () => each(b => { b.was = b.isSleeping() ? null : { p: b.translation(), q: b.rotation() }; });
  function soft(b) { const p = b.translation(), q = b.rotation(), w = b.was, k = clamp(.5 + (acc + ahead) / H, 0, 1); if (!w || k > .999) return { p, q }; const o = w.p, e = w.q; if (Math.abs(p.x - o.x) + Math.abs(p.y - o.y) + Math.abs(p.z - o.z) > 1.2) return { p, q }; const i = 1 - k, s = q.x * e.x + q.y * e.y + q.z * e.z + q.w * e.w < 0 ? -i : i, x = q.x * k + e.x * s, y = q.y * k + e.y * s, z = q.z * k + e.z * s, v = q.w * k + e.w * s, l = Math.sqrt(x * x + y * y + z * z + v * v) || 1; return { p: { x: p.x * k + o.x * i, y: p.y * k + o.y * i, z: p.z * k + o.z * i }, q: { x: x / l, y: y / l, z: z / l, w: v / l } }; }
  /* What holds a body together once nobody is in charge of it. Every joint has as far as it will go, and flesh that resists. For the first moments there is
     still somebody in there: muscles clench where the blow caught them, arms go out for the ground, the chin tucks, and then it all lets go.
     Turns are written as an axis times an angle, in the frame of the part above: x bends forward (a knee: back), y twists, z leans. */
  const BRACE = { // what they try to do on the way down
    back: { torso: [.42, 0, 0], head: [.60, 0, 0], armL: [.55, 0, .75], armR: [.55, 0, -.75], foreL: [-.55, 0, 0], foreR: [-.55, 0, 0], thighL: [-.62, 0, .12], thighR: [-.40, 0, -.10], shinL: [.75, 0, 0], shinR: [.95, 0, 0] },
    front: { torso: [.16, 0, 0], head: [-.28, .3, 0], armL: [-1.35, 0, .35], armR: [-1.20, 0, -.30], foreL: [-.75, 0, 0], foreR: [-.95, 0, 0], thighL: [-.55, 0, 0], thighR: [-.20, 0, 0], shinL: [1.0, 0, 0], shinR: [.7, 0, 0] },
    side: { torso: [.25, 0, 0], head: [.15, 0, 0], armL: [-.35, 0, 1.15], armR: [-.35, 0, -1.15], foreL: [-.6, 0, 0], foreR: [-.6, 0, 0], thighL: [-.6, 0, .1], thighR: [-.35, 0, -.1], shinL: [.9, 0, 0], shinR: [.6, 0, 0] },
    buckle: { torso: [.62, 0, 0], head: [.62, .2, .1], armL: [-.10, 0, .16], armR: [-.02, 0, -.16], foreL: [-.35, 0, 0], foreR: [-.25, 0, 0], thighL: [-.95, 0, .22], thighR: [-.75, 0, -.12], shinL: [2.0, 0, 0], shinR: [1.85, 0, 0] },
    fling: { torso: [-.25, 0, 0], head: [-.2, 0, 0], armL: [-1.7, 0, .9], armR: [-1.4, 0, -.9], foreL: [-.4, 0, 0], foreR: [-.5, 0, 0], thighL: [-.9, 0, .2], thighR: [-.3, 0, -.2], shinL: [.6, 0, 0], shinR: [1.1, 0, 0] } };
  // Fits and starts: how far each joint is thrown from wherever it lies
  const FIT = {
    kick: { shinL: [-.55, 0, 0], thighL: [.22, 0, 0], shinR: [.35, 0, 0] }, kick2: { shinR: [-.6, 0, 0], thighR: [.25, 0, 0], shinL: [.3, 0, 0] }, arch: { torso: [-.40, 0, .08], head: [-.45, .25, 0], thighL: [.2, 0, 0], thighR: [.2, 0, 0], armL: [.2, 0, .1], armR: [.2, 0, -.1] }, claw: { foreL: [-.7, .3, 0], foreR: [-.55, -.3, 0], armL: [-.2, 0, .1], armR: [-.15, 0, -.1] },
    flinch: { torso: [.38, 0, 0], head: [.25, 0, 0], armL: [-.7, 0, .1], armR: [-.6, 0, -.1], foreL: [-.8, 0, 0], foreR: [-.8, 0, 0], thighL: [-.55, 0, 0], thighR: [-.4, 0, 0], shinL: [.5, 0, 0], shinR: [.4, 0, 0] } };
  const QR = {}, WR = {}, clampv = (x, m) => x < -m ? -m : x > m ? m : x;
  function flesh(r, h) {
    r.t += h; if (!r.parts.torso || r.parts.torso.isSleeping() && r.parts.hips.isSleeping()) return; const t = r.t, P = r.parts, low = r.low;
    if (!r.down && P.torso.translation().y < r.floor + .34) r.down = t; if (!r.calm && t > 2.6) { r.calm = 1; for (const k of PARTS) P[k].setAngularDamping(2.4); }
    // how much of them is still there, from the blow to the end
    const end = r.down ? Math.min(r.hold, r.down + .22) : r.hold, live = r.off === 'head' ? .30 * Math.exp(-t * 9) : t < .09 ? .42 : .34 * clamp((t - .02) / .16, 0, 1) * clamp(1 - (t - end) / .45, 0, 1), first = clamp(1 - t / .13, 0, 1), B = BRACE[r.how] || BRACE.side, fit = r.fit, fk = fit ? Math.sin(Math.min(1, (t - fit.t) / fit.d) * Math.PI) * fit.k : 0; if (fit && t - fit.t > fit.d) r.fit = null; const slow = r.last > 0 && t > .9 ? clamp((r.last - t) / 1.6, 0, 1) * clamp((t - .9) / .8, 0, 1) * .055 : 0;
    for (const k of PARTS) { QR[k] = P[k].rotation(); WR[k] = P[k].angvel(); }
    for (const k of PARTS) { const s = SEG[k]; if (!s.on || !r.joints[k]) continue; const a = QR[k], b = QR[s.on];
      let x = -a.w * b.x + a.x * b.w - a.y * b.z + a.z * b.y, y = -a.w * b.y + a.x * b.z + a.y * b.w - a.z * b.x, z = -a.w * b.z - a.x * b.y + a.y * b.x + a.z * b.w; const w0 = a.w * b.w + a.x * b.x + a.y * b.y + a.z * b.z, sg = w0 < 0 ? -1 : 1, sn = Math.sqrt(x * x + y * y + z * z), g = sn < 1e-5 ? 2 * sg : 2 * Math.atan2(sn, w0 * sg) / sn * sg; x *= g; y *= g; z *= g;
      // into the frame of the part above (the turn from b to a, seen from b)
      { const qx = -b.x, qy = -b.y, qz = -b.z, qw = b.w, tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x), nx = x + qw * tx + qy * tz - qz * ty, ny = y + qw * ty + qz * tx - qx * tz, nz = z + qw * tz + qx * ty - qy * tx; x = nx; y = ny; z = nz; }
      const wc = WR[k], wp = WR[s.on], ex = wc.x - wp.x, ey = wc.y - wp.y, ez = wc.z - wp.z; let rx, ry, rz; { const qx = -b.x, qy = -b.y, qz = -b.z, qw = b.w, tx = 2 * (qy * ez - qz * ey), ty = 2 * (qz * ex - qx * ez), tz = 2 * (qx * ey - qy * ex); rx = ex + qw * tx + qy * tz - qz * ty; ry = ey + qw * ty + qz * tx - qx * tz; rz = ez + qw * tz + qx * ty - qy * tx; }
      const v = [x, y, z], w = [rx, ry, rz], d = [0, 0, 0], T0 = r.from[k], T1 = B[k], F = fit && FIT[fit.c][k]; if (fit && F && !fit.v) fit.v = {}; if (F && !fit.v[k]) fit.v[k] = v.slice();
      for (let i = 0; i < 3; i++) { let q = -w[i] * .035; if (live > .005) { const to = lerp(T1[i], T0[i], first); q += (clampv((to - v[i]) * 9, 9) - w[i]) * live * .5; } if (F) q += (clampv((fit.v[k][i] + F[i] - v[i]) * 14, 12) - w[i]) * fk; if (slow) { const to = T1[i] * .8 + .35 * Math.sin(t * 1.7 + r.seed + i * 2 + s.give * 9); q += (clampv((to - v[i]) * 3, 1.6) - w[i]) * slow; }
        const over = v[i] < s.lo[i] ? s.lo[i] - v[i] : v[i] > s.hi[i] ? s.hi[i] - v[i] : 0; if (over) { const want = clampv(over * 16, 9), n = w[i] + q; if (over > 0 ? n < want : n > want) q = (want - w[i]) * .75; } d[i] = q; }
      const m = Math.abs(d[0]) + Math.abs(d[1]) + Math.abs(d[2]); if (m < .02) continue; const o = spin(b, d), g1 = s.give, g2 = 1 - g1; WR[k] = { x: wc.x + o.x * g1, y: wc.y + o.y * g1, z: wc.z + o.z * g1 }; WR[s.on] = { x: wp.x - o.x * g2, y: wp.y - o.y * g2, z: wp.z - o.z * g2 }; low[k] = low[s.on] = 1; }
    for (const k in low) { if (low[k]) P[k].setAngvel(WR[k], live > .02 || fk > .02); low[k] = 0; }
  }
  // A fit: c is one of FIT. It only moves what is lying there, from wherever it lies.
  function fit(id, c, k = .3, d = .2) { const r = rags.get(id); if (!r || r.fit && r.t - r.fit.t < r.fit.d * .6) return; r.fit = { c, k, d, t: r.t }; if (r.parts.torso.isSleeping()) r.parts.torso.wakeUp(); }
  function tick(S) {
    for (const u of S.units) { let m = men.get(u.id) || body(u); if (u.down) { if (m.b.isEnabled()) m.b.setEnabled(false); } else { if (!m.b.isEnabled()) { m.b.setEnabled(true); m.b.setTranslation(v3(u.x, L.y(u.x, u.z) + u.l + .95, u.z), true); m.b.setLinvel(v3(0, 0, 0), true); drop(u.id); } const within = !!K.at(u); if (m.h !== u.house || m.within !== within) { m.h = u.house; m.within = within; m.c.setCollisionGroups(within ? who(u) & ~UN : who(u)); } drive(S, u, m); shove(m); } }
    for (const h in gate) { const shut = Sim.barred(S, h); if (gate[h].isEnabled() !== shut) gate[h].setEnabled(shut); }
    for (const r of rags.values()) for (const k in r.parts) { const s = SEG[k]; water(r.parts[k], s.half ? s.half * 2 + s.r : .2, s.r || s.ball, s.mass * r.M); }
    for (const r of rags.values()) flesh(r, H);
    for (const b of bits) for (const k in b.parts) { const p = b.parts[k]; if (!p.isSleeping()) { water(p, .3, .06, 2); wake(p.translation()); } }
    for (const l of loose.values()) { water(l, .8, .05, l.mass()); if (!l.isSleeping()) wake(l.translation()); }
    for (const r of rags.values()) if (!r.parts.torso.isSleeping()) wake(r.parts.torso.translation());
    if (sled && !sled.isSleeping()) wake(sled.translation()); doze(S);
    if (sled) { const v = sled.linvel(), sp = hyp(v.x, v.z); if (sp > .6) { const q = sled.rotation(), yaw = Math.atan2(2 * (q.w * q.y + q.x * q.z), 1 - 2 * (q.y * q.y + q.x * q.x)); let d = Math.atan2(v.x, v.z) - yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); sled.applyTorqueImpulse(v3(0, (d * 60 - sled.angvel().y * 22) * H * 8, 0), true); } }
    mark(); W.step();
  }
  // On a phone that has joined someone else's match the people are moved from afar. What falls, rolls and breaks is still worked out here, for the eye only.
  function watch(S, dt) {
    if (S.dead) for (const u of S.dead) if (rags.has(u.id) && S.t - u.dead > Sim.LIE) drop(u.id); for (const u of S.units) if (!u.down && rags.has(u.id)) drop(u.id);
    for (let i = bits.length - 1; i >= 0; i--) if (bits[i].free && S.t - bits[i].t > 200) { for (const k in bits[i].parts) W.removeRigidBody(bits[i].parts[k]); bits.splice(i, 1); }
    acc += dt; while (acc > H * .5) { acc -= H;
      for (const r of rags.values()) for (const k in r.parts) { const s = SEG[k]; water(r.parts[k], s.half ? s.half * 2 + s.r : .2, s.r || s.ball, s.mass * r.M); }
      for (const r of rags.values()) flesh(r, H); for (const b of bits) for (const k in b.parts) { const p = b.parts[k]; if (!p.isSleeping()) { water(p, .3, .06, 2); wake(p.translation()); } } for (const l of loose.values()) { water(l, .8, .05, l.mass()); if (!l.isSleeping()) wake(l.translation()); }
      for (const r of rags.values()) if (!r.parts.torso.isSleeping()) wake(r.parts.torso.translation()); doze(S); mark(); W.step(); }
    for (const id in S.house) if (S.house[id].std.st !== 'ground' && loose.has('std' + id)) { W.removeRigidBody(loose.get('std' + id)); loose.delete('std' + id); }
    logs = logs.filter(l => { l.t += dt; if (l.t > 34) { W.removeRigidBody(l.b); return false; } return true; });
  }
  // Fast-forward takes bigger steps so a phone can keep up.
  function pace(fast) { const h = fast ? 1 / 30 : 1 / 60; if (h !== H) { H = h; if (W) W.timestep = h; } }
  function step(S, dt) {
    if (S.dead) for (const u of S.dead) { const m = men.get(u.id); if (m) { W.removeRigidBody(m.b); men.delete(u.id); } if (rags.has(u.id) && S.t - u.dead > Sim.LIE) drop(u.id); }
    for (let i = bits.length - 1; i >= 0; i--) if (bits[i].free && S.t - bits[i].t > 200) { for (const k in bits[i].parts) W.removeRigidBody(bits[i].parts[k]); bits.splice(i, 1); }
    acc += dt; while (acc > H * .5) { tick(S); acc -= H; }
    for (const u of S.dead && S.dead.length ? S.units.concat(S.dead) : S.units) {
      if (u.down) { const r = rags.get(u.id); if (r) { const p = r.parts.torso.translation(), q = Sim.bank(p); u.x = q.x; u.z = q.z; u.l = K.at(u) ? Math.max(0, p.y - .2 - L.y(u.x, u.z)) : 0; if (u.l < .5) u.l = 0; } continue; }
      if (u.hop) { const m = men.get(u.id) || body(u), h = u.hop; m.b.setTranslation(v3(h.x, L.y(h.x, h.z) + h.l + .92, h.z), true); m.b.setLinvel(v3(0, 0, 0), true); u.hop = null; }
      const m = men.get(u.id) || body(u), p = m.b.translation(), q = Sim.bank(p);
      if (Math.abs(q.x - p.x) + Math.abs(q.z - p.z) > .001 || p.y < L.y(q.x, q.z) - .5) { m.b.setTranslation(v3(q.x, Math.max(p.y, L.y(q.x, q.z) + .88), q.z), true); const v = m.b.linvel(); m.b.setLinvel(v3(v.x * .5, Math.min(v.y, 0), v.z * .5), true); }
      u.x = q.x; u.z = q.z; const l = K.at(u) ? m.b.translation().y - .88 - L.y(q.x, q.z) : 0; u.l = l < .12 ? 0 : l;
    }
    if (S.cache) { if (!sled) launch(S.cache); const p = sled.translation(), q = Sim.bank(p); S.cache.x = q.x; S.cache.z = q.z; } else if (sled) { W.removeRigidBody(sled); sled = null; }
    for (const id in S.house) { const s = S.house[id].std, b = loose.get('std' + id); if (b) { if (s.st !== 'ground') { W.removeRigidBody(b); loose.delete('std' + id); } else { const q = Sim.bank(b.translation()); s.x = q.x; s.z = q.z; s.l = K.at(s) ? Math.max(0, b.translation().y - .3 - L.y(s.x, s.z)) : 0; if (s.l < .5) s.l = 0; } } }
    logs = logs.filter(l => { l.t += dt; if (l.t > 34) { W.removeRigidBody(l.b); return false; } return true; });
  }

  // Knocked down: swap the capsule for ten jointed body parts, starting from the pose on screen. A limb struck off gets no joint.
  const HANGS = { armL: ['armL', 'foreL'] };
  function ragdoll(u, pose) {
    const m = men.get(u.id), v = m ? m.b.linvel() : v3(0, 0, 0), M = weigh(u), cut = u.cut && Math.abs(S0.t - u.cut.t) < 2 ? u.cut.p : null, off = cut ? HANGS[cut] || [cut] : [], J = u.push, r = { parts: {}, joints: {}, M, off: cut, t: 0, from: {}, low: {}, seed: Math.random() * 9, floor: L.y(u.x, u.z) + (u.l || 0), how: J && J.how || '', hold: J && J.hold != null ? J.hold : .55, last: J && J.last || 0 };
    if (!r.how) { const q = pose.torso.q, f = spin(q, [0, 0, 1]), s = J ? hyp(J.x, J.z) || 1 : 1, d = J ? (f.x * J.x + f.z * J.z) / s : 0; r.how = d < -.5 ? 'back' : d > .5 ? 'front' : 'side'; }
    // each part goes on moving the way it was moving, and takes its share of the blow
    const share = { hips: .30, torso: .52, head: .05 }; if (J && J.at === 'head') Object.assign(share, { hips: .10, torso: .55, head: .13 }); else if (J && J.at === 'legs') Object.assign(share, { hips: .42, torso: .12, head: 0 }); const c0 = pose.hips.p, turn = J && J.turn || 0;
    for (const k in SEG) { const s = SEG[k], P = pose[k], c = spin(P.q, s.c), x = P.p.x + c.x, y = P.p.y + c.y, z = P.p.z + c.z, lost = !off.includes(k) && u.lost && (u.lost[k] || k === 'foreL' && u.lost.armL), w = P.w || v3(0, 0, 0), i = J && k !== cut ? (share[k] || 0) / (s.mass * M) : 0;
      let vx = v.x, vy = v.y, vz = v.z; if (P.v) { vx += P.v.x + w.y * c.z - w.z * c.y; vy += P.v.y + w.z * c.x - w.x * c.z; vz += P.v.z + w.x * c.y - w.y * c.x; } if (J) { vx += J.x * i + turn * (z - c0.z); vz += J.z * i - turn * (x - c0.x); vy += (k === 'torso' || k === 'hips' ? (J.y ?? 18) / ((SEG.torso.mass + SEG.hips.mass) * M) : 0); }
      const b = W.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x, y, z).setRotation(P.q).setLinvel(vx, vy, vz).setAngvel(v3(w.x, w.y + turn, w.z)).setAngularDamping(.45).setLinearDamping(.05).setAdditionalSolverIterations(4)), gr = lost ? grp(RG, 0) : grp(RG, off.includes(k) ? T | ST : T | ST | RG);
      W.createCollider((s.ball ? R.ColliderDesc.ball(s.ball) : R.ColliderDesc.capsule(s.half, s.r)).setMass(s.mass * M).setFriction(k === 'head' ? .45 : .7).setRestitution(.02).setCollisionGroups(gr), b); if (s.end) W.createCollider(R.ColliderDesc.ball(s.end[3]).setTranslation(s.end[0], s.end[1], s.end[2]).setMass(.35).setFriction(.8).setCollisionGroups(gr), b); r.parts[k] = b; }
    for (const k in SEG) { const s = SEG[k]; if (!s.on) continue; { const a = pose[k].q, b = pose[s.on].q; let x = -b.x * a.w + b.w * a.x - b.y * a.z + b.z * a.y, y = -b.y * a.w + b.w * a.y - b.z * a.x + b.x * a.z, z = -b.z * a.w + b.w * a.z - b.x * a.y + b.y * a.x; const w = b.w * a.w + b.x * a.x + b.y * a.y + b.z * a.z, sg = w < 0 ? -1 : 1, n = Math.sqrt(x * x + y * y + z * z), g = n < 1e-5 ? 2 * sg : 2 * Math.atan2(n, w * sg) / n * sg; r.from[k] = [x * g, y * g, z * g]; }
      if (k === cut) continue; const a = sub(s.at, SEG[s.on].c), b = sub([0, 0, 0], s.c); (r.joints[k] = W.createImpulseJoint(R.JointData.spherical(a, b), r.parts[s.on], r.parts[k], true)).setContactsEnabled(false); }
    u.push = null;
    if (cut) { const a = u.cut.dir + (Math.random() - .5) * 1.1, sp = 2.4 + Math.random() * 1.8, up = cut === 'head' ? 4.6 : cut[0] === 's' ? 2.2 : 3.6; for (const k of off) { const b = r.parts[k]; b.setLinvel(v3(v.x + Math.cos(a) * sp, up, v.z + Math.sin(a) * sp), true); b.setAngvel(v3((Math.random() - .5) * 13, (Math.random() - .5) * 9, (Math.random() - .5) * 13), true); b.setAngularDamping(.7); }
      while (bits.length > 7) { const o = bits.find(o => o.free) ; if (!o) break; for (const k in o.parts) W.removeRigidBody(o.parts[k]); bits.splice(bits.indexOf(o), 1); } bits.push({ id: u.id, look: u.look, seg: cut, t: S0.t, parts: Object.fromEntries(off.map(k => [k, r.parts[k]])) }); }
    rags.set(u.id, r); return r;
  }
  // A limb struck off somebody who is still standing. pose: where that limb is just now
  function lop(u, pose, part, dir) { const M = weigh(u), parts = {}, sp = 2 + Math.random() * 1.8;
    for (const k of HANGS[part] || [part]) { const s = SEG[k], P = pose[k], c = spin(P.q, s.c), b = parts[k] = W.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(P.p.x + c.x, P.p.y + c.y, P.p.z + c.z).setRotation(P.q).setLinvel(Math.cos(dir) * sp, part[0] === 's' ? 1.6 : 3.2, Math.sin(dir) * sp).setAngvel(v3((Math.random() - .5) * 14, (Math.random() - .5) * 9, (Math.random() - .5) * 14)).setAngularDamping(.7)); W.createCollider((s.ball ? R.ColliderDesc.ball(s.ball) : R.ColliderDesc.capsule(s.half, s.r)).setMass(s.mass * M).setFriction(.6).setRestitution(.05).setCollisionGroups(grp(RG, T | ST)), b); }
    const b = { id: u.id, look: u.look, seg: part, t: S0.t, parts, free: true }; bits.push(b); return b; }
  // The same from somebody lying down: the joint gives way and it comes free.
  function tear(id, part, dir, up = 3) { const r = rags.get(id), off = HANGS[part] || [part]; if (!r || !r.joints[part]) return null; W.removeImpulseJoint(r.joints[part], true); delete r.joints[part]; const parts = {}; for (const k of off) { const b = parts[k] = r.parts[k]; b.setLinvel(v3(Math.cos(dir) * 2.2, up, Math.sin(dir) * 2.2), true); b.setAngvel(v3((Math.random() - .5) * 11, (Math.random() - .5) * 8, (Math.random() - .5) * 11), true); } const b = { id, seg: part, t: S0.t, parts }; bits.push(b); return b; }
  // Pull a body across the floor, all of a piece
  function drag(id, x, z) { const r = rags.get(id); if (!r) return; r.hold = r.last = -1; r.t = Math.max(r.t, 5); r.fit = null; const p = r.parts.torso.translation(), dx = x - p.x, dz = z - p.z, b = bits.find(b => b.id === id && !b.free); for (const k in r.parts) { if (b && b.parts[k]) continue; const q = r.parts[k].translation(); r.parts[k].was = null; r.parts[k].setTranslation(v3(q.x + dx, q.y + .04, q.z + dz), true); r.parts[k].setLinvel(v3(0, 0, 0), true); r.parts[k].setAngvel(v3(0, 0, 0), true); } }
  function drop(id) { const r = rags.get(id); if (r) { const b = bits.find(b => b.id === id && !b.free); for (const k in r.parts) if (!(b && b.parts[k])) W.removeRigidBody(r.parts[k]); if (b) b.free = true; rags.delete(id); } const t = loose.get('tool' + id); if (t) { W.removeRigidBody(t); loose.delete('tool' + id); } }
  function toss(name, half, r, mass, P, vel) { const b = W.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(P.p.x, P.p.y, P.p.z).setRotation(P.q).setLinvel(vel.x, vel.y, vel.z).setAngvel(v3(vel.z * .8, 0, -vel.x * .8)).setAngularDamping(.6)); W.createCollider(R.ColliderDesc.capsule(half, r).setMass(mass).setFriction(.5).setCollisionGroups(grp(RG, T | ST)), b); loose.set(name, b); return b; }
  // A cut tree: trunk of green softwood (about 850 kg per cubic metre) with a lighter, draggy crown, tipped off its stump.
  function timber(node, i, tree, h, dx, dz) {
    const f = fixed.get(node + ':' + i); if (f) { if (f.c) { W.removeCollider(f.c, false); awake.delete(f); } const c = cells.get(key(f.x, f.z)); c.splice(c.indexOf(f), 1); fixed.delete(node + ':' + i); }
    const r = .15 * tree.s, a = .05, b = W.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(tree.x, L.y(tree.x, tree.z) + .3, tree.z).setRotation({ x: dz * Math.sin(a), y: 0, z: -dx * Math.sin(a), w: Math.cos(a) }).setAngvel(v3(dz * .3, 0, -dx * .3)).setAngularDamping(.35)), m = 850 * Math.PI * r * r * h * .5;
    W.createCollider(R.ColliderDesc.cylinder(h * .46, r).setTranslation(0, h * .47, 0).setMass(m).setFriction(.8).setCollisionGroups(grp(TR, T)), b); W.createCollider(R.ColliderDesc.cone(h * .36, tree.s * .85).setTranslation(0, h * .6, 0).setMass(m * .4).setFriction(.9).setRestitution(0).setCollisionGroups(grp(TR, T)), b);
    const l = { b, t: 0, tree, node, i, hit: 0 }; logs.push(l); return l;
  }
  // The supply sled: 140 kg on wooden runners (friction 0.09 on snow), let go at the top of the slope.
  function launch(c) { const a = Math.atan2(c.z, c.x), r = hyp(c.x, c.z), far = c.landed ? r : 79, d = far - r, v = Math.sqrt(2 * .09 * g * Math.max(0, d)) * 1.03, x = Math.cos(a) * far, z = Math.sin(a) * far, yaw = Math.atan2(-Math.cos(a), -Math.sin(a)); c.landed = 1;
    sled = W.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x, L.y(x, z) + .5, z).setRotation({ x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) }).setLinvel(-Math.cos(a) * v, 0, -Math.sin(a) * v).setCcdEnabled(true)); W.createCollider(R.ColliderDesc.roundCuboid(.38, .22, .85, .06).setTranslation(0, .05, 0).setMass(140).setFriction(.09).setFrictionCombineRule(R.CoefficientCombineRule.Min).setRestitution(.1).setCollisionGroups(grp(SL, T | ST | AN)), sled); }
  function beast(id, x, y, z, r) { let b = beasts.get(id); if (!b) { b = W.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(x, y, z)); W.createCollider(R.ColliderDesc.capsule(.35, r).setTranslation(0, .6, 0).setCollisionGroups(grp(AN, UN | SL)), b); beasts.set(id, b); } b.setNextKinematicTranslation(v3(x, y, z)); }
  return { fit, soft, cast, set ahead(v) { ahead = v; }, get ahead() { return ahead; }, put(u) { const m = men.get(u.id); if (m) { m.b.setTranslation(v3(u.x, L.y(u.x, u.z) + (u.l || 0) + .95, u.z), true); m.b.setLinvel(v3(0, 0, 0), true); } }, get bits() { return bits; }, SEG, load, start, heal, step, watch, pace, ragdoll, lop, tear, drag, drop, toss, timber, beast, flow, get ready() { return !!R; }, rags, loose, get logs() { return logs; }, get sled() { return sled; }, vel: id => { const m = men.get(id); return m ? m.b.linvel() : null; }, pos: id => { const m = men.get(id); return m ? m.b.translation() : null; }, around };
})();
if (typeof module !== 'undefined') module.exports = Phys;
