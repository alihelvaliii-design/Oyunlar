#!/bin/bash
# pictures of the shop on one sheet: K=q W H columns scale 'LST json' name
cd "$(dirname "$0")/../.."; rm -f o/$6_b*.png; t/salon/hepsi.sh; LST="$5" URL="http://localhost:8127/w/salon/${SF:-hepsi}.html?q=${Q:-2}" ../../t/tar.sh timeout 560 node t/oyna.js $1 $2 $6_ ${SC:-t/salon/bak.js} 2>&1 | cut -c1-${CUT:-420}; python3 -I t/grid.py o/$6.jpg $3 $4 $(ls -v o/$6_b*.png)
