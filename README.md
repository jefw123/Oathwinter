# Oathwinter
Fight to win


A slow 3D strategy saga in a snowbound valley. This repository holds the game and the Android app that plays it.

- `game/` is the game itself. The app shows exactly these files.
- `update.json` lists the current version and a fingerprint for every file. The app reads it when it opens and fetches only what changed.
- `app/` is the Android app: a full-screen window onto the game, a place to keep the save, and the updater. `app/build.sh` builds it and `app/release.py` prepares a new version.

Made with Three.js (MIT), Rapier (Apache 2.0), and the fonts Alegreya Sans and Grenze Gotisch (SIL Open Font License).
