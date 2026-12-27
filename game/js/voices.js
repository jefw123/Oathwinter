/* The recordings of what's said round the fire: audio/fire_<who>.mp3, one file a person, short clips end to end, and audio/fire.json saying where each line starts and stops and how long it is.
   A line is found by its words. If there's a recording the line stays up for exactly as long as it takes to say; if there isn't, it's there to be read, as before. Rules files never need this. */
const Voices = (() => {
  const { clamp } = Land, files = new Map(); let where = null, asked = false, now_ = null, stop = null, turn = 0, was = '', next = 0;
  const T = () => performance.now() / 1000, key = t => t.toLowerCase().replace(/[^a-z0-9]/g, '');
  function index() { if (asked) return; asked = true; fetch('audio/fire.json').then(r => r.json()).then(j => { where = j; }).catch(() => { setTimeout(() => { asked = false; }, 30000); }); }
  function file(id) { let f = files.get(id); if (!f) { f = { b: null }; files.set(id, f); fetch(`audio/fire_${id}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => { f.b = b; }).catch(() => { setTimeout(() => files.delete(id), 30000); }); } return f; }
  const find = (u, t) => { const w = where && u && where[Sim.pid(u)]; return w && w[key(t)] || null; };
  Fireside.api.secs = (u, t) => { if (!Say.on) return 0; const w = find(u, t), f = w && files.get(Sim.pid(u)); return f && f.b ? w[2] : 0; };
  // Fetched as evening comes on, one person at a time, and only for people who are yours
  function ready(S) { if (!Say.on || !S || !S.e || T() < next) return; next = T() + .7; index(); if (!where || S.e.dark < .12 && !Ring.on) return; for (const u of S.units) if (u.house === S.me && Sim.sworn(u) && where[Sim.pid(u)] && !files.has(Sim.pid(u))) { file(Sim.pid(u)); return; } }
  // near: 0 to 1, how close the camera is to whoever's speaking
  function tick(S, near, pan, speed) { ready(S); const k = S && S.saga && S.saga.talk, i = k ? Fireside.at(k) : -1, id = i < 0 ? '' : `${k.a}|${i}|${k.lines[i]}`; if (id === was) { if (now_ && now_.set) now_.set(near); return; } was = id; const me = ++turn; if (stop) { const s = stop; stop = null; s(); } now_ = null; if (i < 0 || !Say.on || near < .04 || speed > 2) return;
    const u = Sim.get(S, Fireside.speaker(k)), w = find(u, k.lines[i]), f = w && files.get(Sim.pid(u)); if (!w || !f || !f.b || Say.talk || !Music.voice) return; now_ = { id: u.id, t: T(), secs: w[2], env: null }; Music.voice(f.b.slice(w[0], w[0] + w[1]), { at: .04, v: .35 + .65 * near, pan }, h => { if (me !== turn) return h.stop(); stop = h.stop; now_ = { id: u.id, t: T() + h.wait, secs: h.secs, env: h.env }; }); }
  // How wide somebody's mouth is open, 0 to 1, or -1 if they aren't being heard
  function mouth(id) { const n = now_; if (!n || n.id !== id) return -1; const t = T() - n.t; if (t < 0 || t > n.secs) return -1; return n.env ? clamp(n.env[Math.min(n.env.length - 1, t / .04 | 0)] || 0, 0, 1) : .4; }
  // What somebody says to you on a card, if it was recorded
  function say(u, t) { const w = find(u, t), f = w && files.get(Sim.pid(u)); if (!Say.on || !w || !f || !f.b || !Music.voice) return false; const me = ++turn; if (stop) { stop(); stop = null; } now_ = null; Music.voice(f.b.slice(w[0], w[0] + w[1]), { at: .05, v: 1, pan: 0 }, h => { if (me !== turn) return h.stop(); stop = h.stop; now_ = { id: u.id, t: T() + h.wait, secs: h.secs, env: h.env }; }); return true; }
  return { tick, mouth, say, ready, key, has: (u, t) => !!find(u, t), hush() { turn++; if (stop) stop(); stop = null; now_ = null; was = ''; }, get loaded() { return [...files].filter(([, f]) => f.b).length; } };
})();
