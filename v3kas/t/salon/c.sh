#!/bin/bash
# any scenario: c.sh name W H cols scale scenario.js [query]
cd "$(dirname "$0")/../.."; touch o/.$1; sleep .05; URL="http://localhost:8127/w/salon/dev.html?${7:-q=2}" ../../t/tar.sh timeout ${TO:-580} node t/oyna.js $2 $3 $1_ $6 > o/$1.txt 2>&1; L=$(find o -name "$1_*.png" -newer o/.$1 | sort -V); [ -n "$L" ] && python3 -I t/grid.py o/$1.jpg $4 $5 $L
