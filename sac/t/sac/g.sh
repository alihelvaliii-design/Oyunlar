#!/bin/bash
# KIM=.. AC=.. t/sac/g.sh W H cols scale [out]
cd "$(dirname "$0")/../.." && python3 -I build.py >/dev/null; P=g${ON:-a}_; rm -f o/$P*.png; DSF=${DSF:-2} URL="http://localhost:8127/w/sac/dev.html${QS-?q=2}" ${TAR:-../../t/tar.sh} timeout 560 node t/oyna.js ${1:-480} ${2:-560} $P ${SEN:-t/sac/g.js} | cut -c1-600; ls o/$P*.png >/dev/null 2>&1 && python3 -I t/grid.py o/${5:-s}.jpg ${3:-4} ${4:-.6} $(ls -tr o/$P*.png)
