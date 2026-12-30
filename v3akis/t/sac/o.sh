#!/bin/bash
# IS=kesim KIM=.. TOHUM=.. FOTO=1 t/sac/o.sh W H cols scale
cd "$(dirname "$0")/../.." && python3 -I build.py >/dev/null && rm -f o/o_*.png && URL="http://localhost:8127/w/sac/dev.html${QS}" ../../t/tar.sh timeout 580 node t/oyna.js ${1:-900} ${2:-760} o_ t/sac/bot.js | cut -c1-900; ls o/o_*.png >/dev/null 2>&1 && python3 -I t/grid.py o/s.jpg ${3:-4} ${4:-.5} $(ls -tr o/o_*.png)
