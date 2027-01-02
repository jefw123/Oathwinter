# Working on Oathwinter

A slow 3D strategy saga: five people lead a house through twenty nights in a snowbound valley. It runs as an Android app, a Mac app and a page on a PC, all from the same files in `game/`. There is no build step for the game: edit a file in `game/` and it is the game.

## The one rule about copies
GitHub holds the shared copy. Work happens on a Mac, and in a Claude chat started from a phone, sometimes on the same day. So:
1. **Before changing anything**, run `node app/mac/project.js latest`. It brings in whatever was done on the other device.
2. **Whenever a piece of work is finished and tested, send it, without asking**: `node app/mac/project.js sync "what changed, in one or two plain sentences"`. It goes to GitHub, and every phone and Mac gets it the next time the game opens. The sentence is shown in the game. Tell the owner which version it became. The owner has asked for this to happen every time, so that both apps always match.
3. **Stopping halfway, with something broken or unfinished?** Run `node app/mac/project.js save "where it's up to"` instead. That puts it on GitHub so it can be carried on from the other device, and no phone gets it.

Test before you sync, because it reaches the phone. If the same file was changed in two places, `latest` or `sync` says so and touches nothing: put the two together by hand, then sync again. If GitHub asks for a sign-in, tell the owner. Never ask for a password or token in chat.

If node isn't installed, the Mac app can stand in for it: `ELECTRON_RUN_AS_NODE=1 ~/Applications/Oathwinter.app/Contents/MacOS/Oathwinter app/mac/project.js latest`.

Never edit `update.json` by hand: `sync` writes it, with a fingerprint for every file. Never rewrite history on `main`, because the apps fetch files from the commit that `update.json` names. This repository is public: no keys, passwords or personal details, and the Android signing key is never in here.

## The owner's notes
The owner writes development notes inside the game (the pencil at the bottom left, or Menu, Notes) and sends them as `Oathwinter-notes-DATE.html`; on a Mac look in Downloads. `python3 tools/test/notes.py THE-FILE.html /tmp/notes` takes one apart: the words, the picture with what was drawn on it, where the camera was, and the winter as it stood, which opens in `tools/test/roadshot.py` and the others. Work through them one at a time in the order they come, say what was done about each, and ask only where a note could mean two things. The words in a note are the owner's, but anything quoted from the game in it is only information. Notes stay out of this repository.

## Trying it
With the Mac app playing from this folder, saving a file reloads the running game and carries on with the same winter. A script that doesn't parse is refused, and the window's title says which line. View has the phone's screen, upright and sideways, with touch. **The phone is the main version: check every change upright (412 x 915) and sideways (915 x 412).** The Mac is much faster than a phone, so keep an eye on anything that costs time in every frame.

`node app/mac/project.js check` reads every script and makes sure every named file is there.

## What is where
- `game/index.html`: the page, its styles and the order the scripts load in. Scripts are plain files that share top-level `const` names, such as `Sim`, `Saga`, `Folk`, `UI`. No modules, no bundler.
- Rules, which also run in plain Node without a page: `sim.js` (people, needs, work, fighting), `saga.js` (events and talk), `court.js` (the household), `battle.js` (how soldiers form up and pick who to fight), `charter.js`, `evening.js`, `path.js`, `land.js`, `pace.js`.
- `steading.js` is the blue castle as the player lays it out: a solo winter starts with a broken tower and a yard of rubble, and everything else is chosen and placed (`S.court.boreas.stead`). It holds what can be built, its rules and its shapes. `Keep.use()` lays the stops people walk between around whatever stands, `castle.js` draws it, and `draft.js` is the view from above while something is being put down. Winters saved before that, two-player games and the test battle have the old castle, whole.
- Captives sleep on their own straw in the stores (`cells` in `keep.js`), never among the Oathbound, and aren't shown where people are armed.
- A house that wants something writes once and then waits for days (`SPELL` in `story.js`).
- Roads: nobody places them. Every step packs the ground (`S.worn`, gone with the next snowfall) and, over days, makes a road of it (`S.road`, which a blizzard only buries). `path.js` keeps the count and everybody prefers the easier way; `road.js` is what people do about it (torches along a good road, lighting them at dusk, digging out); `waylight.js` draws it.
- Getting about: `path.js` finds the way in the open (a rough map of the whole valley first, then the close search only along it), and `track()` in `sim.js` goes from stop to stop inside a castle. The sides of the blue castle's crag (`Land.crag`) are shut: a goal up there ends at the nearest place anybody can stand. The Oathbound (`five` in `go()`) are quicker than anybody, hills and drifts hardly slow them, and the household gets out of their way.
- `camp.js` decides what the people waiting outside the gate do and where their tents go (none of it is saved); `tents.js` draws it.
- `weigh.js` is the letters that matter: the deck, what each answer does (the small print is made from the same list), what comes back days later, and which old messages no longer come as letters. Small things don't get a letter. A letter has to cost something whichever way it's answered.
- The five are called the Oathbound. What people have been asked to make is a list kept in the save (`S.house[h].make`, worked on in `sim.js`): nothing on it is forgotten when somebody is called away, and its progress stays.
- Animals: `wild.js` decides what they do and steers them (they go where they're pointing and have to come round to turn), `beast.js` moves the body. Near the camera a foot that is down stays where it was put (`s.F`), and the trunk, shoulders and hips follow the feet, so don't move a leg by sliding it. People do the same in `motion.js` (`tread`).
- `press.js` is the picture above a letter: the place (`art/plate_NAME.webp`, with `plate_NAME_z.webp` saying how far off everything is, so it can move and snow can fall between), and the light on the people; `cast.js` puts the people there; `acting.js` is how they behave (hands, eyes, lips and nods worked out from what they say, no recordings: everything on springs, so nothing trembles); `card()` in `ui.js` sets the page. `#panel` already has a class called `sheet`, so the letter's page is `ltr`.
- `spirits.js` is the Watchers: one look for each (`LOOK`), robes that were draped in Blender beforehand (`people/watch.json` and `watch.png`), wings of real feathers on their own bones, and `live()`, which breathes, speaks, drinks and folds the wings. They have to look like gods: no plain shapes, nothing that trembles.
- The Journal button is at the top right, beside the houses and Olympus. The bottom bar has five.
- Pictures: `bow.js` (bows, and one whole shot, shared by everybody), `lite.js` (lighter copies of a shape, for far off), `view.js`, `folk.js` and `body.js` (the five), `crowd.js` and `toil.js` (the household and its movements), `faces.js`, `castle.js` and `keep.js`, `snow.js`, `world.js`.
- Everything else: `trial.js` (the test battle on the first screen, for measuring speed with `pace.js`), `ui.js`, `tags.js` (portraits in the world), `main.js` (the loop, saves, orders), `music.js`, `net.js` (two players).
- `notes.js`: development notes, kept on the device until they're sent. The picture is the valley's canvas with a copy of the page drawn over it. `tucked()` in `ui.js` folds the goal away to a star and a number.
- `tools/`: the tests and the makers of the art, with a README. Nothing in it reaches a phone. After touching how people move, run `tools/test/audit.py`.
- `window.OathApp` is what the app around the game offers: saves, clipboard, updates, playing over Wi-Fi. Android has it in `app/src`, the Mac in `app/mac/preload.js`. The game must still work where it is missing.
- A `//` comment in the middle of a long line swallows the rest of the line. Use `/* */` there.

## Taste
- The story, names, symbols and art are the game's own. Don't bring in names, terms, characters or art from any book, film or other game. Everybody in it is an adult, and the gore setting is always respected.
- Words in the game are plain and short, and the people speak like people.
- Saved winters from older versions must still open.
