#!/bin/bash
# ag.sh: whole wax flow with touch, sheet in o/s1.png
cd "$(dirname "$0")/../.."; rm -f o/w_*
AL=agda GEC=${GEC:-1} SIRA=${SIRA:-3} GOR=${GOR:-sag} TOUCH=${TOUCH-1} URL="http://localhost:8127/w/v2kas/dev.html?is=kas&kim=${KIM:-5}&tohum=2$EK" timeout 400 ../../t/tar.sh timeout 130 node t/oyna.js ${W:-390} ${H:-844} w_ t/v2/kas1.js | cut -c1-330
python3 t/v2/yan.py o/s1.png ${KES:-0 180 390 520} 1 4 $(ls o/w_ag*.png)
