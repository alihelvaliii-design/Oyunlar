#!/bin/bash
# t/tuy/k.sh name "query" W H scenario : waits for a place, then at most 280 s; output o/<name>.txt
cd "$(dirname "$0")/../.."; rm -f o/$1.txt; URL="http://localhost:8127/w/v2tuy/dev.html?is=tuy&$2" ../../t/tar.sh timeout ${SURE:-280} node t/oyna.js $3 $4 $1_ t/tuy/$5.js > o/$1.tmp 2>&1; echo BITTI >> o/$1.tmp; mv o/$1.tmp o/$1.txt
