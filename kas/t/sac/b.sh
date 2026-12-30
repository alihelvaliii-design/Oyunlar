#!/bin/bash
# KIM=.. AC=.. t/sac/b.sh W H cols scale
cd "$(dirname "$0")/../.." && python3 -I build.py >/dev/null && rm -f o/b_*.png && URL="http://localhost:8127/w/sac/dev.html${QS}" ../../t/tar.sh timeout 500 node t/oyna.js ${1:-700} ${2:-760} b_ t/sac/bak.js | cut -c1-900 && python3 -I t/grid.py o/s.jpg ${3:-6} ${4:-.5} $(ls -tr o/b_*.png)
