#!/bin/bash
# t/salon/a.sh W H prefix columns scale 'query' 'AD json/js' → o/prefix.jpg (only pictures of this run)
cd "$(dirname "$0")/../.."; touch o/.$3; sleep .05; AD="$7" URL="http://localhost:8127/w/salon/dev.html?$6" ../../t/tar.sh timeout ${TO:-500} node t/oyna.js $1 $2 $3_ t/salon/adim.js 2>&1 | cut -c1-${CUT:-600}; L=$(find o -name "$3_*.png" -newer o/.$3 | sort -V); [ -n "$L" ] && python3 -I t/grid.py o/$3.jpg $4 $5 $L
