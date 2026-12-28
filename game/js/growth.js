/* Oathwinter: getting better at things.
   Nobody is given a level. They earn it by doing: a load of wood carried home, a blow landed, a hill climbed to see what's behind it, an argument won at the fire. Every deed counts towards the next level and towards one of five
   stats, and at each level the stat they've used most since the last one goes up. So people turn into whatever you've had them doing. Every third level there's a lesson as well, and you choose which of two they take.
   The other houses grow in the same way, and choose for themselves. */
const Growth = (() => {
  // id: [name, icon, colour, what it does, what trains it]
  const STATS = {
    might: ['Might', 'fight', '#ff6a5a', 'Harder blows, and stronger under a load', 'fighting'],
    swift: ['Swift', 'walk', '#7fc4ff', 'Faster on foot, and harder to hit', 'exploring and scouting'],
    grit:  ['Grit', 'peak', '#6fe3e0', 'Slower to get hungry, and tougher', 'hunting, being hurt and keeping watch'],
    craft: ['Craft', 'hammer', '#ffb545', 'Gathers, builds and makes things faster', 'gathering, building and making'],
    sway:  ['Sway', 'talk', '#ff9ccb', 'Carries more weight in the house, and gets on with people', 'arguments, decisions and looking after people']
  }, KEYS = Object.keys(STATS), TOP = 15;
  const LESSONS = {
    heavy:  ['might', 'Heavy hand', 'Hits 12% harder'], press: ['might', 'Finish it', 'Hits 25% harder once someone is under half health'], quick: ['might', 'Quick wrists', 'Swings 10% faster'],
    stride: ['swift', 'Long stride', 'Moves 12% faster'], eyes: ['swift', 'Far eyes', 'Sees 10 metres further'], slip: ['swift', 'Hard to catch', 'Dodges more often'],
    thick:  ['grit', 'Thick skin', 'Takes 10% less damage'], lean: ['grit', 'Lean living', 'Gets hungry and thirsty 15% slower'], warm: ['grit', 'Winter blood', 'Gets cold 20% slower'],
    hands:  ['craft', 'Quick hands', 'Gathers, builds and makes things 15% faster'], load: ['craft', 'Full load', 'Every load brings home a fifth more'], nurse: ['craft', 'Gentle hands', 'Nurses the sick and gets the fallen up faster'],
    gift:   ['sway', 'Always ready', 'Their special ability comes back a quarter sooner'], lead: ['sway', 'They follow', 'Allies within a few steps hit 8% harder'], warmth: ['sway', 'Good company', 'Makes friends half as fast again']
  };
  // How much it takes to get from one level to the next
  const need = l => 34 + l * 17, rankOf = l => l >= 11 ? 3 : l >= 8 ? 2 : l >= 4 ? 1 : 0, NAMES = ['', 'Seasoned', 'Veteran', 'Legend'];
  const born = u => { if (!u.gr) { const n = [...String(u.id)].reduce((s, c) => s * 31 + c.charCodeAt(0) | 0, 7) >>> 0; u.gr = { l: 1, x: 0, t: {}, all: {}, ls: [], due: 0, up: {} }; if (u.sway == null) u.sway = 3 + (n >> 3) % 5; if (u.rank) { /* somebody from before there were levels keeps what they'd earned */ const r = u.rank; u.gr.l = [1, 4, 8, 11][r]; u.gr.due = r; const b = Math.round(r * .7); u.might += b; u.craft += b; } } return u.gr; };
  const has = (u, k) => !!(u.gr && u.gr.ls.length && u.gr.ls.includes(k)), level = u => u.gr ? u.gr.l : 1, sway = u => { born(u); return u.sway; };
  // What somebody is doing says what they're learning from it, unless whoever is asking knows better
  const FROM = { attack: 'might', duel: 'might', guard: 'grit', watch: 'grit', hunt: 'grit', spoor: 'grit', snare: 'grit', gather: 'craft', build: 'craft', craft: 'craft', search: 'swift', move: 'swift', std: 'swift', steal: 'swift', haul: 'swift', nurse: 'sway', revive: 'sway', visit: 'sway' };
  /* n: how much the deed is worth. api: what the rules lend us to announce it with. Returns true when there's a new level */
  function gain(S, u, n, k, api) {
    if (!(n > 0)) return false; const g = born(u); k = STATS[k] ? k : FROM[u.o && u.o.k] || 'might'; const mine = api.fits && api.fits(u, u.o && u.o.k); if (mine) n *= 1.2; g.all[k] = (g.all[k] || 0) + n; if (g.l >= TOP) return false; g.x += n; g.t[k] = (g.t[k] || 0) + n; let up = false;
    while (g.l < TOP && g.x >= need(g.l)) { g.x -= need(g.l); g.l++; up = true; const s = KEYS.slice().sort((a, b) => (g.t[b] || 0) - (g.t[a] || 0))[0]; u[s] = (u[s] || 0) + 1; g.up[s] = (g.up[s] || 0) + 1; g.t = { [s]: 0 }; for (const q of KEYS) if (q !== s && g.all[q]) g.t[q] = (g.all[q] || 0) * .02; { const m = s === 'grit' ? 9 : 4; u.max += m; if (!u.down) u.hp = Math.min(u.max, u.hp + m); } u.rank = rankOf(g.l); g.last = s; g.on = S.e && S.e.n; if (g.l % 3 === 0) g.due++; api.up && api.up(u, g, s); }
    return up;
  }
  // The two on offer: one from what they do most, one from what they do next most, and never the same one twice
  function offer(u) { const g = born(u); if (g.due < 1) return []; const by = KEYS.slice().sort((a, b) => (g.all[b] || 0) - (g.all[a] || 0) || KEYS.indexOf(a) - KEYS.indexOf(b)), out = []; for (const k of [...by, ...by]) { const l = Object.keys(LESSONS).find(q => LESSONS[q][0] === k && !g.ls.includes(q) && !out.includes(q)); if (l) out.push(l); if (out.length === 2) break; } return out; }
  function learn(u, id) { const g = born(u); if (g.due < 1 || !offer(u).includes(id)) return false; g.ls.push(id); g.due--; return true; }
  // How far on they are, for a bar: 0 to 1
  const part = u => { const g = born(u); return g.l >= TOP ? 1 : Math.min(1, g.x / need(g.l)); };
  return { talking: 0, FROM, STATS, KEYS, LESSONS, TOP, NAMES, need, born, has, level, sway, gain, offer, learn, part };
})();
if (typeof module !== 'undefined') module.exports = Growth;
