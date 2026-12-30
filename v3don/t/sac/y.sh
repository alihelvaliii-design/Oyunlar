#!/bin/bash
# YL=kas:5,cilt:9 A=on,yan t/sac/y.sh cols scale out ; W H DSF
cd "$(dirname "$0")/../.." && python3 -I build.py >/dev/null; P=y$$_; URL="http://localhost:8127/w/sac/dev.html?q=${Q:-2}" DSF=${DSF:-1} ../../t/tar.sh timeout 560 node t/oyna.js ${W:-800} ${H:-800} $P t/sac/${SEN:-yuz}.js | cut -c1-420; if [ -n "$KR" ]; then python3 -I t/sac/kirp.py o/${3:-y}.jpg ${1:-4} $KR ${2:-.6} $(ls -tr o/$P*.png); else python3 -I t/grid.py o/${3:-y}.jpg ${1:-4} ${2:-.6} $(ls -tr o/$P*.png); fi; rm -f o/$P*.png
