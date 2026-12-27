/* A winter in sittings. One day is one sitting: it opens on a page that says what happened in the night, how everybody is, and the one thing that has to be settled this morning, and it closes on a
   page once the fire's low and people are in bed, with the thing that will be waiting tomorrow. That last part is always true. It's read off the state of the winter, never made up.
   This is the rules half: when the day is over, what's worth telling, sleeping through to morning and being woken. ui.js draws the pages. Two people playing together keep the old rhythm. */
const Daybook = (() => {
  const M = typeof Sim !== 'undefined' ? Sim : require('./sim.js'), G = typeof Saga !== 'undefined' ? Saga : require('./story.js'), K = typeof Keep !== 'undefined' ? Keep : require('./keep.js'), L = typeof Land !== 'undefined' ? Land : require('./land.js'), GR = typeof Gear !== 'undefined' ? Gear : require('./gear.js');
  const { first, sworn, IDS, HOUSES } = M, ART = GR.WORKS, hy = Math.hypot, D = (a, b) => hy(a.x - b.x, a.z - b.z), nm = h => HOUSES[h].name, OPT = { Hearts: () => typeof Hearts !== 'undefined' ? Hearts : null, Ruin: () => typeof Ruin !== 'undefined' ? Ruin : null, Wish: () => typeof Wish !== 'undefined' ? Wish : null }, opt = (n, f) => { const g = OPT[n] ? OPT[n]() : null; try { return g ? f(g) : null; } catch { return null; } };
  const solo = S => !!(S && S.saga && !S.seats && !S.bothAI && !S.guest), ours = S => S.units.filter(u => u.house === S.me && sworn(u)), hold = S => S.house[S.me];
  const snap = S => { const h = hold(S); return { food: h.food, water: h.water, wood: h.wood, n: ours(S).length, down: ours(S).filter(u => u.down).map(u => u.id), j: S.t }; };
  const book = S => S.saga.book || (S.saga.book = { st: 'day', n: S.e.n, was: snap(S), log: [], page: null, ln: S.ln || 0 });
  M.sittings = S => solo(S) && S.e.n > 1; // from the second day, the morning's page asks the question instead of the clock

  /* ---- Is it safe to go to bed? ---- */
  function trouble(S, soft) {
    const H = hold(S), us = ours(S); { const d = M.frail && us.find(u => u.down > 0 && M.frail(S, u)); if (d) return `${first(d)} is dying`; } if (S.duel || S.exec) return 'fight'; if ((S.burn || []).some(f => f.h === S.me)) return 'Fire'; if ((S.eng || []).length && S.eng.some(g => D(g, H) < 90)) return 'They\u2019re bringing something up to the walls';
    if (us.some(u => u.ice)) return 'Somebody is in the water'; if (us.some(u => u.hurt > 0 && u.hp > 0 && !u.down)) return 'fight'; if (H.std.st !== 'home') return 'Your standard isn\u2019t in the hall';
    if (S.units.some(f => sworn(f) && !f.down && f.house !== S.me && M.hostile(S, S.me, f.house) && (D(f, H) < 58 || us.some(u => !u.down && D(u, f) < 26)))) return 'There are strangers outside';
    if (us.some(u => ['attack', 'bind', 'steal', 'raise'].includes(u.o.k) || u.o.plot) || IDS.some(h => h !== S.me && M.bears && us.some(u => M.bears(S, u, h)))) return 'out';
    if (S.wild && us.some(u => !u.down && !K.at(u) && S.wild.A.some(a => !a.in && a.hp > 0 && a.mad && D(a, u) < 22))) return 'Something is after your people';
    if (!soft && us.some(u => !u.down && !K.at(u) && u.o.k !== 'idle')) return 'out'; if (!soft && us.some(u => u.down > 0 && !K.at(u))) return 'out'; return null; }

  /* ---- What will be waiting in the morning. Each of these is something the winter really is about to do ---- */
  function hooks(S) { const e = S.e, out = [], add = (w, k, t) => out.push({ w, k, t }), us = ours(S), H = hold(S), B = book(S), left = S.nights - e.n, others = IDS.filter(h => h !== S.me && M.count(S, h));
    if (left <= 0) { add(99, 'sun', 'This is the last night. The pass opens at first light.'); return out; }
    for (const h of others) { const b = S.brain[h]; if (b && b.mode === 'raid' && b.prey === S.me) add(90, 'std', `There are torches moving at ${G.GRkeep(h)}. ${nm(h)} is getting ready to come here.`); else if (M.hostile(S, h, S.me)) add(46, 'std', `You\u2019re at war with ${nm(h)}, and it was quiet today. Too quiet, some of them think.`); }
    const om = opt('Ruin', R => R.omen && R.omen(S)) ; if (om && left > 1) add(84, om === 'cough' ? 'heat' : 'look', { storm: 'Low black cloud is coming over the north ridge. Tomorrow will bring a blizzard.', cough: 'Somebody was coughing before bed, and trying to do it quietly.', slope: 'The snow on the high slopes is hanging by a thread. Anyone who walks under it tomorrow should walk softly.', ice: 'The river ice was groaning tonight. You could hear it from the wall.' }[om]);
    const q = S.myth; if (!q && e.n === 2 && S.nights >= 8) add(86, 'hunt', 'Something very big crossed the snow beyond the wall tonight. By morning there\u2019ll be tracks.'); else if (q && q.st !== 'dead' && q.nt === e.n) add(52, 'hunt', 'The beast went by in the night. There\u2019s a fresh sign somewhere out there.');
    const R = S.saga.tr; if (R && R.id != null && (R.st === 'day' || R.st === 'wait')) add(80, 'people', 'You heard the floor creak, and then a door. One of your six isn\u2019t asleep.');
    for (const h of others) { const p = S.pact[M.pair(S.me, h)]; if (p && p.until > S.t && p.until - S.t < M.CYCLE) add(66, 'talk', `Your ${p.kind} with ${nm(h)} runs out tomorrow. Nobody has said what comes after.`); }
    if ((e.n + 1) % 5 === 0 && others.length) add(74, 'talk', 'The council meets tomorrow. All three houses will be waiting for your answer.');
    const tz = tease(S); if (tz) add(62, tz[0], tz[1]);
    const WI = opt('Wish', X => X.hooks(S)); if (WI) for (const [w, k, t] of WI) add(w, k, t); const HE = opt('Hearts', X => X.hooks(S)); if (HE) for (const [w, k, t] of HE) add(w, k, t);
    const eat = M.count(S, S.me) * .095 / 10 * M.CYCLE, fd = H.food / Math.max(.1, eat); if (fd < .8) add(78, 'food', fd < .25 ? 'The food is gone. Breakfast is whatever somebody finds before it.' : 'There\u2019s breakfast in the stores, and not much after it.'); if (H.wood < 14) add(70, 'wood', 'The woodpile is down to the splinters. The fire may not last until morning.');
    const sick = us.find(u => u.ill), low = us.find(u => u.down > 0) || us.find(u => u.hp < u.max * .4); if (low) add(64, 'heat', `${first(low)} is badly hurt. You\u2019ll know more in the morning.`); else if (sick) add(50, 'heat', `${first(sick)} is still sick, and the others have started sleeping further away.`);
    const sad = [...us].sort((a, b) => a.trust - b.trust)[0]; if (sad && sad.trust < 32) add(58, 'people', `${first(sad)} sat apart tonight. That can\u2019t go on much longer.`);
    const w = Object.keys(H.works).find(k => H.works[k] > .05 && H.works[k] < 1); if (w && ART[w]) add(48, 'work', `The ${ART[w].n.toLowerCase().replace(/^(the|a|an) /, '')} is ${H.works[w] > .7 ? 'nearly done' : H.works[w] > .4 ? 'half built' : 'started'}. Tomorrow it could be standing.`);
    if (left <= 3) add(60, 'sun', left === 1 ? 'One more day, and then the pass opens.' : `${left} more days until the pass opens. Nobody says it out loud.`);
    const un = L.REGIONS.filter(g => !S.found[g.id]); if (un.length) add(20, 'look', `Nobody has set foot in ${un[0].name.replace(/^The /, 'the ')} yet.`); add(10, 'sun', 'Tomorrow will be colder. It always is, this side of midwinter.');
    for (const x of out) if (x.k + x.t.slice(0, 14) === B.said) x.w -= 45; return out.sort((a, b) => b.w - a.w); }

  /* ---- Tomorrow's question is settled tonight, so the evening can hint at it ---- */
  const HINT = { peddler: ['walk', () => 'There\u2019s a lantern coming down from the pass, and something jingling. Whoever it is will be here by morning.'], quarrel: ['fight', (a, b) => `${a} and ${b} went to bed without a word to each other. The whole hall heard it.`], theft: ['food', () => 'Somebody counted the bread twice tonight, and got a smaller number the second time.'], feast: ['heat', () => 'They\u2019re whispering about something down by the fire, and they stop when you come in.'],
    fever: ['heat', a => `${a} left supper on the plate and went to bed holding the wall.`], pup: ['peat', () => 'Something small is crying outside the gate. It\u2019s been going on since dark.'], challenge: ['fight', a => `${a} has asked for a word with you in the morning. In front of everyone.`], confess: ['talk', a => `${a} stopped at your door tonight, thought better of it, and went away again.`], roof: ['work', () => 'The roof is making a noise it hasn\u2019t made before.'],
    swear: ['link', a => `${a} has been sitting nearer the fire than captives sit. They want to ask you something.`], petition: ['link', a => `${a} asked the guard when you usually get up.`], informer: ['look', a => `${a} knows something, and has been deciding all evening who to tell.`], beaten: ['link', a => `There was a sound from where the captives sleep. ${a} says it was nothing.`] };
  const name = (S, id) => { const u = S.units.find(u => u.id === id); return u ? first(u) : null; };
  function plan(S) { const B = book(S), q = S.saga.queue; if (B.next || q.length || (S.e.n + 1) % 5 === 0 || S.e.n >= S.nights) return; const e = S.e; S.e = { ...e, night: false }; try { G.camp(S); } finally { S.e = e; } B.next = q.pop() || null; }
  function tease(S) { const c = book(S).next, h = c && HINT[c.id]; if (!h) return null; const a = name(S, c.args.a), b = name(S, c.args.b); return c.args.a && !a || c.args.b && !b ? null : [h[0], h[1](a, b)]; }

  /* ---- The day, told short ---- */
  const cut = t => { t = String(t).replace(/^[^.:]{2,40}: /, ''); if (t.length <= 118) return t; const i = t.slice(0, 118).search(/[.!?][\u201d"]?\s[^.!?]*$/); return i > 30 ? t.slice(0, i + 1).trim() + (/[\u201d"]/.test(t[i + 1] || '') ? t[i + 1] : '') : t.slice(0, 112).replace(/\s+\S*$/, '') + '\u2026'; };
  function told(S, l, most) { const seen = new Set(), rank = x => x.tone === 'bad' || x.tone === 'alert' ? 2 : x.tone === 'good' ? 1 : 0, u = l.filter(x => !seen.has(x.t) && seen.add(x.t)); return u.map((x, i) => [rank(x), i, x]).sort((a, b) => b[0] - a[0] || b[1] - a[1]).slice(0, most).sort((a, b) => a[1] - b[1]).map(a => a[2]); }
  function dusk(S) { plan(S); const B = book(S), h = hooks(S), e = S.e, j = S.saga.journal.filter(x => x.d === e.n && (x.kind === 'world' || x.kind === 'place') && !/: |\u201c/.test(x.text)).slice(-2).map(x => ({ t: cut(x.text), tone: '' })); B.page = 'dusk'; B.st = 'dusk'; B.sum = [...told(S, B.log, 3 - Math.min(1, j.length)), ...j.slice(-1)]; B.hook = h[0]; B.also = h[1] && h[1].w >= 60 && h[1].k !== h[0].k ? h[1] : null; B.said = h[0].k + h[0].t.slice(0, 14); B.now = snap(S); }

  /* ---- Bed, and what gets you out of it ---- */
  function sleep(S) { const B = book(S); B.page = null; B.st = 'night'; B.sleep = 1; B.log = []; B.calm = 0; B.down = ours(S).filter(u => u.down).map(u => u.id); }
  const upLate = S => { const B = book(S); B.page = null; B.st = 'up'; B.log = []; };
  function wake(S, why) { const B = book(S); B.sleep = 0; B.st = 'woken'; B.calm = 0; B.why = why; M.say(S, why === 'fight' ? 'Wake up. There\u2019s fighting' : `Wake up. ${why}`, hold(S), 'alert'); }
  M.daybreak = S => { if (!solo(S)) return false; const B = book(S); B.night = told(S, B.log, 4); B.log = []; B.sleep = 0; B.st = 'day'; B.n = S.e.n; B.slept = B.now; B.was = snap(S); B.page = 'dawn'; B.res = null;
    const q = S.saga.queue, oth = IDS.some(h => h !== S.me && M.count(S, h)); if (S.e.n % 5 === 0 && oth) G.ask(S, 'council', { q: S.e.n / 5 - 1 }, 1); else { if (B.next) { B.next.t = S.t; q.push(B.next); } if (!G.card(S)) G.camp(S); } B.next = null; return true; };

  function tick(S, dt) { if (!solo(S) || !S.e || M.ended(S)) return; const B = book(S), e = S.e; if ((B.tk = (B.tk || 0) - dt) > 0) return; B.tk = .5;
    for (const l of S.log) if (l.id > B.ln) { B.ln = l.id; if (['good', 'bad', 'alert'].includes(l.tone) && !/^Wake up|noticed something/.test(l.text)) { B.log.push({ t: l.text, tone: l.tone }); if (B.log.length > 24) B.log.splice(0, 6); } }
    if (B.sleep) { const w = trouble(S, 1); if (w && w !== 'out') return wake(S, w); const d = ours(S).find(u => u.down > 0 && !B.down.includes(u.id)); if (d && (e.left > 25 || M.last)) return wake(S, `${first(d)} is ${M.last ? 'dying' : 'down'}`); if (!e.night) B.sleep = 0; return; }
    if (B.page || !e.night || B.st === 'up' || B.st === 'dusk') return; const at = e.tc - M.DAY; if (at < 130 || e.left < 22) return; if (trouble(S, at > 168)) { B.calm = 0; return; } if ((B.calm = (B.calm || 0) + .5) >= (B.st === 'woken' ? 12 : 3)) { B.again = B.st === 'woken'; dusk(S); } }
  return { tick, book, solo, trouble, hooks, dusk, sleep, upLate, cut, asleep: S => solo(S) && !!(S.saga.book && S.saga.book.sleep) };
})();
if (typeof module !== 'undefined') module.exports = Daybook;
