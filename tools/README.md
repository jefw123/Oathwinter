# The workshop

What the game is tested with, and what some of its art is made with. None of it is part of the game, and no phone ever gets it.

## test
Python scripts that open the real game in Chrome, off screen, and either measure something or save a picture of it. Once:

    pip3 install playwright pillow numpy

Run them from `tools/test`. Google Chrome has to be installed (or set `CHROME` to where it is). `GAME` below is `../../game`.

| | |
|---|---|
| `bash run4.sh GAME log.txt` | the everyday check: a long winter, random tapping, errands all over the valley, the gates at night, an old save |
| `python3 audit.py GAME 1005 120` | how people get about from the blue castle in valley 1005: anybody stuck, lost, slow or jumping |
| `python3 hunts.py GAME 1005 8` | the same for hunting |
| `python3 inout.py 1005`, `trip.py` | every room to outside; one person's trip, step by step |
| `python3 roadshot.py save.json 412 915 out.jpg` | roads and torches in a saved winter |
| `python3 wshot.py`, `wlet.py 412 915 out.jpg`, `olyshot.py` | the Watchers alone, in letters, on Olympus |
| `python3 bfilm.py`, `actfilm.py`, `poses.py` | animals walking, acting in the letters, people's poses: strips of frames |
| `node econs.cjs ../../game/js 20 1 boreas mild`, `bash runecon.sh name` | whole winters played without a picture, for balance |
| `node plancost.cjs`, `relief.cjs`, `geo.cjs` | how long finding a way takes; how steep the valleys are; a map of who can stand where |
| `python3 notes.py FILE.html folder` | takes apart the notes the owner sends from the game |
| `python3 cm.py ../../game/js/*.js` | a `//` in the middle of a line |

The top of each script says what it takes. Always look at 412 x 915 and 915 x 412.

## art
`beasts` makes the animals (`game/beasts`) and `watch` the Watchers' robes (`game/people/watch.*`). Both need Blender's Python module: `pip3 install bpy`.
