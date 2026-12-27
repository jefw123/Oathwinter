/* Oathwinter: rules. Metres, seconds, degrees Celsius. No drawing and no engine in here, so it runs headless for tests.
   State is plain JSON (people refer to each other by id), which keeps saving simple.
   People set a wanted velocity (vx, vz); the physics layer moves them, or drift() does when physics isn't available. */
const Sim = (() => {
  const L = typeof Land !== 'undefined' ? Land : require('./land.js'), { clamp } = L, K = typeof Keep !== 'undefined' ? Keep : require('./keep.js'), { ITEMS, RECIPES, WORKS, SITES, GOODS, WORN, wears } = typeof Gear !== 'undefined' ? Gear : require('./gear.js');
  const DAY = 250, NIGHT = 240, CYCLE = DAY + NIGHT, DOWN = 45, HOLD = 600, GATE = 260, BAG = 40, LIE = 260; // LIE: how long the dead are left out before someone raises a cairn
  const TRAITS = { // name, what it always does, ability name, what the ability does, seconds between uses
    forager:    ['Forager', 'Carries 24 loads instead of 15', 'Deep pockets', 'Turns out 12 of whatever you are shortest of', 240],
    wall:       ['Wall', 'Takes 30% less damage', 'Shieldwall', 'Everyone close by takes half damage for 9 seconds', 60],
    runner:     ['Runner', 'Full speed while carrying a standard', 'Second wind', 'The group sprints for 10 seconds', 60],
    duelist:    ['Duelist', 'Hits 35% harder with no ally close by', 'Challenge', 'Nearest enemy must face them. Hits double for 7 seconds', 60],
    mender:     ['Mender', 'Heals people nearby, revives twice as fast', 'Field medicine', 'Heals everyone close by and gets the fallen up', 120],
    firekeeper: ['Firekeeper', 'Nobody beside them loses heat', 'Kindle', 'Lights a free campfire on the spot', 120],
    breaker:    ['Breaker', 'Every blow also catches a second enemy', 'Groundbreaker', 'Knocks back everyone within 4 metres', 50],
    banner:     ['Bannerborn', 'Binds twice as fast, fights freely with the standard', 'Rally', 'Everyone close by hits 30% harder for 9 seconds', 70],
    iceblood:   ['Iceblood', 'Loses heat at half speed', 'Frostbite', 'Chills and slows enemies within 7 metres', 70],
    captain:    ['Captain', 'Allies nearby hit 15% harder', 'Charge', 'The group rushes in and strikes hard for 7 seconds', 70],
    hunter:     ['Hunter', 'Shoots further and faster', 'Volley', 'Looses five arrows in a breath', 50],
    pathfinder: ['Pathfinder', 'Never slowed by hills, deep snow or storms. Sees further', 'Vanish', 'Enemies lose sight of them for 12 seconds', 80],
    berserker:  ['Berserker', 'Hits harder the closer they are to death', 'Won\u2019t lie down', 'Nothing can put them down for 8 seconds', 90],
    shade:      ['Shade', 'Hits 60% harder when nobody is facing them', 'From the dark', 'Appears behind the nearest enemy and cuts deep', 60],
    colossus:   ['Colossus', 'Carries twice as much and can\u2019t be knocked back', 'Hurl', 'Throws the nearest enemy through the air', 50],
    wolfkin:    ['Wolfkin', 'Wolves, boar and bears leave them alone', 'Call the pack', 'Wolves come and set on the nearest enemy', 180],
    smith:      ['Smith', 'Builds and makes things twice as fast', 'Hammer and sweat', 'Finishes a third of whatever is being built', 240],
    dread:      ['Dreadvoice', 'Enemies close by hit 20% softer', 'Last rites', 'Enemies within 9 metres lose their nerve and back away for 7 seconds', 80]
  };
  // Nobody owns a weapon or armour when the pass closes: it is made at home, or found
  // name, trait, might, swift, grit, craft, a line about them, temper (warm, proud, sly, grave, bright, blunt)
  const HOUSES = {
    hestia: { name: 'Hestia', god: 'Goddess of the hearth', lead: 5, gift: 'Fires burn 40% less wood, reach further and heal twice as fast.', nature: { warmth: .85, greed: .3, honour: .85, bold: .3 },
      people: [['Maren Ashdown', 'forager', 4, 5, 6, 9, 'Ran a farm on her own at fifteen. Counts everything twice.', 'blunt'], ['Corwen Hale', 'duelist', 9, 6, 5, 3, 'Won eleven duels and regrets four of them.', 'proud'], ['Tobiah Renn', 'wall', 6, 3, 10, 4, 'A bridge mason. Speaks slowly and means it.', 'grave'], ['Isolt Vey', 'runner', 5, 9, 4, 6, 'Carried post over the high passes. Hates sitting still.', 'bright'], ['Pell Okoro', 'mender', 3, 6, 6, 8, 'Trained as a surgeon and prefers patients who argue.', 'warm'], ['Sunniva Lund', 'firekeeper', 7, 5, 7, 5, 'Keeper of the hall fire, like her mother before her.', 'warm']] },
    boreas: { name: 'Boreas', god: 'God of the north wind', lead: 5, gift: 'Lose heat 30% slower in the open. Storms never slow them, and their cistern catches meltwater.', nature: { warmth: .3, greed: .6, honour: .75, bold: .8 },
      people: [['Edrik Moss', 'forager', 2, 6, 6, 10, 'Knows forty kinds of lichen and eats most of them.', 'warm'], ['Halvard Stroud', 'breaker', 9, 3, 7, 2, 'Broke stone for the crag road. Broke the foreman too.', 'blunt'], ['Nessa Quill', 'banner', 5, 9, 5, 5, 'Sings the old marching verses and forgets the endings.', 'bright'], ['Linnea Thorsby', 'iceblood', 6, 7, 6, 5, 'Fell through the lake as a child. Never felt cold again.', 'sly'], ['Yeva Marsh', 'mender', 4, 5, 6, 8, 'Sets bones, reads ice, keeps secrets.', 'grave'], ['Abel Kestrel', 'captain', 7, 4, 7, 5, 'Commands Galehold. Weighs every word like coin.', 'proud']] },
    pan: { name: 'Pan', god: 'God of the wild', lead: 5, gift: 'Gather food 50% faster. Wild animals don\u2019t run from them.', nature: { warmth: .55, greed: .45, honour: .4, bold: .5 },
      people: [['Jory Ferreira', 'forager', 3, 6, 5, 10, 'Keeps bees, talks to them, trusts them over people.', 'warm'], ['Ilse Varga', 'hunter', 6, 6, 4, 7, 'Left the lowlands with a bow and one boot.', 'sly'], ['Bastian Croft', 'wall', 7, 3, 9, 4, 'Raised the platforms by hand. Afraid of heights.', 'grave'], ['Odalys Finn', 'pathfinder', 5, 9, 5, 5, 'Has mapped the valley from memory, twice, differently.', 'bright'], ['Teodor Lind', 'mender', 4, 5, 6, 8, 'A lapsed priest with steady hands.', 'grave'], ['Marguerite Osei', 'captain', 8, 5, 7, 3, 'Speaks for Wildgarth. Laughs first, bargains after.', 'sly']] }
  };
  // Six more from the ranks of whichever house you lead. Twelve of its people go down to the Choosing for six places.
  const STRAYS = [['Brannagh Cole', 'berserker', 8, 6, 8, 2, 'Fished the north ice alone. Lost two fingers to it and never mentioned them.', 'blunt'], ['Sabine Roth', 'shade', 5, 9, 3, 7, 'Took purses, then secrets. Was never once caught at either.', 'sly'], ['Goran Pike', 'colossus', 10, 2, 9, 3, 'Turned the mill himself the year the ox died. Apologised to the ox.', 'warm'],
    ['Wren Halloran', 'wolfkin', 5, 8, 6, 5, 'Raised by a grandmother and three dogs. Mostly the dogs.', 'bright'], ['Ansel Drury', 'smith', 6, 4, 5, 9, 'Shod horses by day. Cut keys at night for doors he didn\u2019t own.', 'proud'], ['Ezra Blackwood', 'dread', 6, 5, 7, 6, 'Rang the bell at forty funerals. People cross the road when he hums.', 'grave']];
  // What the rest of the house notices about whoever comes back up
  const HARD = { h0: 'She used to count everything twice. Now she counts once, and looks at people while she does it.', h1: 'He always saluted before a fight. He doesn\u2019t bother now.', h2: 'He looks at a man the way he looks at stone: for where it will split.', h3: 'She hates sitting still as much as ever. Now she smiles while she waits.', h4: 'They\u2019re still a surgeon\u2019s hands. He has worked out what else they\u2019re good for.', h5: 'She keeps the fire. She has stopped pulling her hand back from it.', b0: 'He talks to the lichen less. He has started sharpening the spade.', b1: 'He broke stone because he was paid to. This he\u2019d do for nothing.', b2: 'She remembers how the songs end now. They all end the same way.', b3: 'She never felt the cold. There\u2019s a good deal else she doesn\u2019t feel now.', b4: 'She used to set bones and keep secrets. Now she\u2019ll break one to get at the other.', b5: 'He still weighs every word. He has stopped weighing people.', p0: 'The bees won\u2019t settle on him. He hasn\u2019t asked them why.', p1: 'She always left one arrow in the quiver, for luck. She doesn\u2019t leave anything now.', p2: 'He\u2019s still afraid of heights. He isn\u2019t afraid of anything on the ground.', p3: 'She has drawn the valley a third time. This one only shows where people sleep.', p4: 'He used to say the words afterwards. Now he says them first.', p5: 'She still laughs first. She doesn\u2019t bargain after.', o0: 'She never mentioned the missing fingers. Now she holds the hand up, so people can count.', o1: 'She was always gone before anyone woke. Now she waits for them to wake.', o2: 'He used to say sorry to chairs. He hasn\u2019t said it since he came up.', o3: 'She growled at the first person who touched her, and she meant it.', o4: 'He could open any lock and leave no mark. He doesn\u2019t mind leaving a mark.', o5: 'He used to hum at funerals. Now he hums beforehand.' }, hard = u => u.sav ? HARD[pid(u)] || '' : '';
  // The record someone was written from, and the short name their stories are kept under
  const persona = u => u.who != null ? STRAYS[u.who] : HOUSES[u.born].people[+u.id[1]], pid = u => u.who != null ? 'o' + u.who : u.id;
  const IDS = Object.keys(HOUSES);
  const MODES = { gentle: { dmg: .7, need: .75, bold: .5 }, mild: { dmg: .85, need: 1, bold: 1 }, harsh: { dmg: 1.05, need: 1.2, bold: 1.5 } };
  const SKY = { clear: [.12, 0, 2.2, 0], cloud: [.75, 0, 4, 0], snow: [.95, .5, 3.5, .15], blizzard: [1, 1, 17, .45], fog: [.55, 0, .5, 1] }; // cloud, snowfall, wind in m/s, fog
  const D = (a, b) => hyp(a.x - b.x, a.z - b.z, ((a.l || 0) - (b.l || 0)) * 2.5), flat = (a, b) => hyp(a.x - b.x, a.z - b.z), rnd = (a, b) => a + Math.random() * (b - a), first = u => u.name.split(' ')[0], pickOne = l => l[Math.random() * l.length | 0];
  const pair = (a, b) => [a, b].sort().join('|');

  // Small finds scattered through the settled ground, each in a fixed but unmarked place.
  const SECRETS = (() => { let s = 77; const r = () => (s = s * 16807 % 2147483647) / 2147483647, out = [], kinds = ['cairn', 'hollow', 'den', 'traveller', 'pit', 'shrine', 'boat', 'hollow', 'cairn', 'snare', 'remains', 'camp', 'remains', 'camp', 'remains', 'remains']; for (let i = 0; i < 4000 && out.length < kinds.length; i++) { const a = r() * 6.283, q = 26 + r() * 86, x = Math.cos(a) * q, z = Math.sin(a) * q; if (L.river(x, z).d > 9 && L.CAMPS.every(c => hyp(x - c.x, z - c.z) > 27) && L.OLD.every(n => hyp(x - n.x, z - n.z) > 11) && L.REGIONS.every(g => hyp(x - g.x, z - g.z) > 21) && out.every(o => hyp(x - o.x, z - o.z) > (out.length < 10 ? 24 : 17)) && hyp(x + 69, z - 28) > 4) out.push({ id: 's' + out.length, kind: kinds[out.length], x, z }); } return out; })();

  /* ---- Two people in one match ----
     Most of S is the valley. These fields belong to a player: what they have seen, been told and decided. In a shared match each player's set waits in
     S.seats until the rules turn to that house, and S.me says whose turn it is. Alone, there are no seats and all of this does nothing. */
  const SEAT = ['log', 'over', 'places', 'found', 'seen', 'tally', 'saga', 'gods', 'alarm', 'rang', 'refused', 'kneel', 'wide', 'wideAt', 'place', 'told', 'finder', 'arrived', 'searched', 'exec', 'hung', 'maimed', 'gone', 'fighting'], sights = {};
  const human = (S, h) => !S.bothAI && (S.seats ? !!S.seats[h] && !S.seats[h].ai : h === S.me);
  function sit(S, h) { if (!S.seats || S.me === h || !S.seats[h]) return; const a = S.seats[S.me], b = S.seats[h]; for (const k of SEAT) { a[k] = S[k]; S[k] = b[k]; delete b[k]; } sights[S.me] = Fog.a; Fog.a = sights[h] || (sights[h] = new Uint8Array(FN * FN)); S.me = h; }
  const as = (S, h, f) => { const w = S.me; if (!S.seats || w === h || !S.seats[h]) return f(S.me); sit(S, h); try { return f(h); } finally { sit(S, w); } };
  const each = (S, f) => { if (!S.seats) return void f(S.me); for (const h in S.seats) if (!S.seats[h].ai) as(S, h, f); };
  const seatOver = (S, h) => h === S.me ? S.over : S.seats[h].over, ended = S => S.seats ? Object.keys(S.seats).every(h => S.seats[h].ai || seatOver(S, h)) : S.over;
  const tell = (S, h, text, u, tone) => { if (S.seats ? human(S, h) : h === S.me) as(S, h, () => say(S, text, u, tone)); }; // to one house, if someone is there to hear it
  const shout = (S, text, u, tone) => each(S, me => say(S, text, u, typeof tone === 'function' ? tone(me) : tone)); // to everyone playing

  // A place to gather, as the saved game keeps it. An older save learns about the newer ones as soon as it's opened.
  const source = (n, id) => ({ id, x: n.x, z: n.z, s: n.s, kind: n.kind, look: n.look, amt: n.max, max: n.max, grow: n.kind === 'food' ? n.grow * .2 : id < L.OLD.length ? n.kind === 'wood' ? .06 : .6 : n.grow * (n.kind === 'wood' ? .2 : .3), cut: 0, gone: [] });
  function newGame(me, opt = {}) {
    const mate = opt.mate && opt.mate !== me ? opt.mate : null;
    const S = { v: 4, kit: 1, len: CYCLE, t: 0, me, mode: opt.mode || 'mild', nights: opt.nights || 20, bothAI: !!opt.auto, house: {}, units: [], nodes: L.NODES.map(source),
      arrows: [], cache: null, cacheAt: 200, camps: [], log: [], fx: [], over: null, brain: {}, war: {}, pact: {}, rel: {}, bond: {}, snow: .25, places: {}, found: {}, moot: { own: null }, seen: 0,
      wx: { kind: 'clear', until: 190, cover: .15, fall: 0, wind: 2.2, fog: 0, dir: .5, gust: 0 }, tally: { bound: 0, lost: 0, fallen: 0, freed: 0 } }; if (opt.choice && opt.choice.length) S.choice = opt.choice; // who walked out over whom
    [me, ...IDS.filter(h => h !== me)].forEach((h, i) => {
      const P = K.plan(h), s = P.s, c = P.w(...P.fire), p = P.w(...P.std); S.rel[h] = {}; for (const o of IDS) if (o !== h) S.rel[h][o] = Math.round(rnd(-8, 12));
      S.house[h] = { id: h, s, x: c.x, z: c.z, l: c.l, food: 60, water: 60, wood: 70, iron: 2, hide: 1, lit: true, r: h === 'hestia' ? 18 : 16, sx: p.x, sz: p.z, gate: { hp: GATE, down: false, pass: -9 }, std: { st: 'home', by: null, x: p.x, z: p.z }, works: {}, bag: i && h !== mate ? [] : ['tonic', 'ration'], renown: 0, treat: 'firm', warmed: 0 };
      S.brain[h] = { mode: 'work', at: 1e9, raiders: [], think: Math.random(), since: 0, prey: null, grudge: {} };
      const sav = opt.choice && opt.choice.length ? 1 : 0, cast = opt.cast && opt.cast[h]; /* the other houses hold a Choosing too, and theirs come up from it no gentler */ HOUSES[h].people.forEach((own, i) => { // cast: who walked out of the Choosing for this house. Each is one of the other six, or null for the one who always had the place
        const who = cast && cast[i] != null ? cast[i] : null, p = who != null ? STRAYS[who] : own; const { x, z } = P.w((i % 3 - 1) * 1.7, -7.6 - (i / 3 | 0) * 1.6);
        S.units.push({ id: h[0] + i, name: p[0], trait: p[1], might: p[2] + sav, swift: p[3], grit: p[4] + sav, ...(sav && { sav }), craft: p[5], look: who != null ? 18 + who : i + IDS.indexOf(h) * 6, ...(who != null && { who }), st: 'sworn', trust: 55 + Math.round(rnd(0, 15)), gear: { w: null, a: null, h: null, f: null, c: null }, xp: 0, rank: 0, ko: 0, loads: 0,
          house: h, born: h, x, z, l: 0, nav: null, vx: 0, vz: 0, max: 80 + (p[4] + sav) * 9, hp: 80 + (p[4] + sav) * 9, food: 85, water: 85, heat: 100, down: 0, pack: null,
          o: { k: 'idle' }, gx: x, gz: z, gl: 0, back: null, cd: 0, hurt: 0, swing: 0, ch: 0, work: -9, at: null, b: {}, ready: 0 });
      });
    });
    S.e = env(S); if (mate) S.seats = { [me]: {}, [mate]: { log: [], over: null, places: {}, found: {}, seen: 0, tally: { bound: 0, lost: 0, fallen: 0, freed: 0 } } }; for (const h of IDS) { const best = S.units.filter(u => u.house === h).sort((a, b) => b.craft - a.craft); for (const u of best.slice(0, h === me || h === mate ? 3 : 5)) order(S, u, { k: 'gather', auto: 1 }); }
    return S;
  }
  const get = (S, id) => S.units.find(u => u.id === id) || (typeof id === 'string' && id[0] === '@' && Sim.wild ? Sim.wild.get(S, id) : undefined), done = (S, h, w) => S.house[h].works[w] >= 1, gearOf = (u, s) => { const g = ITEMS[u.gear && u.gear[s]] || {}, l = u.lost; return s === 'w' && l && (l.foreR === 1 || (l.armL || l.foreL === 1) && (g.bow || g.tool === 'maul')) ? {} : g; }, on = (S, u, k) => (u.b && u.b[k] || 0) > S.t;
  function stat(u, k) { const w = gearOf(u, 'w'), a = gearOf(u, 'a'), h = gearOf(u, 'h'), f = gearOf(u, 'f'), l = u.lost; let v = u[k] + (u.mar && u.mar[k] || 0); if (v < 1) v = 1; if (l) { const hands = (l.foreL === 1 ? 2 : l.foreL ? .6 : 0) + (l.foreR === 1 ? 2.5 : l.foreR ? .8 : 0) + (l.armL ? 2 : 0), legs = [l.shinL, l.shinR].reduce((n, k) => n + (k === 3 ? .6 : k ? 1.6 : 0), 0); v = Math.max(1, v - (k === 'might' ? hands * .8 : k === 'craft' ? hands : k === 'swift' ? legs : 0)); } if (k === 'might') return v + (w.m || 0) + (h.m || 0) + (u.rank || 0) * .7; if (k === 'swift') return Math.max(1, v + (w.sw || 0) + (a.sw || 0) + (f.sw || 0)); if (k === 'craft') return v + (u.rank || 0) * .7; return v; }
  const isBow = u => !!gearOf(u, 'w').bow, shielded = u => { const g = gearOf(u, 'w'), l = u.lost; return !!gearOf(u, 'c').shield && u.st === 'sworn' && !g.bow && g.tool !== 'maul' && !(l && (l.armL || l.foreL === 1)); };
  const armed = (S, h) => S.units.reduce((n, u) => n + (u.house === h && u.st === 'sworn' && !!gearOf(u, 'w').tool && !['staff', 'torch'].includes(u.gear.w)), 0), needs = u => u.trait === 'hunter' && !isBow(u) ? 'bow' : u.trait === 'wall' && !shielded(u) ? 'shield' : null; // what an ability can't be used without
  const armour = u => Math.min(.6, (gearOf(u, 'a').ar || 0) + (gearOf(u, 'h').ar || 0) + (gearOf(u, 'f').ar || 0) + (shielded(u) ? .1 : 0)), sworn = u => u.st === 'sworn';

  /* ---- Sky, cold and time ---- */
  // Environment Canada and US National Weather Service wind chill index. Wind in m/s.
  const chill = (T, w) => { const v = Math.max(4.8, w * 3.6) ** .16; return Math.min(T, 13.12 + .6215 * T - 11.37 * v + .3965 * T * v); };
  // A day used to be longer. S.len is how long a day was when this winter was last saved, and S.o puts an older one at the same hour of the same day by the new clock
  const OLD = [660, 420], dayOf = d => Math.floor((d.t - (d.o || 0)) / (d.len || OLD[0])) + 1; function rewind(S) { const L0 = S.len || OLD[0]; if (L0 !== CYCLE) { const at = S.t - (S.o || 0), n = Math.floor(at / L0), k = at - n * L0, D0 = L0 - NIGHT, tc = k < D0 ? k / D0 * DAY : DAY + (k - D0); S.o = S.t - n * CYCLE - tc; S.len = CYCLE; } return S; }
  function env(S) {
    const at = S.t - (S.o || 0), tc = at % CYCLE, n = Math.floor(at / CYCLE) + 1; let dark = 0; if (tc > DAY - 40) dark = Math.min(1, (tc - DAY + 40) / 70); if (tc > CYCLE - 40) dark = Math.max(0, (CYCLE - tc) / 40);
    const w = S.wx, wind = Math.max(0, w.wind * (1 + w.gust * .35)), deep = Math.sin(Math.min(1, n / S.nights) * Math.PI), m = 1 + deep * 4, temp = -4 - m * 1.3 - dark * (8 + 2.4 * m) + w.cover * dark * 4; // coldest in the middle of the winter; cloud holds the day's warmth in at night
    return { n, m, dark, night: tc > DAY, left: tc > DAY ? CYCLE - tc : DAY - tc, tc, temp, wind, feels: chill(temp, wind), storm: L.smooth(8, 16, w.wind), see: 1 - .55 * Math.max(w.fog, L.smooth(9, 16, w.wind)) };
  }
  function weather(S, dt) {
    const w = S.wx, T = SKY[w.kind], q = 1 - Math.exp(-dt / 14); w.cover += (T[0] - w.cover) * q; w.fall += (T[1] - w.fall) * q; w.wind += (T[2] - w.wind) * q; w.fog += (T[3] - w.fog) * q;
    w.gust = L.noise(S.t * .35, 3) + .6 * L.noise(S.t * 1.3, 8); w.dir = .5 + 1.1 * L.noise(S.t * .004, 21); S.snow = clamp(S.snow + w.fall * dt / 480 - dt / 3800, 0, 1); if (S.t < w.until) return;
    const n = env(S).n, opts = { clear: 3, cloud: 2, snow: 3, blizzard: n < 2 ? 0 : S.mode === 'harsh' ? 1.8 : 1.1, fog: S.t < 300 ? 0 : 1.1 }; delete opts[w.kind]; if (w.kind === 'blizzard') delete opts.fog;
    let r = Math.random() * Object.values(opts).reduce((a, b) => a + b, 0); for (const k in opts) if ((r -= opts[k]) <= 0) { w.kind = k; break; } w.until = S.t + (w.kind === 'blizzard' ? rnd(110, 190) : rnd(140, 320));
    const txt = { snow: 'Snow is starting to fall', blizzard: 'A blizzard is rolling in. Get people to the fire', fog: 'Fog is filling the valley. Raids are harder to spot', clear: 'The sky is clearing' }[w.kind]; if (txt) shout(S, txt, null, w.kind === 'blizzard' ? 'alert' : '');
  }

  /* ---- Helpers ---- */
  const ally = (S, a, b) => { const p = S.pact[pair(a, b)]; return p && p.until > S.t ? p.kind : null; }; // truce, trade or alliance
  const hostile = (S, a, b) => a !== b && !!S.war[pair(a, b)];
  const count = (S, h) => S.units.reduce((n, u) => n + (u.house === h), 0), alive = S => IDS.filter(h => count(S, h));
  const bears = (S, u, h = u.house) => { const s = S.house[h].std; return s.st === 'carried' && s.by === u.id; }, carrying = (S, u) => IDS.find(h => bears(S, u, h)) || null;
  const say = (S, text, u, tone) => { S.log.push({ id: S.ln = (S.ln || 0) + 1, text, x: u && u.x, z: u && u.z, tone, t: S.t }); if (S.log.length > 40) S.log.shift(); };
  const fx = (S, k, u, v, extra) => { S.fx.push({ k, x: u.x, z: u.z, l: u.l || 0, t: 0, v, ...extra }); };
  const loot = h => me => h === me ? 'good' : 'bad';
  function near(S, u, r, test) { let b = null, bd = r; for (const v of S.units) if (v !== u) { const d = D(u, v); if (d < bd && test(v)) { bd = d; b = v; } } return b; }
  /* Single combat: two people, a ring, and everybody else's word that they'll keep out of it. While it lasts the pair and those who came to watch are nobody's enemies but each other's. */
  const fights = (S, u) => !!S.duel && (S.duel.a === u.id || S.duel.b === u.id), apart = (S, u) => !!S.duel && (fights(S, u) || !!S.duel.ring && S.duel.ring.includes(u.id)), against = (S, u, v) => S.duel && (apart(S, u) || apart(S, v)) ? S.duel.st === 'fight' && fights(S, u) && fights(S, v) : hostile(S, u.house, v.house);
  const nearFoe = (S, u, r) => near(S, u, r, v => !v.down && sworn(v) && against(S, u, v) && !on(S, v, 'hide')), nearFallen = (S, u, r) => near(S, u, r, v => v.down && hostile(S, u.house, v.house));
  const low = u => Math.min(u.food, u.water, u.heat), cond = u => (.6 + .4 * Math.min(1, low(u) / 35)) * (u.ill ? 1 - .45 * u.ill.s : 1) * (u.tie || 1);
  const guard = u => { u.o = { k: 'idle' }; u.gx = u.x; u.gz = u.z; u.gl = u.l; }, face = (u, p) => { u.at = Math.atan2(p.z - u.z, p.x - u.x); };
  const cap = h => h.works.stores >= 1 ? 300 : 160;
  const give = (S, h, kind, n) => { const H = S.house[h]; H[kind] = kind === 'food' || kind === 'water' || kind === 'wood' ? clamp(H[kind] + n, 0, cap(H)) : Math.max(0, (H[kind] || 0) + n); };
  const stash = (S, h, id) => { if (S.finder && h === S.me && Sim.finder && Sim.finder(S, id)) return true; const b = S.house[h].bag; if (b.length >= BAG) return false; b.push(id); return true; };
  const pay = (S, h, cost) => { const H = S.house[h]; for (const k in cost) if (!((H[k] || 0) >= cost[k])) return false; for (const k in cost) H[k] -= cost[k]; return true; }, can = (S, h, cost) => Object.keys(cost).every(k => (S.house[h][k] || 0) >= cost[k]);
  const renown = (S, h, n) => { S.house[h].renown = Math.max(0, S.house[h].renown + n); };
  function trust(S, u, n) { u.trust = clamp(u.trust + n, 0, 100); }
  function xp(S, u, n) { if (u.ghost || !u.gear) return; u.xp += n; const r = u.xp > 420 ? 3 : u.xp > 190 ? 2 : u.xp > 70 ? 1 : 0; if (r > u.rank) { u.rank = r; u.max += 10; u.hp += 10; fx(S, 'rank', u); tell(S, u.house, `${first(u)} is now ${['', 'seasoned', 'a veteran', 'a legend'][r]}`, u, 'good'); } }
  function equip(S, u, id) { const H = S.house[u.house], it = ITEMS[id], i = H.bag.indexOf(id); if (i < 0 || !it || !wears(it.slot) || !sworn(u)) return false; H.bag.splice(i, 1); if (u.gear[it.slot]) H.bag.push(u.gear[it.slot]); u.gear[it.slot] = id; fx(S, 'gear', u); return true; }

  // Whether someone can be told to do this at all: the fallen can't be told anything, and captives aren't trusted with weapons or standards.
  const may = (u, o) => !!u && !u.down && !u.ice && (sworn(u) || !['attack', 'std', 'plant', 'steal', 'bind', 'raise', 'search', 'hunt', 'spoor'].includes(o.k));
  function order(S, u, o) {
    if (!may(u, o)) return false;
    o = { ...o }; if (o.k === 'gather') { if (o.auto) o.kind = shortest(S, u.house, u); if (o.node == null) o.node = again(S, u, o); if (S.e && S.e.dark > .6 && (S.bothAI ? u.house === S.me : human(S, u.house)) && !o.auto) o.night = 1; } if ((o.k === 'hunt' || o.k === 'snare' || o.k === 'move') && S.e && S.e.dark > .6 && (S.bothAI ? u.house === S.me : human(S, u.house)) && !o.auto) o.night = 1;
    u.o = o; u.ch = 0; u.back = null; if (o.k === 'move') { u.gx = o.x; u.gz = o.z; u.gl = o.l || 0; } return true;
  }
  // What the house will run out of first, counting who is already on it.
  function shortest(S, hid, me) { const h = S.house[hid], n = count(S, hid), d = { food: h.food / n / 5.6, water: h.water / n / 6.6, wood: h.wood / (hid === 'hestia' ? 34 : 56) }; for (const u of S.units) if (u !== me && u.house === hid && !u.down && u.o.k === 'gather') d[u.o.kind] += .55; return Object.keys(d).sort((a, b) => d[a] - d[b])[0]; }
  // The far places have to be found before anyone can be sent there. The other houses learn of the ones on their own side as the winter goes on.
  const knows = (S, h, n) => { if (n.id < L.OLD.length || !L.NODES[n.id].far && K.ORDER[n.s] === h) return true; if (S.bothAI || !human(S, h)) return K.ORDER[n.s] === h && S.e.n > 3 + n.id % 5; let ok = false; as(S, h, () => { ok = !!S.found['n' + n.id]; }); return ok; };
  // Where someone goes for their next load: back to the place you chose for them while there's anything there, and otherwise wherever makes most sense.
  const again = (S, u, o) => { const n = o.pin != null && S.nodes[o.pin]; return n && n.kind === o.kind && n.amt > 5 ? n.id : pickNode(S, u, o.kind, o.ore); };
  const catchUp = S => { for (let i = S.nodes.length; i < L.NODES.length; i++) S.nodes.push(source(L.NODES[i], i)); };
  const fresh = (S, h, look) => S.t - ((S.house[h].ate || {})[look] ?? -1e9) > CYCLE; // not had it since yesterday
  function pickNode(S, u, kind, ore) { const h = S.house[u.house]; let b = null, bs = 1e9; for (const n of S.nodes) if (n.kind === kind && knows(S, u.house, n)) { const Q = L.SRC[n.look], owner = K.ORDER[n.s], crowd = S.units.filter(v => v !== u && v.house === u.house && v.o.k === 'gather' && v.o.node === n.id).length; let s = D(h, n) + crowd * 5 + (n.amt < 8 ? 40 : 0) + (n.gone.length > 8 ? 12 : 0) + (owner !== u.house && count(S, owner) ? 60 : 0) + (L.NODES[n.id].far ? 18 : 0) - ((Q.r || 1) * (Q.y || 1) - 1) * 12 + (Q.cold ? Q.cold * 5 : 0) + (Q.shadow ? 30 : 0); if (kind === 'food' && fresh(S, u.house, n.look)) s -= 12; if (ore) s -= ((Q.ore || (Q.ice ? .4 : 1)) - 1) * 18; if (s < bs) { bs = s; b = n; } } return b && b.id; }
  // How many kinds of food have come in over the last day and a half. A varied table goes further and cheers people up.
  const variety = (S, h) => { const a = S.house[h].ate || {}; let n = 0; for (const k in a) if (S.t - a[k] < CYCLE * 1.5) n++; return n; };

  /* ---- Finding the way ---- */
  // Open country: path.js finds the way over fords and causeways and round crags, trees and a stranger's walls.
  const Way = typeof Path !== 'undefined' ? Path : require('./path.js');
  function field(S, u, x, z) {
    const foes = K.ORDER.map(h => h !== u.house && (u.o.k === 'gather' || u.o.k === 'move' || u.o.k === 'rest' || hostile(S, u.house, h)) && hyp(x - S.house[h].x, z - S.house[h].z) > 27);
    return Way.next(S, u, x, z, foes);
  }
  /* Inside a stronghold: stop to stop for stairs, doors and bridges, but across an open floor straight for the furthest stop in plain sight.
     Everyone keeps a little to their right, and each a little differently, so people coming and going pass each other instead of queueing on one line. */
  const lane = u => .56 + ((u.look * 7) % 5 - 2) * .19, level = n => !n.out && n.room !== 'br' && !/^(s|ws|st)\d/.test(n.room);
  const clutter = {}; function things(S, P, l) { // what stands on a floor besides the walls: the fire, the stores, and whatever has been built
    const H = S.house[P.h], q = clutter[P.h] || (clutter[P.h] = {}); if (q.S !== S || !(S.t - q.t < 2 && S.t >= q.t)) { q.S = S; q.t = S.t; q.l = []; const put = (a, b, r, h = 0) => q.l.push([a, b, r, h]); put(P.fire[0], P.fire[1], .95, P.fire[2]); for (const k of ['food', 'water']) for (const g of P.goods[k]) put(g[0], g[1], .5, g[2] || 0); for (const g of P.goods.racks || []) put(g[0], g[1], g[2]); put(P.bench[0] + Math.sin(P.bench[2]) * .34, P.bench[1] + Math.cos(P.bench[2]) * .34, .55); put(P.goods.wood[0], P.goods.wood[1], .8, P.goods.wood[2] || 0);
      for (const w in H.works) { const s = SITES[P.h][w]; if (!s || ['gate', 'stakes', 'gallery', 'cauldron', 'beacon', 'floors', 'bunks'].includes(w)) continue; const by = s.length > 4 ? hyp(s[0] - s[4], s[1] - s[5]) : Math.min(1.5, 9); put(s[0], s[1], Math.max(.5, Math.min(1.15, by - .35)), s[3] || 0); } }
    return q.l.filter(t => Math.abs(t[3] - l) < .3); }
  const across = (S, P, l, a, b, slack) => K.clear(P, l, a, b, things(S, P, l), slack);
  function leg(S, u, P, v, at, goal) { // set out for a stop
    const n = P.nodes[at]; v.at = at; v.ox = v.oz = 0; v.fx = u.x; v.fz = u.z; if (at === goal || !n.out && !level(n)) return n; const dx = n.x - u.x, dz = n.z - u.z, d = hyp(dx, dz); if (d < 1.2) return n; const nx = P.nodes[P.next[at][goal]], gate = n.out || at === P.gateIn;
    for (const k of [1, .5]) { const s = (gate ? lane(u) + .16 : lane(u) * .8) * k, q = { x: n.x - dz / d * s, z: n.z + dx / d * s }; if (gate || across(S, P, n.l, u, q) && (Math.abs(nx.l - n.l) > .05 || nx.out || across(S, P, n.l, q, nx, .3))) { v.ox = q.x - n.x; v.oz = q.z - n.z; break; } } return n;
  }
  function track(S, u, P, goal) {
    let v = u.nav; if (!v || v.h !== P.h) { v = u.nav = { h: P.h }; leg(S, u, P, v, K.nearest(P, u), goal); }
    let n = P.nodes[v.at], dx = n.x + (v.ox || 0) - u.x, dz = n.z + (v.oz || 0) - u.z, d = hyp(dx, dz); const dl = Math.abs(n.l - u.l); if (dl > .8 && d < 1.1) { v.at = K.nearest(P, u); v.ox = v.oz = 0; return P.nodes[v.at]; } // fell off the route: start again from here
    if (v.wa !== v.at || d < v.wd - .22) { v.wa = v.at; v.wd = d; v.wt = S.t; } else if (S.t - v.wt > 2.2 && d > .3) { v.wa = -1; v.lt = S.t + 3; if ((v.miss = v.last === v.at ? (v.miss || 0) + 1 : 1) > 1) { v.miss = 0; const bad = v.at; v.at = P.nodes.filter(m => m.id !== bad && Math.abs(m.l - u.l) < 1).sort((a, b) => flat(a, u) - flat(b, u))[0]?.id ?? v.at; v.ox = v.oz = 0; v.last = -1; return P.nodes[v.at]; } v.last = v.at; v.ox = v.oz = 0; const h = flat(n, u), k = Math.min(1, .9 / (h || 1)); u.hop = { x: u.x + (n.x - u.x) * k, z: u.z + (n.z - u.z) * k, l: u.l + (n.l - u.l) * k }; } // caught on a door frame: slip past it
    if (v.gate && S.t - S.house[P.h].gate.pass > .2) S.house[P.h].gate.pass = S.t; // held open until they're through
    if (v.at === goal) return d < .9 && dl < 1 ? null : n;
    // A later stop on this floor may already be in plain sight.
    if (S.t >= (v.lt || 0) && dl < .16 && level(n)) { v.lt = S.t + .22; let c = v.at, best = -1; for (let k = 0; k < 8 && c !== goal; k++) { const q = P.next[c][goal], m = P.nodes[q]; if (!level(m) || Math.abs(m.l - n.l) > .05) break; c = q; if (across(S, P, n.l, u, m)) best = c; } if (best >= 0) { n = leg(S, u, P, v, best, goal); dx = n.x + v.ox - u.x; dz = n.z + v.oz - u.z; d = hyp(dx, dz); if (best === goal) return n; } }
    const past = (v.ox || v.oz) && d < 1.3 && (n.x + v.ox - v.fx) * dx + (n.z + v.oz - v.fz) * dz < 0; // level with it already
    if ((d < .42 || past) && dl < .16) { const nx = P.next[v.at][goal], g = S.house[P.h].gate, inward = nx === P.gateIn && v.at === P.gateOut, out = nx === P.gateOut && v.at === P.gateIn;
      if (inward && u.house !== P.h && !g.down && (barred(S, P.h) || !hostile(S, u.house, P.h))) return 'gate'; // anyone may lift the bar from inside, but strangers only walk in if nobody has shut it in time
      if ((inward || out) && u.house === P.h && Sim.drifted && Sim.drifted(S, P.h)) return 'gate';
      v.gate = inward || out ? 1 : 0; if (v.gate) g.pass = S.t; n = leg(S, u, P, v, nx, goal); }
    const to = v.ox || v.oz ? { x: n.x + v.ox, z: n.z + v.oz, l: n.l } : n; if (!level(n) || dl > .16) { v.via = null; return to; }
    // A post or a barrel in the way: a step to one side, then on.
    if (S.t >= (v.vt || 0)) { v.vt = S.t + .25; if (v.via && (flat(u, v.via) < .4 || across(S, P, n.l, u, to, .3))) v.via = null; if (!v.via && flat(u, to) > .9 && !across(S, P, n.l, u, to, .3)) { const ax = to.x - u.x, az = to.z - u.z, w = hyp(ax, az); find: for (const f of [.5, .3, .7]) for (const s of [.45, -.45, .75, -.75, 1.1, -1.1]) { const q = { x: u.x + ax * f - az / w * s, z: u.z + az * f + ax / w * s, l: n.l }; if (across(S, P, n.l, u, q) && across(S, P, n.l, q, to, .3)) { v.via = q; break find; } } } }
    return v.via || to;
  }
  // The gates stand open by day. They're shut at night and while enemies are about, and then opened only for whoever is coming through.
  const barred = (S, h) => { const g = S.house[h].gate; return !!g.shut && !g.down && S.t - g.pass > .7; };
  function watchGate(S, id, h, g, P) {
    if (S.t - (g.fear ?? -99) > 1 && S.units.some(u => !u.down && sworn(u) && hostile(S, u.house, id) && !on(S, u, 'hide') && flat(u, P.gatePos) < 36)) g.fear = S.t;
    const shut = !!h.on && !g.down && !(g.prop > S.t) && (S.e.dark > .55 || S.t - (g.fear ?? -99) < 8); if (shut !== !!g.shut) g.shut = shut;
    if (shut && S.t - g.pass > .2 && S.units.some(u => !u.down && u.house === id && u.nav && u.nav.h === id && hyp(u.vx || 0, u.vz || 0) > .25 && u.plan !== 'hold' && (u.nav.at === P.gateIn || u.nav.at === P.gateOut) && flat(u, P.gatePos) < 5.5)) g.pass = S.t;
  }
  // Room at a shared spot: whoever is there already is worked beside, not walked through.
  const elbow = (S, u, p, d) => { let n = 0; for (const v of S.units) if (v !== u && !v.down && flat(v, p) < 1.05 && Math.abs((v.l || 0) - u.l) < .6) n++; return d + Math.min(1.5, n * .55) + (S.t - (u.work ?? -9) < 1.5 ? .5 : 0); };
  const room = (h, p) => { const P = K.plan(h); return P.nodes[K.nearest(P, p)]; };
  function near2(h, a, b) { if (Math.abs((a.l || 0) - (b.l || 0)) > .16) return false; const p = room(h, a), q = room(h, b); return p === q || K.plan(h).adj[p.id].includes(q.id) && (p.room === q.room || flat(a, b) < 2.4); }
  function go(S, u, x, z, stop, dt, l = 0, run = 0) {
    const T = { x, z, l }, ku = K.at(u), kt = K.at(T); let to = null, near = false;
    const N = u.nav, last = N && N.end && hyp(N.ex - x, N.ez - z) < .4 && flat(u, T) < 5.5 && Math.abs(l - u.l) < .6; if (N && N.end && !last) N.end = 0;
    if (u.nav && !ku) { const P = K.plan(u.nav.h), f = P.nodes[P.foot], g = P.gatePos, dx = f.x - g.x, dz = f.z - g.z, n = hyp(dx, dz), k = ((u.x - g.x) * dx + (u.z - g.z) * dz) / n; if (Math.abs((u.x - g.x) * dz - (u.z - g.z) * dx) / n > 2 || k > n + 2.4) u.nav = null; } // knocked off the path to the gate
    if (last && u.nav) { const d = flat(u, T); if (d < N.end - .25) { N.end = d; N.et = S.t; } if (S.t - N.et > 2.2) { if (d < 2.4) { u.left = 0; return true; } N.end = 0; N.at = K.nearest(K.plan(N.h), u); } to = T; near = true; } // on the last few steps: don't turn back to a waypoint
    else if (ku && ku === kt && Math.abs(l - u.l) < .085 && (flat(u, T) < 2.4 && near2(ku, u, T) || across(S, K.plan(ku), l, u, T, .8))) { to = T; near = true; if (u.nav) { u.nav.at = K.nearest(K.plan(ku), T); u.nav.ox = u.nav.oz = u.nav.gate = 0; } }
    else if (kt && ku !== kt && !ku) { const P = K.plan(kt), f = P.nodes[P.foot], q = P.nodes[P.next[P.foot][P.gateIn]], w = flat(f, q), s = lane(u) + .16, F = { x: f.x - (q.z - f.z) / w * s, z: f.z + (q.x - f.x) / w * s }; if (u.nav && u.nav.h === kt || flat(u, F) < 1.4) to = track(S, u, P, K.nearest(P, T)) || T; else { u.nav = null; to = field(S, u, F.x, F.z); } }
    else if (ku) { const P = K.plan(ku), goal = ku === kt ? K.nearest(P, T) : P.foot; to = track(S, u, P, goal); if (!to) { if (ku === kt) { to = T; near = true; if (u.nav) { u.nav.end = flat(u, T) + .3; u.nav.et = S.t; u.nav.ex = x; u.nav.ez = z; } } else { u.nav = null; to = field(S, u, x, z); near = !!to.near; } } }
    else { if (u.nav && flat(u, K.plan(u.nav.h).gatePos) < 2.6) to = track(S, u, K.plan(u.nav.h), K.plan(u.nav.h).foot); if (!to) { u.nav = null; to = field(S, u, x, z); near = !!to.near; } } // a couple of steps clear of the gate, then out in the open
    if (to === 'gate') return bash(S, u, u.nav.h, dt);
    const dx = to.x - u.x, dz = to.z - u.z, d = hyp(dx, dz), dl = (to.l || 0) - u.l;
    if (near && d <= stop && Math.abs(dl) < 1) return true;
    const c = carrying(S, u), e = S.e, wade = u.l < .5 && L.y(u.x, u.z) < L.WL, tough = u.trait === 'pathfinder' || !!gearOf(u, 'c').snow, roof = u.l > 1 || ku && !near;
    const sw = stat(u, 'swift'), fast = run || u.o.run || u.hurt > 0 || on(S, u, 'haste');
    let v = (fast ? 2.8 + sw * .37 : 1.55 + sw * .14) * cond(u) * (c && u.trait !== 'runner' ? .85 : 1) * (on(S, u, 'haste') ? 1.4 : 1) * (on(S, u, 'slow') ? .6 : 1) * (wade ? .6 : 1) * (u.pack ? .94 : 1) * (!ku && (u.o.k === 'rest' || u.pack && u.pack.go) && done(S, u.house, 'beacon') ? 1.25 : 1);
    if (!tough && !roof) v *= (1 - .2 * S.snow) * (u.house === 'boreas' ? 1 : 1 - .25 * e.storm); if (roof) v = Math.min(v, u.l > 1.5 ? 3.1 : 4.2); // nobody sprints on a gangway
   
    if (near && d < 1) v *= Math.max(.35, d);
    u.left = near ? d : 9; u.grade = Math.abs(dl) > .1 ? clamp(dl / Math.max(d, .3), -1, 1) : 0; u.tl = to.l || 0; stride(S, u, dx, dz, v, dt, ku ? 2 : run || d < 1.4 ? 1 : 0); return false;
  }
  /* Nobody starts, stops or turns on a coin. Speed builds over a second or so, a sharp turn is taken slowly, and the line bends instead of breaking. tight: 1 close to something or running, 2 indoors. */
  function stride(S, u, dx, dz, v, dt, tight) {
    const a = Math.atan2(dz, dx); if (!(S.t - (u.ht ?? -9) < .3)) { u.hd = u.at ?? u.hd ?? a; u.sp = 0; } u.ht = S.t; let off = Math.atan2(Math.sin(a - u.hd), Math.cos(a - u.hd)); const max = (tight ? 7.5 : 5.4 - Math.min(1.6, u.sp * .4)) * dt; u.hd += clamp(off, -max, max); off = Math.abs(off);
    const want = v * (1 - (tight === 2 ? .45 : .6) * Math.min(1, Math.max(0, off - .25) / 1.5)); u.sp += clamp(want - u.sp, -(tight ? 9 : 4.5) * dt, (v > 3 ? 6 : tight ? 3.6 : 2.6) * dt); u.vx = Math.cos(u.hd) * u.sp; u.vz = Math.sin(u.hd) * u.sp;
  }
  // A shut gate has to be broken down by blows.
  function bash(S, u, h, dt) {
    const H = S.house[h], P = K.plan(h); if (u.house === h && Sim.drifted && Sim.drifted(S, h)) { if (!['dig', 'rest', 'idle'].includes(u.o.k)) u.back = { ...u.o }; u.o = { k: 'dig' }; u.ch = 0; return false; } if (!hostile(S, u.house, h)) { tell(S, u.house, barred(S, h) ? `The gate of ${P.name} is closed to you` : `You\u2019d need their leave to walk into ${P.name}`, P.gatePos, ''); guard(u); return false; } face(u, P.gatePos); if (u.cd > 0) return false; u.cd = 1.05; u.swing = .35;
    H.gate.hp -= (2 + stat(u, 'might') * .8) * cond(u) * (gearOf(u, 'w').tool ? 1 : .4) * (gearOf(u, 'w').gate || 1) * (H.works.gate >= 1 ? .5 : 1); fx(S, 'bash', P.gatePos, h); S.brain[h].grudge[u.house] = S.t; xp(S, u, .6);
    if (H.gate.hp <= 0) { H.gate.hp = 0; H.gate.down = true; fx(S, 'burst', P.gatePos, h, { dx: P.gatePos.x - u.x, dz: P.gatePos.z - u.z }); shout(S, `The gate of ${P.name} is down`, P.gatePos, me => h === me ? 'alert' : u.house === me ? 'good' : ''); } return false;
  }

  /* ---- Fighting ---- */
  // Somebody whose nerve has gone keeps away from whoever did it, whatever they were told.
  function cower(S, u, dt) { const b = get(S, u.awe); if (!b || b.down) { u.b.cow = 0; return false; } const a = Math.atan2(u.z - b.z, u.x - b.x), h = S.house[u.house], far = flat(u, b) > 13; if (far) { u.vx = u.vz = 0; u.at = Math.atan2(b.z - u.z, b.x - u.x); return true; } const p = K.at(u) ? h : bank({ x: u.x + Math.cos(a) * 9, z: u.z + Math.sin(a) * 9 }); go(S, u, p.x, p.z, 1, dt, 0, 1); return true; }
  function strike(S, u, t, dt) {
    if (on(S, u, 'cow') && cower(S, u, dt)) return;
    const d = D(u, t), b = Math.atan2(t.z - u.z, t.x - u.x), h = K.at(u), kt = K.at(t), wall = h && !near2(h, u, t) || !h && kt && barred(S, kt), w = gearOf(u, 'w');
    if (isBow(u) && d > 2.6 && !bears(S, u) && !fights(S, u)) { const hunter = u.trait === 'hunter', range = (hunter ? 28 : 20) * Math.max(.55, S.e.see) * (h === u.house && done(S, h, 'gallery') ? 1.33 : 1); if (d > range || wall && !(u.l > 2.2)) { go(S, u, t.x, t.z, 1, dt, t.l, 1); return; } u.at = b; u.aim = S.t; if (u.cd <= 0) { u.cd = (hunter ? 2.3 : 3.2) / (gearOf(u, 'c').quick || 1); if (on(S, u, 'volley')) u.cd = .32; u.swing = .35; loose(S, u, t); } return; }
    const reach = 1.7 + (w.reach || 0), rage = on(S, u, 'wrath'), flatFloor = !h && !kt; war(S, u, t, d);
    if (flatFloor && d > 2.5 && d < (rage ? 6 : 4.8) && !bears(S, u) && u.hp > u.max * .3 && S.t > (u.leapt || 0) && Math.random() < dt * (rage ? 3 : 1.1) * (.4 + stat(u, 'swift') * .1)) { u.leapt = S.t + (rage ? 4 : 11); return begin(S, u, t, 'leap'); }
    if (d > reach || wall) { go(S, u, t.x, t.z, reach - .5, dt, t.l, 1); return; } u.at = b;
    if ((u.wr || 0) >= 1 && u.cd < .4) { u.wr = 0; u.b = { ...u.b, wrath: S.t + 9 }; u.combo = 0; u.mv = { k: 'roar', t: 0, id: t.id }; fx(S, 'roar', u, u.house); for (const v of S.units) if (v !== u && !v.down && hostile(S, u.house, v.house) && D(u, v) < 3.2) shoveOff(v, u, 1.5); return; }
    if (u.cd > 0) { if (flatFloor || h && u.l < .3 && t.l < .3) { const want = reach * .5 + .85, s = ((u.look + (S.t / 2.6 | 0)) % 2 ? 1 : -1) * .75, c = clamp((d - want) * 2.2, -1.5, 1.7); u.vx = Math.cos(b) * c - Math.sin(b) * s; u.vz = Math.sin(b) * c + Math.cos(b) * s; u.left = .6; } return; }
    { const m = t.mv, M = m && MOVES[m.k]; if (m && !M.react && m.id === u.id && m.t < M.h && !m.seen && u.trait !== 'breaker') { m.seen = 1; if (Math.random() < .72) { u.cd = M.h - m.t + .04; return; } } } // a swing is coming: meet it before giving one back
    const n = u.combo = (u.combo || 0) + 1, foes = S.units.filter(v => !v.down && hostile(S, u.house, v.house) && D(u, v) < 2.7).length, x = Math.random();
    begin(S, u, t, foes > 1 && !fights(S, u) && x < .45 && flatFloor ? 'spin' : n >= 3 && x < .75 || x < .16 ? 'heavy' : !stumpy(u) && x < .28 && !bears(S, u) ? 'kick' : 'cut');
  }
  /* ---- Duels ----
     Every blow is a commitment: a wind-up, a step in, the moment it lands, and the breath after. Whoever is being swung at may
     turn it aside, slip it, or be caught. Blows given and taken build wrath; at the brim a fighter roars and is twice the danger. */
  const MOVES = { // d length and h moment of impact in seconds, m strength, in the step forward (m/s), push how hard it throws
    cut: { d: .62, h: .25, m: .98, in: 2.0, push: .7 }, heavy: { d: .98, h: .46, m: 2.0, in: 2.7, push: 2.1 }, kick: { d: .66, h: .27, m: .34, in: 1.9, push: 3.6 }, spin: { d: 1.02, h: .5, m: 1.3, in: 1.3, push: 2.2, wide: 2.5 },
    leap: { d: 1.12, h: .60, m: 2.4, in: 9, push: 3.0, wide: 2.0, near: 1 }, parry: { d: .46, react: 1 }, dodge: { d: .56, react: 1 }, stagger: { d: .62, react: 1 }, roar: { d: 1.15, react: 1 } };
  const stumpy = u => u.lost && (u.lost.shinL || u.lost.shinR), mass = 84;
  const shoveOff = (v, from, dv) => { if (v.trait === 'colossus') return; const a = Math.atan2(v.z - from.z, v.x - from.x); v.kx = (v.kx || 0) + Math.cos(a) * dv * mass; v.kz = (v.kz || 0) + Math.sin(a) * dv * mass; };
  // A war cry on the way in: one voice at a time from each house.
  function war(S, u, t, d) { if (t.beast || d < 3.4 || d > 16 || S.t < (u.cried || 0) || u.hp < u.max * .3) return; const H = S.house[u.house]; if (S.t < (H.cried || 0)) return; u.cried = S.t + 45; H.cried = S.t + 2.4; fx(S, 'cry', u, u.house, { many: S.units.filter(v => v.house === u.house && !v.down && D(u, v) < 9).length }); }
  function begin(S, u, t, k) {
    const M = MOVES[k], d = flat(u, t), a = Math.atan2(t.z - u.z, t.x - u.x), stand = k === 'leap' ? 1.5 : k === 'kick' ? 1.05 : 1.28 + (gearOf(u, 'w').reach || 0) * .7; u.at = a; u.mv = { k, t: 0, id: t.id, n: Math.random() * 997 | 0, go: clamp((d - stand) / M.h, 0, M.in) }; fx(S, 'swing', u, k);
    if (u.mv.go > .4) { u.kx = (u.kx || 0) + Math.cos(a) * u.mv.go * mass * .8; u.kz = (u.kz || 0) + Math.sin(a) * u.mv.go * mass * .8; }
    u.mv.r = answer(S, t, u, k);
  }
  // What the one being swung at manages to do about it.
  function answer(S, v, by, k) {
    if (v.beast) return null;
    const vm = v.mv && MOVES[v.mv.k]; if (v.down || vm && v.mv.k !== 'parry' && !(!vm.react && v.mv.t < vm.h * .45) || v.st === 'captive' || isBow(v) && Math.random() < .6) return null; if (v.at != null) { const f = Math.atan2(by.z - v.z, by.x - v.x) - v.at; if (Math.cos(f) < .1) return null; }
    const tired = v.hp < v.max * .25 ? .12 : 0, edge = stat(v, 'craft') * .012 - stat(by, 'craft') * .008 + (on(S, v, 'wrath') ? .1 : 0) - (on(S, by, 'wrath') ? .14 : 0) - tired; let parry = .36 + edge + (shielded(v) ? .18 : 0) + (v.trait === 'wall' ? .08 : 0) + (on(S, v, 'guard') ? .2 : 0), dodge = .10 + stat(v, 'swift') * .020 + edge * .5;
    if (!gearOf(v, 'w').tool && !shielded(v)) parry *= .3; if (k === 'heavy') parry -= .08; if (k === 'leap') { parry -= .1; dodge += .12; } if (k === 'kick') { parry *= .5; } if (k === 'spin') dodge -= .06; if (K.at(v) || stumpy(v)) dodge = 0; const x = Math.random();
    return x < clamp(parry, .02, .58) ? 'parry' : x < clamp(parry, .02, .58) + clamp(dodge, 0, .32) ? 'dodge' : null;
  }
  const pace = (S, u) => (on(S, u, 'wrath') ? 1.28 : 1) * (.9 + stat(u, 'swift') * .018) * (gearOf(u, 'w').tool === 'maul' ? .84 : 1) * (on(S, u, 'slow') ? .75 : 1);
  function perform(S, u, dt) {
    const m = u.mv, M = MOVES[m.k], t = get(S, m.id), was = m.t; m.t += dt * (M.react ? 1 : pace(S, u)); u.hurt = Math.max(u.hurt, .3); if (t && m.k !== 'stagger') u.at = Math.atan2(t.z - u.z, t.x - u.x);
    if (!M.react) {
      if (t && m.t < M.h) { const a = u.at, d = flat(u, t), want = m.k === 'kick' ? 1.0 : m.k === 'leap' ? 1.45 : !u.gear.w ? .85 : u.gear.w === 'knife' ? .92 : 1.12 + Math.min(.46, (gearOf(u, 'w').reach || 0) * .6), go = d > want ? Math.max(m.go || 0, Math.min(3.2, (d - want) / Math.max(.05, M.h - m.t))) : 0; if (!go && m.go > 3 && !m.br) { m.br = 1; u.brake = .15; } u.vx = Math.cos(a) * go; u.vz = Math.sin(a) * go; u.left = Math.max(.3, d - 1);
        if (m.r && !m.set && M.h - m.t < (m.r === 'parry' ? .17 : .24)) { m.set = 1; if (!t.down && (!t.mv || t.mv.k === 'parry' || !MOVES[t.mv.k].react && t.mv.t < MOVES[t.mv.k].h * .7)) { t.mv = { k: m.r, t: 0, id: u.id, n: m.n }; if (m.r === 'dodge') { const s = (m.n % 2 ? 1 : -1) * .9, b = a + s; t.kx = (t.kx || 0) + Math.cos(b) * mass * 2.7; t.kz = (t.kz || 0) + Math.sin(b) * mass * 2.7; } } else m.r = null; } }
      if (was < M.h && m.t >= M.h) { u.brake = m.k === 'leap' ? .1 : .35; land(S, u, t, m, M); }
    } else if (m.k === 'dodge' && m.t < .3 && t) { const b = Math.atan2(u.z - t.z, u.x - t.x) + (m.n % 2 ? .9 : -.9); u.vx = Math.cos(b) * 2.4; u.vz = Math.sin(b) * 2.4; u.left = 1; }
    if (m.t >= M.d) { u.mv = null; if (!M.react) { const more = u.combo < 3 || on(S, u, 'wrath') && u.combo < 6; if (!more) u.combo = 0; u.cd = more ? .05 : .55 + Math.random() * .35; } else if (m.k === 'parry' || m.k === 'dodge') { u.cd = Math.min(u.cd, .02); u.combo = 1; } }
  }
  function land(S, u, t, m, M) {
    const w = gearOf(u, 'w'), reach = 1.95 + (w.reach || 0) + (m.k === 'leap' ? .5 : 0), mates = S.units.filter(v => v !== u && v.house === u.house && !v.down); let dmg = (2 + stat(u, 'might') * .78) * rnd(.85, 1.15) * cond(u) * M.m * (w.tool ? 1 : .6);
    if (u.trait === 'duelist' && !mates.some(v => D(u, v) < 7)) dmg *= 1.35; if (mates.some(v => v.trait === 'captain' && D(u, v) < 10)) dmg *= 1.15; if (on(S, u, 'might')) dmg *= u.trait === 'duelist' ? 2 : 1.35; if (on(S, u, 'wrath')) dmg *= 1.3; if (u.sav && t && t.hp < t.max * .5) dmg *= 1.2; if (u.trait === 'berserker') dmg *= 1 + .6 * (1 - Math.max(0, u.hp) / u.max); if (u.trait === 'shade' && t && !(t.o.id === u.id || t.mv && t.mv.id === u.id && t.mv.k !== 'stagger')) dmg *= 1.6; if (S.units.some(v => v.trait === 'dread' && !v.down && sworn(v) && D(u, v) < 7 && hostile(S, u.house, v.house))) dmg *= .8;
    if (bears(S, u) && u.trait !== 'banner') dmg *= .7; if (!S.bothAI && !human(S, u.house)) dmg *= fights(S, u) ? Math.max(1.06, MODES[S.mode].dmg) : MODES[S.mode].dmg; if (u.trust < 30) dmg *= .85; if (m.k === 'leap') fx(S, 'quake', u, 1);
    const them = t && !t.down ? [t] : []; if (M.wide) for (const v of S.units) if (v !== t && !v.down && against(S, u, v) && D(u, v) < M.wide) them.push(v); if (!them.length) fx(S, 'miss', u);
    for (const v of them) {
      const b = Math.atan2(v.z - u.z, v.x - u.x), did = v === t ? m.r : null; if (v.beast) { if (D(u, v) < reach + .5) Sim.wild.hit(S, v, dmg, u, b, m.k); else fx(S, 'miss', v); continue; } if (!against(S, u, v)) continue; if (D(u, v) > reach && !(M.wide && v !== t) || did === 'dodge') { fx(S, 'miss', v); if (did) v.wr = Math.min(1, (v.wr || 0) + .06); continue; }
      if (did === 'parry') { const hard = m.k === 'heavy' || m.k === 'leap' || m.k === 'spin'; fx(S, 'parry', { x: (u.x + v.x) / 2, z: (u.z + v.z) / 2, l: v.l }, hard ? 2 : 1, { dir: b, id: v.id, by: u.id, wood: shielded(v) || !gearOf(v, 'w').tool ? 1 : 0 }); shoveOff(v, u, hard ? 2.4 : .8); shoveOff(u, v, .7); v.wr = Math.min(1, (v.wr || 0) + .09); xp(S, v, 1); if (hard) hurt(S, v, dmg * .22, u, b, { k: 'graze', push: .3 }); else if (Math.random() < .3 && u.mv) { u.mv = { k: 'stagger', t: .15, id: v.id, n: m.n }; u.combo = 0; } continue; }
      if (w.chill) v.heat = Math.max(0, v.heat - w.chill); hurt(S, v, v === t ? dmg : dmg * .7, u, b, { k: m.k, push: M.push }); if (u.trait === 'breaker' && v === t && m.k !== 'kick') { const o = near(S, v, 3.4, q => q.house === v.house && !q.down); if (o) hurt(S, o, dmg * .4, u, b); }
    }
  }
  function hurt(S, t, dmg, by, dir, o = {}) {
    if (t.trait === 'wall') dmg *= .7; if (on(S, t, 'guard')) dmg *= .5; if (on(S, t, 'line')) dmg *= .70; if (t.mv && t.mv.k === 'roar') dmg *= .5; dmg *= 1 - armour(t); t.hp -= dmg; t.hurt = 2.5; const J = (26 + (by.might || 4) * 9) * (o.push || 1); // blow in newton-seconds
    if (t.trait !== 'colossus') { t.kx = (t.kx || 0) + Math.cos(dir) * J; t.kz = (t.kz || 0) + Math.sin(dir) * J; } fx(S, 'hit', t, Math.round(dmg), { dir, ar: armour(t), how: o.k, id: t.id, by: by.id, bare: o.k && !gearOf(by, 'w').tool ? 1 : 0, fang: by.beast ? 1 : 0 }); xp(S, by, dmg * .22); if (!by.beast) S.brain[t.house].grudge[by.house] = S.t;
    if (o.k && o.k !== 'graze') { by.wr = Math.min(1, (by.wr || 0) + .035 + dmg * .004); t.wr = Math.min(1, (t.wr || 0) + .05 + dmg * .005); }
    if (t.hp <= 0 && on(S, t, 'stand')) t.hp = 1; if (t.hp <= 0) return fall(S, t, by, dir, J, o); if (o.k === 'cut' && !on(S, t, 'wrath')) { t.cd = Math.max(t.cd, .26); if (t.mv && !MOVES[t.mv.k].react && t.mv.t < MOVES[t.mv.k].h * .5) t.mv = null; } if (['heavy', 'leap', 'spin', 'kick'].includes(o.k) && !(t.mv && t.mv.k === 'roar') && !on(S, t, 'wrath')) { t.mv = { k: 'stagger', t: 0, id: by.id, n: Math.random() * 99 | 0 }; t.combo = 0; }
  }
  // Steel takes a price. A finishing blow with an edge may cost a hand, an arm, a leg, or everything.
  const PART = { foreR: 'right hand', foreL: 'left hand', armL: 'left arm', shinL: 'left leg', shinR: 'right leg', head: 'head' };
  function maim(S, t, by, o) {
    if (o.part !== undefined) return o.part;
    if (S.gore === 0 || S.gore === 1 || !by || by.ghost || !MOVES[o.k] || o.k === 'kick') return null; const w = by.gear && by.gear.w, tool = gearOf(by, 'w').tool, edge = { sword: 1.15, axe: 1.15, spear: w === 'glaive' ? 1 : .3 }[tool] || 0, rage = on(S, by, 'wrath');
    if (Math.random() > (({ cut: .12, heavy: .30, spin: .28, leap: .40 }[o.k] || 0) + (rage ? .15 : 0)) * edge * (1 - armour(t))) return null; const l = t.lost || {}, n = Object.keys(l).length;
    if (count(S, t.house) > 2 && S.units.filter(v => v.house === t.house && sworn(v)).length > 2 && Math.random() < .10 + n * .14 + (rage ? .08 : 0)) return 'head'; if (n > 1) return null;
    const q = ['foreR', 'foreL', 'foreL', 'armL', 'shinL', 'shinR'].filter(k => !l[k] && !(k === 'armL' && l.foreL) && !(k === 'foreL' && l.armL) && !(k[0] === 's' && (l.shinL || l.shinR)) && !(/L$/.test(k) && k !== 'shinL' && l.foreR) && !(k === 'foreR' && (l.foreL || l.armL))); return q.length ? q[Math.random() * q.length | 0] : null;
  }
  function fall(S, t, by, dir = rnd(0, 6), J = 12, o = {}) {
    let part = maim(S, t, by, o); if (fights(S, t)) { if (part === 'head') part = null; S.duel.st = 'over'; S.duel.t = 0; S.duel.lose = t.id; S.duel.win = t.id === S.duel.a ? S.duel.b : S.duel.a; } const far = o.k ? clamp(J / 90, .8, 3.2) : 1; if (by) t.hitk = { by: by.beast ? by.name : by.name ? first(by) : null, t: S.t, beast: by.beast ? 1 : 0, duel: fights(S, t) ? 1 : 0 }; t.hp = 0; t.mv = null; if (t.cl) { t.cl = null; t.l = 0; } t.combo = 0; t.wr = 0; t.down = DOWN * (gearOf(t, 'c').grit ? .5 : 1); t.pack = null; t.o = { k: 'idle' }; t.back = null; t.ch = 0; t.vx = t.vz = 0; t.push = { x: Math.cos(dir) * J * 1.7, z: Math.sin(dir) * J * 1.7, y: o.k ? 30 + 55 * far : 18 };
    const c = carrying(S, t); if (c) { const s = S.house[c].std; s.st = 'ground'; s.by = null; s.x = t.x; s.z = t.z; s.l = t.l; shout(S, `The ${HOUSES[c].name} standard is on the ground`, t, 'alert'); }
    each(S, me => { if (t.house === me) S.tally.fallen++; }); if (by && !by.ghost) { by.ko++; xp(S, by, 14); by.wr = Math.min(1, (by.wr || 0) + .3); by.cd = Math.max(by.cd, .5); }
    const news = text => each(S, me => { if (S.bothAI || t.house === me || by && by.house === me) say(S, text, t, t.house === me ? 'bad' : 'good'); }); if (part) t.cut = { p: part, t: S.t, dir };
    if (part === 'head') { news(`${first(t)} is dead. ${first(by)} struck the blow`); fx(S, 'fall', t, 2, { by: by.id, dir, part, id: t.id, p: { ...t.push } }); return perish(S, t, by); }
    if (part) { (t.lost = t.lost || {})[part] = 1; t.lostAt = S.t; (t.scars = t.scars || []).push({ p: PART[part], by: first(by), n: S.e.n }); each(S, () => (S.maimed = S.maimed || []).push({ id: t.id, by: by.id, p: part, t: S.t })); t.down += 6; news(`${first(by)} takes ${first(t)}\u2019s ${PART[part]}`); }
    else if (!o.hush) news(by && by.beast ? `${first(t)} goes down under ${by.name}` : by ? `${first(by)} knocks ${first(t)} down` : `${first(t)} collapses`); if (Sim.wild && by && !by.beast) Sim.wild.mark(S, t); fx(S, 'fall', t, by && o.k ? 1 : 0, { by: by && by.id, dir, part, id: t.id, p: { ...t.push } });
  }
  // The dead leave the count but not the valley: a body, and later a cairn.
  function perish(S, t, by) {
    const h = t.house; S.units = S.units.filter(v => v !== t); (S.dead = S.dead || []).push(t); t.dead = S.t; t.down = 1e9; t.by = by && by.id; if (t.inv && by && !by.ghost) { for (const i of t.inv) if (ITEMS[i].slot !== 'k') stash(S, by.house, i); t.inv = []; } for (const v of S.units) { if (v.o.id === t.id) v.o = { k: 'idle' }; if (v.back && v.back.id === t.id) v.back = null; if (v.house === h && sworn(v)) trust(S, v, -3); if (v.house === h) v.wr = Math.min(1, (v.wr || 0) + .35); }
    if (by && S.rel[h] && by.house !== h) S.rel[h][by.house] = clamp(S.rel[h][by.house] - 22, -100, 100); each(S, () => { if (S.saga && S.saga.talk && (S.saga.talk.a === t.id || S.saga.talk.b === t.id)) S.saga.talk = null; (S.gone = S.gone || []).push({ id: t.id, n: first(t), h, by: by ? first(by) : null, k: by && by.house, w: gearOf(t, 'w').n || 'cup' }); });
  }
  // Iron for a hand, ash wood for a leg.
  function refit(S, u) { const l = u.lost, H = S.house[u.house]; if (!l) return; for (const k in l) if (l[k] === 1) { if (k[0] === 's') { l[k] = 2; tell(S, u.house, `${first(u)} is up again, on a leg of ash wood`, u, 'good'); } else if (k === 'armL') l[k] = 2; else if (S.t - u.lostAt > (human(S, u.house) ? 260 : 50) && H.iron >= 1 && u.hp > u.max * .5) { H.iron--; l[k] = 2; fx(S, 'gear', u); tell(S, u.house, `${first(u)} has an iron hand, and can grip with it`, u, 'good'); } } }
  /* Abilities. One each, on a timer. */
  function ability(S, u) {
    if (u.down || !sworn(u) || S.t < u.ready || needs(u)) return false; const no = t => { tell(S, u.house, t, u, 'hint'); return false; }, T = TRAITS[u.trait], pals = r => S.units.filter(v => v.house === u.house && !v.down && D(u, v) < r), foes = r => S.units.filter(v => !v.down && hostile(S, u.house, v.house) && D(u, v) < r), set = (v, k, s) => { v.b = { ...v.b, [k]: S.t + s }; };
    switch (u.trait) {
      case 'forager': { const k = shortest(S, u.house, null); give(S, u.house, k, 12); fx(S, 'drop', u, k, { house: u.house }); break; }
      case 'wall': pals(6).forEach(v => set(v, 'guard', 9)); break; case 'runner': pals(8).forEach(v => set(v, 'haste', 10)); break;
      case 'duelist': { set(u, 'might', 7); const f = nearFoe(S, u, 14); if (f) { f.o = { k: 'attack', id: u.id }; order(S, u, { k: 'attack', id: f.id }); } break; }
      case 'mender': S.units.filter(v => v.house === u.house && D(u, v) < 9).forEach(v => { if (v.down) { v.down = 0; v.hp = v.max * .35; guard(v); } else v.hp = Math.min(v.max, v.hp + 45); fx(S, 'up', v); }); break;
      case 'firekeeper': S.camps.push({ x: u.x + 1.2, z: u.z + .4, t: 300, h: u.house }); break;
      case 'breaker': foes(4.2).forEach(v => hurt(S, v, 16, u, Math.atan2(v.z - u.z, v.x - u.x))); S.units.forEach(v => { if (!v.down && v.house !== u.house && D(u, v) < 4.2 && hostile(S, u.house, v.house)) { const a = Math.atan2(v.z - u.z, v.x - u.x); v.kx += Math.cos(a) * 330; v.kz += Math.sin(a) * 330; } }); break;
      case 'banner': pals(11).forEach(v => set(v, 'might', 9)); break; case 'iceblood': foes(7.5).forEach(v => { set(v, 'slow', 7); v.heat = Math.max(0, v.heat - 35); }); break;
      case 'captain': pals(11).forEach(v => { set(v, 'haste', 7); set(v, 'might', 7); }); break; case 'hunter': set(u, 'volley', 1.7); u.cd = 0; break; case 'pathfinder': set(u, 'hide', 12); set(u, 'haste', 12); break;
      case 'berserker': set(u, 'stand', 8); u.hp = Math.max(u.hp, 1); u.wr = 1; break;
      case 'shade': { const f = nearFoe(S, u, 18), ku = K.at(u); if (!f || K.at(f) !== ku || Math.abs(f.l - u.l) > .6) return no('Nobody near enough to reach'); const a = f.at != null ? f.at + Math.PI : Math.atan2(f.z - u.z, f.x - u.x), at = r => ({ x: f.x + Math.cos(a) * r, z: f.z + Math.sin(a) * r }); let p = at(1.15); if (ku || !Way.fits(p.x, p.z)) p = at(.95); fx(S, 'shade', u, 0); u.x = p.x; u.z = p.z; u.l = f.l; u.hop = { x: p.x, z: p.z, l: f.l }; u.nav = null; fx(S, 'shade', u, 1); u.at = Math.atan2(f.z - u.z, f.x - u.x); u.o = { k: 'attack', id: f.id }; u.mv = { k: 'cut', t: .1, id: f.id, n: u.look, go: 0 }; hurt(S, f, 26 + stat(u, 'might') * 2, u, u.at, { k: 'heavy', push: 1 }); break; }
      case 'colossus': { const f = nearFoe(S, u, 4); if (!f || f.beast) return no('Nobody within arm\u2019s reach'); const a = Math.atan2(f.z - u.z, f.x - u.x); u.at = a; u.mv = { k: 'heavy', t: .2, id: f.id, n: 3, go: 0 }; hurt(S, f, 30, u, a, { k: 'kick', push: 1 }); f.kx = (f.kx || 0) + Math.cos(a) * 760; f.kz = (f.kz || 0) + Math.sin(a) * 760; if (f.down && f.push) { f.push.x += Math.cos(a) * 420; f.push.z += Math.sin(a) * 420; f.push.y = 260; } fx(S, 'quake', f, 1); break; }
      case 'wolfkin': { const f = nearFoe(S, u, 48); if (!f || !Sim.wild || !S.wild) return no('There\u2019s nobody here to set them on'); if (!Sim.wild.call(S, u, f)) return no('The wolves are busy'); break; }
      case 'smith': { const H = S.house[u.house], w = Object.keys(H.works).find(k => H.works[k] < 1); if (w) { H.works[w] = Math.min(.999, H.works[w] + .34); fx(S, 'gear', H); break; } const c = S.units.find(v => v.house === u.house && v.o.k === 'craft'); if (c) { c.o.p = Math.min(.98, (c.o.p || 0) + .6); fx(S, 'gear', c); break; } return no('Nothing is being built or made just now'); }
      case 'dread': foes(9).forEach(v => { set(v, 'cow', 7); v.awe = u.id; v.mv = null; v.combo = 0; if (!v.beast && Math.random() < .5) fx(S, 'yell', v, 1, { id: v.id }); }); break;
    }
    u.ready = S.t + T[4]; fx(S, 'cast', u, u.trait); tell(S, u.house, `${first(u)}: ${T[2]}`, u, 'good'); return true;
  }
  // An arrow: 25 g, 46 m/s off the string. Gravity, quadratic drag and wind act on it; the archer leads the target and allows for drop.
  const V0 = 46, DRAG = .0032;
  function loose(S, u, t) {
    const y0 = L.y(u.x, u.z) + u.l + 1.45; let T = D(u, t) / V0, ax = t.x, az = t.z;
    for (let i = 0; i < 3; i++) { ax = t.x + t.vx * T * .8; az = t.z + t.vz * T * .8; T = hyp(ax - u.x, az - u.z) / V0 * (1 + DRAG * 8); }
    const d = hyp(ax - u.x, az - u.z), dy = L.y(ax, az) + t.l + 1.15 - y0, err = .009 + .014 * S.e.storm, yaw = Math.atan2(az - u.z, ax - u.x) + rnd(-err, err) * (u.marks && u.marks.some(m => m.k === 'eye') ? 1.7 : 1), g = 9.81, k = V0 * V0;
    const pitch = Math.atan2(k - Math.sqrt(Math.max(0, k * k - g * (g * d * d + 2 * dy * k))), g * d) + rnd(-err, err) * .6;
    S.arrows.push({ id: S.an = (S.an || 0) + 1, x: u.x, y: y0, z: u.z, vx: Math.cos(yaw) * Math.cos(pitch) * V0, vy: Math.sin(pitch) * V0, vz: Math.sin(yaw) * Math.cos(pitch) * V0, by: u.id, h: u.house, m: stat(u, 'might') * (u.gear && done(S, u.house, 'fletcher') ? 1.25 : 1) * (u.gear && K.at(u) === u.house && done(S, u.house, 'gallery') ? 1.2 : 1), t: 0, stuck: 0 }); fx(S, 'loose', u);
  }
  function fly(S, dt) {
    const wx = Math.cos(S.wx.dir) * S.e.wind, wz = Math.sin(S.wx.dir) * S.e.wind;
    for (const a of S.arrows) {
      a.t += dt; if (a.stuck) continue; const by = get(S, a.by) || { id: a.by, house: a.h, might: a.m, x: a.x, z: a.z, name: 'The watchtower', ghost: 1 }, steps = 6, h = dt / steps;
      for (let i = 0; i < steps && !a.stuck; i++) {
        const rx = a.vx - wx, ry = a.vy, rz = a.vz - wz, v = hyp(rx, ry, rz) * (a.sp ? DRAG * .4 : DRAG); a.vx -= rx * v * h; a.vy -= (ry * v + 9.81) * h; a.vz -= rz * v * h; a.x += a.vx * h; a.y += a.vy * h; a.z += a.vz * h;
        const g = L.y(a.x, a.z); if (a.y < g) { a.y = g; a.stuck = 1; break; } if (S.solid && a.t > .04 && S.solid(a, h)) { a.stuck = 1; break; }
        if (S.block && a.t > .04) for (const b of S.block(a.x, a.z)) if (hyp(b.x - a.x, b.z - a.z) < b.r && a.y < g + 5) { a.stuck = 1; break; }
        if (Sim.wild && Sim.wild.pierce(S, a, g)) { a.t = 99; a.stuck = 1; break; } if (a.sp) continue;
        const t = S.units.find(t => !t.down && t.id !== a.by && hostile(S, a.h, t.house) && hyp(t.x - a.x, t.z - a.z) < .42 && a.y > g + t.l - .1 && a.y < g + t.l + 1.85);
        if (t && t.o.k === 'crew' && t.haul_ > S.t - 1 && Math.random() < .55) { a.stuck = 1; break; } /* the roof over a ram takes most of them */ if (t) { const E = .5 * .025 * (a.vx ** 2 + a.vy ** 2 + a.vz ** 2); hurt(S, t, (5 + a.m * .75) * E / 24, by, Math.atan2(a.vz, a.vx)); a.t = 99; a.stuck = 1; } // damage follows the energy left in the arrow
      }
    }
    S.arrows = S.arrows.filter(a => a.t < 14);
  }
  /* ---- Captives and oaths ----
     Someone bound in battle is a captive: collared, unarmed, set to work. They become a fighter of the house only if they choose to swear. */
  function join(S, t, house, st, tr) { t.house = house; t.st = t.born === house ? 'sworn' : st; t.trust = tr; t.o = { k: 'rest' }; t.back = null; t.pack = null; t.b = {}; }
  function bind(S, by, t) {
    const from = t.house, home = t.born === by.house; for (const s of WORN) if (t.gear[s] && !home) { if (!['staff', 'torch'].includes(t.gear[s])) stash(S, by.house, t.gear[s]); t.gear[s] = null; } if (t.inv && !home) { for (const i of t.inv) if (ITEMS[i].slot !== 'k') stash(S, by.house, i); t.inv = t.inv.filter(i => ITEMS[i].slot === 'k'); t.due = t.haul = null; } join(S, t, by.house, 'captive', home ? 70 : 12); t.taken = S.t; t.down = 0; t.hp = t.max * .45; t.gx = by.x; t.gz = by.z; t.gl = by.l;
    for (const k of ['food', 'water', 'heat']) t[k] = Math.max(t[k], 40); each(S, me => { if (by.house === me) S.tally.bound++; else if (from === me) S.tally.lost++; }); xp(S, by, 20); if (!home) renown(S, by.house, 3);
    shout(S, home ? `${first(t)} is freed and back with ${HOUSES[t.house].name}` : `${first(t)} is taken captive by ${HOUSES[t.house].name}`, t, me => by.house === me ? 'good' : from === me ? 'bad' : ''); fx(S, 'bind', t, by.house);
  }
  function oath(S, u) { if (sworn(u) || u.trust < 55) return false; if (Math.random() * 100 > u.trust + 10) { trust(S, u, -12); return false; } u.st = 'sworn'; renown(S, u.house, 5); fx(S, 'bind', u, u.house); return true; }
  function release(S, u) { const from = u.house; join(S, u, u.born, 'sworn', 70); S.rel[u.born][from] = clamp(S.rel[u.born][from] + 18, -100, 100); renown(S, from, 6); each(S, me => { if (from === me) S.tally.freed++; }); fx(S, 'up', u); }
  const TREAT = { kind: { work: .7, trust: .045, eat: 1.35 }, firm: { work: .85, trust: .016, eat: 1 }, hard: { work: 1.15, trust: -.02, eat: .8 } };

  const DUTY = { food: 'food', water: 'water', heat: 'wood' };
  function wantsRest(S, u) { const h = S.house[u.house]; for (const k in DUTY) if (u[k] < 24 && h[DUTY[k]] > 1) return true; return u.hp < u.max * .3; }
  // When someone turns in, a few seconds apart so they don't all get up from the fire at once. Nobody goes in the middle of a story.
  const talking = (S, u) => { const g = u.house === S.me ? S.saga : S.seats && S.seats[u.house] && S.seats[u.house].saga, k = g && g.talk; return !!k && !k.doom && (k.a === u.id || k.b === u.id || !!k.ids && k.ids.includes(u.id)); };
  const tired = (S, u) => S.e.dark > .9 && S.e.tc > DAY + 106 + u.look * 7.3 % 46 && (S.e.tc > CYCLE - 55 || !talking(S, u));
  // Nobody stands about in the yard after dark unless they were told to: they come in to the fire
  const dusk = (S, u) => S.e.dark > .8 && S.e.tc > DAY + 4 + u.look * 5.1 % 16;
  // Your own people have the beds. Captives, and anyone there's no bed for, sleep on straw by the fire.
  function berth(S, u, list) { const own = sworn(u) || !list.some(sworn), used = new Set(list.filter(v => v !== u && v.berth != null).map(v => v.berth)); for (let k = own ? 0 : 6; k < 18; k++) if (!used.has(k)) return k; return 17; }
  // Where somebody sits by the fire: your own people have the seats, captives the near end of the straw
  function place(list, u, S) { const own = sworn(u); if (own && S && S.ring && u.house === S.me && !S.seats) { const i = S.ring.indexOf(u.id); if (i >= 0 && i < 6) return i; } let n = 0, m = 0; for (const v of list) { if (v === u) break; if (sworn(v) === own) n++; } if (!own) return 6 + n; if (n < 6) return n; for (const v of list) if (!sworn(v)) m++; return n + m; }
  function rested(S, u) { if (u.bed && S.e.tc < u.look * 5.3 % 17) return false; /* some are slower to get up */ const h = S.house[u.house]; if (S.e.dark > .5 && !(u.back && u.back.night)) return false; for (const k in DUTY) if (u[k] < 90 && h[DUTY[k]] > 1) return false; return u.hp >= u.max * .7 || low(u) < 30; }
  function channel(u, need, dt) { u.ch += dt / need; u.chOn = true; if (u.ch >= 1) { u.ch = 0; return true; } return false; }
  function spot(S, u, n) { // where this person stands to work a node
    const a = u.look * 1.7, Q = L.SRC[n.look]; if (Q.tree) { const up = [8, 7, 6, 5, 4, 3, 2, 1, 0].filter(i => !n.gone.includes(i)); if (!up.length) return { x: n.x + Math.cos(a) * 2.5, z: n.z + Math.sin(a) * 2.5, face: n, i: -1 }; const i = up[u.look % Math.min(3, up.length)], t = L.stand(n = { ...n, ...L.NODES[n.id] })[i]; for (let k = 0; k < 9; k++) { const b = a + k * .7, x = t.x + Math.cos(b) * 1.05, z = t.z + Math.sin(b) * 1.05; if (k === 8 || Way.fits(x, z)) return { x, z, face: t, i }; } }
    if (Q.seat && !S.units.some(v => v !== u && v.perch && !v.down && v.o.k === 'gather' && v.o.node === n.id)) { const q = L.perch(n); return { x: q.x, z: q.z, face: n, perch: 1 }; }
    const mid = Math.PI / 2 - L.NODES[n.id].yaw; for (let k = 0; k < 27; k++) { const t = Q.front ? mid + [0, -.5, .5, -1, 1, -.25, .25, -.75, .75][(u.look + k) % 9] : a + k * .7, r = (Q.rad || 2.7) + (k / 9 | 0) * .55, x = n.x + Math.cos(t) * r, z = n.z + Math.sin(t) * r; if ((n.look === 'tarn' || L.river(x, z).d > 6.2) && Way.fits(x, z)) return { x, z, face: n }; } return { x: n.x, z: n.z, face: n };
  }
// Flat, open ground near a point, with room for two people to go round each other
  function ground(x, z, r0, r1) { let b = null, bs = 1e9; for (let i = 0; i < 90; i++) { const a = i * 2.4, r = r0 + (r1 - r0) * (i / 90), X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, y = L.y(X, Z); if (y < L.WL + .3 || !Way.fits(X, Z) || K.at({ x: X, z: Z })) continue; let s = r * .02; for (let k = 0; k < 6; k++) { const q = k * (Math.PI * 2) / 6, dx = X + Math.cos(q) * 3.4, dz = Z + Math.sin(q) * 3.4; s += Math.abs(L.y(dx, dz) - y) + (Way.fits(dx, dz) ? 0 : 1.5) + (Way.fits(X + Math.cos(q) * 6.5, Z + Math.sin(q) * 6.5) ? 0 : .35) + (Way.fits(X + Math.cos(q + .5) * 9.5, Z + Math.sin(q + .5) * 9.5) ? 0 : .2); } if (s < bs) { bs = s; b = { x: X, z: Z }; } } return b || { x, z }; }
  // o: a, b the two of them; kind and anything else is kept for whoever asked for it
  function duel(S, o) { const a = get(S, o.a), b = get(S, o.b); if (S.duel || !a || !b || a.down || b.down) return null; const P = K.plan(S.me), n = P.nodes[P.gateOut], p = o.x != null ? o : o.kind === 'yard' ? ground(n.x, n.z, 5, 16) : ground(0, 0, 7, 20); S.duel = { ...o, x: p.x, z: p.z, st: 'walk', t: 0, me: S.me }; for (const u of [a, b, ...(o.ring || []).map(id => get(S, id)).filter(Boolean)]) { u.bed = false; u.berth = u.back = null; u.o = { k: 'idle', night: 1 }; u.pack = null; } return S.duel; }
  function bout(S, u, dt) { const E = S.duel, i = E.a === u.id ? 0 : E.b === u.id ? 1 : -1; if (i < 0) { const n = E.ring.indexOf(u.id), q = (n + .5) / E.ring.length * (Math.PI * 2) + .4; if (go(S, u, E.x + Math.cos(q) * 6.2, E.z + Math.sin(q) * 6.2, .9, dt)) face(u, E); return; }
    const o = get(S, i ? E.a : E.b); if (!o) return; if (E.st === 'walk') { if (go(S, u, E.x + (i ? 2.1 : -2.1), E.z, E.t > 60 ? 3 : .5, dt)) { face(u, E); E[i ? 'rb' : 'ra'] = 1; } return; } if (E.st === 'fight' && !o.down) { u.hurt = Math.max(u.hurt, .4); u.o = { k: 'idle', night: 1 }; return strike(S, u, o, dt); } face(u, o); }
  function judge(S, dt) { const E = S.duel; if (!E) return; const a = get(S, E.a), b = get(S, E.b); E.t += dt; if (!a || !b) { S.duel = null; return; } if (E.st === 'walk' && ((a.down || b.down) || E.t > 170)) { E.st = 'off'; E.t = 0; } else if (E.st === 'walk' && E.ra && E.rb) { E.st = 'face'; E.t = 0; a.hurt = b.hurt = 0; fx(S, 'horn', { x: E.x, z: E.z, l: 0 }, E.kind); } else if (E.st === 'face' && E.t > 3.4) { E.st = 'fight'; E.t = 0; a.cd = .2; b.cd = .5; a.wr = Math.max(a.wr || 0, .4); b.wr = Math.max(b.wr || 0, .4); }
    else if (E.st === 'fight' && E.t > 80) { const l = a.hp / a.max < b.hp / b.max ? a : b; fall(S, l, l === a ? b : a, 0, 20, { part: null }); } if ((E.st === 'over' || E.st === 'off') && E.t > 26) { S.duel = null; for (const id of [E.a, E.b, ...(E.ring || [])]) { const u = get(S, id); if (u && !u.down) u.o = { k: 'rest' }; } } }
  const site = (h, id) => { const p = SITES[h][id]; return K.plan(h).w(p[0], p[1], p[3] || 0); }, beside = (h, id, i = 0) => { // where a builder stands: the yard side
    const p = SITES[h][id], P = K.plan(h); if (id === 'bunks') return P.seat[6 + i % 5]; if (p.length > 4) { const s = ((i % 3) - 1) * .5, l = p[3] > 5 ? 9.9 : 0; return P.w(p[4] + Math.cos(p[2]) * s, p[5] - Math.sin(p[2]) * s, l); }
    const r = hyp(p[0], p[1]), k = 1 - (id === 'gate' ? 1.7 : 2.3) / r, at = j => { const s = ((i + j) % 3 - 1) * .7; return P.w(p[0] * k - p[1] / r * s, p[1] * k + p[0] / r * s); }; return [0, 1, 2].map(at).find(q => room(h, q).room === 'yard') || at(0); };
  // Where somebody works at a building: at the anvil, the carver's table or the tanner's beam. [where they stand, what they face], measured from the middle of it, front towards -z
  const AT = { forge: [-.75, -1.02, -.75, -.3], carver: [0, -.80, 0, 0], tannery: [-.1, -1.02, 0, .1] }, workAt = (h, id) => { const s = SITES[h][id], [x, z, fx_, fz] = AT[id], r = s[2] || 0, P = K.plan(h), q = (x, z) => P.w(s[0] + x * Math.cos(r) + z * Math.sin(r), s[1] - x * Math.sin(r) + z * Math.cos(r)); return [q(x, z), q(fx_, fz)]; };
  function act(S, u, dt) {
    const home = S.house[u.house], k = u.o.k, busy = ['gather', 'rest', 'claim', 'spoor', 'build', 'craft', 'search', 'hunt', 'snare'].includes(k); u.cd -= dt; u.hurt -= dt; u.swing -= dt; u.chOn = false; u.vx = u.vz = 0; u.at = null; if (u.mv) return perform(S, u, dt); if (S.duel && apart(S, u)) return bout(S, u, dt); if (u.cl && Sim.siege) return Sim.siege.climb(S, u, dt, go);
    if (u.bed) { if (k !== 'rest' || u.hurt > 0) { u.bed = false; u.berth = null; } else if (sworn(u) && (u.wake = (u.wake || 0) - dt) < 0) { u.wake = .6; const f = nearFoe(S, u, 13); if (f) { u.bed = false; u.berth = u.back = null; guard(u); tell(S, u.house, `${first(u)} wakes and reaches for ${u.gear.w ? 'a weapon' : 'anything heavy'}. Someone is in the yard`, u, 'bad'); return strike(S, u, f, dt); } } }
    if (u.lost && u.lostAt && (u.lost.shinL === 1 || u.lost.shinR === 1)) refit(S, u); if (u.combo && u.hurt < -3) u.combo = 0; if (u.wr) u.wr = Math.max(0, u.wr - dt * .012);
    if (busy && u.hurt > 0) { const f = nearFoe(S, u, 5.5); if (f && sworn(u) && (u.hp > u.max * .35 || k === 'rest' && flat(u, home) < 12)) return strike(S, u, f, dt); if (k !== 'rest') { u.back = { ...u.o }; u.o = { k: 'rest' }; } }
    if (Sim.wild && S.wild && (busy && k !== 'hunt' || k === 'idle' || k === 'move')) { const b = Sim.wild.threat(S, u, k === 'idle' ? 6 : 4.2); if (b) { if (sworn(u) && u.hp > u.max * .25) return strike(S, u, b, dt); if (k !== 'rest') { u.back = { ...u.o }; u.o = { k: 'rest', run: 1 }; } } }
    if ((k === 'gather' || k === 'idle' || k === 'claim' || k === 'craft' || k === 'build' || k === 'hunt' || k === 'snare') && (wantsRest(S, u) || (k === 'gather' || k === 'craft' || k === 'build' || k === 'hunt' || k === 'snare') && S.e.dark > .7 && !u.o.night || k === 'idle' && dusk(S, u) && !u.o.night && !u.wit && !S.exec && flat(u, home) < home.r && !bears(S, u)) && !(k === 'idle' && nearFoe(S, u, 13))) { const back = ['gather', 'craft', 'build', 'hunt', 'snare'].includes(k) ? { ...u.o } : k === 'idle' ? { k: 'move', x: u.gx, z: u.gz, l: u.gl } : null; u.o = { k: 'rest' }; u.back = back; u.ch = 0; }
    const o = u.o;
    switch (o.k) {
      case 'idle': { const post = { x: u.gx, z: u.gz, l: u.gl || 0 }, g_ = u.plan && u.foc && get(S, u.foc), f = sworn(u) && (g_ && !g_.down && D(u, g_) < 5 && against(S, u, g_) ? g_ : nearFoe(S, u, (isBow(u) ? 22 : 13) * S.e.see));
        if (bears(S, u)) { const t = nearFallen(S, u, 15); if (t && !nearFoe(S, u, 4)) { u.o = { k: 'bind', id: t.id }; return; } } if (f && D(f, post) < (u.leash > 0 ? u.leash : 23) && !((u.plan === 'hold' || u.plan === 'back' && K.at(u) === u.house) && !isBow(u) && K.at(f) !== K.at(u))) return strike(S, u, f, dt);
        const a = near(S, u, 15, v => v.house === u.house && v.down); if (a && !nearFoe(S, u, 9)) { u.o = { k: 'revive', id: a.id }; return; } if (D(u, post) > 2) go(S, u, u.gx, u.gz, 1, dt, u.gl); return; }
      case 'move': if (go(S, u, o.x, o.z, .8, dt, o.l)) u.o = o.night ? { k: 'idle', night: 1 } : { k: 'idle' }; return;
      case 'visit': { const P = K.plan(o.house), p = P.nodes[P.gateOut]; if (go(S, u, p.x + (u.look % 3 - 1), p.z, 1.6, dt)) { u.o = { k: 'idle' }; u.gx = u.x; u.gz = u.z; S.arrived = { id: u.id, house: o.house, why: o.why }; } return; }
      case 'attack': { if (bears(S, u)) { const d = nearFallen(S, u, 9); if (d && !nearFoe(S, u, 2.6)) { u.back = { ...o }; u.o = { k: 'bind', id: d.id }; return; } } const t = get(S, o.id); if (t && against(S, u, t) && !t.down) return strike(S, u, t, dt); if (bears(S, u)) { const d = nearFallen(S, u, 17); if (d) { u.o = { k: 'bind', id: d.id }; return; } } const n = nearFoe(S, u, 17); if (n) u.o = { k: 'attack', id: n.id }; else { const b = u.back; guard(u); if (b) { u.o = b; u.back = null; } } return; }
      case 'bind': { const t = get(S, o.id); if (!t || !t.down || !hostile(S, u.house, t.house) || !bears(S, u)) { const b = u.back; guard(u); if (b && b.k === 'attack') { u.o = b; u.back = null; } return; } if (go(S, u, t.x, t.z, 1.3, dt, t.l, 1)) { face(u, t); if (channel(u, u.trait === 'banner' ? 1 : 2, dt)) bind(S, u, t); } return; }
      case 'revive': { const t = get(S, o.id); if (!t || !t.down || t.house !== u.house) return guard(u); if (go(S, u, t.x, t.z, 1.2, dt, t.l, 1)) { face(u, t); if (channel(u, u.trait === 'mender' ? 2 : 4, dt)) { t.down = 0; t.hp = t.max * .4; t.gx = t.x; t.gz = t.z; t.gl = t.l; trust(S, t, 3); bond(S, u, t, 8); xp(S, u, 8); tell(S, t.house, `${first(u)} gets ${first(t)} back up`, t, 'good'); fx(S, 'up', t); } } return; }
      case 'rest': { const P = K.plan(u.house); if (u.pack) { const s = P.nodes[P.store]; if (go(S, u, s.x, s.z, 1.2, dt, s.l)) unload(S, u); return; }
        // by the fire until they're tired, then to bed one after another; everyone keeps the same berth till morning
        const list = S.units.filter(v => v.house === u.house), i = list.indexOf(u), late = tired(S, u), k = late ? 0 : place(list, u, S), Q = !late && P.place[k]; if (!late) { u.berth = null; u.bed = false; } else if (u.berth == null) u.berth = berth(S, u, list);
        const w = late && P.berths[u.berth], q = w ? { x: w.sx, z: w.sz, l: w.l } : Q || P.seat[(late ? i + 6 : k) % P.seat.length], there = go(S, u, q.x, q.z, late && !u.bed ? .5 : 1.1, dt, q.l); u.sit = Q && there ? k : null; if (late) u.bed = u.bed || there; if (there) { face(u, late ? { x: q.x + (w ? w.dx : 0), z: q.z + (w ? w.dz : 1) } : home); if (u.lost) refit(S, u); }
        if (there && rested(S, u)) { const b = u.back; u.back = null; u.bed = false; u.berth = null; guard(u); if (b) { u.o = b; if (b.k === 'move') { u.gx = b.x; u.gz = b.z; u.gl = b.l || 0; } } } return; }
      case 'hunt': return Sim.wild ? Sim.wild.hunt(S, u, dt) : guard(u);
      case 'fetch': if (u.pack) { const P = K.plan(u.house), s = P.nodes[P.store]; if (go(S, u, s.x, s.z, 1.2, dt, s.l)) unload(S, u); return; } return Sim.fetch ? Sim.fetch(S, u, dt, go, channel) : guard(u);
      case 'dig': return Sim.ruin ? Sim.ruin.dig(S, u, dt, go, channel) : guard(u);
      case 'pull': return Sim.ruin ? Sim.ruin.pull(S, u, dt, go, channel) : guard(u);
      case 'inice': return Sim.ruin ? Sim.ruin.inice(S, u, dt) : guard(u);
      case 'crew': return Sim.siege ? Sim.siege.crew(S, u, dt, go) : guard(u);
      case 'climb': return Sim.siege ? Sim.siege.climb(S, u, dt, go) : guard(u);
      case 'push': return Sim.siege ? Sim.siege.push(S, u, dt, go, channel) : guard(u);
      case 'douse': return Sim.siege ? Sim.siege.douse(S, u, dt, go, channel) : guard(u);
      case 'snare': return Sim.wild ? Sim.wild.snare(S, u, dt) : guard(u);
      case 'gather': { const max = Math.round((u.trait === 'colossus' ? 30 : u.trait === 'forager' ? 24 : 15) * (done(S, u.house, 'sled') ? 1.34 : 1)), n = S.nodes[o.node];
        if (u.pack && (u.pack.go || u.pack.kind !== o.kind || u.pack.n >= max || n.amt <= .5 && u.pack.n > 0)) { u.pack.go = 1; const P = K.plan(u.house), s = P.nodes[P.store]; if (go(S, u, s.x, s.z, 1.2, dt, s.l)) { unload(S, u); if (o.auto) o.kind = shortest(S, u.house, u); o.node = again(S, u, o); } return; }
        const p = spot(S, u, n); if (go(S, u, p.x, p.z, elbow(S, u, p, .6), dt)) { if (n.amt <= .5) { if (o.pin === n.id && S.t - (n.bare ?? -1e9) > 300) { n.bare = S.t; tell(S, u.house, `${L.named(n).at}: ${n.grow ? 'nothing left for now' : 'that was the last of it'}. ${first(u)} will look elsewhere`, n, ''); } o.node = again(S, u, o); return; } face(u, p.face); u.perch = p.perch; let g = (.090 + .023 * stat(u, 'craft')) * cond(u) * dt; if (u.house === 'pan' && o.kind === 'food') g *= 1.5; const Q = L.SRC[n.look]; g *= Q.r || 1; if (o.kind === 'wood') g *= gearOf(u, 'w').chop || 1; if (!sworn(u)) g *= TREAT[home.treat].work * (S.t < (home.fear || 0) ? 1.2 : 1); if (p.i === -1) g *= .55; g = Math.min(n.amt, g);
          n.amt -= g; u.pack = u.pack || { kind: o.kind, n: 0 }; u.pack.n += g; if (Q.y) u.pack.v = (u.pack.v || 0) + g * (Q.y - 1); u.pack.look = n.look; u.work = S.t; if (Q.cold) u.heat = Math.max(3, u.heat - Q.cold * .14 * dt); if (Q.warm) u.heat = Math.min(100, u.heat + Q.warm * .8 * dt); const odd = (k, item, one) => { if (!Q[k] || (u[k] = (u[k] || 0) + g) <= Q[k]) return; u[k] = 0; if (item === 'iron') { give(S, u.house, 'iron', 1); tell(S, u.house, `${first(u)} ${one}`, u, ''); } else { u.pack.goods = u.pack.goods || {}; u.pack.goods[item] = (u.pack.goods[item] || 0) + 1; } }; odd('nail', 'iron', 'pulls enough good nails out of the timber to melt down'); odd('bone', 'bone');
          if ((n.look === 'hares' || n.look === 'grouse' || n.look === 'elk') && (u.skin = (u.skin || 0) + g) > 42) { u.skin = 0; give(S, u.house, 'hide', 1); } if (o.kind === 'food' && (n.look === 'hares' || n.look === 'grouse') && (u.fluff = (u.fluff || 0) + g) > 13) { u.fluff = 0; u.pack.goods = u.pack.goods || {}; const q = n.look === 'hares' ? 'hare' : 'feather'; u.pack.goods[q] = (u.pack.goods[q] || 0) + (q === 'hare' ? 1 : 2); }
          if (o.kind === 'water' && (u.ore = (u.ore || 0) + g / (Q.r || 1) * (gearOf(u, 'w').dig || 1) * (Q.ore || (Q.ice ? .4 : 1))) > 40) { u.ore = 0; give(S, u.house, 'iron', 1); as(S, u.house, me => { if (u.house === me) { say(S, `${first(u)} brings home a lump of bog iron with the water`, u, S.told ? '' : 'good'); S.told = 1; } }); }
          if (p.i >= 0) { const c = n.cuts = n.cuts || {}; u.tree = p.i; /* each tree has its own share of the wood in it, and comes down when that's been cut */ c[p.i] = (c[p.i] || 0) + g; } if (p.i >= 0 && n.cuts[p.i] >= n.max / 9) { delete n.cuts[p.i]; n.gone.push(p.i); const a = Math.atan2(p.face.z - u.z, p.face.x - u.x) + rnd(-.3, .3); fx(S, 'timber', p.face, null, { node: n.id, i: p.i, dx: Math.cos(a), dz: Math.sin(a) }); } } return; }
      case 'build': { const w = o.work, H = home; if (H.works[w] == null || H.works[w] >= 1) return guard(u); const p = beside(u.house, w, u.look); if (go(S, u, p.x, p.z, elbow(S, u, p, 1), dt, p.l || 0)) { face(u, site(u.house, w)); u.work = S.t; u.hammer = S.t; H.works[w] = Math.min(1, H.works[w] + dt * (u.trait === 'smith' ? 2 : 1) * (.75 + .12 * stat(u, 'craft')) * (sworn(u) ? 1 : TREAT[H.treat].work) / WORKS[w].t); if (H.works[w] >= 1) { guard(u); xp(S, u, 25); renown(S, u.house, 4); if (w === 'gate') H.gate.hp = GATE; fx(S, 'built', p, w); tell(S, u.house, `${WORKS[w].n} is finished`, p, 'good'); u.o = { k: 'gather', auto: 1, kind: shortest(S, u.house, u) }; u.o.node = pickNode(S, u, u.o.kind); } } return; }
      /* Things that need a forge, a tannery or a carver's bench are made there. Everything else is made at the workbench in the storeroom */
      case 'craft': { const R = RECIPES.find(r => r.id === o.item), at = R.need && home.works[R.need] >= 1 && SITES[u.house][R.need] ? R.need : null, P = K.plan(u.house), W_ = at && workAt(u.house, at), p = at ? W_[0] : P.benchBy[S.units.some(v => v !== u && v.house === u.house && v.o.k === 'craft' && v.o.by === 'bench' && v.id < u.id) ? 1 : 0]; o.by = at || 'bench';
        if (go(S, u, p.x, p.z, .3, dt, p.l || 0)) { face(u, at ? W_[1] : P.benchAt); u.work = S.t; if (at || (S.t + u.look * 3) % 9 < 5.5) u.hammer = S.t; /* at the bench there's cutting and stitching between the hammering */ o.p = (o.p || 0) + dt * (u.trait === 'smith' ? 2 : 1) * (.65 + .115 * stat(u, 'craft')) / R.t; u.ch = Math.min(.999, o.p); u.chOn = true; if (o.p >= 1) { u.ch = 0; stash(S, u.house, o.item); xp(S, u, 12); fx(S, 'up', u); tell(S, u.house, `${first(u)} has made ${art(ITEMS[o.item].n)}`, u, 'good'); guard(u); } } return; }
      case 'search': { const p = o.secret ? SECRETS.find(s => s.id === o.secret) : L.SPOT[o.place]; if (go(S, u, p.x, p.z, 1.5, dt)) { face(u, p); u.work = S.t; if (channel(u, 9, dt)) { guard(u); as(S, u.house, me => { if (u.house === me) S.searched = { id: u.id, place: o.place, secret: o.secret }; }); } } return; }
      case 'camp': if (go(S, u, o.x, o.z, 1.4, dt)) { u.at = 0; if (channel(u, 4, dt)) { S.camps.push({ x: o.x, z: o.z, t: 420, h: u.house }); guard(u); } } return;
      case 'raise': { if (!bears(S, u)) return guard(u); if (go(S, u, 1, .6, 1.3, dt)) { if (channel(u, 3, dt)) { Object.assign(home.std, { st: 'moot', by: null, x: .9, z: 0, l: 0 }); renown(S, u.house, 4); shout(S, `The ${HOUSES[u.house].name} standard flies on the Moot`, u, loot(u.house)); guard(u); } } return; }
      case 'spoor': if (Sim.myth) Sim.myth.spoor(S, u, dt); else guard(u); return;
      case 'claim': if (!S.cache) guard(u); else go(S, u, S.cache.x, S.cache.z, .6, dt, 0, 1); return;
      case 'std': { const s = home.std; if (s.st === 'carried') { const c = get(S, s.by); if (c.house === u.house) guard(u); else if (hostile(S, u.house, c.house)) strike(S, u, c, dt); else guard(u); return; }
        if (s.st === 'trophy') { if (go(S, u, s.x, s.z, 1.2, dt)) { const g = nearFoe(S, u, 6.5); if (g) return strike(S, u, g, dt); if (channel(u, 2, dt)) { take(S, u, u.house); shout(S, `${first(u)} wins back the ${HOUSES[u.house].name} standard`, u, loot(u.house)); u.o = { k: 'plant' }; } } return; }
        if (go(S, u, s.x, s.z, 1.1, dt, s.l)) { take(S, u, u.house); guard(u); } return; }
      case 'plant': if (!bears(S, u)) return guard(u); if (go(S, u, home.sx, home.sz, 1, dt)) { Object.assign(home.std, { st: 'home', by: null, x: home.sx, z: home.sz, l: 0 }); u.o = { k: 'rest' }; } return;
      case 'steal': { const h = o.house, s = S.house[h].std; if (carrying(S, u) === h) { u.o = { k: 'haul' }; return; } if (s.st === 'trophy' || !hostile(S, u.house, h)) return guard(u); if (s.st === 'carried') { const c = get(S, s.by); if (hostile(S, u.house, c.house)) strike(S, u, c, dt); else guard(u); return; }
        if (go(S, u, s.x, s.z, 1.2, dt, s.l, 1)) { const g = nearFoe(S, u, 6.5); if (g) return strike(S, u, g, dt); if (channel(u, 3, dt)) { take(S, u, h); u.o = { k: 'haul' }; } } return; }
      case 'haul': if (!carrying(S, u)) guard(u); else go(S, u, home.sx, home.sz, 2, dt, 0, 1); return;
      default: guard(u);
    }
  }
  const list = g => { const w = Object.keys(g).map(k => k === 'hide' ? `${g[k]} ${g[k] === 1 ? 'hide' : 'hides'}` : `${g[k]} ${g[k] === 1 ? GOODS[k].n.toLowerCase() : GOODS[k].p}`); return w.length > 1 ? `${w.slice(0, -1).join(', ')} and ${w[w.length - 1]}` : w[0] || ''; };
  const art = s => (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + s.toLowerCase();
  const bond = (S, a, b, n) => { const k = pair(a.id, b.id); if (n) S.bond[k] = clamp((S.bond[k] || 0) + n, -100, 100); return S.bond[k] || 0; };
  // What a load does besides filling the stores: some things heal, some cheer people up, and some places keep an account.
  function relish(S, u) { const Q = L.SRC[u.pack.look], H = S.house[u.house]; if (!Q) return; if (Q.k === 'food') (H.ate = H.ate || {})[u.pack.look] = S.t; if (Q.hp || Q.joy) for (const v of S.units) if (v.house === u.house && !v.down) { if (Q.hp && flat(v, H) < H.r) v.hp = Math.min(v.max, v.hp + Q.hp); if (Q.joy) trust(S, v, Q.joy * .35); } if (Q.self) { trust(S, u, Q.self * .16); u.hp = Math.min(u.max, u.hp + Q.self); } if ((Q.grace || Q.shadow) && human(S, u.house)) as(S, u.house, () => { const g = S.saga; if (g) { g.grace = clamp(g.grace + (Q.grace || 0), 0, 10); g.shadow = clamp(g.shadow + (Q.shadow || 0), 0, 10); } }); }
  function unload(S, u) { relish(S, u); give(S, u.house, u.pack.kind, Math.max(0, u.pack.n + (u.pack.v || 0))); if (u.pack.goods) { const g = u.pack.goods; for (const k in g) give(S, u.house, k, g[k]); if (!S.bothAI && (u.o.k === 'hunt' || u.o.k === 'snare')) tell(S, u.house, `${first(u)} brings home ${Object.keys(g).length ? list(g) : 'meat'}`, u, 'good'); } if (!sworn(u)) { const H = S.house[u.house]; if (!H.toil) H.toil = { n: S.e.n }; H.toil[u.pack.kind] = (H.toil[u.pack.kind] || 0) + u.pack.n + (u.pack.v || 0); } fx(S, 'drop', u, u.pack.kind, { house: u.house }); u.pack = null; u.loads++; xp(S, u, 3); }
  function take(S, u, which) { const mine = carrying(S, u); if (mine) { if (mine === which) return; Object.assign(S.house[mine].std, { st: 'ground', by: null, x: u.x + 2.4, z: u.z }); } Object.assign(S.house[which].std, { st: 'carried', by: u.id, held: 0 }); if (which !== u.house) shout(S, `${first(u)} has seized the ${HOUSES[which].name} standard`, u, me => u.house === me ? 'good' : 'alert'); }

  function live(S, u, dt) {
    const e = S.e, h = S.house[u.house], home = flat(u, h) < h.r, hard = (1 + .13 * (e.m - 1)) * ((S.bothAI ? u.house === S.me : human(S, u.house)) ? MODES[S.mode].need : 1), a = gearOf(u, 'a'), c0 = gearOf(u, 'c'), W = h.works, fast = W.bunks >= 1 && u.o.k === 'rest' ? 2 : 1, floor = W.floors >= 1 ? 1.5 : 1;
    if (u.down) { u.down -= dt; if (u.down <= 0) { u.down = 0; u.hp = u.max * .3; for (const k of ['food', 'water', 'heat']) u[k] = Math.max(u[k], 35); u.o = { k: 'rest' }; tell(S, u.house, `${first(u)} staggers up and heads home`, u, ''); } return; }
    const eat = (sworn(u) ? 1 : TREAT[h.treat].eat) * (W.cellar >= 1 ? .8 : 1); u.food -= .095 * hard * (1 - .04 * clamp((h.many || 1) - 1, 0, 4)) * dt; u.water -= .11 * hard * dt;
    if (home && h.food > 0 && u.food < 96) { const q = Math.min(6 * fast * dt, h.food * 10); u.food += q; h.food = Math.max(0, h.food - q / 10 * eat); } if (home && h.water > 0 && u.water < 96) { const q = Math.min(7 * fast * dt, h.water * 10); u.water += q; h.water = Math.max(0, h.water - q / 10); }
    const camp = S.camps.find(c => flat(c, u) < 5.2 && (c.h === u.house || !hostile(S, c.h, u.house))), spring = L.BASINS.some(b => flat(b, u) < b.r + 2);
    if (home && h.lit || camp || spring) u.heat += (home ? 6 * fast * floor : 4) * dt;
    else { const lee = K.at(u) || S.nodes.some(n => L.SRC[n.look].tree && flat(n, u) < 9 && n.gone.length < 7), feels = lee ? chill(e.temp, e.wind * .4) : e.feels; let c = clamp(.1 + (-7 - feels) * .0155, .04, .8); if (u.l < .5 && L.y(u.x, u.z) < L.WL) c += .25; if (u.house === 'boreas') c *= .7; if (u.trait === 'iceblood') c *= .5; c *= (a.heat || 1) * (c0.heat || 1) * (gearOf(u, 'w').heat || 1) * (gearOf(u, 'h').heat || 1) * (gearOf(u, 'f').heat || 1) * (W.loom >= 1 ? .9 : 1);
      if (S.units.some(v => v.trait === 'firekeeper' && v.house === u.house && !v.down && (v === u || D(u, v) < 9))) c = 0; for (const q in S.house) if (S.house[q].works.horn >= 1 && hostile(S, q, u.house) && flat(S.house[q], u) < 30) { c += .35; if (!on(S, u, 'slow')) u.b = { ...u.b, slow: S.t + 1 }; } u.heat -= c * dt; }
    for (const k of ['food', 'water', 'heat']) u[k] = clamp(u[k], 0, 100); const empty = (u.food <= 0) + (u.water <= 0) + (u.heat <= 0);
    if (empty) u.hp -= .55 * empty * dt; else if (u.hurt <= 0) u.hp += (home && low(u) > 40 ? (u.house === 'hestia' ? 1.8 : .9) * (W.healer >= 1 ? 2 : 1) * floor : spring ? 1.2 : c0.bed && (camp || u.o.k === 'rest') ? .7 : .06) * (c0.bed && u.o.k === 'rest' ? 2 : 1) * dt;
    if (S.units.some(v => v !== u && (v.trait === 'mender' || gearOf(v, 'c').mend) && v.house === u.house && !v.down && D(u, v) < 7)) u.hp += .7 * dt; u.hp = Math.min(u.max, u.hp); if (u.hp <= 0) { if (on(S, u, 'stand')) u.hp = 1; else return fall(S, u); }
    // Trust drifts with how life is going; captives follow how the house treats them.
    if (!sworn(u)) { trust(S, u, (low(u) < 18 ? -.05 : TREAT[h.treat].trust * (u.trust > 75 ? .3 : 1)) * dt); if (e.dark > .9 && u.trust < 22 && S.t > (h.fear || 0) && !u.doom && S.t - (u.taken || 0) > 200 && Math.random() < dt * .0022 && !near(S, u, 6, v => v.house === u.house && sworn(v) && v.o.k === 'idle')) { const was = u.house; join(S, u, u.born, 'sworn', 65); each(S, me => { if (was === me || u.born === me) say(S, `${first(u)} slips away into the night, back to ${HOUSES[u.born].name}`, u, was === me ? 'bad' : 'good'); }); } }
    else { const goal = 58 + (low(u) > 45 ? 6 : low(u) < 15 ? -45 : 0) + (u.gear.a ? 4 : 0) + (W.bath >= 1 ? 8 : 0) + (S.units.some(v => v.house === u.house && gearOf(v, 'a').regal) ? 9 : 0) + (c0.trust ? 25 : 0) - (a.curse ? 22 : 0) + ((S.bothAI ? u.house === S.me : human(S, u.house)) ? 0 : 6); trust(S, u, clamp(goal - u.trust, -1, 1) * .006 * dt); if (u.trust < 6 && count(S, u.house) > 1 && Math.random() < dt * .004) { const to = pickOne(alive(S).filter(x => x !== u.house)); if (to) { const was = u.house; join(S, u, to, 'sworn', 50); tell(S, was, `${first(u)} has had enough, and leaves for ${HOUSES[to].name}`, u, 'bad'); } } }
  }

  /* ---- Fog of war ---- for the player's house: 2.5 m cells, 0 unknown, 1 known, 2 in sight */
  const FN = 100, FC = 2.5; const Fog = { N: FN, C: FC, a: new Uint8Array(FN * FN), clear() { this.a.fill(0); }, at(x, z) { const i = Math.floor(x / FC + FN / 2), j = Math.floor(z / FC + FN / 2); return i < 0 || j < 0 || i >= FN || j >= FN ? 0 : this.a[j * FN + i]; },
    out() { let s = '', b = 0, n = 0; for (let i = 0; i < this.a.length; i++) { b = b << 1 | (this.a[i] ? 1 : 0); if (++n === 6) { s += String.fromCharCode(48 + b); b = n = 0; } } return s; }, in(s) { this.a.fill(0); if (s) for (let i = 0; i < this.a.length; i++) { const c = s.charCodeAt(i / 6 | 0) - 48; this.a[i] = c >> 5 - i % 6 & 1; } } };
  const sight = (S, u) => (19 + (gearOf(u, 'c').sight || 0) + (gearOf(u, 'w').sight || 0) + (gearOf(u, 'a').sight || 0) + (u.trait === 'pathfinder' ? 9 : 0) + Math.min(10, u.l * 1.2 + Math.max(0, L.y(u.x, u.z) - 4) * 1.1)) * S.e.see * (1 - .4 * S.e.dark);
  function look(S) { const A = Fog.a; for (let i = 0; i < A.length; i++) if (A[i] === 2) A[i] = 1; const mark = (x, z, r, v = 2) => { const c = Math.ceil(r / FC), ci = Math.floor(x / FC + FN / 2), cj = Math.floor(z / FC + FN / 2); for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) if ((i * i + j * j) * FC * FC <= r * r) { const a = ci + i, b = cj + j; if (a >= 0 && b >= 0 && a < FN && b < FN) A[b * FN + a] = Math.max(v, A[b * FN + a]); } };
    for (const h of IDS) if (h === S.me || ally(S, S.me, h) === 'alliance') { for (const u of S.units) if (u.house === h && !u.down && (sworn(u) || h === S.me)) mark(u.x, u.z, sight(S, u)); const H = S.house[h]; if (count(S, h)) mark(H.x, H.z, H.works.beacon >= 1 ? 52 : H.works.tower >= 1 ? 46 : 22); } for (const c of S.camps) if (c.h === S.me) mark(c.x, c.z, 13); if (S.wide > S.t) mark(S.wideAt.x, S.wideAt.z, S.wideAt.r); }
  const foggy = (S, h) => as(S, h, () => Fog.out()); // what one player knows, packed small
  const visible = (S, p) => S.bothAI || Fog.at(p.x, p.z) === 2, spied = (S, p) => !S.bothAI && (visible(S, p) || !!S.seats && Object.keys(S.seats).some(h => h !== S.me && as(S, h, () => visible(S, p)))); // by anyone playing
  // Unpack what each player knows of the valley, after a match is started or loaded.
  function eyes(S) { for (const k in sights) delete sights[k]; const f = S.fog; delete S.fog; Fog.a = new Uint8Array(FN * FN); if (f) Fog.in(f); if (S.seats && !S.guest) for (const h in S.seats) if (h !== S.me) { const g = S.seats[h].fog; delete S.seats[h].fog; as(S, h, () => { if (g) Fog.in(g); }); } }

  /* ---- Rival houses, minute to minute. When to fight at all is decided in story.js. ---- */
  /* Rivals arm themselves the way you do: from their own stores, one thing at a time. */
  const worth = id => (ITEMS[id] || {}).v || 0, SUITS = { bow: u => u.trait === 'hunter' ? 9 : ['pathfinder', 'forager'].includes(u.trait) ? 3 : -9, maul: u => ['breaker', 'colossus', 'smith'].includes(u.trait) ? 9 : u.might - 9, shield: u => u.trait === 'wall' ? 9 : ['banner', 'captain'].includes(u.trait) ? 5 : isBow(u) ? -9 : 0 };
  const fits = (u, id) => { const it = ITEMS[id], had = u.gear[it.slot], f = SUITS[it.bow ? 'bow' : it.tool === 'maul' ? 'maul' : it.shield ? 'shield' : ''], s = it.shield && f(u) < 5 ? -1 : f ? f(u) : 1 + (it.slot === 'w' ? u.might * .3 : u.grit * .1); return had && worth(had) >= it.v || s < 0 || it.slot === 'w' && isBow(u) && !it.bow ? -1 : s + (had ? 0 : 4); };
  function kitOut(S, hid, B, mine, crew) {
    const h = S.house[hid], e = S.e; for (const id of [...h.bag]) { const it = ITEMS[id]; if (!wears(it.slot)) continue; const u = mine.map(u => [u, fits(u, id)]).filter(q => q[1] >= 0).sort((a, b) => b[1] - a[1])[0]; if (u) equip(S, u[0], id); else if (h.bag.length > 14) h.bag.splice(h.bag.indexOf(id), 1); }
    if (S.t < (B.make || 0) || e.dark > .5 || mine.some(u => u.o.k === 'craft')) return; B.make = S.t + 12; const u = crew.filter(u => ['gather', 'idle'].includes(u.o.k) && !u.pack && sworn(u)).sort((a, b) => stat(b, 'craft') - stat(a, 'craft'))[0]; if (!u) return;
    const spare = c => can(S, hid, c) && h.wood - (c.wood || 0) > 38 && h.food - (c.food || 0) > 30, want = [], bare = mine.filter(u => !gearOf(u, 'w').tool).length; const add = (id, ok) => { const q = RECIPES.find(q => q.id === id); if (ok && !h.bag.includes(id) && (!q.need || h.works[q.need] >= 1) && spare(q.cost) && mine.some(u => fits(u, id) >= 0)) want.push(q); };
    const cold = mine.filter(u => !u.gear.a).length, soft = !bare && cold > mine.length * .4; // once everyone can hit back, save up to be hit less
    add('bow', mine.some(u => u.trait === 'hunter' && !isBow(u))); if (soft) { add('mail', S.e.n > 4); add('hide', 1); add('wolf', 1); add('jerkin', 1); add('harecoat', 1); add('coat', !(h.hide > 2)); } else { add('sword', 1); add('axe', 1); add('maul', mine.some(u => u.trait === 'breaker')); add('spear', bare); add('stake', bare > 1 || h.iron < 1 && bare); add('scale', S.e.n > 9); add('bearcloak', 1); add('lynxcloak', 1); add('wolf', S.e.n > 6); add('boneplate', S.e.n > 6); add('boarspear', 1); add('hornbow', mine.some(u => isBow(u))); } add('shield', mine.some(u => u.trait === 'wall' && u.gear.w && !u.gear.c) || !cold && mine.some(u => ['banner', 'captain'].includes(u.trait) && !u.gear.c));
    if (!want.length) for (const id of ['tuskhelm', 'antlers', 'wolfhood', 'foxhat', 'harehood', 'boots', 'bracers', 'mittens']) add(id, mine.some(u => !u.gear[ITEMS[id].slot]));
    const q = want[0]; if (q && pay(S, hid, q.cost)) { order(S, u, { k: 'craft', item: q.id }); B.make = S.t + rnd(240, 400); }
  }
  function think(S, hid) {
    const B = S.brain[hid], h = S.house[hid], e = S.e, lost = h.std.st === 'trophy', mine = S.units.filter(u => u.house === hid && !u.down && sworn(u)), labour = S.units.filter(u => u.house === hid && !u.down && !sworn(u)); if (!mine.length && !labour.length) return;
    const foes = S.units.filter(u => !u.down && sworn(u) && hostile(S, hid, u.house) && !on(S, u, 'hide') && !apart(S, u)), downFoes = S.units.filter(u => u.down && hostile(S, hid, u.house)), downMine = S.units.filter(u => u.house === hid && u.down), fit = u => u.hp > u.max * .4 && low(u) > 22, byD = p => (a, b) => D(a, p) - D(b, p);
    const score = u => (u.trait === 'banner' ? 20 : 0) + (u.trait === 'runner' || u.trait === 'pathfinder' ? 8 : 0) + u.swift + u.grit * .5 - u.might * .5 - (isBow(u) ? 15 : 0), holder = mine.find(u => bears(S, u, hid)), thief = foes.find(u => carrying(S, u) === hid), threats = foes.filter(f => flat(f, h) < 27 * e.see + 4 || f === thief), loose1 = h.std.st === 'ground';
    // Use abilities when they would matter.
    for (const u of mine) if (S.t > u.ready && Math.random() < .25) { const f = nearFoe(S, u, 9), hurtPals = S.units.filter(v => v.house === hid && D(u, v) < 9 && (v.down || v.hp < v.max * .5)).length, use = { mender: hurtPals > 0, wall: f, banner: f, captain: f, duelist: f, iceblood: f, breaker: f && D(f, u) < 4, hunter: nearFoe(S, u, 22), runner: B.mode === 'raid' && f, pathfinder: f && u.hp < u.max * .5, forager: Math.min(h.food, h.water, h.wood) < 14, berserker: f && u.hp < u.max * .45, shade: f && D(f, u) > 2, colossus: f && D(f, u) < 3.4, wolfkin: nearFoe(S, u, 30), smith: Object.values(h.works).some(v => v > 0 && v < .6), dread: f && u.hp < u.max * .7, firekeeper: B.mode === 'raid' && low(u) < 50 }[u.trait]; if (use) ability(S, u); }
    if (threats.length && !holder && B.mode !== 'raid' && !thief && Sim.turnout && Sim.turnout(S, hid, threats)) return;
    if (threats.length || loose1 && Object.keys(S.war).some(k => S.war[k] && k.includes(hid))) {
      const able = mine.filter(u => fit(u) || flat(u, h) < 12).sort(byD(threats[0] || h.std)).slice(0, threats.length + 2), b = holder || (h.std.st !== 'carried' && [...able].sort((p, q) => score(q) - score(p))[0]); if (b && !holder && b.o.k !== 'std') order(S, b, { k: 'std' });
      for (const u of able) { if (u === b && (u.o.k === 'std' || u.o.k === 'bind')) continue; if (u === holder) { const d = downFoes.filter(d => D(d, h) < 32).sort(byD(u))[0]; if (d) { order(S, u, { k: 'bind', id: d.id }); continue; } } const t = thief || [...threats].sort(byD(u))[0]; if (t && !(u.o.k === 'attack' && u.o.id === t.id)) order(S, u, { k: 'attack', id: t.id }); }
      if (B.mode !== 'raid') return;
    }
    if (lost && B.mode !== 'raid' && hostile(S, hid, h.std.of)) { B.mode = 'raid'; B.since = 0; B.prey = h.std.of; B.raiders = mine.filter(fit).map(u => u.id); }
    if (B.mode === 'raid') {
      B.since += .6; const P = S.house[B.prey], theirs = foes.filter(f => f.house === B.prey), hasLoot = u => { const c = carrying(S, u); return c && c !== hid; }; let R = B.raiders.map(id => get(S, id)).filter(u => u && u.house === hid && !u.down);
      for (const u of R) if (!fit(u) && !hasLoot(u)) order(S, u, bears(S, u) ? { k: 'plant' } : { k: 'rest' }); R = R.filter(u => fit(u) || hasLoot(u)); B.raiders = R.map(u => u.id); const c = { x: R.reduce((s, u) => s + u.x, 0) / (R.length || 1), z: R.reduce((s, u) => s + u.z, 0) / (R.length || 1) };
      if (R.length < 2 || foes.filter(f => D(f, c) < 20).length > R.length + 2 || B.since > 200 || !hostile(S, hid, B.prey) || !theirs.length && !downFoes.length && !lost) { for (const u of R) order(S, u, bears(S, u) ? { k: 'plant' } : carrying(S, u) ? { k: 'haul' } : { k: 'rest' }); B.mode = 'work'; B.raiders = []; B.at = 1e9; B.last = S.t; return; }
      const hauler = R.find(hasLoot), spread = Math.max(...R.map(v => D(c, v)));
      for (const u of R) { if (['bind', 'steal', 'haul', 'plant', 'crew', 'climb'].includes(u.o.k) || u.o.k === 'std' && lost) continue; if (lost && foes.filter(f => D(f, h.std) < 9).length < 2 && D(u, h.std) < 30) { order(S, u, { k: 'std' }); continue; } if (bears(S, u, hid)) { const d = downFoes.filter(d => D(d, u) < 26).sort(byD(u))[0]; if (d) { order(S, u, { k: 'bind', id: d.id }); continue; } }
        const val = p => D(p, c) + (K.at(p) ? 30 : 0) + (p.house === B.prey ? 0 : 22), t = [...foes].sort((p, q) => val(p) - val(q))[0], s = P.std; if (!hauler && ['home', 'ground'].includes(s.st) && !foes.some(f => D(f, s) < 11) && theirs.length <= 4 && D(u, s) < 45 && u !== holder && hostile(S, hid, B.prey)) { order(S, u, { k: 'steal', house: B.prey }); continue; }
        if (t && spread > 14 && D(u, t) > 17 && D(u, c) > 9 && u.o.k !== 'attack') { order(S, u, { k: 'move', x: c.x, z: c.z }); continue; } if (t && !(u.o.k === 'attack' && u.o.id === t.id && D(u, t) < 20)) order(S, u, { k: 'attack', id: t.id }); }
    } else if (B.mode === 'muster') {
      B.since += .6; const R = B.raiders.map(id => get(S, id)).filter(u => u && u.house === hid && !u.down); if (R.length < 2 || !hostile(S, hid, B.prey)) { B.mode = 'work'; B.raiders = []; B.at = 1e9; return; }
      if (B.since > 60 || R.every(u => low(u) > 72 && u.hp > u.max * .7)) { B.mode = 'raid'; B.since = 0; if (!S.bothAI && S.house[B.prey].works.tower >= 1) tell(S, B.prey, `The watchtower sees ${R.length} ${HOUSES[hid].name} fighters setting out`, h, 'alert'); const p = K.plan(hid).w(0, hid === 'boreas' ? -36 : -21); for (const u of R) if (u.o.k === 'rest') order(S, u, { k: 'move', ...p }); }
    } else if (S.t > B.at && B.prey && hostile(S, hid, B.prey) && mine.filter(u => u.hp > u.max * .6).length >= 3) {
      const pool = mine.filter(u => u.hp > u.max * .6), size = Math.min(B.size || 3, pool.length - 1); if (size >= 2) { const b = holder || [...pool].sort((p, q) => score(q) - score(p))[0], rest = pool.filter(u => u !== b).sort((p, q) => stat(q, 'might') - stat(p, 'might')).slice(0, size - 1); B.mode = 'muster'; B.since = 0; B.raiders = [b, ...rest].map(u => u.id); for (const u of rest) order(S, u, { k: 'rest' }); if (!holder && h.std.st === 'home') order(S, b, { k: 'std' }); } else B.at = 1e9;
    }
    const crew = mine.filter(u => !B.raiders.includes(u.id));
    if (downMine.length) { const d = downMine.find(d => !foes.some(f => D(f, d) < 9)), w = u => D(u, d) * (u.trait === 'mender' ? .5 : 1), m = d && crew.filter(fit).sort((p, q) => w(p) - w(q))[0]; if (m && D(m, d) < 60 && !crew.some(u => u.o.k === 'revive')) order(S, m, { k: 'revive', id: d.id }); }
    if (S.cache && S.t > S.cache.t + 12 && !mine.some(u => u.o.k === 'claim') && D(h, S.cache) < 62 && e.dark < .5) { const u = crew.filter(u => fit(u) && low(u) > 45 && !u.pack).sort((p, q) => q.swift - p.swift)[0]; if (u && !foes.some(f => D(f, S.cache) < 14)) order(S, u, { k: 'claim' }); }
    const job = Object.keys(h.works).find(w => h.works[w] < 1); if (job && e.dark < .5 && !crew.some(u => u.o.k === 'build')) { const u = crew.filter(u => u.o.k === 'gather' && !u.pack).sort((a, b) => b.craft - a.craft)[0]; if (u) order(S, u, { k: 'build', work: job }); }
    // One of them goes after meat and skins when nothing is pressing.
    if (Sim.wild && S.wild && !threats.length && B.mode === 'work' && e.dark < .25 && e.left > 80 && !e.storm && S.t > (B.hunt || 60) && !mine.some(u => u.o.k === 'hunt')) { B.hunt = S.t + rnd(150, 330); const u = crew.filter(u => fit(u) && low(u) > 60 && !u.pack && ['gather', 'idle'].includes(u.o.k) && (isBow(u) || gearOf(u, 'w').reach)).sort((a, b) => (isBow(b) ? 9 : 0) + b.swift - (isBow(a) ? 9 : 0) - a.swift)[0], q = u && Sim.wild.quarry(S, u); if (q && flat(q, h) < 62) order(S, u, { k: 'hunt', id: q.id }); else if (crew.length > 2) { const v = crew.filter(u => u.o.k === 'gather' && !u.pack)[0], n = S.nodes.find(n => n.look === 'hares' && K.ORDER[n.s] === hid); if (v && n && !crew.some(u => u.o.k === 'snare')) order(S, v, { k: 'snare', x: n.x + 6, z: n.z + 4 }); } }
    kitOut(S, hid, B, mine, crew);
    for (const u of [...crew, ...labour]) { if (holder === u && u.o.k === 'idle') { order(S, u, { k: 'plant' }); continue; } if (u.o.k !== 'idle' || wantsRest(S, u) || nearFoe(S, u, 13)) continue; order(S, u, e.dark > .6 ? { k: 'rest' } : { k: 'gather', auto: 1 }); }
  }

  // Used only when the physics engine isn't there: plain movement, bodies kept apart.
  function drift(S, dt) {
    const up = S.units.filter(u => !u.down); for (const u of up) { const v = hyp(u.vx, u.vz) * dt; if (v) { const w = u.tl - u.l; u.l = Math.max(0, u.l + (Math.abs(u.grade || 0) > 0 ? clamp(w, -Math.abs(u.grade) * v, Math.abs(u.grade) * v) : w * .2)); } u.x += u.vx * dt; u.z += u.vz * dt; u.kx = u.kz = 0; }
    for (let i = 0; i < up.length; i++) for (let j = i + 1; j < up.length; j++) { const a = up[i], b = up[j], dx = b.x - a.x, dz = b.z - a.z, d = hyp(dx, dz) || .01; if (d < .75) { const p = (.75 - d) * .25; a.x -= dx / d * p; a.z -= dz / d * p; b.x += dx / d * p; b.z += dz / d * p; } } for (const u of up) Object.assign(u, bank(u));
  }
  const bank = L.bank;

  // Someone whose orders make no sense any more drops them and stands guard, and everyone else carries on.
  let sick = 0; function turn(S, u, dt) { if (L.safe.strict) return act(S, u, dt); try { act(S, u, dt); } catch (e) { L.safe.note(`${u.o.k} order`, e); u.mv = u.nav = u.back = null; u.vx = u.vz = 0; guard(u); } }
  function step(S, dt, phys) {
    if (ended(S)) return; S.t += dt; weather(S, dt); const e = S.e = env(S);
    for (const id of IDS) { const h = S.house[id], ever = h.works.pyre >= 1, burn = (.035 + .13 * e.dark) * (id === 'hestia' ? .6 : 1) * (ever ? .5 : 1) * (h.works.shed >= 1 ? .75 : 1) * (1 + .3 * e.storm); if (h.works.well >= 1 && count(S, id)) h.water = Math.min(cap(h), h.water + .035 * dt); if (h.works.beds >= 1 && count(S, id)) h.food = Math.min(cap(h), h.food + .03 * dt); h.on = count(S, id) > 0; if (id === 'boreas' && h.on) h.water = Math.min(cap(h), h.water + .02 * dt);
      if (h.lit) { h.wood = Math.max(0, h.wood - burn * dt); if (h.wood <= 0 && !ever || !h.on) { h.lit = false; if (h.on) tell(S, id, 'The hearth has gone out. Fetch wood', h, 'alert'); } } else if ((h.wood > 3 || ever) && h.on) h.lit = true;
      const g = h.gate, P = K.plan(id); watchGate(S, id, h, g, P); if (h.on && g.hp < GATE && h.wood > 1 && !S.units.some(u => !u.down && hostile(S, u.house, id) && flat(u, P.gatePos) < 9)) { g.hp = Math.min(GATE, g.hp + (h.works.gate >= 1 ? 5 : 2.5) * dt); h.wood -= .08 * dt; if (g.down && g.hp > 90) { g.down = false; tell(S, id, 'Your gate is mended', P.gatePos, 'good'); } }
      if (h.works.tower >= 1 && (h.tcd = (h.tcd || 0) - dt) < 0) { const p = site(id, 'tower'), t = S.units.filter(u => !u.down && hostile(S, id, u.house) && flat(u, p) < 30 * e.see).sort((a, b) => flat(a, p) - flat(b, p))[0]; if (t) { h.tcd = 3.4; loose(S, { id: 'tower' + id, house: id, x: p.x, z: p.z, l: (p.l || 0) + 5.4, might: 3, swift: 5 }, t); } }
      if (h.works.den >= 1 && (h.dcd = (h.dcd || 0) - dt) < 0) { h.dcd = 1.6; const t = S.units.filter(u => !u.down && hostile(S, id, u.house) && flat(u, h) < 32 && !K.at(u)).sort((a, b) => flat(a, h) - flat(b, h))[0]; h.hunt = t ? t.id : null; if (t) hurt(S, t, 5, { id: 'pack', house: id, name: 'The pack', might: 2, x: t.x, z: t.z, ghost: 1 }, rnd(0, 6)); } }
    if (S.nodes.length < L.NODES.length && !S.guest) catchUp(S); if ((S.table = (S.table || 0) - dt) < 0) { S.table = 5; for (const h of IDS) S.house[h].many = variety(S, h); }
    for (const n of S.nodes) n.amt = Math.min(n.max, n.amt + n.grow * dt * (n.kind === 'food' ? 1.25 - e.m * .19 : 1)); for (const c of S.camps) c.t -= dt; S.camps = S.camps.filter(c => c.t > 0);
    judge(S, dt); for (const u of S.units) live(S, u, dt);
    if (S.seats) { const U = S.units, own = h => { for (const u of U) if (u.house === h && !u.down && !u.went) { u.went = 1; turn(S, u, dt); if (!u.chOn) u.ch = 0; } }, T = S.turn = !S.turn; for (const h of T ? IDS : [...IDS].reverse()) as(S, h, () => own(h)); for (const u of U) u.went = 0; } // each house moves while the rules are looking through its player's eyes
    else for (const u of S.units) if (!u.down) { turn(S, u, dt); if (!u.chOn) u.ch = 0; } L.safe('arrows', () => fly(S, dt)); if (!phys) drift(S, dt); else if (L.safe.strict) phys.step(S, dt); else try { phys.step(S, dt); sick = 0; } catch (e) { L.safe.note('physics', e); drift(S, dt); if (++sick === 20) { sick = 0; phys.heal(S); } }
    const up = S.units.filter(u => !u.down);
    for (const id of IDS) { const s = S.house[id].std; // standards
      if (s.st === 'carried') { const u = get(S, s.by); if (!u) { Object.assign(s, { st: 'ground', by: null, l: 0 }); continue; } const c = S.house[u.house]; s.x = u.x; s.z = u.z; s.l = u.l; if (u.house !== id && flat(u, { x: c.sx, z: c.sz }) < 3.5) { const P = K.plan(u.house), p = P.w(...P.prize); Object.assign(s, { st: 'trophy', by: null, of: u.house, x: p.x, z: p.z, l: 0, held: 0 }); u.o = { k: 'rest' }; renown(S, u.house, 8); shout(S, `${HOUSES[u.house].name} flies the captured ${HOUSES[id].name} standard`, c, me => u.house === me ? 'good' : id === me ? 'alert' : ''); } }
      else if (s.st === 'trophy') { const h = S.house[id]; if (!count(S, s.of) || !hostile(S, id, s.of)) Object.assign(s, { st: 'home', x: h.sx, z: h.sz, l: 0 }); else if (count(S, id) && (s.held += dt) >= HOLD) { if (human(S, id) && as(S, id, () => { if (S.over || S.refused || count(S, id) <= 2) return false; s.held = 0; S.kneel = s.of; return true; })) continue; for (const u of S.units) if (u.house === id) { join(S, u, s.of, 'captive', 25); each(S, me => { if (s.of === me) S.tally.bound++; }); } renown(S, s.of, 25); shout(S, `House ${HOUSES[id].name} kneels to ${HOUSES[s.of].name}`, h, me => s.of === me ? 'good' : 'alert'); s.held = -1e9; } }
      else if (s.st === 'ground') { const u = up.filter(u => sworn(u) && D(u, s) < 1.6 && !carrying(S, u) && (u.house === id || hostile(S, id, u.house))).sort((a, b) => D(a, s) - D(b, s))[0]; if (u) { take(S, u, id); if (u.house !== id) order(S, u, { k: 'haul' }); } }
      else if (s.st === 'moot') { s.moot = (s.moot || 0) + dt; if (s.moot > 30) { s.moot = 0; renown(S, id, 1); } const f = up.find(u => sworn(u) && hostile(S, id, u.house) && flat(u, s) < 2.2); if (f) { Object.assign(s, { st: 'ground', x: 2.2, z: 1.4 }); shout(S, `${first(f)} throws down the ${HOUSES[id].name} standard at the Moot`, s, me => id === me ? 'alert' : ''); } } }
    if (!S.cache && S.t > S.cacheAt && e.dark < .3) { const c = L.CAMPS[Math.random() * 3 | 0], a = Math.atan2(c.z, c.x) + rnd(.36, .62) * (Math.random() < .5 ? -1 : 1), r = rnd(18, 34); S.cache = { ...bank({ x: Math.cos(a) * r, z: Math.sin(a) * r }), n: 22, t: S.t }; shout(S, 'A runaway supply sled is coming down the valley', S.cache, 'alert'); }
    if (S.cache && S.t > S.cache.t + 3) { const c = S.cache, u = up.find(u => D(u, c) < 1.9); if (u) { for (const k of ['food', 'water', 'wood']) give(S, u.house, k, c.n); give(S, u.house, 'iron', 2); shout(S, `${first(u)} claims the supply sled for ${HOUSES[u.house].name}`, u, loot(u.house)); fx(S, 'up', c); S.cache = null; S.cacheAt = S.t + rnd(500, 900); } }
    each(S, () => { if ((S.seen -= dt) < 0 && !S.bothAI && !S.over) { S.seen = .4; look(S); for (const g of L.REGIONS) if (!S.found[g.id] && Fog.at(L.SPOT[g.id].x, L.SPOT[g.id].z) === 2) { S.found[g.id] = S.t; renown(S, S.me, 3); S.place = g.id; } for (const q of SECRETS) if (!S.found[q.id]) { const u = S.units.find(u => u.house === S.me && !u.down && flat(u, q) < (u.trait === 'pathfinder' ? 13 : 8) + (gearOf(u, 'c').sight ? 4 : 0)); if (u) { S.found[q.id] = S.t; say(S, `${first(u)} has noticed something`, q, 'good'); } }
      for (const n of S.nodes) if (n.id >= L.OLD.length && !S.found['n' + n.id] && Fog.at(n.x, n.z) === 2) { const u = S.units.filter(u => u.house === S.me && !u.down && sworn(u)).sort((a, b) => flat(a, n) - flat(b, n))[0], Q = L.named(n); if (!u || flat(u, n) > 46) continue; S.found['n' + n.id] = S.t; renown(S, S.me, 1); say(S, `${first(u)} has found ${L.the(n)}. ${Q.d}`, n, 'good'); break; } } });
    for (const id of IDS) if (!human(S, id)) { const B = S.brain[id]; if ((B.think -= dt) <= 0) { B.think = .6; L.safe('rival plans', () => think(S, id)); } }
    // When strangers with weapons reach your walls, whoever is resting or on routine work turns out without being told.
    each(S, () => { if (!S.bothAI && !S.over && (S.alarm = (S.alarm || 0) - dt) < 0) { S.alarm = .7; const H = S.house[S.me], th = up.filter(f => sworn(f) && hostile(S, S.me, f.house) && !on(S, f, 'hide') && flat(f, H) < 26); if (th.length && Sim.turnout && Sim.turnout(S, S.me, th)) { if (S.t - (S.rang || -999) > 60) { S.rang = S.t; say(S, 'The bell is ringing. Your people are lining up behind the gate', H, 'alert'); } } else if (th.length) { let n = 0; for (const u of up) if (u.house === S.me && sworn(u) && !u.plan && u.hp > u.max * .45 && low(u) > 18 && (u.o.k === 'rest' || u.o.k === 'gather' && u.o.auto || u.o.k === 'idle' || u.o.k === 'build' || u.o.k === 'craft') && flat(u, H) < 55) { const t = th.slice().sort((a, b) => D(a, u) - D(b, u))[0]; u.back = ['gather', 'build', 'craft'].includes(u.o.k) ? { ...u.o } : { k: 'rest' }; u.pack = null; u.bed = false; u.o = { k: 'attack', id: t.id }; n++; } if (n && S.t - (S.rang || -999) > 60) { S.rang = S.t; say(S, 'The bell is ringing. Your people are turning out to defend the walls', H, 'alert'); } } } });
    for (const f of S.fx) f.t += dt; S.fx = S.fx.filter(f => f.t < 1.4); each(S, me => { if (S.over || S.bothAI || count(S, me)) return; S.over = { win: alive(S).sort((a, b) => count(S, b) - count(S, a))[0], how: 'fallen' }; });
  }
  return { variety, knows, pickNode, catchUp, wild: null, LIE, done, list, unload, __hurt: hurt, __strike: strike, DAY, NIGHT, CYCLE, dayOf, rewind, DOWN, HOLD, GATE, BAG, IDS, HOUSES, STRAYS, persona, hard, pid, TRAITS, needs, shielded, armed, MODES, TREAT, SECRETS, Fog, newGame, step, order, may, env, get, stat, armour, gearOf, isBow, on, duel, fights, apart, ground, sworn, bears, carrying, barred, hostile, ally, pair, count, alive, D, flat, low, cond, first, art, spot, bank, chill, nearFoe, say, tell, shout, human, as, each, ended, sit, SEAT, beside, fx, give, stash, pay, can, cap, renown, trust, xp, equip, ability, oath, release, join, bond, site, shortest, visible, spied, eyes, foggy, sight, look, room, rnd, pickOne, guard, MOVES, PART, gait: pace, __go: go, __fall: fall, __perish: perish, __spot: spot, __loose: loose, siege: null, turnout: null, __drift: drift };
})();
if (typeof module !== 'undefined') module.exports = Sim;
