#!/bin/bash
# busy shop: d.sh name W H cols scale 'LST json' [q]
cd "$(dirname "$0")/../.."; touch o/.$1; sleep .05; LST="$6" URL="http://localhost:8127/w/salon/dev.html?q=${7:-2}" ../../t/tar.sh timeout ${TO:-560} node t/oyna.js $2 $3 $1_ t/salon/halk.js > o/$1.txt 2>&1; L=$(find o -name "$1_*.png" -newer o/.$1 | sort -V); [ -n "$L" ] && python3 -I t/grid.py o/$1.jpg $4 $5 $L
