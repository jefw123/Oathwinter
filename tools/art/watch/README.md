# The Watchers' robes and bodies

These make `people/watch.json` and `people/watch.png`. They need Python with `bpy` (Blender), `numpy` and `Pillow`.

1. `dump.py` writes the game's own standing and sitting poses to `poses.json`.
2. `body.py` puts the body in a pose; `cloth.py` drapes cloth over it with Blender's cloth simulation.
3. `robes.py` lists each garment and runs them one by one into `out/`.
4. `pack.py` squeezes `out/` into the two files the game loads. `see.py` draws a quick picture to check.

The faces, wings, crowns and light are made in the game itself: `js/spirits.js`.
