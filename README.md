# Oathwinter
Fight to win


A slow 3D strategy saga in a snowbound valley. This repository holds the game and the Android app that plays it.

- `game/` is the game itself. The app shows exactly these files.
- `update.json` lists the current version and a fingerprint for every file. The app reads it when it opens and fetches only what changed.
- `app/` is the Android app: a full-screen window onto the game, a place to keep the save, the updater, and the link between two phones on the same Wi-Fi. `app/build.sh` builds it and `app/release.py` prepares a new version. `app/oathwinter.apk` is the built app.
- `app/mac/` is the Mac app. It plays the same game, and can play straight from a copy of this folder while you work on it. `app/mac/build.py` builds it.
- `CLAUDE.md` says how to work on the game, and how to keep two places in step.
- `app/pc.py` packs the whole game into one page that plays on a computer.

Made with Three.js (MIT), Rapier (Apache 2.0), and the fonts Alegreya Sans and Grenze Gotisch (SIL Open Font License).
