/* Who's still alive. Six come up from the Choosing, and the winter is about how many of them walk down to the pass when it opens. One is enough. More is better.
   Somebody who goes down no longer gets up by themselves. The time on their ring is the time they have. Reach them and they live; if nobody does, they're gone for good, and it's written down
   when, and what it was. S.saga.roll: one entry a person, { p, n, name, look, six, st, d, why, by, to }. st: alive, dead, held (a captive somewhere), left (gone over to another house). */
const Roll = (() => {
  const M = typeof Sim !== 'undefined' ? Sim : require('./sim.js'), G = typeof Saga !== 'undefined' ? Saga : require('./story.js'), SG = typeof Siege !== 'undefined' ? Siege : require('./siege.js');
  const { first, sworn, pid, HOUSES } = M, D = (a, b) => Math.sqrt((a.x - b.x) ** 2 + (a.z - b.z) ** 2 + ((a.l || 0) - (b.l || 0)) ** 2), TIME = 80, LEAN = { gentle: .45, mild: .68, harsh: .82 };
  const LONG = { gentle: 1.35, mild: 1, harsh: .75 }, solo = S => !!(S && S.saga && !S.seats && !S.bothAI && !S.guest), own = (S, u) => solo(S) && u.house === S.me && sworn(u), ours = S => S.units.filter(u => own(S, u)), nm = h => HOUSES[h] ? HOUSES[h].name : h;
  const WHY = { hunger: 'starved', thirst: 'died of thirst', cold: 'froze', cough: 'was taken by the cough', fever: 'died of a wound that went bad', ice: 'drowned under the ice', snow: 'was dug out too late', beast: 'was killed by', fight: 'fell fighting', blood: 'was killed at your own fire by', wounds: 'died of their wounds' };
  // What happened to them, in a few words, after their name
  function fate(r) { if (r.st === 'alive') return ''; if (r.st === 'held') return r.own ? 'betrayed you, and works in chains' : `is a captive of ${nm(r.to)}`; if (r.st === 'left') return r.to ? `went over to ${nm(r.to)}` : 'walked out'; const w = WHY[r.why] || WHY.wounds; return /by$|fighting$/.test(w) ? r.by ? `${w} ${r.by}` : r.why === 'fight' ? 'fell in a fight' : 'was killed' : w; }
  const cause = u => u.why || 'wounds';

  function book(S) { if (S.saga.roll) return S.saga.roll; const six = (S.choice || []).map(c => c.w).filter(Boolean), us = ours(S), R = S.saga.roll = []; const add = (u, s) => R.push({ p: pid(u), n: first(u), name: u.name, look: u.look, six: s ? 1 : 0, st: 'alive', d: 0 }); const all = S.units.concat(S.dead || []);
    // A winter that was already going when this began: its six are the ones from the Choosing, or whoever was there first
    const ids = six.length ? six : [0, 1, 2, 3, 4, 5].map(i => S.me[0] + i); for (const p of ids) { const u = all.find(u => pid(u) === p); if (u) add(u, 1); else { const o = p[0] === 'o', P = o ? M.STRAYS[+p.slice(1)] : HOUSES[S.me].people[+p.slice(1)]; if (P) R.push({ p, n: P[0].split(' ')[0], name: P[0], look: o ? 18 + +p.slice(1) : null, six: 1, st: 'alive', d: 0 }); } } for (const u of us) if (!R.some(r => r.p === pid(u))) add(u, 0); return R; }

  // Goes down the list, and notices anyone it has changed for
  function call(S) { const R = book(S), day = S.e.n; for (const u of ours(S)) if (!R.some(r => r.p === pid(u))) R.push({ p: pid(u), n: first(u), name: u.name, look: u.look, six: 0, st: 'alive', d: 0, on: day });
    for (const r of R) { const u = S.units.find(u => pid(u) === r.p), x = u ? u.house === S.me && sworn(u) ? 'alive' : !sworn(u) ? 'held' : 'left' : 'dead'; if (x === r.st && (x !== 'held' || r.to === u.house)) continue; if (r.st === 'dead') { if (x !== 'alive') continue; } const dd = !u && (S.dead || []).find(u => pid(u) === r.p); r.st = x; r.d = day; r.t = S.t; r.to = u ? u.house : null; r.own = u && u.house === S.me ? 1 : 0; if (x === 'dead') { r.why = dd ? cause(dd) : 'wounds'; r.by = dd && dd.slain || null; } } return R; }

  const tally = S => { const R = book(S), six = R.filter(r => r.six); return { six: six.filter(r => r.st === 'alive').length, of: six.length, more: R.filter(r => !r.six && r.st === 'alive').length, dead: R.filter(r => r.st === 'dead').length, held: R.filter(r => r.st === 'held').length }; };

  /* ---- Going down, and what happens when the time runs out ---- called by the rules */
  M.frail = own;
  // Every time somebody drops from hunger, thirst or cold there's less of them left, and less time. A decent day puts some of it back
  M.span = (S, u) => { if (!own(S, u)) return 0; if (['hunger', 'thirst', 'cold', 'cough', 'fever'].includes(u.why)) u.worn = (u.worn || 0) + 1; return u.full = TIME * (LONG[S.mode] || 1) * .62 ** Math.max(0, (u.worn || 0) - 1); };
  M.last = (S, u) => { if (!own(S, u) || M.gearOf(u, 'c').grit) return false; const S_ = S.saga;
    // The very last of them has nobody to wait for. Once in a winter that's enough to get up on
    if (!ours(S).some(v => v !== u && !v.down) && !S_.wind) { S_.wind = 1; G.note(S, `Nobody was coming. ${first(u)} got up anyway.`); return false; }
    const n = first(u), k = u.hitk && S.t - u.hitk.t < 400 ? u.hitk : null; u.slain = u.slain || (['fight', 'beast'].includes(u.why) && k ? k.by : null); for (const i of u.inv || []) M.stash(S, S.me, i); u.inv = []; const said = typeof Wish !== 'undefined' && Wish.last(S, u); M.__perish(S, u, null); if (said && S.gone) for (const q of S.gone) if (q.id === u.id) q.quiet = 1; call(S); const r = book(S).find(r => r.p === pid(u)); M.say(S, `${n} ${r ? fate(r) : 'is dead'}`, u, 'bad'); return true; };

  // While it's still going on around them nobody can get through, so the time all but stops until it's over
  // What there is to eat near by gets buried as the snow goes on. Late in the winter it's what you put by, what you hunt, and how far you'll walk. 1: all of it can be got at
  M.lean = S => { if (!solo(S) || !S.e) return 1; const x = Math.min(1, (S.e.n + S.e.tc / M.CYCLE) / S.nights), q = Math.max(0, Math.min(1, (x - .12) / .68)); return 1 - LEAN[S.mode || 'mild'] * q * q * (3 - 2 * q); };
  // They've had your standard for two days, and you wouldn't come to terms. They come and settle it: two people, half the stores, and the flag thrown down in the yard
  M.seize = (S, id, by) => { if (!solo(S) || id !== S.me) return false; const H = S.house[id], us = ours(S).filter(u => !u.down).sort((a, b) => a.trust - b.trust).slice(0, Math.max(0, Math.min(1, ours(S).length - 1))); for (const u of us) M.join(S, u, by, 'captive', 25); for (const k of ['food', 'water', 'wood', 'iron']) { const n = (H[k] || 0) / 2; H[k] -= n; M.give(S, by, k, n); } Object.assign(H.std, { st: 'home', by: null, x: H.sx, z: H.sz, l: 0, held: 0 }); S.refused = 0; sate(S, by); M.renown(S, id, -15); for (const u of ours(S)) M.trust(S, u, -8); M.say(S, `${nm(by)} came for what they were owed`, H, 'bad'); G.note(S, `${nm(by)} came through the gate at first light, took ${us.length ? `${us.map(first).join(' and ')} and ` : ''}half of everything, and threw your standard down in the yard.`); call(S); return true; };
  // Whoever has just taken something from you stays home for a few days to enjoy it. And nobody sends more against a house than there are people in it
  const sate = (S, h) => { (S.saga.sated = S.saga.sated || {})[h] = S.t + M.CYCLE * 3; };
  M.sated = (S, h, prey) => solo(S) && prey === S.me && !!S.saga.sated && S.saga.sated[h] > S.t;
  M.fairly = (S, prey) => solo(S) && prey === S.me ? Math.max(2, ours(S).length) : 9;
  // One raid can only carry off so many
  M.enough = (S, u) => own(S, u) && !!S.saga.took && S.t - S.saga.took.t < 420 && S.saga.took.n >= 1;
  M.full = (S, prey) => solo(S) && prey === S.me && !!S.saga.took && S.t - S.saga.took.t < 420 && S.saga.took.n >= 1;
  // Somebody taken alive isn't lost yet. They hold out for five days before they'll swear to anyone else, and until then they can be bought back
  M.loyal = (S, u) => solo(S) && u.born === S.me && u.house !== S.me && !sworn(u) && S.t - (u.taken || 0) < 5 * M.CYCLE;
  M.ransom = (S, h) => solo(S) ? 35 + 15 * (S.saga.bought || 0) + (M.hostile(S, h, S.me) ? 20 : 0) : 35;
  const held = (S, r) => r.st === 'held' && !r.own ? S.units.find(u => pid(u) === r.p) : null, days = (S, u) => Math.max(0, Math.ceil(5 - (S.t - (u.taken || 0)) / M.CYCLE));
  function buy(S, r) { const u = held(S, r); if (!u) return { ok: false, text: 'There\u2019s nobody to buy back.' }; const h = u.house, k = M.ransom(S, h); if (!M.pay(S, S.me, { wood: k })) return { ok: false, text: `They want ${k} wood for ${first(u)}. You have ${Math.floor(S.house[S.me].wood)}.` }; M.give(S, h, 'wood', k); M.release(S, u); S.saga.bought = (S.saga.bought || 0) + 1; for (const v of ours(S)) M.trust(S, v, 5); S.saga.queue = S.saga.queue.filter(c => !(c.id === 'oursheld' && c.args.a === u.id)); return { ok: true, text: `${first(u)} is on the way home.` }; }
  function letters(S) { for (const r of S.saga.roll) { if (r.st !== 'held') { r.wrote = 0; continue; } const u = held(S, r); if (u && !r.wrote && S.t - r.t > 55 && !S.e.night) { r.wrote = 1; G.ask(S, 'oursheld', { h: u.house, a: u.id }, 1); } } }
  M.taken = (S, t, by) => { if (!own(S, t) || by.house === S.me) return; const q = S.saga.took; if (q && S.t - q.t < 420) q.n++; else S.saga.took = { t: S.t, n: 1 }; sate(S, by.house); };
  M.slowly = (S, u) => !!u.pinned;
  // People don't step over a friend. Anyone near enough, and not fighting, goes by themselves. Anyone further off has to be sent
  const free = u => sworn(u) && !u.down && !u.ice && !u.cl && !(u.hurt > 0) && u.hp > u.max * .18 && !['revive', 'attack', 'crew', 'climb', 'push', 'douse', 'pull', 'bind'].includes(u.o.k);
  const foes = (S, p, r) => S.units.some(f => sworn(f) && !f.down && f.house !== S.me && M.hostile(S, S.me, f.house) && D(f, p) < r), going = (S, v) => S.units.filter(u => u.o.k === 'revive' && u.o.id === v.id && !u.down);
  function go(S, u, v) { const b = ['gather', 'build', 'craft'].includes(u.o.k) ? { ...u.o } : null; u.bed = false; u.berth = null; if (!M.order(S, u, { k: 'revive', id: v.id })) return false; u.back = b; return true; }
  const best = (S, v, far) => ours(S).filter(u => u !== v && free(u) && D(u, v) < far).sort((a, b) => D(a, v) * (a.trait === 'mender' ? .5 : 1) - D(b, v) * (b.trait === 'mender' ? .5 : 1))[0];
  function tick(S, dt) { if (!solo(S) || !S.e || M.ended(S)) return; const g = S.saga; if ((g.rollT = (g.rollT || 0) - dt) > 0) return; g.rollT = .5; call(S); if (g.rollD !== S.e.n) { g.rollD = S.e.n; for (const u of ours(S)) if (u.worn && Math.min(u.food, u.water, u.heat) > 40) u.worn--; } doorstep(S); rout(S); letters(S);
    for (const v of ours(S)) { v.pinned = v.down > 0 && foes(S, v, 12) ? 1 : 0; if (v.down > 0 && !v.under && !v.ice) { if (v.down < (v.full || TIME) - 4 && !going(S, v).length && !foes(S, v, 9)) { const u = best(S, v, 26); if (u) go(S, u, v); } }
      // Word of it before they drop
      else if (!v.down && v.hp < v.max * .5 && v.warn !== S.e.n) { const k = v.food <= 0 ? 'starving' : v.water <= 0 ? 'dying of thirst' : v.heat <= 0 ? 'freezing' : null; if (k) { v.warn = S.e.n; M.say(S, `${first(v)} is ${k}`, v, 'alert'); } } }
    if (!ours(S).length && !S.over) S.over = { win: null, how: 'fallen' }; }

  /* A house that's been beaten flat isn't put to the sword. Whoever did it takes what they can carry and goes, and then the toughest of yours gets up off the floor and starts on the others */
  // Anybody who goes down on another house's doorstep is carried in, not left in the snow
  function doorstep(S) { for (const v of ours(S)) { if (!(v.down > 0) || v.under || v.ice || v.down > (v.full || TIME) - 10) continue; for (const h of M.IDS) { if (h === S.me || !M.hostile(S, S.me, h) || D(v, S.house[h]) > 38) continue; const by = S.units.find(f => f.house === h && sworn(f) && !f.down && D(f, v) < 24); if (by) { M.bind(S, by, v); break; } } } }
  function rout(S) { const g = S.saga, us = ours(S); if (!us.length || us.some(u => !u.down)) { g.rout = 0; return; } g.rout = (g.rout || 0) + .5; const near = S.units.filter(f => sworn(f) && !f.down && f.house !== S.me && M.hostile(S, S.me, f.house) && us.some(u => D(f, u) < 34)), H = S.house[S.me];
    if (g.rout >= 9 && near.length) { for (const h of new Set(near.map(f => f.house))) { const B = S.brain[h], T = S.house[h], took = []; if (near.some(f => f.house === h && D(f, H) < 32)) for (const k of ['food', 'water', 'wood', 'iron']) { const n = Math.floor((H[k] || 0) * (k === 'water' ? .2 : .5)); if (n > 0) { H[k] -= n; M.give(S, h, k, n); took.push(k); } } sate(S, h); B.mode = 'work'; B.raiders = []; B.at = 1e9; B.last = S.t; for (const f of S.units) if (f.house === h && !f.down) { if (M.bears(S, f)) M.order(S, f, { k: 'plant' }); else M.order(S, f, { k: 'rest' }); } M.say(S, `${nm(h)} ${took.length ? 'took what they could carry, and went' : 'left you where you fell'}`, H, 'bad'); G.note(S, `${nm(h)} beat everyone in the house to the ground${took.length ? ', emptied half the stores' : ''} and went home.`); } }
    if (us.length > 1 && g.rose !== S.e.n && g.rout >= 16) { const u = [...us].filter(u => !u.under && !u.ice).sort((a, b) => b.grit - a.grit || b.down - a.down)[0]; if (u && !foes(S, u, 11)) { g.rose = S.e.n; u.down = 0; u.hp = Math.max(u.hp, u.max * .3); for (const k of ['food', 'water', 'heat']) u[k] = Math.max(u[k], 24); u.o = { k: 'idle' }; M.fx(S, 'up', u); M.say(S, `${first(u)} is up. Just`, u, 'good'); } } }

  /* ---- The button ---- */
  function trouble(S) { if (!solo(S)) return []; return ours(S).filter(u => u.down > 0 && !u.under && !u.ice && !foes(S, u, 9)).sort((a, b) => a.down - b.down).map(u => { const n = going(S, u).length; return { k: 'dying', id: 'd' + u.id, x: u.x, z: u.z, l: u.l, t: S.wild && S.wild.packs.some(p => p.st === 'maul' && p.man === u.id) ? `Wolves have ${first(u)}` : `${first(u)} is dying`, b: n ? 'More hands' : 'Send help', v: u.down / (u.full || TIME) }; }); }
  function answer(S, id) { const v = S.units.find(u => 'd' + u.id === id); if (!v) return null; const u = best(S, v, 1e9); return u && go(S, u, v) ? [u] : []; }
  { const t0 = SG.trouble, a0 = SG.answer; SG.trouble = S => trouble(S).concat(t0(S)).slice(0, 3); SG.answer = (S, id) => trouble(S).some(q => q.id === id) ? answer(S, id) : a0(S, id); }

  /* ---- How it ends ---- */
  const NUM = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], cap = s => s[0].toUpperCase() + s.slice(1);
  function ending(S) { const T = tally(S), R = book(S), n = T.six, L = R.filter(r => r.six && r.st === 'alive'), l = L.length ? L[0].n : '', how = S.over.how; if (how === 'fallen') return ['Nobody came down', `The pass opens, in its own time. No one walks out of ${G.GRkeep(S.me)} to see it. In a corner of the hall a small lamp is still lit, and ${T.of === 6 ? 'six' : NUM[T.of]} cups are hanging on their hooks.`];
    const with_ = T.more ? ` ${cap(NUM[T.more] || String(T.more))} more ${T.more > 1 ? 'walk' : 'walks'} with them who weren\u2019t yours when the snow came, and ${T.more > 1 ? 'are' : 'is'} now.` : '', tail = how === 'accord' ? ' There are three smokes in the valley behind them, and one road between.' : how === 'alone' ? ' Behind them, yours is the only smoke in the valley.' : how === 'stones' ? ' The ice went out in a single night, by your hand, and nobody at the pass believes a word of it.' : '';
    const t = n === 0 ? ['A borrowed fire', `Not one of the six is left. But the fire never went out, and the people who sat down at it later are the ones who walk to the pass and say whose house it is.`] : n === T.of ? ['Every one of them', `The pass opens, and ${NUM[n]} people walk down to look at it. The traders count them, and then count again. Nobody brings a whole house through.`] : n === 1 ? [`Only ${l}`, `One set of footprints goes down to the pass. ${l} is carrying ${NUM[T.of]} cups on a string, and won\u2019t sell any of them.`] : n === T.of - 1 ? [`${cap(NUM[n])} of the ${NUM[T.of]}`, `They come down to the pass together, and leave a gap in the line where somebody ought to be walking. Nobody tells them to close up.`] : [`${cap(NUM[n])} of the ${NUM[T.of]}`, `${cap(NUM[n])} people come down to the pass, thinner than they went up. They know the names of all the ones who didn\u2019t, and they say them, in order, to the first person who asks how the winter was.`];
    return [t[0], t[1] + (n ? with_ : '') + tail]; }
  // For the first screen and the last: the best you've done, by how long and how hard
  const mark = S => { const T = tally(S); return T.six * 10 + Math.min(9, T.more); };
  return { TIME, held, days, buy, book, call, tally, fate, tick, trouble, answer, ending, mark, solo, own, ours, going };
})();
if (typeof module !== 'undefined') module.exports = Roll;
