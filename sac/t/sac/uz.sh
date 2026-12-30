#!/bin/bash
cd "$(dirname "$0")/../.."; rm -f o/uz_a.png; DSF=2 URL='http://localhost:8127/w/sac/dev.html?q=2' ${TAR:-../../t/tar.sh} timeout 400 node t/oyna.js 1100 480 uz_ t/sac/uzy.js | cut -c1-400;python3 -I t/grid.py o/uj.jpg 1 1 o/uz_a.png
