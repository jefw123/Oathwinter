/* The valley as pure maths, in metres. x is east, z is south, y is up. Shared by the rules, the physics and the drawing.
   Three river arms meet at 0,0 and split the valley into three wedges, one camp in each. */
const hyp = (a, b, c = 0, d = 0) => Math.sqrt(a * a + b * b + c * c + d * d); // how long, for two to four numbers: Math.hypot does the same many times slower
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

  /* Every winter has a valley of its own. SEED says which: 0 is the first valley there ever was, which older winters and matches between two phones still use. Everything below is worked out from it,
     so the same number always gives the same rivers, hills, places and neighbours. It's settled before the page loads (index.html), because the whole valley is built from it once. */
  const SEED = (typeof OATH_LAND !== 'undefined' && +OATH_LAND || typeof process !== 'undefined' && process.env && +process.env.LAND || 0) | 0, WILD = SEED > 0, WARD = SEED > 1000; let dice = SEED * 7919 % 2147483646 + 1; const roll = (a = 0, b = 1) => { dice = dice * 16807 % 2147483647; return a + dice / 2147483647 * (b - a); }, deal = a => { for (let i = a.length - 1; i > 0; i--) { const j = roll(0, i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }; for (let i = 0; i < 5; i++) roll();
  const R = WILD ? 172 : 122, WL = -.6;                       // playable radius, water level
  const E = R + 2, SPAN = E * 2; // half the width of the square that maps of the valley cover, and all of it
  const SLOT = WILD ? deal([0, 1, 2]) : [0, 1, 2], WHO = [0, 1, 2].map(k => SLOT.indexOf(k)), SPIN = WILD ? roll(0, 360) : 30, BEND = WILD ? [0, 1, 2].map(() => [roll(0, 6.283), roll(0, 6.283), roll(4, 10), roll(24, 34)]) : null; // which wedge each house has
  const ARMS = [0, 120, 240].map(d => (WILD ? SPIN + d + roll(-13, 13) : 30 + d) * Math.PI / 180), FLOW = [1, -1, -1]; // two tributaries in, one river out
  const wig = (r, a) => WILD ? (2.8 * Math.sin(r / 10.5 + BEND[a][0]) + 1.2 * Math.sin(r / 4.3 + a)) * smooth(8, 22, r) + BEND[a][2] * Math.sin(r / BEND[a][3] + BEND[a][1]) * smooth(26, 74, r) : (3 * Math.sin(r / 10 + a * 1.7) + 1.3 * Math.sin(r / 4.3 + a)) * smooth(8, 22, r);
  const phi = (a, r) => ARMS[a] + wig(r, a) / Math.max(r, 1);
  const arm = (a, r) => { const p = phi(a, r); return { x: Math.cos(p) * r, z: Math.sin(p) * r }; };
  // Nearest arm: d metres from its centreline, side of it, distance r from the confluence.
  function river(x, z) {
    const r = hyp(x, z), t = Math.atan2(z, x); let best = null;
    for (let a = 0; a < 3; a++) { let q = t - phi(a, r); q = Math.atan2(Math.sin(q), Math.cos(q)); const d = Math.abs(q) * r; if (!best || d < best.d) best = { d, a, r, side: q >= 0 ? 1 : -1 }; }
    return best;
  }
  const sector = (x, z) => { const q = river(x, z); return WHO[q.side > 0 ? q.a : (q.a + 2) % 3]; };
  const FORDS = []; for (let a = 0; a < 3; a++) for (const r of WILD ? [26, 60, 98, 138] : [25, 58, 98]) { const p = arm(a, r), t = phi(a, r); FORDS.push({ a, r, x: p.x, z: p.z, nx: -Math.sin(t), nz: Math.cos(t), tx: Math.cos(t), tz: Math.sin(t) }); }
  const fordAt = (x, z, w = 4.6) => FORDS.find(f => Math.abs((x - f.x) * f.tx + (z - f.z) * f.tz) < w && Math.abs((x - f.x) * f.nx + (z - f.z) * f.nz) < 9);

  const CAMPS = [90, 210, 330].map((d, s) => { let a = d * Math.PI / 180, far = 54; if (WILD) { const p = ARMS[SLOT[s]], q = ARMS[(SLOT[s] + 1) % 3], w = ((q - p) % TAU + TAU) % TAU; a = p + w * roll(.45, .55); far = s === 1 ? roll(66, 74) : roll(70, 92); } const o = { x: Math.cos(a), z: Math.sin(a) }, r = { x: Math.sin(a), z: -Math.cos(a) }; return { x: o.x * far, z: o.z * far, o, r }; });
  const local = (s, a, b) => { const c = CAMPS[s]; return { x: c.x + a * c.r.x + b * c.o.x, z: c.z + a * c.r.z + b * c.o.z }; };
  const toLocal = (s, x, z) => { const c = CAMPS[s], dx = x - c.x, dz = z - c.z; return { a: dx * c.r.x + dz * c.r.z, b: dx * c.o.x + dz * c.o.z }; };
  // Each wedge has its own ground: 0 is Hestia's farm terrace, 1 is Boreas's crag, 2 is Pan's grove.
  // look, kind, sideways, outward, amount, regrowth
  const NODES = []; [[['pine', 'wood', -28, -4, 160, .3], ['spruce', 'wood', 31, -19, 160, .3], ['tarn', 'water', 25, 4, 200, 2], ['berries', 'food', -17, -23, 75, .62], ['hares', 'food', 13, -29, 95, .8]],
    [['spruce', 'wood', -25, -19, 160, .3], ['pine', 'wood', 31, -14, 160, .3], ['tarn', 'water', 20, -25, 200, 2], ['berries', 'food', -13, -31, 75, .66], ['grouse', 'food', 9, -36, 95, .84]],
    [['pine', 'wood', -27, -9, 160, .3], ['spruce', 'wood', 28, -12, 160, .3], ['tarn', 'water', 26, 7, 200, 2], ['berries', 'food', -15, -25, 75, .62], ['hares', 'food', 14, -29, 95, .8]]].forEach((l, s) => l.forEach(([look, kind, a, b, max, grow]) => NODES.push({ ...local(s, a, b), s, look, kind, max, grow })));
  /* What there is to gather, beyond the plain things by the gate. n what it is, at what the place is called, d why you would go, do what someone there is doing.
     r how fast it comes, y how far each armful goes, max and grow as above. tree: stands you fell. rad: how far off people stand. act: chop, scoop, forage or fish. ice and dig: work for a pick. seat: a stool for the first one there.
     Extras: hp and joy for everyone at home when a load comes in, cold or warm for whoever is working, ore for iron in the water, nail and bone for what turns up now and then, grace and shadow for places that are watched. */
  const SRC = {
    pine: { k: 'wood', n: 'pine', at: 'Pine stand', d: 'Ordinary firewood, close to home', do: 'Felling pine', tree: 'pine' }, spruce: { k: 'wood', n: 'spruce', at: 'Spruce stand', d: 'Ordinary firewood, close to home', do: 'Felling spruce', tree: 'spruce' },
    tarn: { k: 'water', n: 'tarn water', at: 'Frozen tarn', d: 'Water through a hole in the ice, and now and then a lump of bog iron', do: 'Drawing water from the tarn', act: 'scoop', rad: 1.75, icon: 'water' },
    berries: { k: 'food', n: 'lingonberries', at: 'Lingonberries', d: 'Red, sour and good all winter', do: 'Picking berries', icon: 'food' }, hares: { k: 'food', n: 'hare', at: 'Hare warren', d: 'Meat, and a pelt now and then', do: 'Catching hares', icon: 'hunt' }, grouse: { k: 'food', n: 'ptarmigan', at: 'Ptarmigan ground', d: 'Meat, and feathers now and then', do: 'Catching ptarmigan', icon: 'plume' },
    // Hestia's farmland
    apples: { k: 'food', n: 'frozen apples', at: 'The old orchard', d: 'Sweeter for the frost. Everyone at home cheers up', do: 'Picking frozen apples', r: 1.25, max: 70, grow: 1.1, joy: .8, icon: 'apple' }, well: { k: 'water', n: 'well water', at: 'The roadside well', d: 'Deep enough never to freeze, so it comes up fast', do: 'Drawing from the well', r: 1.6, max: 220, grow: 2, act: 'scoop', rad: 1.6, icon: 'bucket' }, birch: { k: 'wood', n: 'birch', at: 'Birch coppice', d: 'Thin, and quick to cut', do: 'Cutting birch', r: 1.4, y: .95, max: 130, tree: 'birch' },
    // Boreas's high ground
    hips: { k: 'food', n: 'rosehips', at: 'The thorn bank', d: 'Slow to pick, but good for the sick. A load heals everyone at home a little', do: 'Picking rosehips', r: .95, max: 70, grow: 2, hp: 5, icon: 'food' }, icicles: { k: 'water', n: 'icicles', at: 'The weeping rock', d: 'Snapped off by the armful. Quick, and cold on the hands', do: 'Breaking off icicles', r: 1.6, max: 110, grow: 1.5, cold: 1, act: 'chop', ice: 1, icon: 'ice' }, windfall: { k: 'wood', n: 'windfall', at: 'Windfall', d: 'The storm did the felling. Very quick while it lasts', do: 'Cutting up windfall', r: 1.8, max: 120, grow: .05, act: 'chop', rad: 3.4 },
    // Pan's grove
    shrooms: { k: 'food', n: 'shelf mushrooms', at: 'The mushroom logs', d: 'They fruit straight through the frost', do: 'Picking mushrooms', r: 1.25, y: 1.1, max: 75, grow: 3, joy: .3, icon: 'shroom' }, moss: { k: 'water', n: 'spring water', at: 'The mossy spring', d: 'Clear, never frozen, and whoever fetches it comes back brighter', do: 'Filling up at the spring', r: 1.15, max: 160, grow: 2.4, act: 'scoop', rad: 2, self: 5, icon: 'water' }, hazel: { k: 'wood', n: 'hazel poles', at: 'Hazel coppice', d: 'Cut it and it comes back. It never runs out for long', do: 'Cutting hazel', r: 1.2, y: .9, max: 120, grow: 4, act: 'chop', rad: 2.9 },
    // Cinderwood
    char: { k: 'wood', n: 'charred timber', at: 'Standing char', d: 'Dry to the heart and half burned already. It cuts like bread', do: 'Felling charred trunks', r: 1.9, max: 180, tree: 'snag', far: 1 }, morels: { k: 'food', n: 'ash morels', at: 'Ash morels', d: 'They only come up after a fire. A feast, in a small basket', do: 'Hunting for morels', r: 1.1, y: 1.6, max: 50, grow: 1.4, joy: .9, far: 1, icon: 'shroom' },
    // The Steaming Pools
    spring: { k: 'water', n: 'hot spring water', at: 'The lowest pool', d: 'Whoever goes comes home warmer than they left', do: 'Filling up at the hot pool', r: 1.5, max: 300, grow: 4, warm: 1, act: 'scoop', rad: 1.6, far: 1, icon: 'water' }, cress: { k: 'food', n: 'watercress', at: 'Watercress', d: 'Green in the dead of winter. A load heals everyone at home a little', do: 'Picking watercress', r: 1.2, max: 90, grow: 4, hp: 6, joy: .3, warm: 1, far: 1, icon: 'leaf' },
    // The Drowned Fen
    peat: { k: 'wood', n: 'peat', at: 'The peat cutting', d: 'Heavy, black and slow to burn, so each load lasts half as long again', do: 'Cutting peat', r: 1.05, y: 1.6, max: 260, grow: .3, rad: 2.6, act: 'chop', dig: 1, far: 1, icon: 'peat' }, reeds: { k: 'food', n: 'bulrush roots', at: 'Bulrushes', d: 'Dug out of the mud and roasted. Filling, if nothing else', do: 'Digging bulrush roots', r: 1.2, y: 1.3, max: 130, grow: 2, cold: .5, far: 1, icon: 'leaf' }, bog: { k: 'water', n: 'bog water', at: 'The red seep', d: 'It tastes of nails, because it\u2019s full of iron. Much the best place to find some', do: 'Skimming the red water', r: 1, max: 170, grow: 2, ore: 3.4, act: 'scoop', rad: 1.9, far: 1, icon: 'iron' },
    // The Broken Abbey
    holywell: { k: 'water', n: 'abbey water', at: 'The sisters\u2019 well', d: 'Something is still pleased when it\u2019s used. Each load earns a little grace', do: 'Drawing from the sisters\u2019 well', r: 1.2, max: 150, grow: 1.6, grace: .15, act: 'scoop', rad: 1.6, far: 1, icon: 'bucket' }, beams: { k: 'wood', n: 'oak beams', at: 'Fallen roof beams', d: 'Two-hundred-year-old oak, with good nails still in it. There won\u2019t be more', do: 'Breaking up roof beams', r: 1, y: 1.9, max: 130, grow: 0, nail: 24, act: 'chop', rad: 2.9, far: 1 }, honey: { k: 'food', n: 'honeycomb', at: 'The abbey hives', d: 'The bees outlived the sisters. A little goes a very long way', do: 'Cutting honeycomb', r: .9, y: 2.4, max: 44, grow: .7, joy: 1.4, hp: 4, rad: 2.1, far: 1, icon: 'honey' },
    // The Hollow Ice
    blueice: { k: 'water', n: 'blue ice', at: 'The blue ice', d: 'Sawn off by the block. Very quick, and bitterly cold work', do: 'Cutting blue ice', r: 2.3, max: 320, grow: .8, cold: 1.6, act: 'chop', ice: 1, far: 1, icon: 'ice' }, elk: { k: 'food', n: 'ancient elk', at: 'The elk in the ice', d: 'It has been in there since before there were houses. Good meat, and bone', do: 'Cutting meat out of the ice', r: 1.4, y: 1.8, max: 150, grow: 0, cold: 1.2, bone: 16, act: 'chop', ice: 1, far: 1, icon: 'antler' },
    // The Black Stair
    falls: { k: 'water', n: 'waterfall ice', at: 'The frozen fall', d: 'A whole waterfall, stopped. It breaks off in sheets', do: 'Breaking ice off the fall', r: 1.9, max: 240, grow: 1.5, cold: 1, act: 'chop', ice: 1, far: 1, icon: 'ice' }, tripe: { k: 'food', n: 'rock tripe', at: 'Rock tripe', d: 'A lichen. It keeps you alive and nobody asks for more, but it never runs out', do: 'Scraping rock tripe', r: 1, max: 260, grow: 3, joy: -.3, far: 1, icon: 'leaf' },
    // The Barrows
    barley: { k: 'food', n: 'barrow barley', at: 'Barrow barley', d: 'Sown for the dead, and still coming up for them', do: 'Cutting barley', r: 1.25, y: 1.5, max: 120, grow: 1, joy: .4, far: 1, icon: 'grain' }, yew: { k: 'wood', n: 'yew', at: 'The grave yews', d: 'Burns hot and very long. Somebody minds: each load earns a little shadow', do: 'Felling yew', r: 1, y: 1.9, max: 170, shadow: .2, tree: 'yew', far: 1 },
    // The Old Wood
    heart: { k: 'wood', n: 'heartwood', at: 'Old pines', d: 'Thick with resin. Slow to fell, and worth two of anything else', do: 'Felling an old pine', r: .85, y: 2.1, max: 240, tree: 'pine', big: 1.5, far: 1 }, nuts: { k: 'food', n: 'hazelnuts', at: 'A squirrel\u2019s hoard', d: 'Years of them. The squirrel has been told', do: 'Emptying the hoard', r: 1.4, y: 1.6, max: 80, grow: .8, joy: .5, far: 1, icon: 'nut' },
    // The Mirror
    pike: { k: 'food', n: 'pike', at: 'The fishing hole', d: 'The best fishing in the valley, if you can sit still', do: 'Fishing through the ice', r: 1.5, y: 1.4, max: 180, grow: 3, cold: .6, joy: .2, act: 'fish', seat: [-.95, -.62], far: 1, icon: 'fish' }, lakeice: { k: 'water', n: 'lake ice', at: 'The ice cutting', d: 'Clear as glass, and stacks well on a sled', do: 'Sawing lake ice', r: 1.9, max: 300, grow: 1.5, cold: .8, act: 'chop', ice: 1, rad: 2.3, far: 1, icon: 'ice' }, wreck: { k: 'wood', n: 'ship\u2019s timber', at: 'Ship\u2019s timbers', d: 'Tarred oak from a ship nobody can explain, full of iron nails', do: 'Breaking up ship\u2019s timber', r: 1.1, y: 1.5, max: 150, grow: 0, nail: 18, act: 'chop', rad: 3, far: 1 }
  };
  /* The room each one takes up, in its own frame (+z towards the stronghold): b what you can't walk through, bare how far round it the snow doesn't lie, front if you can only get at it from one side, h how high its marker floats. */
  const ROOM = { apples: { b: [[0, 0, .32], [-4.6, -1.2, .28], [4.3, -2.4, .28], [.6, -5.2, .28]], rad: 1.75, h: 4 }, well: { b: [[0, 0, .98]], h: 3 }, hips: { b: [[0, 0, 1.2]], rad: 2.1, h: 2 }, icicles: { b: [[0, -1, 1.35], [-1.5, -.95, .85], [1.5, -.9, .85]], rad: 1.55, front: 1, bare: 1.2, h: 3.4 }, windfall: { b: [[0, 0, 1.4], [-1.9, -.1, .8], [1.8, .3, .8]], h: 2 }, shrooms: { b: [[0, 0, 1], [-.9, .3, .5], [.9, 0, .5]], rad: 2, h: 1.6 }, moss: { b: [[0, -1.2, .9], [0, .1, 1]], bare: 1.5, rad: 1.95, front: 1, h: 2 }, hazel: { b: [[0, 0, 1.25]], h: 4 },
    morels: { rad: 2.1, bare: 2, h: 1.2 }, spring: { b: [[-.75, 0, .5], [0, 0, .5], [.75, 0, .5]], bare: 1.6, rad: 1.25, front: 1, h: 1.8 }, cress: { b: [[0, 0, .9], [-1.1, 0, .7], [1.1, 0, .7]], bare: 2.4, rad: 2.3, h: 1.4 }, peat: { b: [[0, -1.9, 1.1], [-1.4, -1.9, .9], [1.4, -1.9, .9]], bare: 2.6, rad: 2.5, h: 2 }, reeds: { b: [[0, 0, 1.4]], rad: 2.3, h: 2.6 }, bog: { b: [[0, 0, 1.3]], bare: 2, h: 1.4 }, holywell: { b: [[0, 0, .98], [0, -1.25, .55]], bare: .9, h: 2.8 }, beams: { b: [[0, 0, 1.6]], h: 2.2 }, honey: { b: [[-1.1, -.4, .55], [0, -.4, .55], [1.1, -.4, .55], [0, .55, .5]], rad: 1.5, front: 1, h: 2.4 },
    blueice: { b: [[0, -2.3, 1.5], [-1.9, -2, 1.1], [1.9, -2, 1.1], [0, -1.2, .8], [-.4, .3, .9]], rad: 1.9, front: 1, bare: 1.2, h: 3 }, elk: { b: [[0, -.35, 1.5], [-1, -.2, 1], [1, -.2, 1]], rad: 2.2, front: 1, bare: 1.9, h: 3.6 }, falls: { b: [[0, -2, 1.6], [-1.9, -1.8, 1.4], [1.9, -1.8, 1.4], [0, -.9, .8], [-1.3, -.9, .7], [1.3, -.9, .7]], rad: 1, front: 1, bare: 1.6, h: 5 }, tripe: { b: [[0, 0, .9], [-1.35, .55, .6], [1.25, .7, .65], [.55, -1.25, .6], [-.85, -1.15, .55]], rad: 2.4, bare: 1.7, h: 2 }, barley: { rad: 2.35, h: 1.8 }, nuts: { b: [[0, 0, .6]], rad: 1.7, h: 1.9 }, pike: { b: [[0, 0, .5]], rad: 1.15, h: 1.6 }, lakeice: { b: [[0, 0, 1], [-.8, 0, .7], [.8, 0, .7], [2, .2, .8]], rad: 2.1, h: 1.8 }, wreck: { b: [[0, 0, 1.25], [-1.3, 0, 1], [1.3, 0, 1]], h: 2.6 } }; for (const k in ROOM) Object.assign(SRC[k], ROOM[k]); for (const k in SRC) { const q = SRC[k]; q.h = q.h ?? (q.tree ? { pine: 9, spruce: 9, birch: 5.6, snag: 6.6, yew: 5.2 }[q.tree] * (q.big || 1) : 2.2); }
  // Where they are. Always added at the end, so the places in an older winter keep their numbers.
  [[0, 'apples', -26.2, 75.3], [0, 'well', -2.7, 25.4], [0, 'birch', 34, 77.3], [1, 'hips', -76.5, -39.5], [1, 'icicles', -33.5, -54.7], [1, 'windfall', -76.2, -19.1], [2, 'shrooms', 76.5, -21.6], [2, 'moss', 67.8, -49.7], [2, 'hazel', 68.8, -2.4],
    [0, 'char', 11.1, 103], [0, 'morels', -7.2, 109.3], [0, 'spring', -54.6, 91.4], [0, 'cress', -52.6, 75.4], [0, 'peat', 54.4, 97.8], [0, 'reeds', 57.6, 71], [0, 'bog', 45.6, 87.4], [1, 'holywell', -97.4, 21], [1, 'beams', -103, .4], [1, 'honey', -107.3, 18.8], [1, 'blueice', -76.2, -50.5], [1, 'elk', -85.6, -36.4], [1, 'falls', -54.7, -91.3], [1, 'tripe', -36.2, -77.5],
    [2, 'barley', 46.6, -103.1], [2, 'yew', 29, -101.7], [2, 'heart', 94.3, -37.7], [2, 'nuts', 78.9, -44.4], [2, 'pike', 97.5, 11.3], [2, 'lakeice', 101.9, 4], [2, 'wreck', 112.5, 6.9]].forEach(([s, look, x, z]) => NODES.push({ x, z, s, look, kind: SRC[look].k, max: SRC[look].max, grow: SRC[look].grow ?? .3, far: SRC[look].far }));
  const tall = n => !!SRC[n.look].tree, named = n => n.look === 'berries' && n.s === 1 ? { ...SRC.berries, n: 'crowberries', at: 'Crowberries', d: 'Black, seedy and good all winter' } : SRC[n.look];
  const the = n => { const t = named(n).at; return /^A /.test(t) ? 'a' + t.slice(1) : 'the ' + (t.startsWith('The ') ? t.slice(4) : t[0].toLowerCase() + t.slice(1)); }; // its name inside a sentence
  const stand = n => Array.from({ length: 9 }, (_, i) => { const a = i * 2.4 + n.s, r = 1.7 + i * .74; return { x: n.x + Math.cos(a) * r, z: n.z + Math.sin(a) * r }; });

  /* Nine regions ring the settled ground, each with its own landform and something to find. ang is a compass-style bearing. */
  const REGIONS = [['cinder', 'Cinderwood', 90], ['pools', 'The Steaming Pools', 125], ['fen', 'The Drowned Fen', 55], ['abbey', 'The Broken Abbey', 175], ['glacier', 'The Hollow Ice', 210], ['stair', 'The Black Stair', 245], ['barrows', 'The Barrows', 295], ['oldwood', 'The Old Wood', 330], ['mirror', 'The Mirror', 5]].map(([id, name, deg]) => { const a = deg * Math.PI / 180, r = 101; return { id, name, x: Math.cos(a) * r, z: Math.sin(a) * r, ox: Math.cos(a), oz: Math.sin(a), s: sectorOf(deg) }; });
  function sectorOf(d) { d = (d + 360) % 360; return d >= 30 && d < 150 ? 0 : d >= 150 && d < 270 ? 1 : 2; }
  const REG = Object.fromEntries(REGIONS.map(r => [r.id, r])), HILLS = []; if (WILD) scatterAll();
  /* The wild valleys: where the nine regions fall, where things grow, and what hills stand between them. Everything keeps clear of the rivers, the castles and each other. */
  function scatterAll() {
    const was = Object.fromEntries(REGIONS.map(g => [g.id, { ...g }])), gap = (p, q) => hyp(p.x - q.x, p.z - q.z), try_ = (n, f) => { for (let i = 0; i < n; i++) { const p = f(i / n); if (p) return p; } return null; };
    const clear = (p, pad) => { const q = toLocal(1, p.x, p.z); return !(q.a > -24 - pad && q.a < 42 + pad && q.b > -36 - pad && q.b < 50 + pad); }; // the ground the blue castle and its wards need
    const ids = deal(REGIONS.map(g => g.id)), put = []; ids.forEach((id, i) => { const g = REG[id], s = i % 3, c = CAMPS[s], a0 = Math.atan2(c.o.z, c.o.x); const p = try_(900, k => { const a = a0 + roll(-1.02, 1.02), r = id === 'glacier' || id === 'stair' ? roll(132, 144) : roll(98, 146), p = { x: Math.cos(a) * r, z: Math.sin(a) * r, a }; return river(p.x, p.z).d > 27 - k * 6 && sector(p.x, p.z) === s && gap(p, c) > 58 - k * 12 && clear(p, 20 - k * 8) && put.every(q => gap(p, q) > 50 - k * 12) ? p : null; }) || { x: c.o.x * 140, z: c.o.z * 140, a: a0 }; put.push(p); Object.assign(g, { x: p.x, z: p.z, ox: Math.cos(p.a), oz: Math.sin(p.a), s }); });
    NODES.forEach((n, i) => { n.x0 = n.x; n.z0 = n.z; if (n.far) { const o = Object.values(was).reduce((a, g) => gap(g, n) < gap(a, n) ? g : a), g = REG[o.id], dx = n.x - o.x, dz = n.z - o.z, f = dx * o.ox + dz * o.oz, sd = -dx * o.oz + dz * o.ox; n.x = g.x + g.ox * f - g.oz * sd; n.z = g.z + g.oz * f + g.ox * sd; n.s = g.s; } });
    const set = []; NODES.forEach((n, i) => { if (n.far) return; const c = CAMPS[n.s], mid = i >= 15, tarn = n.look === 'tarn', big = SRC[n.look].tree; const p = try_(1500, k => { const a = roll(0, TAU), r = mid ? roll(38, 62 + k * 12) : roll(n.s === 1 ? 30 : 24, (n.s === 1 ? 44 : 36) + k * 10), p = { x: c.x + Math.cos(a) * r, z: c.z + Math.sin(a) * r }, q = river(p.x, p.z); return q.d > (tarn ? 14 : big ? 13 : 9) && q.r > 17 && q.r < R - 16 && sector(p.x, p.z) === n.s && (n.s !== 1 || clear(p, 4)) && CAMPS.every((o, s) => s === 1 ? clear(p, 4) : gap(o, p) > 23) && set.every(o => gap(o, p) > (tarn || big ? 17 : 14) - k * 4) && REGIONS.every(g => gap(g, p) > 29 - k * 4) ? p : null; }); if (p) { n.x = p.x; n.z = p.z; } set.push(n); });
    const hill = (n, h, long, wide, r0, r1, near) => { for (let i = 0; i < n; i++) { const p = try_(260, () => { const a = roll(0, TAU), r = roll(r0, r1), l = roll(...long), w = roll(...wide), t = roll(0, Math.PI), p = { x: Math.cos(a) * r, z: Math.sin(a) * r, h: roll(...h), l, w, c: Math.cos(t), s: Math.sin(t) }, q = river(p.x, p.z); return q.d > w * 1.25 + 9 && clear(p, w * 1.3 + 3) && CAMPS.every((c, s) => s === 1 || gap(c, p) > 27 + w * 1.3) && REGIONS.every(g => gap(g, p) > 19 + w * near) && NODES.every(o => gap(o, p) > 7 + w * near) && HILLS.every(o => gap(o, p) > (o.w + w) * .95) ? p : null; }); if (p) HILLS.push(p); } };
    hill(7, [9, 16], [22, 34], [12, 17], 40, 150, .8); hill(16, [3.5, 8], [11, 19], [9, 14], 24, 160, .7); hill(9, [6, 11], [5, 9], [4.5, 6.5], 30, 162, 1.1); for (const o of HILLS) o.r = Math.max(o.l, o.w) * 1.75; }
  // Where a searcher stands to look into each region's secret.
  const at = (id, fwd, side = 0) => { const r = REG[id]; return { x: r.x + r.ox * fwd - r.oz * side, z: r.z + r.oz * fwd + r.ox * side }; };
  const SPOT = { cinder: at('cinder', 1, 1), pools: at('pools', -1.5, 3), fen: at('fen', 2, -3), abbey: at('abbey', 3, 0), glacier: at('glacier', -7.5, 0), stair: at('stair', 9, 0), barrows: at('barrows', -2.5, 0), oldwood: at('oldwood', 0, 2.5), mirror: at('mirror', 3, 4.5) };
  const MOUNDS = [[2, 0, 5.4, 3], [-5, 9, 3.8, 1.9], [-6, -8.5, 4, 2], [9, 9, 3.6, 1.7], [9.5, -8, 3.4, 1.6]].map(([f, s, r, h]) => ({ ...at('barrows', f, s), r, h })), BASINS = [[-4, -2, 3.4, 3.4], [2, 4.5, 2.9, 4.3], [5, -4, 2.5, 5.1]].map(([f, s, r, h]) => ({ ...at('pools', f, s), r, h })), MERES = [[-5, -5, 3.6], [4, 3.5, 4.4], [-2, 8, 2.8], [8, -7, 3.2], [1, -11, 2.6]].map(([f, s, r]) => ({ ...at('fen', f, s), r }));
  const COLS = []; { let k = 91; const rr = () => (k = k * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) for (let j = -9; j <= 9; j++) { const f = -9.5 + i * .98 + rr() * .1, s = (j + (i % 2) * .5) * 1.13; if (Math.abs(s) < 2.7 && f < 11.2 || rr() < .06) continue; const e = Math.abs(s); if (e > 9.4 - Math.max(0, -f) * .4) continue; COLS.push({ ...at('stair', f, s), f, sd: s, h: f > 11 ? 2.2 + rr() * 3.4 : .3 + rr() * 1.1 + Math.max(0, e - 3.4) * .34 + (f + 9) * .045 }); } } // six-sided basalt
  const PILLARS = [-7.4, -3.4, .6, 4.6].flatMap(f => [-3.6, 3.6].map(s => ({ f, s }))), SHIP = { f: 7.4, s: 2.6, yaw: .5, len: 7 }, ELDER = [[3.4, 3.2, 1.5], [-7, -6, 1.15], [8, -8, 1.3], [-5, 10, 1.1]].map(([f, s, k]) => ({ ...at('oldwood', f, s), f, s, k }));
  const CAUSE = CAMPS.map(c => c.o); // three stone causeways reach the island where the rivers meet
  function moot(x, z) { const r = hyp(x, z); let lat = 9, s = 0; CAUSE.forEach((o, i) => { const f = x * o.x + z * o.z, l = Math.abs(x * o.z - z * o.x); if (f > 0 && l < lat) { lat = l; s = i; } }); return { r, lat, s }; }

  const bins = new Map(), NONE = [], hillsBy = (x, z) => { const i = Math.floor(x / 16), j = Math.floor(z / 16), k = (i + 64) * 128 + j + 64; let l = bins.get(k); if (l === undefined) { l = HILLS.filter(o => hyp(o.x - i * 16 - 8, o.z - j * 16 - 8) < o.r + 11.4); bins.set(k, l.length ? l : NONE); } return l; };
  const warded_ = (a, b) => { const dx = Math.max(0, Math.abs(a) - 18.4), dz = Math.max(0, 9 - b, b - 46.4); return hyp(dx, dz); };
  function H(x, z) {
    const q = river(x, z), r = q.r, f = FORDS.reduce((m, f) => Math.max(m, f.a === q.a ? 1 - smooth(4.4, 7.5, Math.abs(r - f.r)) : 0), 0);
    let h = 1.1 + fbm(x * .024 + 7, z * .024, 4) * 3.4 + fbm(x * .1, z * .1 + 40, 2) * .4;
    let m = WILD ? smooth(R - 7, R + 88, r + noise(x * .021 + 11, z * .021) * 9 * smooth(R - 40, R, r)) : smooth(114, 214, r); if (WILD) { const g = REG.glacier, dx = x - g.x, dz = z - g.z, f = dx * g.ox + dz * g.oz; if (f > 0 && f < 200) m = Math.max(m, smooth(0, 54, f) * (1 - smooth(16, 62, Math.abs(-dx * g.oz + dz * g.ox)))); } /* the glacier comes down off a mountain of its own */
    if (m > 0) h += Math.pow(m, 1.15) * (24 + 58 * ridge(x * .0105 + 3, z * .0105, 5)) * lerp(smooth(7, 60, q.d), 1, smooth(R + 78, R + 168, r) * .5) + m * fbm(x * .05, z * .05, 3) * 5;
    if (WILD) { let k = 0; for (const o of hillsBy(x, z)) { const dx = x - o.x, dz = z - o.z; if (dx * dx + dz * dz > o.r * o.r) continue; const u = (dx * o.c + dz * o.s) / o.l, v = (dz * o.c - dx * o.s) / o.w, d = u * u + v * v; if (d < 3) k += o.h * Math.max(0, Math.exp(-d * 1.35) - .0174) * (1 + noise(x * .11 + o.x, z * .11) * .22); } if (k) h += k * smooth(8, 24, q.d); }
    for (let s = 0; s < 3; s++) { const { a, b } = toLocal(s, x, z), d = hyp(a, b); if (d > (WARD && s === 1 ? 58 : 38)) continue;
      if (s === 0) h = lerp(2.3, h, smooth(15, 24, d));
      if (s === 2) h = lerp(1.5, h, smooth(15, 23, d));
      if (s === 1) { h = lerp(5.2 + (d > 14.4 ? noise(x * .5, z * .5) * .5 : 0), h, smooth(14.5 + noise(x * .22, z * .22) * .7, 18.6 + noise(x * .3, z * .3) * 1.2, d)); // crag with a causeway up its front
        if (WARD && b > 0) { const e = warded_(a, b); if (e < 9) h = lerp(5.2 + (e > 1.5 ? noise(x * .5, z * .5) * .5 : 0), h, smooth(1.4 + noise(x * .22, z * .22) * .7, 5.6 + noise(x * .3, z * .3) * 1.2, e)); if (a > 16 && a < 40 && Math.abs(b - 29.3) < 6) h = lerp(lerp(5.2, 1.9, clamp((a - 19.6) / 14, 0, 1)), h, Math.max(smooth(1.9, 4.6, Math.abs(b - 29.3)), smooth(34, 39, a))); } /* the lower ward stands on the same crag, and its side gate has a path of its own */
        if (b < -12 && b > -36) h = lerp(lerp(5.2, .95, clamp((-b - 13.8) / 17.2, 0, 1)), h, Math.max(smooth(2.6, 5.2, Math.abs(a)), smooth(31.5, 36, -b))); } }
    for (const n of NODES) if (n.look === 'tarn') { const d = hyp(x - n.x, z - n.z); if (d < 13) h = lerp([1.5, .8, 1.1][n.s], h, smooth(4.9, 13, d)); }
    if (r > 70 && r < (WILD ? 205 : 150)) for (const g of REGIONS) { const dx = x - g.x, dz = z - g.z, d = hyp(dx, dz); if (d > (WILD && g.id === 'glacier' ? 70 : 34)) continue; const f = dx * g.ox + dz * g.oz, sd = -dx * g.oz + dz * g.ox, k = 1 - smooth(13, 27, d);
      if (g.id === 'cinder') h = lerp(h, 2.6 + fbm(x * .11, z * .11 + 9, 3) * 2.2, k);
      if (g.id === 'fen') h = lerp(h, .5 + noise(x * .3, z * .3) * .16, 1 - smooth(16, 30, d));
      if (g.id === 'pools') { let y = 2.6 + clamp((f + 10) / 20, 0, 1) * 3; for (const b of BASINS) { const q2 = hyp(x - b.x, z - b.z); y = lerp(b.h + (q2 < b.r ? -.55 : .1), y, smooth(b.r - .2, b.r + 2.6, q2)); } h = lerp(h, y, k); }
      if (g.id === 'abbey') h = lerp(7.2, h, smooth(12.5, 30, d));
      if (g.id === 'glacier') { const w = 1 - smooth(9, 17, Math.abs(sd)); h = lerp(h, 3.1 + noise(x * .2, z * .2) * .25, (1 - smooth(12, 24, d)) * (1 - w * smooth(-6, -4, f))); if (f > -6) h = lerp(h, 6.4 + smooth(-6, 44, f) * 24 + ridge(x * .09, z * .09, 2) * 2.2, w * smooth(-5.6, -3.4, f) * (WILD ? 1 - smooth(30, 66, f) : 1)); }
      if (g.id === 'stair') { const y = 2.4 + clamp((f + 12) / 21, 0, 1) * 8.2; h = lerp(h, y, 1 - smooth(9, 22, hyp(sd, Math.max(0, Math.abs(f) - 9)))); }
      if (g.id === 'barrows') { h = lerp(h, 2.2 + noise(x * .15, z * .15) * .3, k); for (const b of MOUNDS) { const q2 = hyp(x - b.x, z - b.z); if (q2 < b.r) h += b.h * Math.pow(Math.cos(q2 / b.r * 1.5708), .8); } }
      if (g.id === 'mirror') h = lerp(.9, h, smooth(15.5, 26, d)); }
    h = lerp(.22, h, smooth(4, 17, q.d));
    const bed = lerp(-1.95, -.93, f), k = 1 - smooth(lerp(2.5, .9, f), lerp(4.6, 8.4, f), q.d);
    h = lerp(h, bed, Math.max(k, 1 - smooth(6.6, 9, r)));
    if (r < 14) { const c = moot(x, z); h = lerp(h, .55 + noise(x * .5, z * .5) * .1, 1 - smooth(5, 6.5, r)); if (r > 3) h = lerp(h, .2, (1 - smooth(1.35, 2.7, c.lat)) * (1 - smooth(10.5, 13, r))); }
    return h;
  }
  // Cached half-metre grid for the many lookups made each frame.
  const G = WILD ? 190 : 140, S = 2, N = G * 2 * S + 1; let grid = null;
  function build() { grid = new Float32Array(N * N); const far = WILD ? (R + 9) ** 2 : 1e9; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / S - G, z = j / S - G; grid[j * N + i] = x * x + z * z > far ? NaN : H(x, z); } } // the corners are worked out if anyone ever asks
  let pit = null; // a level floor laid over the valley for a while: the room where the Choosing is held { x, z, r, y }
  function y(x, z) {
    if (pit && Math.abs(x - pit.x) < pit.r && Math.abs(z - pit.z) < pit.r) return pit.y;
    if (!grid) build(); const u = (x + G) * S, v = (z + G) * S; if (u < 0 || v < 0 || u >= N - 1 || v >= N - 1) return H(x, z);
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i, q = lerp(lerp(grid[k], grid[k + 1], a), lerp(grid[k + N], grid[k + N + 1], a), b); return q === q ? q : H(x, z);
  }
  const slope = (x, z, dx, dz) => (y(x + dx * .6, z + dz * .6) - y(x - dx * .6, z - dz * .6)) / 1.2;

  /* Plants and stones, placed where the real species grow: willow on the banks, birch and spruce on damp ground,
     pine on dry rises, juniper and heather in the open. */
  // Nearest point someone can stand: inside the valley, out of deep water, or on the island and its causeways.
  function bank(p) {
    if (pit) return { x: p.x, z: p.z };
    let { x, z } = p; const r = hyp(x, z); if (r > R) { x *= R / r; z *= R / r; }
    if (r < 10.6) { const m = moot(x, z), o = CAUSE[m.s]; if (r < 5 || m.lat < 1.36 && r > 3) return { x, z }; if (m.lat < 2.3 || r >= 7.4 && m.lat < 3.2) { const f = x * o.x + z * o.z, k = (x * -o.z + z * o.x > 0 ? 1 : -1) * 1.12; return { x: o.x * f - o.z * k, z: o.z * f + o.x * k }; } if (r < 7.4) return { x: x / r * 4.85, z: z / r * 4.85 }; }
    const q = river(x, z); if (q.d < 4.7 && !fordAt(x, z)) { const t = phi(q.a, q.r) + q.side * 4.72 / q.r; x = Math.cos(t) * q.r; z = Math.sin(t) * q.r; } return { x, z };
  }
  const warded = (x, z) => { const q = toLocal(1, x, z); return Math.min(warded_(q.a, q.b), hyp(Math.max(0, q.a - 35, 17 - q.a), Math.max(0, Math.abs(q.b - 29.3) - 2.5))); }; // how far from the walls of the blue castle's lower ward
  let laid = null; function layout() {
    if (laid) return laid; let seed = 4242; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + seed / 2147483647 * (b - a); };
    const out = { spruce: [], pine: [], birch: [], juniper: [], willow: [], heather: [], grass: [], sedge: [], berries: [], rock: [], far: [], block: [], snag: [], reed: [], yew: [] };
    const seg = (x, z, a, b) => { const vx = b.x - a.x, vz = b.z - a.z, t = clamp(((x - a.x) * vx + (z - a.z) * vz) / (vx * vx + vz * vz), 0, 1); return hyp(x - a.x - vx * t, z - a.z - vz * t); };
    const paths = []; CAMPS.forEach((c, s) => { for (const f of FORDS) if (f.a === SLOT[s] || f.a === (SLOT[s] + 1) % 3) paths.push([c, f]); for (const n of NODES) if (n.s === s) paths.push([c, n]); for (const g of REGIONS) if (g.s === s) paths.push([c, g]); });
    const free = (x, z, pad, tree) => { const q = river(x, z); return q.d > (tree ? 5.6 : 4.6) + pad * .5 && q.r > 9 && CAMPS.every((c, s) => hyp(x - c.x, z - c.z) > (s === 1 ? 19 : 17.5) + pad * .5) && (!WARD || warded(x, z) > 3 + pad * .5) && NODES.every(n => hyp(x - n.x, z - n.z) > (tall(n) ? 10 : n.far ? 5.5 : 7) + pad) && (!tree || paths.every(p => seg(x, z, p[0], p[1]) > 2.6)) && !fordAt(x, z, 7); };
    const inReg = (x, z, pad = 0) => REGIONS.find(g => hyp(x - g.x, z - g.z) < 17 + pad), wild = { cinder: 1.5, oldwood: 1.15, abbey: .12, fen: .16, pools: .1, barrows: .07, stair: .22, glacier: 0, mirror: 0 };
    const taken = []; const room = (x, z, r) => { for (const t of taken) if (hyp(x - t[0], z - t[1]) < r) return false; taken.push([x, z]); return true; };
    NODES.forEach((n, id) => { if (tall(n)) stand(n).forEach((t, i) => out[SRC[n.look].tree].push({ ...t, s: rnd(.72, .95) * (SRC[n.look].big || 1), r: rnd(0, TAU), node: id, i })); });
    const X = (E / 124) ** 2; for (let i = 0; i < 11000 * X; i++) {
      const a = rnd(0, TAU), r = Math.sqrt(rnd()) * (R + 6), x = Math.cos(a) * r, z = Math.sin(a) * r, g = inReg(x, z), stand2 = smooth(-.05, .4, noise(x * .024 + 3, z * .024)), edge = clamp(stand2 * smooth(40, 72, r) * .85 + smooth(R - 10, R + 2, r) * .5, 0, 1), q = river(x, z);
      if (rnd() > (.035 + edge * .34) * [.8, .6, 1.5][sector(x, z)] * (g ? wild[g.id] : 1) || g && SPOT[g.id] && hyp(x - SPOT[g.id].x, z - SPOT[g.id].z) < 4.5 || g && g.id === 'oldwood' && (ELDER.some(t => hyp(x - t.x, z - t.z) < 5.4) || hyp(x - g.x, z - g.z) < 6) || g && g.id === 'abbey' && hyp(x - g.x, z - g.z) < 12.5 || g && g.id === 'stair' && Math.abs(-(x - g.x) * g.oz + (z - g.z) * g.ox) < 10.5 || !free(x, z, 0, true) || !room(x, z, g && g.id === 'oldwood' ? 3.6 : lerp(6, 3.3, edge))) continue;
      if (g && g.id === 'cinder') { out.snag.push({ x, z, s: rnd(.6, 1.2), r: rnd(0, TAU) }); continue; }
      const wet = 1 - smooth(6, 24, q.d), high = y(x, z), k = rnd();
      const sp = k < .22 + wet * .45 ? 'birch' : high > 1.9 && k < .6 ? 'pine' : 'spruce';
      out[sp].push({ x, z, s: sp === 'birch' ? rnd(.75, 1.15) : g && g.id === 'oldwood' ? rnd(1.25, 1.75) : rnd(.6, 1.2), r: rnd(0, TAU) });
    }
    const scatter = (list, n, pad, near, mk) => { for (let i = 0; i < n * X; i++) { const a = rnd(0, TAU), r = Math.sqrt(rnd()) * E, x = Math.cos(a) * r, z = Math.sin(a) * r, g = inReg(x, z, -3); if (g && !['oldwood', 'stair', 'abbey'].includes(g.id)) continue; if (free(x, z, pad) && near(x, z)) list.push({ x, z, s: rnd(.7, 1.25), r: rnd(0, TAU), ...(mk ? mk() : {}) }); } };
    scatter(out.juniper, 700, 0, (x, z) => noise(x * .06, z * .06 + 9) > .22);
    scatter(out.willow, 3600, -1, (x, z) => river(x, z).d < 8.5);
    scatter(out.heather, 2400, -2, (x, z) => noise(x * .05 + 5, z * .05) > .12);
    scatter(out.grass, 4600, -4, (x, z) => noise(x * .07, z * .07 + 77) > -.15);
    scatter(out.rock, 620, -1, (x, z) => noise(x * .04 + 31, z * .04) > .02, () => ({ s: Math.pow(rnd(), 2.2) * 1.5 + .28, k: rnd() * 3 | 0 }));
    out.rock = out.rock.filter(t => t.s < .5 || paths.every(p => seg(t.x, t.z, p[0], p[1]) > 1.6 + t.s) && out.rock.every(o => o === t || o.s < .5 || hyp(o.x - t.x, o.z - t.z) > o.s + t.s + 1.1 || o.s < t.s));
    for (const n of NODES) { if (n.look === 'tarn') for (let i = 0; i < 46; i++) { const a = rnd(0, TAU), r = rnd(4.7, 6.4); out.sedge.push({ x: n.x + Math.cos(a) * r, z: n.z + Math.sin(a) * r, s: rnd(.7, 1.2), r: rnd(0, TAU) }); }
      if (n.look === 'berries') for (let i = 0; i < 64; i++) { const a = rnd(0, TAU), r = Math.sqrt(rnd()) * 4.4; out.berries.push({ x: n.x + Math.cos(a) * r, z: n.z + Math.sin(a) * r, s: rnd(.8, 1.25), r: rnd(0, TAU), node: NODES.indexOf(n) }); } }
    for (let i = 0; i < 9000 * X && out.far.length < (WILD ? 2100 : 1500); i++) { const a = rnd(0, TAU), r = rnd(E, E + 98), x = Math.cos(a) * r, z = Math.sin(a) * r, h = H(x, z), q = river(x, z); if (q.d < 7 || h > 34 + noise(x * .03, z * .03) * 8 || rnd() < (h / 48) ** 2 || hyp(x - REG.glacier.x - REG.glacier.ox * 25, z - REG.glacier.z - REG.glacier.oz * 25) < 26 || noise(x * .035, z * .035 + 3) < -.42) continue; out.far.push({ x, z, h, s: rnd(.65, 1.2) * lerp(1, .55, smooth(14, 36, h)), r: rnd(0, TAU) }); }
    for (const b of MERES) for (let i = 0; i < 26; i++) { const a = rnd(0, TAU), r = b.r + rnd(-.3, 1.3); out.sedge.push({ x: b.x + Math.cos(a) * r, z: b.z + Math.sin(a) * r, s: rnd(.7, 1.3), r: rnd(0, TAU) }); }
    for (let i = 0; i < 9; i++) { const a = (i + .5) / 9 * TAU, x = Math.cos(a) * 4.15, z = Math.sin(a) * 4.15; if (moot(x, z).lat > 1.2 || moot(x, z).r < 3) out.block.push({ x, z, r: .42, stone: 1 }); } out.block.push({ x: 0, z: 0, r: .55, stone: 2 });
    for (const p of PILLARS) out.block.push({ ...at('abbey', p.f, p.s), r: .55, stone: 1 }); for (const c of COLS) if (Math.abs(c.sd) < 4.4) out.block.push({ x: c.x, z: c.z, r: .52, stone: 1 }); for (const t of ELDER) out.block.push({ x: t.x, z: t.z, r: 1.15 * t.k, stone: 1 }); for (let i = -4; i <= 4; i++) { const u = i * SHIP.len / 4.6; out.block.push({ ...at('mirror', SHIP.f + Math.cos(SHIP.yaw) * u, SHIP.s + Math.sin(SHIP.yaw) * u), r: 1.5 - Math.abs(i) * .16, stone: 1 }); }
    for (const k of ['spruce', 'pine', 'birch', 'snag', 'yew']) for (const t of out[k]) if (hyp(t.x, t.z) < R + 6) out.block.push({ x: t.x, z: t.z, r: .2 * t.s + .06, tree: t });
    for (const t of out.rock) if (t.s > .55) out.block.push({ x: t.x, z: t.z, r: t.s * .8, rock: 1 });
    for (const n of NODES) for (const q of around(n)) out.block.push({ ...q, stone: 1 });
    return laid = out;
  }
  const OLD = NODES.slice(0, 15); // the plain sources by each gate, which older winters already had
  for (const n of NODES) { const c = CAMPS[n.s]; n.yaw = Math.atan2(c.x - n.x, c.z - n.z); n.y = y(n.x, n.z); n.reg = n.far ? REGIONS.reduce((a, g) => hyp(g.x - n.x, g.z - n.z) < hyp(a.x - n.x, a.z - n.z) ? g : a).id : null; }
  const around = n => (SRC[n.look].b || []).map(([a, b, r]) => ({ x: n.x + a * Math.cos(n.yaw) + b * Math.sin(n.yaw), z: n.z - a * Math.sin(n.yaw) + b * Math.cos(n.yaw), r })); // what stands in the way there
  // Where someone sits to fish: a little back from the middle of the stool, facing the hole.
  const perch = n => { const Q = SRC[n.look], N = NODES[n.id]; if (!Q.seat || !N) return null; const [a, b] = Q.seat, k = 1 + .235 / hyp(a, b), c = Math.cos(N.yaw), s = Math.sin(N.yaw); return { x: n.x + (a * c + b * s) * k, z: n.z + (b * c - a * s) * k, f: n }; };
  return { perch, around, OLD, safe, TAU, clamp, lerp, smooth, hash, noise, fbm, ridge, SEED, BAD: [1001, 1007, 1041, 1107, 1152],  /* valleys where something can't be reached (index.html has the same list) */ WILD, WARD, warded, SLOT, HILLS, E, SPAN, R, WL, ARMS, FLOW, phi, arm, river, sector, FORDS, fordAt, CAMPS, REGIONS, REG, SPOT, at, COLS, PILLARS, SHIP, ELDER, MOUNDS, BASINS, MERES, CAUSE, moot, local, toLocal, NODES, SRC, tall, named, the, stand, H, y, slope, bank, layout, build, get pit() { return pit; }, set pit(v) { pit = v; } };
})();
if (typeof module !== 'undefined') { globalThis.hyp = hyp; module.exports = Land; }
