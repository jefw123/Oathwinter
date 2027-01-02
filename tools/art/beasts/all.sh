#!/bin/sh
# builds every animal, then packs them
for a in "wolf jackal" "fox lynx" "bear boar" "deer hare" "stoat"; do for k in $a; do python3 beasts.py $k >/tmp/$k.log 2>&1 & done; wait; done; python3 beasts.py pack
