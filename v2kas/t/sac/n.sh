#!/bin/bash
# JOB=.. AC=.. t/sac/n.sh W H cols scale [out]
cd "$(dirname "$0")/../.." && P=n${ON:-a}_; rm -f o/$P*.png; DSF=${DSF:-2} URL="http://localhost:8127/w/sac/dev.html?q=2" ${TAR:-../../t/tar.sh} timeout 570 node t/oyna.js ${1:-480} ${2:-560} $P t/sac/son.js | cut -c1-400; ls o/$P*.png >/dev/null 2>&1 && python3 -I t/grid.py o/${5:-n}.jpg ${3:-4} ${4:-.6} $(ls -tr o/$P*.png)
