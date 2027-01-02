#!/bin/bash
# every page test, one after another. usage: runall.sh folder log
D=$1; O=$2; : > $O; f() { grep -v "agent-proxy\|^If a\|^Allowed\|^Use the\|^- accounts\|^- appassets\|^Don"; }
for t in "deep.py $D 150 boreas" "monkey.py $D 150 7" "errands.py $D" "gates.py $D" "oldsave.py $D oldsave.json"; do echo "== $t" >> $O; timeout 900 python3 $t 2>&1 | f | tail -12 | cut -c1-600 >> $O; done; echo ALLDONE >> $O
