/* Little portraits over everyone's heads, so you can find people and pick them from any distance.
   People standing together at the same work share one badge with a number on it. Tap it to pick them all, and it opens out into faces so you can pick just one.
   Come close enough to see who is who and the portraits fade away. */
const Tags = (() => {
  const { clamp, lerp, smooth } = Land, PLUM = '#25142d', R0 = 17, faces = new Map(), moved = new Map(), groups = new Map();
  let shown = [], fan = null, alpha = 1, was = 0, uid = 1;
  // What each person is at: people doing the same thing in the same place can share a badge.
  const JOB = { gather: u => u.o.ore ? 'iron' : u.o.kind, rest: 'rest', attack: 'fight', bind: 'link', revive: 'hp', move: 'walk', visit: 'talk', std: 'std', steal: 'std', haul: 'std', plant: 'std', raise: 'std', claim: 'walk', build: 'hammer', craft: 'hammer', search: 'look', camp: 'camp', hunt: 'hunt', snare: 'snare' };
  const TINT = { rest: '#7a68b8', moon: '#4c5aa8', fight: '#d8432c', link: '#8a7a94', hp: '#4fa56d', walk: '#6d5878', talk: '#6d5878', std: '#c9890f', hammer: '#a8703c', look: '#7a4fa8', camp: '#e0702c', hunt: '#8a6a3c', snare: '#8a6a3c', people: '#6d5878', iron: '#6f7b8e' };
  const job = u => { if (u.bed) return 'moon'; const j = JOB[u.o.k]; return typeof j === 'function' ? j(u) : j || 'people'; }, tint = (k, KIND) => TINT[k] || KIND[k] || '#6d5878';
  const same = (u, me) => u.house !== me ? u.house + (Sim.sworn(u) ? '' : '-') : (Sim.sworn(u) ? '+' : '-') + (Sim.sworn(u) ? job(u) + (u.o.k === 'move' ? Math.round(u.o.x / 5) + ',' + Math.round(u.o.z / 5) : '') : '');

  // Each face is painted once, by the same painter as the cards, and again when they change their clothes.
  function face(u) {
    const lk = u.house + u.st + (u.gear.a || '') + u.look; let f = faces.get(u.id); if (f && f.lk === lk) return f.c;
    f = { lk, c: f ? f.c : null }; faces.set(u.id, f); const cv = document.createElement('canvas'), mine = f;
    Game.portraits.push(gl => { if (faces.get(u.id) !== mine) return; Folk.portrait(gl, u, cv); const n = 104, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = n; g.beginPath(); g.arc(n / 2, n / 2, n / 2 - .5, 0, 7); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 20, 7, 92, 92, 0, 0, n, n); mine.c = c; });
    return f.c;
  }

  const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const glyph = (g, P2, k, x, y, s, c = '#fff') => { if (!P2[k]) return; g.save(); g.translate(x - 12 * s, y - 12 * s); g.scale(s, s); g.fillStyle = c; g.fill(P2[k]); g.restore(); };
  const arc = (g, x, y, r, k, c, w) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.arc(x, y, r, -1.5708, -1.5708 + 6.2832 * clamp(k, 0, 1)); g.stroke(); };
  const life = v => v > .6 ? '#6cc38a' : v > .3 ? '#ffc05c' : '#ff5a3c';

  function paint(g, t, C) {
    const { P2, KIND, COL, calm, clock } = C, r = t.r, { x, y } = t, u = t.u[0], n = t.u.length, own = u.house === C.me, cap = !Sim.sworn(u), col = cap && own ? '#8d8474' : COL[u.house];
    g.fillStyle = t.sel ? '#ffd9a0' : PLUM; g.beginPath(); { const a = Math.atan2(t.ty - y, t.tx - x), w = .42, q = r + 1.5; g.moveTo(t.tx, t.ty); g.lineTo(x + Math.cos(a - w) * q, y + Math.sin(a - w) * q); g.lineTo(x + Math.cos(a + w) * q, y + Math.sin(a + w) * q); g.closePath(); g.fill(); }
    if (n > 1) { disc(g, x + 4.5, y - 2.5, r, PLUM); disc(g, x + 4.5, y - 2.5, r - 1.8, col); }
    disc(g, x, y, r + (t.sel ? 4 : 2.6), t.sel ? '#ffd9a0' : PLUM); if (t.sel) disc(g, x, y, r + 1.8, PLUM);
    if (n > 1) { const k = own ? cap ? 'link' : job(u) : u.house, c = own && !cap ? tint(k, KIND) : col, G = g.createRadialGradient(x, y - r * .5, 1, x, y, r * 1.1); G.addColorStop(0, '#ffffff55'); G.addColorStop(1, '#ffffff00'); disc(g, x, y, r - .6, c); disc(g, x, y, r - .6, G); glyph(g, P2, k, x - .5, y + .5, r * .056); }
    else { const f = face(u); if (f) g.drawImage(f, x - r + .8, y - r + .8, (r - .8) * 2, (r - .8) * 2); else { disc(g, x, y, r - .6, '#4b2f57'); glyph(g, P2, u.house, x, y, r * .05); } }
    if (u.down && n === 1) { g.fillStyle = '#5a0f14aa'; g.beginPath(); g.arc(x, y, r - .6, 0, 7); g.fill(); glyph(g, P2, own || !C.war(u.house) ? 'hp' : 'link', x, y, r * .05); arc(g, x, y, r, 1, '#3a1620', 3.2); arc(g, x, y, r, u.down / Sim.DOWN, '#ff8f7a', 3.2); return; }
    const hp = t.u.reduce((s, v) => s + v.hp / v.max, 0) / n; arc(g, x, y, r, 1, col, 2.8); if (hp < .985) { arc(g, x, y, r, 1, '#3a1620', 3.2); arc(g, x, y, r, hp, own ? cap ? '#c9bfae' : life(hp) : col, 3.2); }
    const ch = t.u.find(v => v.ch > 0); if (ch) arc(g, x, y, r + 4, ch.ch, '#ffd9a0', 3.4);
    if (n > 1) { const q = 9.5, bx = x + r * .82 + 1, by = y - r * .80; disc(g, bx, by, q + 1.8, PLUM); disc(g, bx, by, q, '#fff'); g.fillStyle = PLUM; g.font = `800 ${n > 9 ? 13 : 15}px "Alegreya Sans",sans-serif`; g.textAlign = 'center'; g.fillText(n, bx, by + 5); }
    else if (own) { const k = cap ? 'link' : job(u); if (k !== 'people') { const bx = x + r * .80, by = y + r * .74; disc(g, bx, by, 8.4, PLUM); disc(g, bx, by, 7, tint(k, KIND)); glyph(g, P2, k, bx, by, .40); } }
    else if (cap) { const bx = x + r * .80, by = y + r * .74; disc(g, bx, by, 8, PLUM); glyph(g, P2, 'link', bx, by, .42, '#d8cfc0'); }
    if (own) { let w = null, v = 28; for (const p of t.u) for (const k of ['food', 'water', 'heat']) if (p[k] < v) { v = p[k]; w = k; } if (w) { const bx = x - r * .86, by = y - r * .66 - (calm ? 0 : Math.abs(Math.sin(clock * 4)) * 2.5); disc(g, bx, by, 9.2, PLUM); disc(g, bx, by, 7.6, KIND[w]); glyph(g, P2, w, bx, by, .42); } }
    if (t.name) { g.font = '800 13px "Alegreya Sans",sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = PLUM; g.strokeText(t.name, x, y + r + 17); g.fillStyle = t.sel ? '#ffd9a0' : '#fff'; g.fillText(t.name, x, y + r + 17); }
  }

  /* Work out who shares a badge, where everything goes, and draw it.
     C: { S, me, sel, project, head, seen, hidden, on, P2, KIND, COL, calm, clock, vw, vh, top, bottom, size (how tall a person looks, in pixels), war } */
  function draw(g, C) {
    const { S, sel } = C, dt = clamp(C.clock - was, 0, .1); was = C.clock; alpha = 1 - smooth(92, 138, C.size); shown = []; if (alpha < .02) { fan = null; return; }
    const L0 = []; for (const u of S.units) { const own = u.house === C.me; if (!own && C.hidden(u)) continue; const [x, y, z] = C.head(u), p = C.project(x, y + (u.down ? .55 : u.bed ? .9 : 1.98), z); if (!C.on(p)) continue; L0.push({ u, p, key: u.down ? 'down' + u.id : same(u, C.me), dim: own && C.hidden(u) }); }
    // The open badge: its people are laid out in a row above where they stand, until you tap something else.
    if (fan) { const M = L0.filter(q => fan.ids.has(q.u.id) && !q.u.down); if (M.length < 2 || C.clock - fan.t > 14) fan = null; else { fan.k = Math.min(1, fan.k + dt * 6); const e = 1 - (1 - fan.k) ** 3, ax = M.reduce((s, q) => s + q.p.x, 0) / M.length, ay = M.reduce((s, q) => s + q.p.y, 0) / M.length, w = Math.max(54, ...M.map(q => q.u.name.split(' ')[0].length * 7.2 + 8)), per = Math.max(2, Math.min(M.length <= 6 ? 6 : Math.ceil(M.length / 2), Math.floor((C.vw - 20) / w))), rows = Math.ceil(M.length / per), hi = Math.max(C.top + 40 + (rows - 1) * 62, Math.min(C.bottom - 40, ay - 58));
      M.sort((a, b) => a.p.x - b.p.x || (a.u.id < b.u.id ? -1 : 1)); M.forEach((q, i) => { const row = Math.floor(i / per), m = Math.min(per, M.length - row * per), j = i - row * per, W = (m - 1) * w, cx = clamp(ax, W / 2 + 32, C.vw - W / 2 - 32), u = m > 1 ? j / (m - 1) * 2 - 1 : 0, x = cx + u * W / 2, y = hi - row * 62 + u * u * 7 * (m > 3 ? 1 : 0); q.fan = 1; shown.push({ u: [q.u], x: lerp(ax, x, e), y: lerp(ay - 26, y, e), r: 19, tx: ax, ty: ay, sel: sel.has(q.u.id), name: fan.k > .7 ? q.u.name.split(' ')[0] : '', fan: 1 }); }); } }
    // Everyone else: near each other on the screen and at the same thing. Once together they stay together until they are clearly apart.
    const gs = []; for (const q of L0) { if (q.fan) continue; const old = groups.get(q.u.id); let best = null, bd = 1e9; for (const G of gs) { if (G.key !== q.key) continue; const d = Math.hypot(G.x - q.p.x, (G.y - q.p.y) * .85), lim = old && old === groups.get(G.m[0].u.id) ? 66 : 47; if (d < lim && d < bd) { bd = d; best = G; } } if (best) { best.m.push(q); const n = best.m.length; best.x += (q.p.x - best.x) / n; best.y += (q.p.y - best.y) / n; } else gs.push({ key: q.key, m: [q], x: q.p.x, y: q.p.y }); }
    groups.clear(); const T = []; for (const G of gs) { if (G.m.length > 1) { const id = uid++; for (const q of G.m) groups.set(q.u.id, id); } const own = G.m[0].u.house === C.me, big = own && Sim.sworn(G.m[0].u), r = (big ? R0 : 13.5) + (G.m.length > 1 ? 1.5 : 0); T.push({ u: G.m.map(q => q.u), tx: G.x, ty: G.y, x: G.x, y: G.y - r - 9, r, sel: G.m.some(q => sel.has(q.u.id)), dim: G.m.every(q => q.dim), id: G.m[0].u.id }); }
    // Nudge neighbours apart so no face hides another, and ease into place.
    for (let k = 0; k < 5; k++) for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i], b = T[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), need = a.r + b.r + 5; if (d >= need) continue; const way = Math.abs(dx) > .5 ? Math.sign(dx) : a.id < b.id ? 1 : -1, m = (need - d) * .5; a.x -= way * m * .86; b.x += way * m * .86; if (dy < 0) { b.y -= m * .5; } else { a.y -= m * .5; } }
    for (const t of T) { const o = moved.get(t.id) || { x: 0, y: 0 }, gx = clamp(t.x - t.tx, -60, 60), gy = clamp(t.y - (t.ty - t.r - 9), -60, 10), k = Math.min(1, dt * 9); o.x += (gx - o.x) * k; o.y += (gy - o.y) * k; moved.set(t.id, o); t.x = t.tx + o.x; t.y = t.ty - t.r - 9 + o.y; }
    if (moved.size > 60) moved.clear();
    T.sort((a, b) => a.sel - b.sel || a.y - b.y); const back = fan ? .35 : 1; for (const t of T) { g.globalAlpha = alpha * (t.dim ? .6 : 1) * back; paint(g, t, C); } g.globalAlpha = alpha; for (const t of shown) paint(g, t, C); g.globalAlpha = 1; shown = T.concat(shown);
  }

  // The portrait or badge under a finger. An open row wins over anything behind it.
  function hit(x, y) { if (alpha < .35) return null; let best = null, bd = 1e9; for (const t of shown) { if (fan && !t.fan) continue; const d = Math.hypot(t.x - x, t.y - y); if (d < t.r + (t.fan ? 11 : 9) && d < bd) { bd = d; best = t; } } if (!best && fan) for (const t of shown) { const d = Math.hypot(t.x - x, t.y - y); if (!t.fan && d < t.r + 5 && d < bd) { bd = d; best = t; } } return best; }
  const open = ids => { fan = { ids: new Set(ids), t: was, k: 0 }; }, fold = () => { fan = null; }, stay = () => { if (fan) fan.t = was; };
  // Where someone's words should start: above their portrait.
  const top = u => { if (alpha < .1) return 0; const t = shown.find(t => t.u.includes(u)); return t ? t.y - t.r - 6 : 0; };
  return { draw, hit, open, fold, stay, top, reset() { faces.clear(); moved.clear(); groups.clear(); shown = []; fan = null; }, get fan() { return fan; }, get shown() { return shown; }, get alpha() { return alpha; }, job };
})();
