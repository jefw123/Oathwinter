/* What kind of castle it becomes. Four things to decide, and none of them has a right answer:
   FIT    a building that's up can be fitted out one of two ways.
   WING   each time the castle grows a size, it leans towards the wall, the hearth or the lamp. Three the same way earns the last of that road.
   CUSTOM how the house lives. A few at a time, and each one costs something.
   LOOK   its colours, its sign, its roof, its lamps and its name.
   This only says what there is and who has it. court.js and sim.js ask at(), and do the arithmetic. */
const Charter = (() => {
  const FIT = {
    hall: { of: 'Great hall', long: { n: 'Long tables', d: 'One more person comes to your gate each morning', c: { wood: 40 }, i: 'people' }, high: { n: 'A great chimney', d: 'The hearths burn a sixth less wood', c: { wood: 35, iron: 1 }, i: 'camp' } },
    kitchen: { of: 'Kitchen', smoke: { n: 'Smoking racks', d: 'Foragers bring home a fifth more food', c: { wood: 35 }, i: 'food' }, brew: { n: 'A brewhouse', d: 'All five trust you a little more each day', c: { wood: 30, water: 20 }, i: 'water' } },
    stable: { of: 'Stable', shed: { n: 'Long sledges', d: 'The Hands bring in a sixth more each trip', c: { wood: 45 }, i: 'pack' }, hounds: { n: 'Guard hounds', d: 'You hear when another house is coming for you, and there are more dogs in the yard', c: { wood: 25, food: 25 }, i: 'hunt' } },
    bunk: { of: 'Bunkhouse', stove: { n: 'Iron stoves', d: 'Nobody starts the day cold. The Hands work an eighth faster', c: { wood: 30, iron: 1 }, i: 'heat' }, bell: { n: 'A watch bell', d: 'Your soldiers take a sixth less damage at home', c: { wood: 25, iron: 1 }, i: 'gate' }, need: ['bunk', 4] },
    bed: { of: 'Long house', loom: { n: 'Weaving lofts', d: 'The Oathbound lose warmth an eighth slower', c: { wood: 35, hide: 1 }, i: 'a' }, bench: { n: 'Workbenches', d: 'Masons and smiths work a quarter faster', c: { wood: 45, iron: 1 }, i: 'hammer' }, need: ['bed', 4] },
    up: { of: 'Bedrooms', desk: { n: 'Studies', d: 'Scholars get there a third sooner', c: { wood: 45 }, i: 'book' }, altar: { n: 'A chapel', d: 'Faith gathers a third faster', c: { wood: 40, iron: 1 }, i: 'temple' }, need: ['up', 2] },
    forge: { of: 'Forge', works: 1, edge: { n: 'Grindstones', d: 'Your five hit a tenth harder', c: { wood: 30, iron: 3 }, i: 'fight' }, ring: { n: 'A mail bench', d: 'Your five take a twelfth less damage', c: { wood: 30, iron: 3 }, i: 'shield' } },
    tower: { of: 'Watchtower', works: 1, glass: { n: 'A long glass', d: 'Your five see a sixth further', c: { wood: 25, iron: 1 }, i: 'look' }, bows: { n: 'Heavy bows', d: 'The tower hits half as hard again', c: { wood: 40, iron: 2 }, i: 'w' } },
    stores: { of: 'Storehouse', works: 1, racks: { n: 'High racks', d: 'Holds 90 more of everything', c: { wood: 50 }, i: 'pack' }, sieve: { n: 'Salt barrels', d: 'The Oathbound eat a tenth less', c: { wood: 30, water: 15 }, i: 'food' } },
    drill: { of: 'Training yard', works: 1, spar: { n: 'Sparring rings', d: 'Your five learn a fifth faster, whatever they do', c: { wood: 35, hide: 1 }, i: 'star' }, wallof: { n: 'The shield line', d: 'Your soldiers hit a sixth harder', c: { wood: 35, iron: 2 }, i: 'gate' } }
  }, FITS = Object.keys(FIT), two = k => Object.keys(FIT[k]).filter(q => FIT[k][q].n);
  const ROAD = { wall: { n: 'The Wall', i: 'shield', c: '#6db3ff', d: 'Soldiers, and a gate that holds' }, hearth: { n: 'The Hearth', i: 'camp', c: '#ffb545', d: 'More people, and people who want to stay' }, lamp: { n: 'The Lamp', i: 'book', c: '#c79bff', d: 'Study, faith, and seeing further' } };
  const WING = [null,
    { wall: { n: 'Weapon racks', d: 'Your soldiers hit a tenth harder' }, hearth: { n: 'Herb beds', d: 'The Oathbound heal a little all the time they\u2019re home' }, lamp: { n: 'A lamp post', d: 'Faith gathers by itself, even without a priest' } },
    { wall: { n: 'A war horn on the roof', d: 'Your soldiers have a quarter more in them before they fall' }, hearth: { n: 'A dovecote', d: 'Your people eat a twelfth less' }, lamp: { n: 'A glass lantern on the roof', d: 'Your five see an eighth further' } },
    { wall: { n: 'Spiked boards', d: 'The gate stands half as long again' }, hearth: { n: 'Beehives', d: 'All five trust you more each day' }, lamp: { n: 'Coloured lamps', d: 'Scholars get there a quarter sooner' } },
    { wall: { n: 'The iron knight', d: 'Your soldiers take a fifth less damage' }, hearth: { n: 'A ribbon tree', d: 'Two more people come to your gate each morning' }, lamp: { n: 'The star stone', d: 'Every calling costs one less faith' } }];
  const CAP = { wall: { n: 'Fortress', d: 'Other houses think twice. Raids on you turn back once in three times' }, hearth: { n: 'Open house', d: 'The Hands work a sixth faster' }, lamp: { n: 'House of light', d: 'One more faith every morning' } };
  const CUSTOM = {
    door: { n: 'The open door', i: 'people', up: 'One more person at the gate each morning', dn: 'Everybody eats a twentieth more' }, hands: { n: 'Hands eat first', i: 'food', up: 'The Hands work a tenth faster', dn: 'Your soldiers hit a tenth softer' },
    songs: { n: 'Songs after supper', i: 'talk', up: 'All five trust you a little more each day', dn: 'Faith gathers a fifth slower' }, school: { n: 'Everybody learns', i: 'book', up: 'Learning a new trade takes half as long', dn: 'The Hands work a twentieth slower' },
    oath: { n: 'The soldiers\u2019 oath', i: 'fight', up: 'Your soldiers hit a sixth harder', dn: 'Soldiers eat half as much again' }, chairs: { n: 'Equal chairs', i: 'people', up: 'Power evens out between the Oathbound', dn: 'The five seats do half as much good' },
    hush: { n: 'Quiet by the lamp', i: 'temple', up: 'Study and faith come a quarter faster', dn: 'The Oathbound trust you a little less each day' }, waste: { n: 'Nothing wasted', i: 'pack', up: 'Everybody eats a tenth less', dn: 'The Oathbound trust you a little less each day' }
  };
  const CLOTH = { blue: ['Storm blue', '#2b5fd0'], ice: ['Ice', '#8fc4ea'], teal: ['Lake green', '#1f8f8c'], pine: ['Pine', '#2f6b43'], plum: ['Plum', '#6b3a86'], wine: ['Wine', '#8c2340'], ember: ['Ember', '#d1602a'], gold: ['Gold', '#d6a22e'], coal: ['Coal', '#33343c'], bone: ['Bone', '#d9cfb8'] };
  const ROOF = { slate: ['Slate', '#ffffff'], moss: ['Moss', '#a9c98a'], rust: ['Red tile', '#ff9a78'], honey: ['Straw', '#ffd98c'], night: ['Night', '#6f78a8'], frost: ['Pale stone', '#dfe9f4'] };
  const LAMP = { fire: ['Fire', '#ff9a48'], rose: ['Rose', '#ff7a8a'], green: ['Marsh light', '#8dff9a'], blue: ['Cold light', '#86c4ff'], violet: ['Violet', '#c69aff'], white: ['Moonlight', '#ffeccb'] };
  // Signs for the banners, in a box from -10 to 10
  const MARK = { none: ['Plain', ''], wind: ['Wind', 'M-9-3H3A3.200 3.200 0 1 0 0-6.500M-9 1H6.500A3.200 3.200 0 1 1 3.500 4.600M-9 5H-1A2.600 2.600 0 1 1-3.400 8'], peak: ['Mountain', 'M-9 7L-3-5L0 .5L3-4L9 7Z'], star: ['Star', 'M0-9L2.200-2.200L9 0L2.200 2.200L0 9L-2.200 2.200L-9 0L-2.200-2.200Z'], moon: ['Moon', 'M3-8.500A9 9 0 1 0 3 8.500A7 7 0 1 1 3-8.500Z'], tree: ['Pine', 'M0-9L4.500-3H2.500L6.500 3H1.500V8H-1.500V3H-6.500L-2.500-3H-4.500Z'], crown: ['Crown', 'M-8 6V-5L-3.500 0L0-7L3.500 0L8-5V6Z'], sword: ['Sword', 'M0-9L1.800-6V2.500H5V5H1.500V9H-1.500V5H-5V2.500H-1.800V-6Z'], wolf: ['Wolf', 'M-8-8L-3-4H3L8-8L7 1L2.500 4.500L0 9L-2.500 4.500L-7 1ZM-4-1L-1.500 1.200M4-1L1.500 1.200'], eye: ['Eye', 'M-9 0Q0-9 9 0Q0 9-9 0ZM0-3A3 3 0 1 0 .01-3Z'], hand: ['Hand', 'M-5 8V-1M-5-1V-5M-1.700 2V-8M1.700 2V-8M5 2V-6M-5 8H4Q6 4 5 2'], horn: ['Antlers', 'M0 8V1M0 1Q-5 1-7-7M0 1Q5 1 7-7M-5-2L-9-3M5-2L9-3M-3 .5L-3.500-5M3 .5L3.500-5'] }, LINES = { wind: 1, hand: 1, horn: 1 };

  const blank = () => ({ fit: {}, wing: {}, law: {}, look: { cloth: 'blue', roof: 'slate', lamp: 'fire', mark: 'wind', name: '' } }), of = C => C ? C.charter || (C.charter = blank()) : blank();
  const C_ = (S, h) => S.court && S.court[h] && S.court[h].charter || null;
  // Does this house have it? 'hall.long', 'wing.1.wall', 'law.door', 'cap.lamp'
  function at(S, h, q) { const c = C_(S, h); if (!c) return 0; const [a, b, d] = q.split('.'); return a === 'wing' ? c.wing[b] === d ? 1 : 0 : a === 'law' ? c.law[b] ? 1 : 0 : a === 'cap' ? road(c)[b] >= 3 ? 1 : 0 : c.fit[a] === b ? 1 : 0; }
  const road = c => { const n = { wall: 0, hearth: 0, lamp: 0 }; for (const k in c.wing) n[c.wing[k]]++; return n; };
  // How many sizes it has grown without anybody saying which way
  const due = C => { if (!C || !C.built) return 0; const c = of(C); for (let i = 1; i <= Math.min(4, C.built.st || 0); i++) if (!c.wing[i]) return i; return 0; };
  const rooms = C => C && C.built ? 1 + ((C.built.st || 0) >= 2 ? 1 : 0) + ((C.built.st || 0) >= 4 ? 1 : 0) : 1;
  const ready = (S, C, k) => { const F = FIT[k]; if (F.works) return S.house[S.me].works[k] >= 1 ? '' : 'Not built yet'; const b = C.built; if (!b) return 'Not built yet'; if (F.need) return b[F.need[0]] >= F.need[1] ? '' : k === 'up' ? `Needs ${F.need[1]} bedrooms` : `Needs ${F.need[1]} ${k === 'bunk' ? 'bunks' : 'beds'}`; return b[k] ? '' : 'Not built yet'; };
  return { FIT, FITS, two, ROAD, WING, CAP, CUSTOM, CLOTH, ROOF, LAMP, MARK, LINES, blank, of, at, road, due, rooms, ready };
})();
if (typeof module !== 'undefined') module.exports = Charter;
