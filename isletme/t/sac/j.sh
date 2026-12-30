#!/bin/bash
# joined game pictures: IS= KIM= AC= YER= t/sac/j.sh W H cols scale
cd "$(dirname "$0")/../.." && python3 -I build.py >/dev/null && python3 -I t/sac/ortak.py && mkdir -p o; rm -f o/j_*.png && URL="http://localhost:8127/w/sac/o/ortak.html${QS}" ../../t/tar.sh timeout 560 node t/oyna.js ${1:-1100} ${2:-760} j_ ${SEN:-t/sac/ortakbak.js} | cut -c1-${KES:-600}; ls o/j_*.png >/dev/null 2>&1 && python3 -I t/grid.py o/s.jpg ${3:-2} ${4:-.8} $(ls -tr o/j_*.png)
