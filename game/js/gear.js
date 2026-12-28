/* Things people carry, make and build. Plain data. */
const Gear = (() => {
  // What the animals give. n is one of them, p is many. The first seven are pelts.
  const GOODS = {
    hare: { n: 'Hare pelt', p: 'hare pelts', d: 'Soft, thin and warm. From snares, and from the warrens where people gather food' }, fox: { n: 'Fox pelt', p: 'fox pelts', d: 'Thick winter red. Foxes come to snares, and to other animals\u2019 kills' }, ermine: { n: 'Ermine', p: 'ermines', d: 'A stoat in its winter white. Only snares are quick enough' }, jackal: { n: 'Jackal skin', p: 'jackal skins', d: 'Tough and light. Jackals come down to the dead after a fight' },
    lynx: { n: 'Lynx pelt', p: 'lynx pelts', d: 'Silent to wear. Lynx keep to the high rocks and the deep wood' }, wolf: { n: 'Wolf pelt', p: 'wolf pelts', d: 'Turns any wind. The pack would like to keep them' }, bear: { n: 'Bearskin', p: 'bearskins', d: 'There is one bear in the valley, and it is asleep' },
    bone: { n: 'Bone', p: 'bone', d: 'From anything big enough to have some' }, horn: { n: 'Antler', p: 'antlers', d: 'From reindeer cows, who keep theirs all winter' }, tusk: { n: 'Boar tusk', p: 'boar tusks', d: 'Two to a boar, both at the wrong end' }, sinew: { n: 'Sinew', p: 'sinew', d: 'Thread, bowstring and binding' }, tallow: { n: 'Tallow', p: 'tallow', d: 'Fat for lamps, salve and long journeys' }, feather: { n: 'Feathers', p: 'feathers', d: 'Ptarmigan, mostly. Arrows need them' } };
  const PELTS = ['hare', 'fox', 'ermine', 'jackal', 'lynx', 'wolf', 'bear'], WORN = ['w', 'a', 'h', 'f', 'c'], wears = s => !!s && 'wahfc'.includes(s), SLOT = { w: 'Weapon', a: 'Armour', h: 'Head', f: 'Hands and feet', c: 'Kit' };
  // slot, name, words, and what it does: m might, ar share of a blow stopped, sw swiftness, heat heat-loss factor, sight metres, reach metres
  // slots: w weapon, a armour, h head, f hands and feet, c kit, u used up, q treasure. beast: how much harder it hits animals. hush: how much closer you get before anything notices
  const ITEMS = {
    staff:     { slot: 'w', n: 'Walking staff', d: 'Better than nothing', tool: 'staff', v: 4 },
    torch:     { slot: 'w', n: 'Pitch torch', d: 'Lights the way', tool: 'torch', sight: 4, v: 5 },
    stake:     { slot: 'w', n: 'Fire-hardened stake', d: 'A sapling, a knife and an evening by the fire', m: .5, reach: .35, tool: 'staff', v: 9 },
    spear:     { slot: 'w', n: 'Ash spear', d: 'Keeps trouble at arm\u2019s length', m: 1, reach: .5, tool: 'spear', v: 12 },
    axe:       { slot: 'w', n: 'Bearded axe', d: 'Fells trees a third faster', m: 2, tool: 'axe', chop: 1.35, v: 18 },
    sword:     { slot: 'w', n: 'Grey-steel sword', d: 'Plain, straight and well kept', m: 3, tool: 'sword', v: 34 },
    maul:      { slot: 'w', n: 'Quarry maul', d: 'Slow. Breaks gates twice as fast', m: 4, sw: -1, gate: 2, tool: 'maul', v: 30 },
    bow:       { slot: 'w', n: 'Yew bow', d: 'Shoots across a river, wind allowing', m: 1, bow: 1, tool: 'bow', v: 30 },
    glaive:    { slot: 'w', n: 'River glaive', d: 'A long blade for holding a ford', m: 3, reach: .8, tool: 'spear', mesh: 'glaive', v: 38 },
    thorn:     { slot: 'w', n: 'Thornwhisper', d: 'A bow from the Old Wood that never creaks', m: 4, bow: 1, tool: 'bow', fine: 1, v: 80 },
    rime:      { slot: 'w', n: 'Rimebite', d: 'Every cut lets the cold in', m: 4, chill: 14, tool: 'sword', fine: 1, v: 85 },
    cinder:    { slot: 'w', n: 'Cinderbrand', d: 'Still warm from a fire long out', m: 5, heat: .7, tool: 'axe', fine: 1, v: 85 },
    coat:      { slot: 'a', n: 'Quilted coat', d: 'Layers of wool and patience', ar: .08, heat: .82, look: 'coat', v: 12 },
    hide:      { slot: 'a', n: 'Boiled hide', d: 'Stiff, light and loud', ar: .15, look: 'hide', v: 20 },
    wolf:      { slot: 'a', n: 'Wolfskin mantle', d: 'Turns the night wind', ar: .06, heat: .55, look: 'wolf', v: 32 },
    mail:      { slot: 'a', n: 'Ring mail', d: 'Four thousand rings, all cold', ar: .26, sw: -1, heat: 1.1, look: 'mail', v: 42 },
    scale:     { slot: 'a', n: 'Scale coat', d: 'Heavy as a decision', ar: .33, sw: -1, look: 'scale', v: 56 },
    barrow:    { slot: 'a', n: 'Barrow-lord\u2019s plate', d: 'Strong. Whoever wears it sleeps badly', ar: .42, sw: -1, curse: 1, look: 'plate', fine: 1, v: 90 },
    shield:    { slot: 'c', n: 'Board shield', d: 'Turns blows aside. No use with a bow or a maul', ar: .1, shield: 1, v: 20 },
    lantern:   { slot: 'c', n: 'Storm lantern', d: 'See 8 metres further', sight: 8, v: 16 },
    snow:      { slot: 'c', n: 'Willow snowshoes', d: 'Deep snow no longer slows you', snow: 1, v: 14 },
    satchel:   { slot: 'c', n: 'Herb satchel', d: 'Mends people close by', mend: 1, v: 24 },
    ember:     { slot: 'c', n: 'Pocket ember', d: 'Lose heat a third slower', heat: .67, v: 22 },
    cord:      { slot: 'c', n: 'Nine-knot cord', d: 'Get up in half the time', grit: 1, v: 24 },
    feather:   { slot: 'c', n: 'Watcher\u2019s feather', d: 'Trust grows in whoever carries it', trust: 1, fine: 1, v: 60 },
    tonic:     { slot: 'u', n: 'Pine tonic', d: 'Restores 70 health', heal: 70, v: 10 },
    ration:    { slot: 'u', n: 'Smoked meat', d: 'A full belly, anywhere', feed: 70, v: 8 },
    knife:     { slot: 'w', n: 'Bone knife', d: 'Skins twice as fast as steel does', m: .7, tool: 'sword', mesh: 'knife', skin: 2, v: 10 },
    pick:      { slot: 'w', n: 'Antler pick', d: 'Finds bog iron twice as often', m: 1, tool: 'axe', mesh: 'pick', dig: 2, v: 17 },
    boarspear: { slot: 'w', n: 'Boar spear', d: 'A crossbar behind the blade, so it can\u2019t run up the shaft at you', m: 2.4, reach: .6, tool: 'spear', mesh: 'boarspear', beast: 1.7, v: 31 },
    hornbow:   { slot: 'w', n: 'Horn bow', d: 'Horn, wood and sinew. Short, and hits hard', m: 2.6, bow: 1, tool: 'bow', mesh: 'hornbow', v: 48 },
    harecoat:  { slot: 'a', n: 'Hare-fur coat', d: 'Forty small warm things, stitched into one', ar: .05, heat: .64, look: 'coat', fur: 'hare', v: 19 },
    jerkin:    { slot: 'a', n: 'Jackal jerkin', d: 'Cut close, for people who don\u2019t mean to be caught', ar: .13, sw: 1, heat: .86, look: 'hide', fur: 'jackal', v: 28 },
    lynxcloak: { slot: 'a', n: 'Lynx cloak', d: 'Animals and sentries notice you far too late', ar: .08, heat: .60, sight: 3, hush: .6, look: 'wolf', fur: 'lynx', v: 46 },
    boneplate: { slot: 'a', n: 'Bone-plate coat', d: 'No iron in it anywhere. Rattles', ar: .23, heat: .95, look: 'scale', fur: 'bone', v: 38 },
    ermine:    { slot: 'a', n: 'Ermine mantle', d: 'Whoever wears it gets listened to. The whole house trusts more', ar: .05, heat: .60, regal: 1, look: 'wolf', fur: 'ermine', v: 66 },
    bearcloak: { slot: 'a', n: 'Bearskin cloak', d: 'The warmest thing in the valley, now that the bear isn\u2019t using it', ar: .22, heat: .38, look: 'wolf', fur: 'bear', v: 72 },
    grey:      { slot: 'a', n: 'Greymantle', d: 'The great wolf, still looking out. No wolf will touch whoever wears it', ar: .16, heat: .42, kin: 1, look: 'wolf', fur: 'grey', fine: 1, v: 95 },
    // From the great beast. One winter, one of these
    hoarhide:  { slot: 'a', n: 'Old Hoar\u2019s hide', d: 'In the snow, nobody sees you until you stand up. The cold has given up on it', ar: .26, heat: .30, hush: .7, look: 'wolf', fur: 'hoar', fine: 1, myth: 1, v: 130 },
    ploughhide:{ slot: 'a', n: 'The Ploughman\u2019s coat', d: 'Bristles like wire, and as thick as a door. Arrows fall off it', ar: .40, heat: .66, look: 'hide', fur: 'bristle', fine: 1, myth: 1, v: 130 },
    crownhide: { slot: 'a', n: 'The Pale King\u2019s mantle', d: 'Whoever wears it goes through the trees without touching them', ar: .16, heat: .42, sw: 2, hush: .5, look: 'wolf', fur: 'pale', fine: 1, myth: 1, v: 130 },
    hoarclaw:  { slot: 'w', n: 'Hoarclaw', d: 'Four white claws on an ash haft. The cold gets in after them', m: 5, chill: 10, beast: 1.4, chop: 1.35, tool: 'axe', mesh: 'hoarclaw', fine: 1, myth: 1, v: 120 },
    furrow:    { slot: 'w', n: 'Furrow', d: 'Two tusks and a long pole. Goes through gates the way he did', m: 5, reach: .6, gate: 2, tool: 'spear', mesh: 'furrow', fine: 1, myth: 1, v: 120 },
    tine:      { slot: 'w', n: 'Kingstine', d: 'Three points of antler, and a child\u2019s bell tied on below them', m: 4, sw: 1, reach: .8, tool: 'spear', mesh: 'tine', fine: 1, myth: 1, v: 120 },
    harehood:  { slot: 'h', n: 'Hare-fur hood', d: 'Ears not included', heat: .87, fur: 'hare', v: 7 },
    foxhat:    { slot: 'h', n: 'Fox-fur hat', d: 'Warm, red and impossible to lose', heat: .80, fur: 'fox', v: 13 },
    wolfhood:  { slot: 'h', n: 'Wolf-head hood', d: 'With a wolfskin mantle, other wolves take you for one of theirs', m: .5, ar: .03, heat: .84, fur: 'wolf', v: 24 },
    antlers:   { slot: 'h', n: 'Antler helm', d: 'Hide and horn. Hard to sneak in', m: .6, ar: .07, fur: 'horn', v: 26 },
    tuskhelm:  { slot: 'h', n: 'Boar-tusk helm', d: 'Row on row of them, the old way', ar: .11, fur: 'tusk', v: 34 },
    mittens:   { slot: 'f', n: 'Hare-fur mittens', d: 'On a string, so nobody loses one', heat: .89, v: 6 },
    boots:     { slot: 'f', n: 'Reindeer boots', d: 'Hair on the soles. Quiet, warm and quick', sw: 1, heat: .87, hush: .8, v: 22 },
    bracers:   { slot: 'f', n: 'Bone bracers', d: 'For the arm you put up without thinking', ar: .06, v: 18 },
    quiver:    { slot: 'c', n: 'Fox-tail quiver', d: 'An archer shoots a third faster', quick: 1.33, v: 24 },
    lamp:      { slot: 'c', n: 'Tallow lamp', d: 'See 5 metres further, and keep your hands warm', sight: 5, heat: .86, v: 15 },
    furs:      { slot: 'c', n: 'Sleeping furs', d: 'Mend twice as fast while resting, anywhere', heat: .74, bed: 1, v: 26 },
    warhorn:   { slot: 'c', n: 'Hunting horn', d: 'Wolves and jackals keep their distance', dread: 1, v: 22 },
    pemmican:  { slot: 'u', n: 'Pemmican', d: 'A full belly and warm feet', feed: 95, warm: 30, v: 12 },
    broth:     { slot: 'u', n: 'Marrow broth', d: 'Warms from the inside', feed: 35, warm: 70, v: 9 },
    salve:     { slot: 'u', n: 'Tallow salve', d: 'Restores 100 health', heal: 100, v: 14 },
    thaw:      { slot: 'q', n: 'Thaw-stone', d: 'Warm as a hand. There are three in the valley', v: 0, fine: 1 }
  };
  // cost in stores; days of patience are measured in seconds of work; needs: the workshop it is made in
  const RECIPES = [['staff', { wood: 5 }, 30], ['stake', { wood: 9 }, 70], ['torch', { wood: 4 }, 25], ['spear', { wood: 8, iron: 1 }, 110], ['knife', { bone: 2 }, 45], ['bow', { wood: 12, hide: 1 }, 150], ['pick', { horn: 1, wood: 5 }, 80], ['boarspear', { wood: 8, iron: 1, sinew: 1, tusk: 1 }, 140],
    ['axe', { wood: 6, iron: 2 }, 150, 'forge'], ['maul', { wood: 10, iron: 4 }, 200, 'forge'], ['sword', { iron: 4, wood: 2 }, 220, 'forge'], ['hornbow', { horn: 2, sinew: 2, wood: 6 }, 210, 'carver'],
    ['coat', { hide: 2 }, 110], ['harecoat', { hare: 5 }, 120], ['hide', { hide: 4 }, 150], ['jerkin', { jackal: 3, sinew: 1 }, 140], ['wolf', { wolf: 3, sinew: 1 }, 180], ['boneplate', { bone: 8, hide: 2, sinew: 2 }, 220, 'carver'], ['lynxcloak', { lynx: 2, sinew: 1 }, 190, 'tannery'], ['ermine', { ermine: 5, hare: 2 }, 240, 'tannery'], ['bearcloak', { bear: 1, sinew: 2 }, 230, 'tannery'], ['mail', { iron: 6 }, 260, 'forge'], ['scale', { iron: 8, hide: 2 }, 300, 'forge'],
    ['harehood', { hare: 2 }, 50], ['foxhat', { fox: 1 }, 55], ['wolfhood', { wolf: 1, sinew: 1 }, 90], ['antlers', { horn: 2, hide: 1 }, 120, 'carver'], ['tuskhelm', { tusk: 4, hide: 1, sinew: 1 }, 170, 'carver'], ['mittens', { hare: 1 }, 35], ['boots', { hide: 2, sinew: 1 }, 100], ['bracers', { bone: 4, hide: 1 }, 90, 'carver'],
    ['shield', { wood: 10, hide: 1 }, 120], ['snow', { wood: 8, hide: 1 }, 45], ['lantern', { iron: 2 }, 50], ['lamp', { tallow: 2, bone: 1 }, 40], ['quiver', { fox: 1, hide: 1, feather: 4 }, 80], ['furs', { hare: 3, hide: 1 }, 90], ['warhorn', { horn: 1 }, 70, 'carver'],
    ['tonic', { food: 6, water: 6 }, 30], ['ration', { food: 9, wood: 2 }, 30], ['broth', { bone: 2, water: 6 }, 30], ['salve', { tallow: 2, water: 4 }, 35], ['pemmican', { food: 8, tallow: 1 }, 40]].map(([id, cost, t, need]) => ({ id, cost, t, need }));
  // kind: guard, food, craft, hall. The panel lists them that way
  const WORKS = {
    gate:    { n: 'Iron-bound gate', d: 'Twice as strong, and it mends faster', kind: 'guard', cost: { wood: 40, iron: 4 }, t: 90 },
    stakes:  { n: 'Sharpened stakes', d: 'Anyone rushing your gate is slowed and cut. Animals keep away from the wall', kind: 'guard', cost: { wood: 35 }, t: 70 },
    tower:   { n: 'Watchtower', d: 'Sees far, and shoots at enemies near the gate', kind: 'guard', cost: { wood: 60, iron: 2 }, t: 120 },
    gallery: { n: 'Fighting gallery', d: 'Your archers reach a third further from inside the walls, and hit harder', kind: 'guard', cost: { wood: 45, hide: 2 }, t: 110 },
    cauldron:{ n: 'Gate cauldron', d: 'Boiling water for whoever is beating on the gate. Uses 3 water a time', kind: 'guard', cost: { wood: 20, iron: 4 }, t: 80 },
    beacon:  { n: 'Beacon', d: 'Seen from everywhere. People find their way home a quarter faster, and you see further', kind: 'guard', cost: { wood: 40, tallow: 2 }, t: 80 },
    kennel:  { n: 'Kennels', d: 'Two hounds. They guard the walls, warn you, and go out with your hunters', kind: 'guard', cost: { wood: 30, hide: 2, food: 25 }, t: 90 },
    stores:  { n: 'Storehouse', d: 'Hold 300 of everything. Food keeps', kind: 'food', cost: { wood: 50 }, t: 90 },
    smoke:   { n: 'Smokehouse', d: 'Meat from the hunt goes half as far again', kind: 'food', cost: { wood: 35, iron: 1 }, t: 80 },
    cellar:  { n: 'Root cellar', d: 'Nothing spoils. The house eats a fifth less', kind: 'food', cost: { wood: 30 }, t: 90 },
    well:    { n: 'Deep well', d: 'A little water all day, without leaving the walls', kind: 'food', cost: { wood: 20, iron: 3 }, t: 120 },
    shed:    { n: 'Woodshed', d: 'Dry wood burns a quarter slower', kind: 'food', cost: { wood: 30 }, t: 70 },
    sled:    { n: 'Sled shed', d: 'Everyone brings home a third more each trip', kind: 'food', cost: { wood: 30, hide: 1 }, t: 80 },
    forge:   { n: 'Forge', d: 'Make axes, swords, mauls and mail', kind: 'craft', cost: { wood: 45, iron: 3 }, t: 110 },
    tannery: { n: 'Tannery', d: 'Work lynx, ermine and bear. One skin in three yields a second', kind: 'craft', cost: { wood: 35, water: 20, hide: 1 }, t: 100 },
    carver:  { n: 'Carver\u2019s bench', d: 'Make things from bone, antler and tusk', kind: 'craft', cost: { wood: 25, bone: 2 }, t: 80 },
    trapper: { n: 'Trapper\u2019s hut', d: 'Set twice as many snares, and they catch twice as often', kind: 'craft', cost: { wood: 30, hide: 1 }, t: 80 },
    fletcher:{ n: 'Fletcher\u2019s bench', d: 'Arrows fly true and hit a quarter harder', kind: 'craft', cost: { wood: 25, feather: 5 }, t: 80 },
    loom:    { n: 'Loom', d: 'Blankets for all. Everyone loses heat a tenth slower', kind: 'craft', cost: { wood: 25, hare: 3 }, t: 100 },
    healer:  { n: 'Healer\u2019s tent', d: 'Wounds close twice as fast', kind: 'hall', cost: { wood: 20, hide: 3, food: 15 }, t: 80 },
    bunks:   { n: 'Fur-lined bunks', d: 'People are rested, fed and warm again in half the time', kind: 'hall', cost: { wood: 20, hare: 4 }, t: 70 },
    bath:    { n: 'Bathhouse', d: 'Steam, birch twigs and gossip. Trust grows in everyone who is home', kind: 'hall', cost: { wood: 45, iron: 1, water: 20 }, t: 110 },
    table:   { n: 'Long table', d: 'A supper together at dusk. Trust and strength for whoever makes it back', kind: 'hall', cost: { wood: 40 }, t: 90 },
    drill:   { n: 'Training yard', d: 'Fighters gain experience while they are home', kind: 'hall', cost: { wood: 30, hide: 1 }, t: 80 },
    ravens:  { n: 'Raven loft', d: 'Each morning a raven shows you where the herd is, and something you haven\u2019t seen', kind: 'hall', cost: { wood: 25, feather: 4 }, t: 80 },
    shrine:  { n: 'Shrine', d: 'Your watchers look in more often, and more kindly', kind: 'hall', cost: { wood: 25, tallow: 1 }, t: 90 },
    trophy:  { n: 'Trophy wall', d: 'A little renown every day for each kind of beast you have brought down', kind: 'hall', cost: { wood: 20, horn: 2 }, t: 70 },
    pyre:    { n: 'Everburning pyre', d: 'The hearth never goes out and burns half the wood', kind: 'hall', cost: { wood: 70, iron: 3 }, t: 130, h: 'hestia' },
    floors:  { n: 'Warm floors', d: 'Hot air under the flagstones. Home warms and heals half as fast again', kind: 'hall', cost: { wood: 45, iron: 4 }, t: 130, h: 'hestia' },
    horn:    { n: 'Storm horn', d: 'Enemies near Galehold freeze and slow', kind: 'guard', cost: { wood: 40, iron: 6 }, t: 130, h: 'boreas' },
    bolt:    { n: 'Bolt thrower', d: 'Reaches enemies 45 metres out, whatever the wind', kind: 'guard', cost: { wood: 45, iron: 5, sinew: 3 }, t: 140, h: 'boreas' },
    den:     { n: 'Wolf den', d: 'The pack hunts enemies near Wildgarth', kind: 'guard', cost: { wood: 30, food: 50, hide: 2 }, t: 130, h: 'pan' },
    beds:    { n: 'Mushroom beds', d: 'Food from the dark, all winter', kind: 'food', cost: { wood: 30, water: 25 }, t: 110, h: 'pan' }
  };
  // where each work stands: right, outward, which way its back faces, height, and where the builder stands. Found by fit.mjs
  const SITES = {
    hestia: { gate: [0, -11.9], stakes: [0, -16.1, 0, 0, -1.5, -10.1], tower: [-5.4, -10.3], gallery: [0, -12.9, 0, 0, -1.5, -10.1], cauldron: [0, -12.1, 0, 0, 1.5, -10.1], beacon: [9.97, -6.98, 2.18, 0, 8.94, -6.26], kennel: [1.52, 12.03, 0.13, 0, 1.35, 10.69], stores: [-9.7, -6.3], smoke: [-10.38, 5.75, -1.07, 0, -9.11, 5.05], cellar: [5.95, -3.27, 2.07, 0, 4.68, -2.57], well: [-11.42, -3.73, -1.89, 0, -10.04, -3.28], shed: [0.61, 8.58, -3.14, 0, 0.61, 9.73], sled: [3.34, 8.76, -3.14, 0, 3.34, 10.11], forge: [10.4, -4.1], tannery: [-1.45, 11.74, -0.12, 0, -1.28, 10.35], carver: [11.7, 3.22, 1.3, 0, 10.54, 2.9], trapper: [-2.71, -4.81, 0, 0, -2.71, -6.21], fletcher: [3.72, 11.62, 0.31, 0, 3.35, 10.48], loom: [-8.02, -9.12, -2.42, 0, -7.22, -8.22], healer: [-10.9, 0.1], bunks: [0, 3, 0, 6], bath: [5.86, -8.04, 1.57, 0, 4.06, -8.04], table: [11.4, 0.04, 1.57, 0, 9.9, 0.04], drill: [-3.74, -7.8, -2.69, 0, -3.18, -6.63], ravens: [-5.84, -7.32, -3.14, 0, -5.84, -6.12], shrine: [-6.11, -4.71, -2.23, 0, -5.12, -3.95], trophy: [7.23, 10.02, 0.63, 0, 6.64, 9.21], pyre: [4.4, -11], floors: [-3.91, 8.76, -3.14, 0, -3.91, 9.96] },
    boreas: { gate: [0, -11.4], stakes: [0, -15.600000000000001, 0, 0, -1.3, -9.9], tower: [-2.5, 1.5, 0, 9.9, -1, 0.2], gallery: [0, -12.4, 0, 0, -1.3, -9.9], cauldron: [0, -11.6, 0, 0, 1.3, -9.9], beacon: [0, -2.35, 0, 10.8, 0, -0.6], kennel: [-6.14, -5.02, -1.57, 0, -4.89, -5.02], stores: [8.29, -2.85, 1.9, 0, 6.3, -2.17], smoke: [-8.73, -0.81, -1.57, 0, -7.38, -0.81], cellar: [-1.9, 3.5, -1.57, 0, -0.55, 3.5], well: [-8.8, 0.64, -1.5, 0, -7.46, 0.55], shed: [-7.28, -5.84, -2.25, 0, -6.42, -5.15], sled: [-3.83, -6.14, -2.58, 0, -3.17, -5.08], forge: [5.67, -7.37, 2.49, 0, 4.29, -5.58], tannery: [8.61, 0.05, 1.57, 0, 7.31, 0.04], carver: [3.34, -9.89, 2.82, 0, 2.96, -8.75], trapper: [3.45, -5.97, 2.62, 0, 2.8, -4.84], fletcher: [5.25, 9.03, 0.53, 0, 4.65, 7.99], loom: [-8.28, -6.29, -2.22, 0, -7.33, -5.57], healer: [-8.74, -3.59, -1.96, 0, -6.7, -2.75], bunks: [0, 3, 0, 6], table: [8.71, 3.3, 1.45, 0, 7.4, 3.5], bath: [-3.45, -9.41, -2.79, 0, -2.9, -7.91], drill: [8.53, -5.88, 2.17, 0, 7.54, -5.2], ravens: [-4.7, 4.6, -1.2, 10.8, -3, 4.6], shrine: [8.81, 1.72, -3.14, 0, 8.81, 2.97], trophy: [-4.42, 9.57, -0.43, 0, -4, 8.66], horn: [5, 1.6, 1.6, 10.8, 2.9, 1.2], bolt: [2.9, -1.35, 2.6, 10.8, 1.5, 0.3] },
    pan: { gate: [0, -11.6], stakes: [0, -15.8, 0, 0, -1.5, -10], tower: [-4.7, -10.8], gallery: [0, -12.6, 0, 0, -1.5, -10], cauldron: [0, -11.799999999999999, 0, 0, 1.5, -10], beacon: [10.06, 0.47, 0, 0, 10.06, -0.78], kennel: [5.23, 5.61, -1.57, 0, 6.58, 5.61], stores: [-10.6, 2.2], smoke: [-10.77, 5.09, -1.13, 0, -9.46, 4.47], cellar: [11.43, -3.17, 1.84, 0, 10.04, -2.78], well: [-0.41, 9.06, -3.14, 0, -0.41, 10.51], shed: [1.86, 12.19, 0.15, 0, 1.69, 11.05], sled: [-4.27, 7.67, -1.57, 0, -2.92, 7.67], forge: [8.2, -8.3], tannery: [-5.88, 2.11, -1.23, 0, -4.56, 1.63], carver: [6.14, -1.99, 1.88, 0, 5, -1.62], trapper: [1.58, 8.81, -3.14, 0, 1.58, 10.21], fletcher: [3.45, 8.87, -1.57, 0, 4.65, 8.87], loom: [-5.63, 5.57, 0, 0, -5.63, 4.37], healer: [-8.3, -8.3, 0, 0, -6.5, -8.5], bunks: [0, 3, 0, 6], bath: [-11.13, -3.26, -1.86, 0, -9.4, -2.75], table: [11.97, -0.43, 1.57, 0, 10.47, -0.43], drill: [-8.1, -0.94, -3.14, 0, -8.1, 0.36], ravens: [-7.39, 8.04, 1.57, 0, -8.59, 8.04], shrine: [9.67, -2.23, -3.14, 0, 9.67, -0.98], trophy: [-2.52, 12.35, 0, 0, -2.52, 11.35], den: [4.9, -10.7], beds: [9.31, 7.76, 0.88, 0, 8.35, 6.96] } };
  { const LW = typeof Land !== 'undefined' ? Land : require('./land.js'); if (LW.WARD) Object.assign(SITES.boreas, { fletcher: [-5.2, 19.4, -1.57, 0, -4, 19.4], trophy: [4.4, 29.4, 0, 0, 3.6, 28.4], table: [7.4, 13.6, 0, 0, 6.6, 14.6] }); } // these stood in the way through to the lower ward
  const words = c => Object.entries(c).map(([k, v]) => `${v} ${GOODS[k] ? v === 1 ? GOODS[k].n.toLowerCase() : GOODS[k].p : k}`).join(', ');
  return { ITEMS, RECIPES, WORKS, SITES, GOODS, PELTS, WORN, SLOT, wears, words };
})();
if (typeof module !== 'undefined') module.exports = Gear;
